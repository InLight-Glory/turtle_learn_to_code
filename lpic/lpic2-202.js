/**
 * LPIC-2 exam 202-450 (objectives version 4.5). Original exam drills.
 * The 202 study book is not in docs. These lessons follow the published objectives.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "207.1",
        cert: "lpic2",
        exam: "202-450",
        topic: "207",
        topicName: "DNS",
        topicWeight: 8,
        title: "BIND as a server",
        weight: 3,
        back: "LPIC-1 109.4 was the client resolver. This objective is the server that resolver talks to.",
        know: [
            "BIND's daemon is `named`. The config is `/etc/named.conf` on Red Hat and often `/etc/bind/named.conf` on Debian. The objective name to remember is `named.conf`.",
            "An authoritative server answers for zones it holds. A recursive resolver looks names up for clients and caches the answers. One `named` can be either, or both, which is a bad idea on a server exposed to the internet.",
            "Zone files are pointed at by `zone` statements. The directory option is often `/var/named` or `/var/cache/bind`.",
            "`rndc reload` reloads config and zones. `named-checkconf` checks the config before you reload. `kill` can stop named, but `rndc` is the tool that knows the server.",
            "Alternatives to recognize, not configure: dnsmasq, djbdns, PowerDNS."
        ],
        cmd: [
            ["named-checkconf", "Syntax-check named.conf"],
            ["rndc reload", "Reload BIND"],
            ["rndc status", "Is named running and what is it doing"],
            ["dig @127.0.0.1 example.com", "Ask the local server"]
        ],
        files: [
            ["/etc/named.conf", "BIND configuration the objective names"],
            ["/var/named/", "A common zone-file directory"]
        ],
        traps: [
            "A recursive server open to the world is an amplifier for DNS attacks. Restrict recursion to your clients.",
            "`dig` against the server tests the server. `dig` with no `@` tests whatever is in `resolv.conf`.",
            "Reloading a config that `named-checkconf` rejects takes the server down or leaves the old config. Check first."
        ],
        q: [
            mc("Which command reloads BIND zone data without a kill?", ["rndc reload", "dig reload", "host reload", "newaliases"], 0, "`rndc` is the BIND control channel. `named-checkconf` should pass before you reload."),
            fill("Type the daemon name for BIND.", ["named"], "The package is bind or bind9. The process is `named`."),
            mc("A server that looks up names for clients and remembers the answers is what?", ["authoritative only", "a recursive resolver", "a null client", "an MX"], 1, "Authoritative means it holds the zone. Recursive means it queries on behalf of clients."),
            mc("dnsmasq, djbdns, and PowerDNS appear on this objective as what?", ["The only servers you configure in full", "Alternate name servers you should recognize", "Mail filters", "RAID levels"], 1, "The procedures on the objective are BIND 9. The others are awareness.")
        ]
    });

    L({
        id: "207.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "207",
        topicName: "DNS",
        topicWeight: 8,
        title: "Zone files",
        weight: 3,
        back: "207.1 started `named`. A zone file is the data it serves. Client tools from LPIC-1, `dig` and `host`, are how you check the records.",
        know: [
            "A zone file starts with `$TTL` and an SOA record: primary server, contact, serial, refresh, retry, expire, negative TTL. Bump the serial or secondaries never pull the change.",
            "Common records: `A` and `AAAA` for addresses, `NS` for nameservers, `MX` for mail, `CNAME` for an alias, `PTR` for the reverse name, `TXT`.",
            "A reverse zone is `in-addr.arpa` for IPv4. `192.168.1.10` becomes `10.1.168.192.in-addr.arpa`. The PTR lives there, not in the forward zone.",
            "`named-checkzone example.com /var/named/example.com.zone` checks one file. `named-compilezone` writes a canonical copy.",
            "Delegation is an NS record for a child name, plus a glue A or AAAA record if the child's nameserver is inside the child zone."
        ],
        cmd: [
            ["named-checkzone example.com zonefile", "Check a zone file"],
            ["dig example.com SOA", "Read the serial"],
            ["dig -x 192.168.1.10", "Reverse lookup"],
            ["host -t MX example.com", "Mail exchangers"]
        ],
        files: [
            ["/var/named/", "Zone files, on the layouts the objective names"],
            ["the SOA serial", "Must increase when the zone changes"]
        ],
        traps: [
            "Forgetting to bump the SOA serial is why a secondary stays old. The data on the primary changed and nobody transferred it.",
            "A CNAME cannot sit next to another record at the same name. Do not CNAME the zone apex.",
            "The PTR is in the reverse zone. Putting it only in the forward file does not make reverse lookup work."
        ],
        q: [
            mc("You changed an A record and the secondary still serves the old address. What did the SOA need?", ["a lower serial", "a higher serial", "a CNAME at the apex", "an MX of 0"], 1, "Secondaries transfer when the serial increases. `named-checkzone` does not bump it for you."),
            mc("Where does the PTR for 10.1.2.3 belong?", ["in the forward zone as a second A record", "in the reverse zone under in-addr.arpa", "in /etc/hosts only", "in the MX"], 1, "`dig -x` queries that reverse name. The forward zone holds A and AAAA."),
            fill("Type the record type that names the mail servers for a domain.", ["MX"], "`A` is an address. `NS` is a nameserver. `MX` is mail."),
            mc("Glue records exist because of what problem?", ["The child's nameserver name is inside the zone being delegated, so the parent must also provide the address", "SOA serials are optional", "CNAME is illegal", "IPv6 has no PTR"], 0, "Without glue, resolving the NS name requires the zone you have not found yet.")
        ]
    });

    L({
        id: "207.3",
        cert: "lpic2",
        exam: "202-450",
        topic: "207",
        topicName: "DNS",
        topicWeight: 8,
        title: "Secure a DNS server",
        weight: 2,
        back: "The recursive server from 207.1 and the zones from 207.2 are what you lock down. An open resolver is the failure.",
        know: [
            "Run recursion only for your own clients. `allow-recursion` lists those addresses. An authoritative server that the internet queries should not recurse for them.",
            "A chroot jail puts named's view of `/` under a directory so a compromise does not see the real filesystem. The objective names this. The user named runs as is not root.",
            "TSIG is a shared key that authenticates zone transfers and `rndc`. Both servers have the same key. A transfer without the key is refused when you require it.",
            "DNSSEC signs zones. `dnssec-keygen` makes keys. `dnssec-signzone` signs the zone. You serve the signed zone and the DS record goes to the parent. Awareness of DANE: TLSA records bind a certificate to a DNS name.",
            "Split DNS serves different answers to internal and external clients. Forwarders send the queries you will not answer yourself to another resolver."
        ],
        cmd: [
            ["dnssec-keygen -a RSASHA256 -b 2048 example.com", "Create a DNSSEC key"],
            ["dnssec-signzone example.com", "Sign a zone"],
            ["rndc reload", "Still how a checked config goes live"]
        ],
        files: [
            ["/etc/named.conf", "allow-recursion, forwarders, keys, and chroot-related options"],
            ["/etc/passwd", "The non-root user named should run as"]
        ],
        traps: [
            "DNSSEC awareness is not 'turn it on and ignore the parent'. Without the DS record at the parent, validators treat the zone as unsigned or bogus.",
            "TSIG keys are secrets. They do not belong in a world-readable zone file.",
            "Forwarders are not the same as being authoritative. A forwarder answers by asking someone else."
        ],
        q: [
            mc("Which option limits who may use this server as a recursive resolver?", ["allow-recursion", "an MX record", "the SOA expire", "PTR"], 0, "Open recursion is the attack. List your clients."),
            mc("TSIG is used for what?", ["Signing a zone for the public", "Authenticating a transfer or control message with a shared key", "Replacing /etc/hosts", "Compressing zone files"], 1, "DNSSEC is the public signature system. TSIG is a shared secret between two servers."),
            fill("Type the command that signs a zone file for DNSSEC.", ["dnssec-signzone"], "`dnssec-keygen` creates the key first."),
            mc("A chroot for named means what?", ["The process sees a fake root directory", "The server only answers A records", "Recursion is required", "The serial is ignored"], 0, "Files named needs are copied into the jail. It should not run as root.")
        ]
    });

    L({
        id: "208.1",
        cert: "lpic2",
        exam: "202-450",
        topic: "208",
        topicName: "Web Services",
        topicWeight: 11,
        title: "Apache",
        weight: 4,
        back: "LPIC-1 knew port 80 as a number. This objective is the server: virtual hosts, access control, and basic authentication.",
        know: [
            "The Debian config is split under `/etc/apache2/`. Red Hat uses `/etc/httpd/conf/httpd.conf`. The objective name is `httpd.conf`. Commands are `apachectl` and `apache2ctl`.",
            "A virtual host is a `<VirtualHost>` block. Name-based hosts share an IP and differ by `ServerName`. You need `DirectoryIndex` and `DocumentRoot` per site.",
            "Access control in 2.4 uses `Require all granted`, `Require ip 10.0.0.0/24`, or `Require valid-user`. The old `Allow from` and `Deny from` need `mod_access_compat`.",
            "Basic auth: `htpasswd -c /etc/apache2/users maria` creates the file. The directory block sets `AuthType Basic`, `AuthUserFile`, and `Require valid-user`.",
            "`a2enmod` and `a2ensite` enable modules and sites on Debian. Logs are the access log and the error log. `CustomLog` and `ErrorLog` name them. PHP and Perl run as modules when those modules are loaded."
        ],
        cmd: [
            ["apachectl configtest", "Check the config"],
            ["apachectl graceful", "Reload without dropping connections"],
            ["htpasswd -c /etc/apache2/users maria", "Create a password file and one user"],
            ["a2enmod rewrite", "Enable a module on Debian"]
        ],
        files: [
            ["/etc/apache2/apache2.conf", "Debian main file"],
            ["/etc/httpd/conf/httpd.conf", "Red Hat main file"],
            ["/etc/apache2/sites-available/", "Virtual hosts you enable into sites-enabled"]
        ],
        traps: [
            "`Require all granted` is Apache 2.4. `Order allow,deny` is the old syntax. Mixing them without `mod_access_compat` fails the config test.",
            "`htpasswd -c` truncates an existing file. Drop `-c` when you add a second user.",
            "A name-based virtual host that is never the default still needs the client to send the Host header. The first listed host is the default for unknown names."
        ],
        q: [
            mc("Which Apache 2.4 directive allows everyone to read a directory?", ["Allow from all", "Require all granted", "AuthType Basic", "Deny from none"], 1, "`Require` is the 2.4 access language. `Allow from all` is the legacy line."),
            fill("Type the command that checks an Apache configuration before you reload.", ["apachectl configtest", "apache2ctl configtest"], "`graceful` reloads. `configtest` only checks."),
            mc("`htpasswd -c users maria` when `users` already has other accounts does what?", ["Appends maria", "Recreates the file with only maria", "Deletes Apache", "Enables SSL"], 1, "The `-c` flag creates. Adding a user to an existing file omits `-c`."),
            mc("Two sites share one IP address and differ by name. What is that?", ["an ip-based virtual host only", "a name-based virtual host", "a reverse proxy", "a PTR record"], 1, "`ServerName` selects the site. The first virtual host is the fallback when the name does not match.")
        ]
    });

    L({
        id: "208.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "208",
        topicName: "Web Services",
        topicWeight: 11,
        title: "Apache HTTPS",
        weight: 3,
        back: "The virtual host from 208.1 listens on 80. HTTPS is a second virtual host on 443 with a certificate. GnuPG from LPIC-1 is a different key system. These keys are TLS.",
        know: [
            "`SSLEngine on` in a virtual host on port 443. `SSLCertificateFile` is the certificate. `SSLCertificateKeyFile` is the private key. `SSLCertificateChainFile` or `SSLCACertificateFile` holds intermediates.",
            "A CSR is `openssl req -new -key server.key -out server.csr`. A self-signed certificate is `openssl req -x509`. A commercial CA signs the CSR. You install the certificate they send back, not the CSR.",
            "SNI lets several HTTPS names share one IP. Each name has its own certificate. Very old clients that do not send SNI get the default certificate.",
            "`SSLProtocol` and `SSLCipherSuite` disable old protocols and weak ciphers. `ServerTokens Prod` and `ServerSignature Off` reduce the version string. `TraceEnable Off` turns off TRACE.",
            "Private keys live under `/etc/ssl/` or `/etc/pki/` and must not be world-readable."
        ],
        cmd: [
            ["openssl req -new -key server.key -out server.csr", "Certificate signing request"],
            ["openssl req -x509 -key server.key -out server.crt", "Self-signed certificate"],
            ["apachectl configtest", "Still required after the SSL virtual host"]
        ],
        files: [
            ["/etc/ssl/", "Certificates and keys on Debian"],
            ["/etc/pki/", "The Red Hat equivalent"],
            ["SSLCertificateFile", "The directive that points at the certificate"]
        ],
        traps: [
            "The private key and the certificate must match. A CSR is not a certificate and will not work as `SSLCertificateFile`.",
            "SNI failure looks like the wrong site's certificate. The default virtual host is what those clients see.",
            "World-readable private keys fail the point of TLS even when Apache starts."
        ],
        q: [
            mc("Which file does `SSLCertificateFile` point at?", ["the private key", "the certificate", "the CSR", "the access log"], 1, "The key is `SSLCertificateKeyFile`. The CSR is what you sent to the CA."),
            fill("Type the openssl subcommand word that, with -x509, makes a self-signed certificate. The command starts with openssl.", ["req", "openssl req"], "The full form is `openssl req -x509`. `req -new` without `-x509` makes a CSR."),
            mc("SNI exists so that what can share one IP address?", ["several HTTPS names, each with its own certificate", "HTTP and SSH", "only self-signed certificates", "RAID members"], 0, "The client sends the name during the handshake. Without SNI the server can pick only one certificate."),
            mc("`ServerTokens Prod` changes what?", ["the certificate subject", "how much version detail Apache puts in headers", "the document root", "the DNS zone serial"], 1, "It is information leakage control, along with `ServerSignature Off`. It does not configure TLS by itself.")
        ]
    });

    L({
        id: "208.3",
        cert: "lpic2",
        exam: "202-450",
        topic: "208",
        topicName: "Web Services",
        topicWeight: 11,
        title: "Squid",
        weight: 2,
        back: "Apache in 208.1 serves your site. Squid sits in front of other people's sites and caches them, and it decides which clients may connect.",
        know: [
            "Squid's config is `squid.conf`. ACLs have a name and a type: `acl localnet src 10.0.0.0/24`. `http_access allow localnet` and `http_access deny all` use those names.",
            "Order matters. The first matching `http_access` line wins. A file that never says `deny all` can stay open.",
            "Authentication is a separate program named in `auth_param`. The ACL then tests `proxy_auth`. Basic auth here is the same idea as Apache's password file, with a different syntax.",
            "The cache directory and the maximum object size limit disk use. A proxy that caches everything will fill the disk from 200.2's forecast.",
            "Clients must be told to use the proxy, or traffic never arrives. Squid does not become the path by existing."
        ],
        cmd: [
            ["squid -k parse", "Check squid.conf"],
            ["squid -k reconfigure", "Reload"],
            ["ss -lnt", "Confirm the proxy port is listening"]
        ],
        files: [
            ["/etc/squid/squid.conf", "ACLs and http_access. Path can be /etc/squid.conf"],
            ["http_access", "The directive that allows or denies a request"]
        ],
        traps: [
            "`http_access allow all` above a later deny makes the deny dead. First match wins.",
            "An ACL named and never used does nothing. The `http_access` line is what enforces it.",
            "Squid is a forward proxy on this objective. Nginx as a reverse proxy is the next lesson. Do not swap them."
        ],
        q: [
            mc("Two `http_access` lines match. Which one applies?", ["the last one", "the first one", "both, and the request is allowed only if both allow", "neither, Squid defaults to allow"], 1, "First match wins. Put the specific allows before the final deny."),
            fill("Type the Squid directive that allows or denies a client request.", ["http_access"], "The `acl` line only defines a name. `http_access` uses it."),
            mc("Squid on this objective is which role?", ["a reverse proxy in front of one site you own", "a caching forward proxy", "an authoritative DNS server", "an MTA"], 1, "Clients send their web requests to Squid. Nginx reverse proxy is 208.4.")
        ]
    });

    L({
        id: "208.4",
        cert: "lpic2",
        exam: "202-450",
        topic: "208",
        topicName: "Web Services",
        topicWeight: 11,
        title: "Nginx",
        weight: 2,
        back: "Apache was a full web server. Nginx on this objective is a web server and a reverse proxy: one public listener in front of a backend.",
        know: [
            "Config lives in `/etc/nginx/`. `nginx -t` tests it. `systemctl reload nginx` applies it. The process name is `nginx`.",
            "A `server` block has `listen` and `server_name`. `root` and `index` serve files. That is the basic HTTP server.",
            "A reverse proxy uses `proxy_pass http://127.0.0.1:8080;` inside a `location`. The client talks to Nginx. Nginx talks to the backend.",
            "This is the opposite direction from Squid's forward proxy. The client does not configure a proxy. It uses the site's normal URL.",
            "A failed `nginx -t` means you do not reload. A bad reload takes the sites down."
        ],
        cmd: [
            ["nginx -t", "Test the configuration"],
            ["systemctl reload nginx", "Apply a tested configuration"]
        ],
        files: [
            ["/etc/nginx/nginx.conf", "Main file"],
            ["/etc/nginx/sites-enabled/", "Server blocks, on Debian-style layouts"]
        ],
        traps: [
            "`proxy_pass` without a trailing-slash subtlety changes how the URI is joined. The exam wants the directive name and the idea of a backend.",
            "Nginx is not Squid. Clients do not set an HTTP proxy to use a reverse proxy.",
            "Reloading without `nginx -t` is how a syntax error becomes an outage."
        ],
        q: [
            mc("Which directive sends a request to a backend application?", ["proxy_pass", "http_access", "SSLCertificateFile", "root only"], 0, "`root` serves files from disk. `proxy_pass` is the reverse proxy."),
            fill("Type the command that tests an Nginx configuration.", ["nginx -t"], "Reload only after this succeeds."),
            mc("How does a reverse proxy differ from Squid as taught in 208.3?", ["The client uses the site URL and Nginx fetches the backend. Squid is a proxy the client is configured to use", "They are the same service", "Nginx only does DNS", "Squid terminates TLS and Nginx cannot"], 0, "Forward proxy: the client knows. Reverse proxy: the client sees one site.")
        ]
    });

    L({
        id: "209.1a",
        obj: "209.1",
        part: [1, 2],
        cert: "lpic2",
        exam: "202-450",
        topic: "209",
        topicName: "File Sharing",
        topicWeight: 8,
        title: "Samba shares",
        weight: 5,
        back: "A directory you could mount in 203.1 can be exported to Windows clients. Samba is that server. The Linux account from LPIC-1 is still the identity underneath.",
        know: [
            "Daemons: `smbd` serves files and printers, `nmbd` does NetBIOS name service. Config is `/etc/samba/smb.conf`. `testparm` checks it.",
            "A share is a `[name]` section with `path`, `read only`, and `guest ok` or `valid users`. `[homes]` shares each user's home. `[printers]` shares printers.",
            "`smbpasswd -a maria` adds a Samba password. It is separate from the Linux password unless you have joined a domain.",
            "Security modes to recognize: user-level security is the normal one. Share-level security is the old mode the objectives still mention and later revisions want dropped. Know the name.",
            "Logs are under `/var/log/samba/`. `smbstatus` shows connections. `smbclient //server/share` tests from Linux."
        ],
        cmd: [
            ["testparm", "Check smb.conf"],
            ["smbpasswd -a maria", "Create a Samba password"],
            ["smbstatus", "Who is connected"],
            ["smbclient -L server", "List shares"]
        ],
        files: [
            ["/etc/samba/smb.conf", "Shares and global settings"],
            ["/var/log/samba/", "Samba logs"]
        ],
        traps: [
            "`testparm` passing does not mean the filesystem permissions allow the write. Samba cannot grant more than the Unix mode.",
            "The Samba password database is not `/etc/shadow` until you are a domain member using winbind.",
            "A share path that does not exist fails at connect time, not at `testparm` time, on some mistakes. Check the path."
        ],
        q: [
            mc("Which daemon serves SMB file shares?", ["nmbd", "smbd", "named", "cupsd"], 1, "`nmbd` is NetBIOS names. `smbd` is files and printers."),
            fill("Type the command that checks smb.conf syntax.", ["testparm"], "It also prints the interpreted config."),
            mc("A user can log into Linux and cannot open a share that requires a Samba password. What is missing?", ["smbpasswd for that user", "an A record", "a LUKS header", "a cron job"], 0, "Samba keeps its own password unless the machine is using domain authentication."),
            mc("`[homes]` in smb.conf means what?", ["one shared folder named homes for everyone", "each user gets their own home directory as a share", "the printer list", "the NetBIOS nameserver"], 1, "The section name homes is special. Other names are ordinary shares.")
        ]
    });

    L({
        id: "209.1b",
        obj: "209.1",
        part: [2, 2],
        cert: "lpic2",
        exam: "202-450",
        topic: "209",
        topicName: "File Sharing",
        topicWeight: 8,
        title: "Samba domain member and Linux client",
        weight: 5,
        back: "209.1a was a standalone server with `smbpasswd`. A domain member checks passwords against Active Directory, and a Linux client mounts the share with CIFS.",
        know: [
            "`net ads join -U administrator` joins Active Directory when Samba is configured as a member. `winbindd` then answers name and id lookups. `wbinfo -u` lists domain users.",
            "Id mapping connects Windows SIDs to Unix uids. Without a working map, files show as nobody.",
            "A Linux client mounts with `mount -t cifs //server/share /mnt -o username=maria`. Persistent mounts go in fstab with type `cifs`. The package provides `mount.cifs`.",
            "`smbclient //server/share` is the FTP-like test when you do not want to mount.",
            "Troubleshooting order: `testparm`, service status for `smbd` and `winbind`, DNS of the domain, then `wbinfo`, then the filesystem mode."
        ],
        cmd: [
            ["net ads join -U administrator", "Join the domain"],
            ["wbinfo -u", "List users winbind can see"],
            ["mount -t cifs //server/share /mnt -o username=maria", "Mount a share"],
            ["smbclient //server/share -U maria", "Connect without mounting"]
        ],
        files: [
            ["/etc/samba/smb.conf", "security and idmap settings for the member"],
            ["fstab cifs line", "Persistent client mount"]
        ],
        traps: [
            "Joining a domain still requires DNS to find the domain controllers. A wrong resolver looks like a Samba failure.",
            "CIFS mounts from fstab at boot fail if the network is not up yet. That is a systemd network dependency, not a bad password.",
            "`winbindd` stopped means domain users disappear while local `smbpasswd` users, if any remain, do not."
        ],
        q: [
            mc("Which daemon resolves Active Directory users to Unix ids on a Samba member?", ["nmbd", "winbindd", "named", "smbd alone"], 1, "`smbd` serves files. `winbindd` answers the id lookups. `wbinfo` queries it."),
            fill("Type the mount filesystem type for an SMB share.", ["cifs"], "The command is `mount -t cifs`. The helper is `mount.cifs`."),
            mc("`wbinfo -u` fails and local Linux logins still work. Where do you look first?", ["whether winbind and domain DNS are functioning", "the ext4 journal", "GRUB", "the print queue"], 0, "Local accounts do not use winbind. Domain accounts do, and they need DNS for the domain."),
            mc("A CIFS line in fstab fails only at boot and works by hand later. What is the usual cause?", ["the share path", "the network is not up when the mount is attempted", "Samba cannot do homes shares", "the kernel has no TCP"], 1, "Order the mount after the network. A manual mount works because the network exists by then.")
        ]
    });

    L({
        id: "209.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "209",
        topicName: "File Sharing",
        topicWeight: 8,
        title: "NFS",
        weight: 3,
        back: "Samba exports to Windows. NFS exports to Unix. The client mount uses the same fstab idea as 203.1, with a server path instead of a block device.",
        know: [
            "Exports live in `/etc/exports`. A line is `path client(options)`. `exportfs -ra` applies the file. `exportfs -v` shows it.",
            "Important options: `rw` or `ro`, `sync`, `root_squash` so the client's root becomes nobody, `no_root_squash` when you really mean the opposite. `sec=sys` is traditional UID trust.",
            "The client is a host or a subnet: `10.0.0.0/24`. An export to `*` is every client that can route to you.",
            "`showmount -e server` lists exports. The mount is `mount -t nfs server:/path /mnt`. NFSv3 uses rpcbind and mountd. `rpcinfo -p server` shows those services.",
            "NFSv4 is awareness on this objective: one pseudo-filesystem, and it does not need the same rpc mount protocol. Know that v3 and v4 differ."
        ],
        cmd: [
            ["exportfs -ra", "Re-export /etc/exports"],
            ["showmount -e server", "List a server's exports"],
            ["mount -t nfs server:/data /mnt", "Mount"],
            ["rpcinfo -p", "RPC services, including nfs and mountd"]
        ],
        files: [
            ["/etc/exports", "What is exported, and to whom"],
            ["/proc/mounts", "Confirms the client mount"]
        ],
        traps: [
            "`root_squash` is the safe default. `no_root_squash` makes the client's root the server's root on that export.",
            "Changing `/etc/exports` does nothing until `exportfs -ra` or a restart.",
            "NFS trusts uids under `sec=sys`. Two machines with different `/etc/passwd` files will show the wrong owners. That is not Samba."
        ],
        q: [
            mc("Which option stops a client's root user from being root on the server?", ["no_root_squash", "root_squash", "rw", "sync"], 1, "`no_root_squash` is the dangerous one. Squash maps root to nobody."),
            fill("Type the file that lists NFS exports.", ["/etc/exports"], "Apply it with `exportfs -ra`."),
            mc("`showmount -e` is run from where, to see what a server offers?", ["only on the server", "from a client, aimed at the server", "inside named.conf", "from GRUB"], 1, "It queries the server's mount daemon. `exportfs -v` is the local view."),
            mc("Why can the same numeric uid be the wrong person on an NFSv3 mount?", ["v3 uses sys security and trusts the number, not the name", "root_squash rewrites every uid to 0", "NFS has no file ownership", "showmount changes passwd"], 0, "The name in `/etc/passwd` is local. The wire carries the number.")
        ]
    });

    L({
        id: "210.1",
        cert: "lpic2",
        exam: "202-450",
        topic: "210",
        topicName: "Network Clients",
        topicWeight: 11,
        title: "DHCP server",
        weight: 2,
        back: "LPIC-1 clients requested an address. This objective is the server that answers, including a fixed address for one MAC.",
        know: [
            "ISC DHCP reads `dhcpd.conf`. A `subnet` block sets the network, the `range`, the `option routers`, and `option domain-name-servers`.",
            "A fixed address is a `host` block with `hardware ethernet` and `fixed-address`. The address should sit in the subnet and outside the dynamic range, or you will hand it out twice.",
            "Leases are recorded in `dhcpd.leases`. The daemon is `dhcpd`. Logs go to syslog.",
            "A relay forwards client broadcasts to a DHCP server on another subnet. The server still needs a subnet statement for that remote network.",
            "DHCPv6 and IPv6 router advertisements are awareness. `radvd` sends router advertisements from `radvd.conf`."
        ],
        cmd: [
            ["dhcpd", "The DHCP server"],
            ["systemctl status isc-dhcp-server", "Service name on some distros"]
        ],
        files: [
            ["/etc/dhcp/dhcpd.conf", "Server config. Also seen as /etc/dhcpd.conf"],
            ["dhcpd.leases", "Current leases"],
            ["/etc/radvd.conf", "IPv6 router advertisements"]
        ],
        traps: [
            "A fixed address inside the dynamic range can be leased to someone else. Keep it outside the range.",
            "DHCP options for the gateway are `option routers`, not a Linux `ip route` command.",
            "The server must be on the client's subnet or a relay must be there. Broadcasts do not cross routers by themselves."
        ],
        q: [
            mc("Which dhcpd.conf statement pins one MAC address to one IP?", ["a host block with hardware ethernet and fixed-address", "option routers", "the range line alone", "radvd.conf"], 0, "The range is for unknown clients. The host block is the reservation."),
            fill("Type the file that records active DHCP leases.", ["dhcpd.leases"], "The config is `dhcpd.conf`. The leases file is the runtime state."),
            mc("A DHCP relay exists because of what limit?", ["DHCP discovers servers with broadcasts, which stop at a router", "DNSSEC requires it", "NFS cannot use UDP", "Apache needs it for SNI"], 0, "The relay unicasts the request to the real server. The server needs a subnet block for that network."),
            mc("`option routers` in a subnet block is what the client uses as what?", ["its DNS zone", "its default gateway", "its Samba role", "its LUKS key"], 1, "DNS servers are `option domain-name-servers`. The gateway is `option routers`.")
        ]
    });

    L({
        id: "210.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "210",
        topicName: "Network Clients",
        topicWeight: 11,
        title: "PAM",
        weight: 3,
        back: "LPIC-1 accounts live in `passwd` and `shadow`. PAM is the stack that actually checks the password, and it is where LDAP and SSSD plug in.",
        know: [
            "PAM config is `/etc/pam.d/` one file per service, or `/etc/pam.conf`. A line has a type (`auth`, `account`, `password`, `session`), a control (`required`, `requisite`, `sufficient`, `optional`), a module, and arguments.",
            "`required` eventually fails the stack but keeps going. `requisite` fails immediately. `sufficient` succeeds immediately if the module succeeds and nothing earlier required has failed.",
            "`pam_unix.so` checks shadow passwords. `pam_cracklib` or `pam_pwquality` checks password strength. `pam_limits.so` applies `/etc/security/limits.conf`. `pam_listfile` allows or denies names listed in a file.",
            "`nsswitch.conf` decides where account data comes from (`files`, `sss`, `ldap`). PAM decides how authentication happens. Both have to agree or logins fail halfway.",
            "SSSD config is `/etc/sssd/sssd.conf`, mode 600. `pam_sss` is the PAM module. SSSD caches remote identities so a laptop can log in when the network is down."
        ],
        cmd: [
            ["pam-auth-update", "Debian helper for PAM stacks"],
            ["getent passwd maria", "Proves NSS can see the account"]
        ],
        files: [
            ["/etc/pam.d/", "Per-service stacks"],
            ["/etc/nsswitch.conf", "Where names come from"],
            ["/etc/sssd/sssd.conf", "SSSD. Must not be world-readable"],
            ["/etc/security/limits.conf", "Applied by pam_limits"]
        ],
        traps: [
            "A broken `/etc/pam.d/sshd` locks out SSH while the console stack still works, or the reverse. Keep a root shell open while you test.",
            "`requisite` stops the stack. `required` records the failure and continues, so later modules still run.",
            "NSS without PAM finds the user and then rejects the password. PAM without NSS cannot find the account. You need both."
        ],
        q: [
            mc("Which PAM control returns failure immediately and skips the rest of the stack?", ["required", "requisite", "optional", "sufficient, always"], 1, "`required` delays the failure. `sufficient` can cut the stack short on success."),
            fill("Type the directory that holds one PAM file per service.", ["/etc/pam.d"], "`pam.conf` is the single-file alternative."),
            mc("SSSD's config file must be mode 600 because it contains what kind of material?", ["the kernel .config", "service credentials and identity-provider settings", "the DHCP range", "zone files"], 1, "sssd will also refuse to start if the file is group-readable."),
            mc("`getent passwd maria` works and her SSH password is rejected. Which layer is the likely fault?", ["NSS", "PAM, or the remote authentication module", "GRUB", "the RAID superblock"], 1, "NSS found the account. Authentication is PAM.")
        ]
    });

    L({
        id: "210.3",
        cert: "lpic2",
        exam: "202-450",
        topic: "210",
        topicName: "Network Clients",
        topicWeight: 11,
        title: "LDAP client tools",
        weight: 2,
        back: "PAM and NSS from 210.2 can point at LDAP. This objective is the client commands that search and change the directory. The server is the next lesson.",
        know: [
            "`ldapsearch -x -H ldap://server -b dc=example,dc=com '(uid=maria)'` searches. `-x` is simple authentication. `-b` is the base DN.",
            "`ldapadd` and `ldapmodify` read LDIF. `ldapdelete` removes an entry. `ldappasswd` changes a user's password.",
            "A distinguished name is the entry's path: `uid=maria,ou=people,dc=example,dc=com`. The base DN is the suffix you search under.",
            "The client config for these tools is often `/etc/ldap/ldap.conf` (`BASE` and `URI`) or `~/.ldaprc`.",
            "Simple bind sends the password. Use TLS (`ldaps://` or StartTLS) so the search is not cleartext."
        ],
        cmd: [
            ["ldapsearch -x -b dc=example,dc=com '(uid=maria)'", "Find an entry"],
            ["ldapadd -x -D cn=admin,dc=example,dc=com -W -f user.ldif", "Add entries from an LDIF file"],
            ["ldappasswd -x -D uid=maria,ou=people,dc=example,dc=com -W", "Change a password"]
        ],
        files: [
            ["/etc/ldap/ldap.conf", "Default base and URI for the client tools"],
            ["user.ldif", "The change you feed to ldapadd or ldapmodify"]
        ],
        traps: [
            "The filter needs parentheses: `(uid=maria)`. A bare `uid=maria` is a syntax error.",
            "`ldapsearch` returning nothing is often the wrong base DN, not a dead server.",
            "Binding as the user and binding as the directory manager are different DNs. The manager DN is not the user's DN."
        ],
        q: [
            mc("Which option of `ldapsearch` sets the point in the tree where the search starts?", ["-b", "-x", "-H", "-W"], 0, "`-b` is the base DN. `-H` is the server URI. `-x` is simple auth. `-W` prompts for a password."),
            fill("Type the ldap command that changes a directory user's password.", ["ldappasswd"], "`passwd` changes the local shadow entry. `ldappasswd` changes LDAP."),
            mc("An LDIF file is the input to which operation?", ["only dig", "ldapadd or ldapmodify", "smbpasswd", "exportfs"], 1, "LDIF is the text form of directory entries and changes."),
            mc("Why prefer StartTLS or ldaps for a simple bind?", ["The DN is binary", "simple bind would otherwise send the password in cleartext", "filters require TLS", "port 389 cannot search"], 1, "Simple authentication is not encrypted by itself.")
        ]
    });

    L({
        id: "210.4",
        cert: "lpic2",
        exam: "202-450",
        topic: "210",
        topicName: "Network Clients",
        topicWeight: 11,
        title: "OpenLDAP server",
        weight: 4,
        back: "210.3 ran searches against a server. This objective is that server: `slapd`, its config, and the LDIF you load.",
        know: [
            "`slapd` is the server. Current config is a directory, usually `/etc/ldap/slapd.d`, not only a single `slapd.conf`. That is the `cn=config` style. Change it with LDIF too.",
            "The database lives under `/var/lib/ldap/`. `slapcat` dumps it to LDIF. `slapadd` loads LDIF while slapd is stopped. `slapindex` rebuilds indexes.",
            "An entry's objectClass list says which attributes are allowed. `inetOrgPerson` is the person class the objective's white-pages idea uses. A DN uniquely names the entry.",
            "Access control is `olcAccess` in cn=config. Order matters: the first matching rule wins. A rule that grants `manage` to the admin comes before a rule that grants `read` to users.",
            "LDIF changetypes: `add`, `modify`, `delete`, `modrdn`. `ldapmodify` applies them to a running server. `slapadd` does not."
        ],
        cmd: [
            ["slapcat", "Dump the database to LDIF"],
            ["slapadd -l base.ldif", "Load LDIF offline"],
            ["slapindex", "Rebuild indexes"],
            ["ldapmodify -Y EXTERNAL -H ldapi:/// -f change.ldif", "Edit cn=config locally"]
        ],
        files: [
            ["/etc/ldap/slapd.d", "Runtime configuration"],
            ["/var/lib/ldap/", "The database"],
            ["olcAccess", "Access control inside cn=config"]
        ],
        traps: [
            "`slapadd` while `slapd` is running corrupts the database. Stop the service, or use `ldapadd` against the running server.",
            "The first matching access rule wins. A broad `read` rule above the admin rule hides the admin rights.",
            "An entry missing a required attribute for its objectClass is rejected. The class is not decoration."
        ],
        q: [
            mc("Which command loads an LDIF into the database while slapd is stopped?", ["slapadd", "ldapsearch", "slapcat", "dig"], 0, "`slapcat` dumps. `ldapadd` talks to a running server. `slapadd` writes the database directly."),
            fill("Type the directory that usually holds the OpenLDAP database files.", ["/var/lib/ldap"], "Configuration is `slapd.d`. Data is `/var/lib/ldap`."),
            mc("In an `olcAccess` list, which rule applies?", ["the last matching rule", "the first matching rule", "all of them, combined", "only rules that mention inetOrgPerson"], 1, "Put the specific admin grant before a general read grant."),
            mc("`ldapmodify` with changetype modify is used when?", ["slapd must be stopped", "the server is running and you are changing an entry", "you are signing a DNS zone", "you are joining a domain"], 1, "Offline loads are `slapadd`. Online changes are `ldapmodify` or `ldapadd`.")
        ]
    });

    L({
        id: "211.1",
        cert: "lpic2",
        exam: "202-450",
        topic: "211",
        topicName: "Email Services",
        topicWeight: 8,
        title: "Postfix",
        weight: 4,
        back: "LPIC-1 108.3 named the MTA and `/etc/aliases`. This objective is Postfix itself: how it accepts mail, relays it, and uses TLS.",
        know: [
            "Config is `/etc/postfix/main.cf`. `postconf` prints the active values. `postfix reload` applies edits. The queue is `/var/spool/postfix`. `mailq` and `postqueue -p` show it. `postsuper -d ID` deletes a queued message.",
            "`myhostname`, `mydomain`, and `mydestination` decide which domains are local. `relayhost` is the smarthost. `mynetworks` is who may relay. An open relay is `mynetworks` too wide or relay restrictions left open.",
            "`inet_interfaces` controls where Postfix listens. A null client sets `inet_interfaces = loopback-only` and a `relayhost`.",
            "Aliases stay in `/etc/aliases` plus `newaliases`. Virtual domains use `virtual_alias_maps` or `virtual_mailbox_maps` when the users are not local Unix accounts.",
            "TLS: `smtpd_tls_cert_file` and `smtpd_tls_key_file`. Submission on port 587 is for authenticated clients. Port 25 is server-to-server. Sendmail and Exim are awareness, not the config you write."
        ],
        cmd: [
            ["postconf mydestination", "Show one setting"],
            ["postfix reload", "Apply main.cf"],
            ["mailq", "Show the queue"],
            ["postsuper -d ALL", "Delete every queued message. Dangerous"]
        ],
        files: [
            ["/etc/postfix/main.cf", "The settings"],
            ["/etc/aliases", "Local aliases, then newaliases"],
            ["/var/spool/postfix", "The queue"],
            ["/var/log/mail.log", "Where a deferral is explained"]
        ],
        traps: [
            "`mydestination` including a domain you meant to relay accepts the mail and then fails to deliver it locally.",
            "A null client that listens on all interfaces will accept mail from the network. Loopback only.",
            "`mynetworks` of `0.0.0.0/0` is an open relay."
        ],
        q: [
            mc("Which parameter lists domains Postfix delivers locally?", ["relayhost", "mydestination", "mynetworks", "inet_interfaces"], 1, "`relayhost` is where non-local mail is sent. `mynetworks` is who may relay through you."),
            fill("Type the Postfix configuration file the objective expects you to edit.", ["/etc/postfix/main.cf"], "`postconf` shows the running value. `postfix reload` applies the file."),
            mc("A null client should set `inet_interfaces` to what?", ["all", "loopback-only", "the MX hostname", "port 143"], 1, "It submits mail locally and relays outbound. It does not receive mail from other hosts."),
            mc("What does `mynetworks = 0.0.0.0/0` create?", ["a secure null client", "an open relay", "a Dovecot mailbox", "a DNS zone"], 1, "Everyone may relay. That is the misconfiguration. List your own subnets.")
        ]
    });

    L({
        id: "211.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "211",
        topicName: "Email Services",
        topicWeight: 8,
        title: "Sieve",
        weight: 2,
        back: "Postfix in 211.1 delivers the message. Sieve is the filter that runs at delivery time and files, rejects, or forwards it.",
        know: [
            "Sieve is a script the mail store runs. It is not a Postfix `header_checks` line. Dovecot is the usual engine.",
            "Tests look at headers and size. Actions: `keep`, `fileinto` a mailbox, `redirect` to another address, `reject`, `discard`, `stop`.",
            "`stop` ends the script. Later rules do not run. `discard` throws the message away quietly. `reject` tells the sender.",
            "A vacation notice is the Dovecot vacation extension, not a standard base action. Know that it is an extension.",
            "procmail is awareness only. New work is Sieve."
        ],
        cmd: [
            ["sievec script.sieve", "Compile a Sieve script, when the distro ships the tool"]
        ],
        files: [
            ["~/.dovecot.sieve", "A common per-user script name"],
            ["fileinto, redirect, reject, discard, keep, stop", "The actions to recognize"]
        ],
        traps: [
            "`discard` does not tell the sender. `reject` does. They are not interchangeable.",
            "`stop` after a `fileinto` prevents a later rule from filing the same message again.",
            "Sieve does not replace `/etc/aliases`. Aliases run in the MTA. Sieve runs at the mailbox."
        ],
        q: [
            mc("Which Sieve action stores the message in a mailbox and continues only if you do not also stop?", ["fileinto", "discard", "redirect only", "procmail"], 0, "`fileinto` files it. `keep` leaves it in the default mailbox. `discard` drops it."),
            mc("`reject` differs from `discard` because reject does what?", ["files the message", "notifies the sender that the message was refused", "forwards to root", "changes the MX"], 1, "`discard` is silent. `reject` is a refusal the sender can see."),
            mc("procmail on this objective is what?", ["the required filter language", "awareness. Sieve is the language you use", "a Postfix map type", "an IMAP daemon"], 1, "The actions and tests in the questions are Sieve.")
        ]
    });

    L({
        id: "211.3",
        cert: "lpic2",
        exam: "202-450",
        topic: "211",
        topicName: "Email Services",
        topicWeight: 8,
        title: "Dovecot IMAP and POP",
        weight: 2,
        back: "Postfix accepts the mail and Sieve can file it. Dovecot is what the user's client connects to, on IMAP or POP3, to read the mailbox.",
        know: [
            "Dovecot config is `/etc/dovecot/dovecot.conf` and files under `/etc/dovecot/conf.d/`. `doveconf` prints the running config. `doveadm` manages users and mailboxes.",
            "IMAP keeps mail on the server and supports folders. POP3 downloads it. Ports: 143 IMAP, 993 IMAPS, 110 POP3, 995 POP3S.",
            "TLS uses `ssl_cert` and `ssl_key`, the same kind of pair Apache used, pointed at Dovecot's settings. Plaintext IMAP on 143 is the one to disable on a real network.",
            "The mail location is `mail_location`, for example `maildir:~/Maildir`. The format has to match how the MTA delivers.",
            "Courier is the other IMAP/POP server, awareness only."
        ],
        cmd: [
            ["doveconf mail_location", "Where mailboxes are"],
            ["doveadm reload", "Reload Dovecot"],
            ["doveconf -n", "Non-default settings"]
        ],
        files: [
            ["/etc/dovecot/dovecot.conf", "Main config"],
            ["/etc/dovecot/conf.d/", "Split config"],
            ["ssl_cert and ssl_key", "TLS material"]
        ],
        traps: [
            "Postfix delivering to mbox while Dovecot reads Maildir shows an empty inbox. The formats must match.",
            "POP3 and IMAP are not interchangeable to the client. The port numbers are part of the question.",
            "Reloading Dovecot does not reload Postfix. They are separate services."
        ],
        q: [
            mc("Which port is IMAPS?", ["110", "143", "993", "587"], 2, "143 is IMAP, 993 is IMAPS, 110 is POP3, 995 is POP3S, 587 is mail submission."),
            fill("Type the command that prints Dovecot's current configuration.", ["doveconf"], "`doveadm` is administration of users and mailboxes."),
            mc("The MTA writes mbox and Dovecot is set to Maildir. What does the user see?", ["every message twice", "an empty mailbox, because the programs disagree on format", "only spam", "the Postfix queue"], 1, "`mail_location` has to be the same format the delivery agent uses."),
            mc("Courier appears here as what?", ["the required daemon", "another IMAP and POP server you should recognize", "a Sieve action", "a DNS record"], 1, "The configuration commands on the objective are Dovecot's.")
        ]
    });

    L({
        id: "212.1",
        cert: "lpic2",
        exam: "202-450",
        topic: "212",
        topicName: "System Security",
        topicWeight: 14,
        title: "Routing, NAT, and iptables",
        weight: 3,
        back: "LPIC-1 knew addresses and one default route. A router forwards packets between interfaces. NAT lets a private network from 109.1a share one public address.",
        know: [
            "Forwarding is `net.ipv4.ip_forward=1` in sysctl, which is `/proc/sys/net/ipv4/ip_forward`. IPv6 is `net.ipv6.conf.all.forwarding`.",
            "`iptables -t filter` has chains INPUT, OUTPUT, and FORWARD. A router uses FORWARD. INPUT is for packets aimed at the router itself.",
            "NAT is the `nat` table. `POSTROUTING` with `-j MASQUERADE` or `SNAT` rewrites the source as packets leave. `PREROUTING` with `DNAT` is port forwarding.",
            "Private IPv4 is `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. IPv6 unique local is `fc00::/7`. Link-local is `fe80::/10`.",
            "Save rules with `iptables-save` and restore with `iptables-restore`. A running table that was never saved is gone at reboot. `/etc/services` is the port-name list."
        ],
        cmd: [
            ["sysctl -w net.ipv4.ip_forward=1", "Enable IPv4 forwarding now"],
            ["iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE", "NAT out eth0"],
            ["iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT", "Allow return traffic"],
            ["iptables-save", "Print rules so they can be stored"]
        ],
        files: [
            ["/proc/sys/net/ipv4/ip_forward", "1 means forwarding is on"],
            ["/etc/sysctl.d/", "Make the forwarding setting persistent"],
            ["/etc/services", "Port names"]
        ],
        traps: [
            "MASQUERADE on the wrong output interface NATs toward the LAN instead of the internet.",
            "FORWARD policy DROP with no ESTABLISHED rule allows the request out and drops the reply, or drops both. NAT without a matching filter rule does not forward.",
            "`ip_forward` without a persistent sysctl file resets at reboot, and so does an unsaved iptables table."
        ],
        q: [
            mc("Which chain handles packets that are not destined for the router itself?", ["INPUT", "FORWARD", "POSTROUTING only", "OUTPUT"], 1, "INPUT is the router as a host. FORWARD is traffic passing through. NAT's POSTROUTING rewrites the source as it leaves."),
            fill("Type the sysctl key that turns on IPv4 packet forwarding.", ["net.ipv4.ip_forward"], "The proc file is `/proc/sys/net/ipv4/ip_forward`. Set it to 1."),
            mc("`MASQUERADE` belongs in which table and chain?", ["filter FORWARD", "nat POSTROUTING", "nat PREROUTING", "filter INPUT"], 1, "PREROUTING DNAT changes the destination, which is port forwarding. MASQUERADE changes the source on the way out."),
            mc("Which block is private IPv4?", ["172.32.0.0/12", "192.168.0.0/16", "8.8.8.0/24", "fc00::/7"], 1, "`172.16.0.0/12` stops at 172.31. `fc00::/7` is IPv6 unique local, not IPv4.")
        ]
    });

    L({
        id: "212.2",
        cert: "lpic2",
        exam: "202-450",
        topic: "212",
        topicName: "System Security",
        topicWeight: 14,
        title: "FTP servers",
        weight: 2,
        back: "A service from 212.1's firewall has to be allowed on purpose. FTP is the awkward one because the data connection is a second port.",
        know: [
            "vsftpd config is `/etc/vsftpd.conf`. Pure-FTPd is configured mostly with command-line options and a small conf file. ProFTPD is awareness.",
            "Active FTP: the server connects back to the client for data. Passive FTP: the client connects to a port the server opens. Passive works through client-side NAT. Active often does not.",
            "Anonymous upload is the risk. If you allow it, the upload directory must not be readable and executable by anonymous users in a way that lets them be fetched and executed from the same place. Separate incoming from public files.",
            "`local_enable` and `write_enable` in vsftpd control local-user login and writes. `chroot_local_user` keeps a user inside their home.",
            "FTP is cleartext. It is on the exam because the objectives still include it. Prefer the SSH file transfer you already know when you have a choice."
        ],
        cmd: [
            ["systemctl status vsftpd", "Is the daemon up"],
            ["ss -lnt", "Port 21 listening"]
        ],
        files: [
            ["/etc/vsftpd.conf", "vsftpd settings"],
            ["passive data ports", "Must be allowed through the firewall as well as port 21"]
        ],
        traps: [
            "Opening port 21 and forgetting the passive port range makes directory listings hang.",
            "Anonymous upload into a world-readable directory is how an FTP server becomes a file drop for other people.",
            "Active mode from a client behind NAT fails. That is a mode problem, not a bad password."
        ],
        q: [
            mc("Which FTP mode has the client open the data connection to the server?", ["active", "passive", "Sieve", "SNI"], 1, "Active mode has the server connect back to the client. Passive survives the client's NAT."),
            fill("Type the vsftpd configuration file.", ["/etc/vsftpd.conf"], "Pure-FTPd is more often flags. ProFTPD is the one to recognize by name."),
            mc("Why is anonymous upload into a directory that anonymous users can also list and download a problem?", ["It breaks passive mode", "Strangers can store files and other strangers can fetch them", "It disables TLS", "It rewrites fstab"], 1, "Keep the upload directory from being a public download, or do not allow anonymous upload.")
        ]
    });

    L({
        id: "212.3",
        cert: "lpic2",
        exam: "202-450",
        topic: "212",
        topicName: "System Security",
        topicWeight: 14,
        title: "SSH server",
        weight: 4,
        back: "LPIC-1 110.3a was the client: keys, known_hosts, and tunnels. This objective is `sshd` and `sshd_config`.",
        know: [
            "The server config is `/etc/ssh/sshd_config`. Reload with `systemctl reload ssh` or `sshd`. A bad config locked in by a restart can drop the only remote session. Test from a second session before you close the first.",
            "`PermitRootLogin no` or `prohibit-password` stops root password logins. `PasswordAuthentication no` forces keys. `PubkeyAuthentication yes` is the default you want. `AllowUsers` and `AllowGroups` are whitelists.",
            "Host keys in `/etc/ssh/ssh_host_*` identify the server. They are not user keys. Replacing them changes what clients have in `known_hosts`.",
            "User keys stay in `~/.ssh/authorized_keys`. The directory must not be writable by others. `sshd` ignores an authorized_keys that is too open.",
            "`MaxAuthTries`, `LoginGraceTime`, and a non-default `Port` are the hardening lines. Changing the port is not access control. `AllowUsers` is."
        ],
        cmd: [
            ["sshd -t", "Test sshd_config"],
            ["systemctl reload ssh", "Apply a tested config"],
            ["ssh-keygen -A", "Create any missing host keys"]
        ],
        files: [
            ["/etc/ssh/sshd_config", "Server configuration"],
            ["/etc/ssh/ssh_host_ed25519_key", "A host private key"],
            ["~/.ssh/authorized_keys", "User login keys"]
        ],
        traps: [
            "Editing `ssh_config` instead of `sshd_config` changes the client. The server will not notice.",
            "`PermitRootLogin prohibit-password` still allows root via keys. `no` blocks root entirely.",
            "Restarting sshd with a syntax error, and no second session, locks you out. `sshd -t` first."
        ],
        q: [
            mc("Which file configures the SSH daemon?", ["/etc/ssh/ssh_config", "/etc/ssh/sshd_config", "~/.ssh/config", "~/.ssh/known_hosts"], 1, "`ssh_config` and `~/.ssh/config` are client files."),
            fill("Type the command that checks sshd_config syntax.", ["sshd -t"], "Reload only after it returns clean."),
            mc("`PermitRootLogin prohibit-password` allows what?", ["root logins with a password", "root logins with public keys, not passwords", "no root logins at all", "every user except root"], 1, "`no` is the full block. `prohibit-password` keeps key login."),
            mc("Host keys differ from user keys because host keys do what?", ["authorize a user", "identify the server to the client", "live in authorized_keys", "set the Sieve script"], 1, "Clients store them in `known_hosts`. User public keys go in `authorized_keys`.")
        ]
    });

    L({
        id: "212.4",
        cert: "lpic2",
        exam: "202-450",
        topic: "212",
        topicName: "System Security",
        topicWeight: 14,
        title: "Security tasks and IDS",
        weight: 3,
        back: "`ss` from LPIC-1 lists listeners. `nmap` tests them from outside. fail2ban and an IDS watch for the scans that follow.",
        know: [
            "`nmap -sT host` is a TCP connect scan. `nmap -sU` is UDP. `nmap -sV` probes versions. Scanning a network you do not own is the line you do not cross. The tool is on the exam for your own hosts.",
            "`fail2ban` reads logs and inserts firewall bans. A jail has a log path, a filter, and an action. `fail2ban-client status sshd` shows bans.",
            "Intrusion detection to recognize: Snort and OpenVAS. AIDE and similar file-integrity tools are the direction later objectives move. Know Snort as a network IDS and OpenVAS as a vulnerability scanner.",
            "Advisories come from the distribution and from sources such as CERT. Applying the update is the response. Knowing the name of an advisory without installing the package does nothing.",
            "`telnet host port` is the crude check that a TCP port accepts a connection. It is not a scanner."
        ],
        cmd: [
            ["nmap -sT -p 22,80,443 server", "Connect scan of three ports"],
            ["fail2ban-client status", "Which jails are on"],
            ["fail2ban-client status sshd", "Current SSH bans"]
        ],
        files: [
            ["/etc/fail2ban/jail.local", "Local jail overrides. Do not edit jail.conf if the package will replace it"],
            ["/var/log/auth.log", "A log fail2ban's SSH jail reads on Debian"]
        ],
        traps: [
            "fail2ban does nothing if it watches the wrong log path. Debian auth is `auth.log`. Red Hat is `secure`.",
            "An IDS alert is not a fix. The fix is the package update or the firewall change.",
            "`nmap` from a random host against your server should be visible. `nmap` by you against the public internet is not a lab step."
        ],
        q: [
            mc("Which nmap option is a TCP connect scan?", ["-sU", "-sT", "-sV only", "-O only"], 1, "`-sU` is UDP. `-sV` asks what version is listening. `-sT` completes the TCP handshake."),
            fill("Type the command that shows fail2ban's sshd jail, including bans.", ["fail2ban-client status sshd"], "`status` alone lists jails."),
            mc("Snort and OpenVAS are which kinds of tools?", ["Snort is a network IDS and OpenVAS is a vulnerability scanner", "both are mail filters", "both are DHCP servers", "both replace iptables"], 0, "The objective lists them as awareness. fail2ban is the one you configure at this weight."),
            mc("fail2ban bans nobody and SSH attacks fill the log. What do you check first?", ["that the jail's logpath matches the distro's auth log", "the SOA serial", "the LUKS header", "Btrfs snapshots"], 0, "The wrong file means the filter never sees a failure.")
        ]
    });

    L({
        id: "212.5",
        cert: "lpic2",
        exam: "202-450",
        topic: "212",
        topicName: "System Security",
        topicWeight: 14,
        title: "OpenVPN",
        weight: 2,
        back: "SSH tunnels from LPIC-1 forward one port. OpenVPN builds a network interface so whole subnets can route across it. The firewall from 212.1 still has to allow the tunnel port.",
        know: [
            "Config files live in `/etc/openvpn/`. A server file and a client file share a CA. The process is `openvpn`. systemd starts `openvpn-server@name` when the file is `server/name.conf`.",
            "TUN is a routed IP tunnel. TAP is a virtual Ethernet. The exam wants you to know OpenVPN creates a virtual interface and uses certificates.",
            "The server needs a CA, a server certificate and key, and Diffie-Hellman parameters. Each client gets its own certificate. Reusing one client certificate everywhere means you cannot revoke one laptop.",
            "The VPN port, often UDP 1194, must pass the firewall. Forwarding and routes, from 212.1, are what let the tunnel reach a LAN behind the server.",
            "`ip addr` shows the tun interface when the tunnel is up. If it never appears, the daemon did not finish the handshake."
        ],
        cmd: [
            ["openvpn --config /etc/openvpn/server.conf", "Start with one config, for a test"],
            ["ip addr show tun0", "The tunnel interface"]
        ],
        files: [
            ["/etc/openvpn/", "Server and client configs, keys, and the CA"],
            ["UDP 1194", "The usual OpenVPN port to allow"]
        ],
        traps: [
            "A tunnel that comes up and cannot reach the office LAN is a routing or `ip_forward` problem, not a dead VPN.",
            "World-readable private keys in `/etc/openvpn` undo the certificates.",
            "TCP wrappers and SSH `AllowUsers` do not apply to OpenVPN. The firewall and the certificate do."
        ],
        q: [
            mc("Where do OpenVPN server configuration and keys belong?", ["/etc/openvpn", "/etc/ssh/sshd_config", "/var/named", "/etc/squid"], 0, "The daemon reads that directory. SSH keys are a different system."),
            mc("The tun interface is up and hosts behind the VPN server are still unreachable. What is missing?", ["a second Samba share", "forwarding and a route for the VPN subnet", "an MX record", "Sieve"], 1, "The tunnel is a new network. Packets still need `ip_forward` and a route, the same as 212.1."),
            fill("Type the command that shows whether tun0 exists.", ["ip addr show tun0", "ip addr"], "`ip addr` lists it when the handshake has succeeded.")
        ]
    });
})();
