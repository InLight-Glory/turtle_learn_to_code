/**
 * LPIC-3 Security, exam 303-300 (objectives version 3.0).
 * Original exam drills from the published objective list. The study book is not in docs.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "331.1a",
        obj: "331.1",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "Certificate fields and trust",
        weight: 5,
        back: "LPIC-2 used `openssl req` for a CSR and a self-signed certificate. This objective is the chain a client actually trusts.",
        know: [
            "An X.509 certificate binds a public key to a subject. The fields that matter are subject, issuer, serial, validity dates, the public key, and the issuer signature.",
            "Browsers match the hostname against the Subject Alternative Name. A Common Name alone fails modern checks.",
            "Extensions: Basic Constraints `CA:TRUE` marks a CA. Key Usage `keyCertSign` belongs on a CA. A server certificate uses `digitalSignature` and `keyEncipherment` or `keyAgreement`.",
            "The client trusts a root that is already in its trust store. The server certificate is trusted only if a chain leads from it to that root, usually through an intermediate.",
            "PEM is base64 text. DER is binary. PKCS#12 (`.p12`) bundles a key and certificates. A CSR is a request, not a certificate.",
            "Certificate Transparency is a public log of issued certificates. It does not replace the signature check."
        ],
        cmd: [
            ["openssl x509 -in server.pem -noout -text", "Print fields and extensions"],
            ["openssl verify -CAfile ca.pem server.pem", "Check the chain"],
            ["openssl x509 -in server.pem -noout -ext subjectAltName", "Show the names clients match"]
        ],
        files: [
            ["server.pem", "The leaf certificate, PEM"],
            ["ca.pem", "The root or the bundle the client trusts"]
        ],
        traps: [
            "A CSR is not installed as `SSLCertificateFile`. The CA returns a certificate.",
            "`CA:TRUE` on a server certificate is a mistake. That bit belongs on a CA.",
            "The client does not trust a certificate because the name looks right. The issuer chain has to land on a trusted root."
        ],
        q: [
            mc("Which extension carries the hostnames a browser will accept?", ["Subject Alternative Name", "Basic Constraints", "Key Usage keyCertSign", "the serial number"], 0, "SAN is the name check. Basic Constraints says whether this certificate is a CA."),
            mc("PEM, DER, and PKCS#12 differ as what?", ["signature algorithms", "encodings and bundles of the same certificate material", "TLS versions", "DNS record types"], 1, "PEM is text, DER is binary, PKCS#12 packages key and certificates together."),
            fill("Type the Basic Constraints flag that marks a certificate as a CA.", ["CA:TRUE", "CA:true"], "Without it, the certificate cannot sign other certificates."),
            mc("Certificate Transparency adds what to the picture?", ["a public log of issued certificates", "the private key of the root", "a replacement for the signature", "the TLS session key"], 0, "The log makes mis-issued certificates visible. The signature is still what the client checks.")
        ]
    });

    L({
        id: "331.1b",
        obj: "331.1",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "Run a certificate authority",
        weight: 5,
        back: "A chain ends at a root. This part is how you create that root, sign a request, and take a certificate back.",
        know: [
            "A private CA keeps `cakey.pem`, `cacert.pem`, `index.txt`, and `serial`. `openssl req -new -x509` makes a self-signed root. `openssl ca` or `openssl x509 -req` signs a CSR.",
            "Revocation writes the serial into the CA database. `openssl ca -gencrl` publishes a CRL. OCSP answers one serial at a time: `openssl ocsp -issuer ca.pem -cert server.pem -url ...`.",
            "The CA private key signs every certificate you will ever trust from this CA. Keep it offline. A stolen root is a stolen trust anchor.",
            "Let's Encrypt uses ACME. HTTP-01 serves a file under `/.well-known/acme-challenge/`. DNS-01 writes a TXT record and is the method that can issue a wildcard. `certbot` is the usual client.",
            "CFSSL is another CA toolkit. The exam only expects you to know it exists and that it issues certificates the same way: key, CSR, signature."
        ],
        cmd: [
            ["openssl req -new -x509 -key cakey.pem -out cacert.pem", "Self-signed root"],
            ["openssl ca -in server.csr -out server.pem", "Sign a request"],
            ["openssl ca -revoke server.pem", "Mark a serial revoked"],
            ["openssl ca -gencrl -out crl.pem", "Publish the CRL"],
            ["certbot certonly --webroot -w /var/www -d example.com", "ACME HTTP-01"]
        ],
        files: [
            ["openssl.cnf", "CA policy, paths, and extensions"],
            ["index.txt", "Issued and revoked serials"],
            ["serial", "Next serial number"]
        ],
        traps: [
            "OCSP and a CRL answer the same question, revocation, by different transports. A missing CRL URL does not mean the certificate is valid forever.",
            "HTTP-01 cannot issue a wildcard. DNS-01 can.",
            "Losing the LUKS-style idea applies here too: if you destroy the only copy of the CA key, you cannot sign or renew. Back it up offline."
        ],
        q: [
            mc("Which ACME challenge can issue a wildcard?", ["HTTP-01", "DNS-01", "a CRL", "OCSP stapling"], 1, "A wildcard is proved by a DNS TXT record. HTTP-01 only proves control of one hostname's web server."),
            fill("Type the openssl subcommand that produces a CRL from the CA database.", ["ca -gencrl", "openssl ca -gencrl"], "`openssl ca -revoke` changes the database. `-gencrl` publishes it."),
            mc("What does `index.txt` track?", ["TLS session keys", "issued and revoked certificate serials", "DNSSEC keys", "Apache virtual hosts"], 1, "The CA database is the source for the CRL. The serial file is only the next number."),
            mc("certbot and CFSSL are both what?", ["packet filters", "tools that obtain or issue certificates", "host intrusion scanners", "VPN daemons"], 1, "certbot speaks ACME to a public CA. CFSSL is a CA toolkit. Neither one is the TLS library itself.")
        ]
    });

    L({
        id: "331.2",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "Apache TLS",
        weight: 4,
        back: "You can now mint a certificate. Apache is where that certificate is presented, and where a client certificate is demanded.",
        know: [
            "TLS 1.2 and 1.3 are the versions you leave on. SSLv2, SSLv3, TLS 1.0, and TLS 1.1 are off. The exam does not ask you to memorize cipher suite strings.",
            "`SSLCertificateFile` is the leaf. `SSLCertificateKeyFile` is the private key. The chain of intermediates is `SSLCertificateChainFile`, or concatenated into the certificate file on Apache 2.4.8 and later.",
            "SNI lets one address serve many names. The client sends the name in the handshake. The first virtual host is the answer when the client sends no name.",
            "HSTS is the response header `Strict-Transport-Security`. After the browser sees it, that name stays on HTTPS. `includeSubDomains` covers every name under it.",
            "Client certificates: `SSLVerifyClient require` and `SSLCACertificateFile` pointing at the CA that signed the users. OCSP stapling is `SSLUseStapling on` plus `SSLStaplingCache`.",
            "`openssl s_client -connect host:443 -servername name` is the test client. `openssl s_server` is a throwaway TLS listener."
        ],
        cmd: [
            ["openssl s_client -connect host:443 -servername host", "See the certificate the server sends"],
            ["openssl s_client -connect host:443 -status", "Check OCSP stapling"]
        ],
        files: [
            ["httpd.conf", "SSLEngine, certificate paths, protocol, and HSTS"],
            ["SSLCertificateFile", "Leaf certificate"],
            ["SSLCertificateKeyFile", "Matching private key"],
            ["SSLCACertificateFile", "CA used to verify client certificates"]
        ],
        traps: [
            "The private key and the certificate must be a pair. A CSR will not work as `SSLCertificateFile`.",
            "SNI failure looks like the default virtual host's certificate. The name was missing or unmatched.",
            "`SSLVerifyClient require` without the client CA file rejects every user, including legitimate ones."
        ],
        q: [
            mc("Which directive points at the private key?", ["SSLCertificateFile", "SSLCertificateKeyFile", "SSLCACertificateFile", "SSLStaplingCache"], 1, "The certificate file is public. The key file is the secret that matches it."),
            mc("HSTS is sent as what?", ["a DNS TLSA record", "the Strict-Transport-Security response header", "a CRL", "an SSH certificate"], 1, "The browser stores it and refuses plain HTTP for that name until max-age ends."),
            fill("Type the openssl client command's option that sends the name for SNI. The command starts with openssl s_client.", ["-servername", "openssl s_client -servername"], "Without `-servername` you get the default virtual host."),
            mc("OCSP stapling means the server does what?", ["asks the client to sign a CSR", "attaches a fresh OCSP response to the handshake", "disables TLS 1.3", "replaces the CA"], 1, "`SSLUseStapling` lets the client skip its own OCSP lookup. You still need a cache for the responses.")
        ]
    });

    L({
        id: "331.3",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "LUKS and eCryptfs",
        weight: 3,
        back: "A certificate protects a name on the network. This objective protects bytes on disk, either a whole block device or a directory.",
        know: [
            "dm-crypt with LUKS encrypts a block device. The passphrase unwraps a master key stored in the LUKS header. The passphrase is not the key that encrypts the sectors.",
            "`cryptsetup luksFormat` creates the header. `luksOpen` maps a device name under `/dev/mapper`. `luksClose` removes the map. `/etc/crypttab` opens it at boot. `cryptmount` is the helper that reads that file.",
            "Back up the header with `cryptsetup luksHeaderBackup`. A destroyed header makes the disk unreadable even when you still know the passphrase.",
            "Plain dm-crypt has no LUKS header. LUKS2 adds a stronger header and Argon2. Both are awareness items. The scored commands are LUKS1-style `cryptsetup`.",
            "eCryptfs encrypts files, not the block device. `ecryptfs-migrate-home` and `pam_ecryptfs` unwrap a home directory at login. `mount.ecryptfs` mounts it by hand.",
            "Clevis is the conceptual unlock helper. A Tang PIN unlocks the disk when a network server answers. A TPM2 PIN unlocks it on that machine. This is Network Bound Disk Encryption, not a second copy of the data."
        ],
        cmd: [
            ["cryptsetup luksFormat /dev/sdb1", "Create a LUKS header"],
            ["cryptsetup luksOpen /dev/sdb1 secret", "Map /dev/mapper/secret"],
            ["cryptsetup luksHeaderBackup /dev/sdb1 --header-backup-file header.bak", "Save the header"],
            ["ecryptfs-migrate-home -u ada", "Encrypt an existing home directory"]
        ],
        files: [
            ["/etc/crypttab", "Boot-time mapping of LUKS devices"],
            ["pam_ecryptfs.so", "Unwraps an eCryptfs home at login"]
        ],
        traps: [
            "Formatting the wrong device destroys it. `luksFormat` is not a mount.",
            "eCryptfs and LUKS solve different layers. You do not `cryptsetup` a home directory, and you do not `mount.ecryptfs` a raw disk you wanted as one block device.",
            "Clevis does not remove the need for a passphrase slot. It is another way to unwrap the same master key."
        ],
        q: [
            mc("The LUKS passphrase unwraps what?", ["the TLS session key", "a master key stored in the header", "the DNSSEC ZSK", "the Apache certificate"], 1, "Sectors are encrypted with the master key. The passphrase only decrypts that key."),
            fill("Type the cryptsetup subcommand that creates the encrypted header on a device.", ["luksFormat", "cryptsetup luksFormat"], "`luksOpen` comes after the header exists."),
            mc("Which file opens a LUKS device during boot?", ["/etc/crypttab", "/etc/fstab only", "/etc/shadow", "httpd.conf"], 0, "`fstab` mounts the mapped name. `crypttab` creates that name from the locked device."),
            mc("eCryptfs is aimed at what?", ["a single block device", "individual files, often a home directory", "a VPN tunnel", "a DNS zone"], 1, "It is stacked encryption. PAM can mount it when the user logs in.")
        ]
    });

    L({
        id: "331.4a",
        obj: "331.4",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "DNSSEC records",
        weight: 5,
        back: "LPIC-2 DNS was zones, records, and a recursive resolver. DNSSEC adds a signature chain from the root down to those records.",
        know: [
            "An authoritative server answers for a zone it holds. A recursive resolver looks the name up for a client. DNSSEC does not change that split.",
            "The zone signing key (ZSK) signs the records. The key signing key (KSK) signs the DNSKEY set. DNSKEY flag 256 is a ZSK. Flag 257 is a KSK.",
            "RRSIG is the signature. DNSKEY is the public key. The parent zone holds a DS record that fingerprints the child's KSK. That is the link in the chain.",
            "NSEC proves a name is absent by pointing at the next name, which also lets someone walk the zone. NSEC3 hashes the names. NSEC3PARAM stores the hash parameters.",
            "CAA tells CAs which authority may issue for the name. TLSA (DANE) publishes the certificate or its CA. DANE is forgeable unless DNSSEC is valid.",
            "The trust anchor is the root's KSK, already known to the validator. Validation walks DS, DNSKEY, RRSIG down to the answer."
        ],
        cmd: [
            ["dig +dnssec example.com DNSKEY", "Show keys and signatures"],
            ["dig example.com DS", "The parent fingerprint of the KSK"],
            ["dig example.com CAA", "Which CAs may issue"],
            ["dig _443._tcp.example.com TLSA", "DANE pin"]
        ],
        files: [
            ["DNSKEY", "Public ZSK and KSK"],
            ["DS", "Parent pointer at the child KSK"],
            ["RRSIG", "Signature over a record set"]
        ],
        traps: [
            "NSEC is a denial of existence, not a signature. RRSIG is the signature.",
            "A TLSA record without a valid DNSSEC chain can be spoofed like any other DNS data.",
            "The DS record lives in the parent. Putting it only in the child does not link the chain."
        ],
        q: [
            mc("Which DNSKEY flag is the KSK?", ["256", "257", "53", "443"], 1, "256 is the ZSK that signs records. 257 is the KSK that signs the key set."),
            mc("Where is the DS record published?", ["in the child zone only", "in the parent zone", "in the TLS certificate", "in /etc/crypttab"], 1, "The parent vouches for the child's KSK. That is the delegation of trust."),
            fill("Type the record that is a signature over a set of DNS records.", ["RRSIG"], "DNSKEY holds the public key. DS is the parent's fingerprint."),
            mc("NSEC3 exists so that what is harder?", ["issuing a certificate", "walking every name in the zone", "opening a LUKS device", "stapling OCSP"], 1, "NSEC lists the next real name. NSEC3 lists a hash instead.")
        ]
    });

    L({
        id: "331.4b",
        obj: "331.4",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "331",
        topicName: "Cryptography",
        topicWeight: 17,
        title: "Sign and validate with BIND",
        weight: 5,
        back: "The records from the last lesson have to be generated, rolled, and checked. BIND 9.7 and later is the implementation on this exam.",
        know: [
            "`dnssec-keygen` makes a KSK or a ZSK. `dnssec-signzone` signs the zone file. `dnssec-dsfromkey` prints the DS record you hand the parent. `dnssec-settime` schedules when a key is published and retired.",
            "A ZSK rollover is usually pre-publish: add the new key, sign with both, then retire the old one. A KSK rollover must update the parent's DS before the old KSK disappears.",
            "A recursive resolver validates with `dnssec-validation auto;` and the root trust anchor. `delv` checks the chain. `dig +dnssec` shows the records and does not replace `delv`.",
            "`rndc reload`, `rndc sign`, and `rndc loadkeys` are the control commands. `named.conf` holds the zone, the keys, and the validation setting.",
            "TSIG is a shared secret on a transfer or an update. It is not DNSSEC. DNSSEC authenticates data to the world. TSIG authenticates one transaction between two servers.",
            "DNS over TLS and DNS over HTTPS encrypt the path from client to resolver. They do not sign the records. Multicast DNS (`.local`) is link-local and is not this signed tree."
        ],
        cmd: [
            ["dnssec-keygen -a ECDSAP256SHA256 -n ZONE example.com", "Make a zone key"],
            ["dnssec-signzone -o example.com zonefile", "Write the signed zone"],
            ["dnssec-dsfromkey Kexample.com.+008+12345.key", "DS record for the parent"],
            ["delv example.com @127.0.0.1", "Validate the chain"],
            ["rndc reload", "Pick up the signed zone"]
        ],
        files: [
            ["named.conf", "Zones, TSIG keys, dnssec-validation"],
            ["/etc/bind/", "Zone files and key files on many systems"]
        ],
        traps: [
            "Removing a KSK before the parent publishes the new DS breaks validation for everyone.",
            "TSIG will not make a recursive validator trust unsigned data. It only authenticates the server-to-server message.",
            "DoH and DoT are transport. A resolver can speak DoT and still serve unsigned, forgeable answers if DNSSEC validation is off."
        ],
        q: [
            mc("Which tool prints the DS record you send to the parent?", ["delv", "dnssec-dsfromkey", "rndc reload", "certbot"], 1, "`dnssec-signzone` signs. `dnssec-dsfromkey` is the fingerprint the parent must publish."),
            fill("Type the named.conf option that makes a recursive resolver validate DNSSEC. The value is auto.", ["dnssec-validation auto"], "auto uses the root trust anchor. off serves answers without checking them."),
            mc("TSIG is used for what?", ["signing every public record in the zone", "authenticating a transfer or update with a shared secret", "stapling OCSP", "encrypting a disk"], 1, "DNSSEC is the public signature chain. TSIG is a private key between two servers."),
            mc("DoT and DoH change what?", ["the path between client and resolver", "the DS record in the parent", "the LUKS header", "the Apache cipher list"], 0, "They hide the query on the wire. DNSSEC is still what proves the answer.")
        ]
    });

    L({
        id: "332.1a",
        obj: "332.1",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "332",
        topicName: "Host Security",
        topicWeight: 13,
        title: "Boot and memory hardening",
        weight: 5,
        back: "LPIC-1 GRUB and LPIC-2 service management are the surface. This objective is how you stop an unattended boot and how you keep memory attacks expensive.",
        know: [
            "GRUB 2 locks the menu with `set superusers` and `password_pbkdf2`. `grub-mkpasswd-pbkdf2` makes the hash. An unlocked menu can boot `init=/bin/bash` and skip the login.",
            "Disable what you do not need: `systemctl disable --now unit`. A listening unused service is an extra attack surface.",
            "ASLR is `kernel.randomize_va_space`. 2 is full randomization. 0 turns it off. Set it in `/etc/sysctl.conf` or a file under `/etc/sysctl.d/`.",
            "DEP is the no-execute bit. Exec-Shield is the older Red Hat name for related protections. Both exist so that data pages are not executed.",
            "Meltdown and Spectre status is under `/sys/devices/system/cpu/vulnerabilities/`. Mitigations cost speed. Turning them off is a choice you can name, not the default on a shared machine.",
            "USBGuard allows or blocks devices in `/etc/usbguard/rules.conf`. A new keyboard or storage device does nothing until a rule matches. polkit is the privilege broker in front of system services. Know that it exists."
        ],
        cmd: [
            ["grub-mkpasswd-pbkdf2", "Hash a GRUB password"],
            ["sysctl kernel.randomize_va_space", "Read the ASLR setting"],
            ["systemctl disable --now avahi-daemon", "Stop and disable an unused service"],
            ["usbguard list-devices", "See what USBGuard is willing to allow"]
        ],
        files: [
            ["/etc/grub.d/", "Where the password line is generated from"],
            ["/etc/sysctl.conf", "ASLR and other kernel tunables"],
            ["/etc/usbguard/rules.conf", "USB allow and block rules"],
            ["/sys/devices/system/cpu/vulnerabilities/", "Meltdown and Spectre status"]
        ],
        traps: [
            "`systemctl stop` lasts until the next boot. `disable --now` stops it and keeps it from coming back.",
            "ASLR 0 is a debugging setting. It is not a hardening setting.",
            "A GRUB password in the menu file as clear text is not `password_pbkdf2`."
        ],
        q: [
            mc("`kernel.randomize_va_space = 2` means what?", ["ASLR is fully on", "USB is blocked", "SELinux is enforcing", "the disk is LUKS"], 0, "0 disables ASLR. 2 is the normal hardened value."),
            fill("Type the command that generates a PBKDF2 hash for a GRUB password.", ["grub-mkpasswd-pbkdf2"], "The hash goes into `password_pbkdf2`, next to `set superusers`."),
            mc("USBGuard rules live in which file?", ["/etc/usbguard/rules.conf", "/etc/crypttab", "/etc/selinux/config", "named.conf"], 0, "The daemon config is `usbguard-daemon.conf`. The allow and block lines are `rules.conf`."),
            mc("Meltdown and Spectre status is read from where?", ["/proc/cpuinfo flags only", "/sys/devices/system/cpu/vulnerabilities/", "DNSKEY", "audit.rules"], 1, "`/proc/cpuinfo` shows vmx or svm. The vulnerability files say whether the mitigation is on.")
        ]
    });

    L({
        id: "332.1b",
        obj: "332.1",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "332",
        topicName: "Host Security",
        topicWeight: 13,
        title: "Capabilities, systemd, SSH certificates",
        weight: 5,
        back: "ASLR and a locked bootloader protect the machine as a whole. This part takes privileges away from one process.",
        know: [
            "Capabilities split root. `getcap` and `setcap` attach them to a file. `capsh` prints what the shell holds. A service should keep only the capabilities it uses.",
            "In a unit, `CapabilityBoundingSet=` is the ceiling and `AmbientCapabilities=` is what the process starts with. `NoNewPrivileges=yes` stops it gaining more.",
            "Sandbox directives: `ProtectSystem=strict`, `ProtectHome=yes`, `PrivateTmp=yes`, `PrivateDevices=yes`, `PrivateNetwork=yes`, `SystemCallFilter=`, `InaccessiblePaths=`.",
            "An SSH certificate is a public key signed by an SSH CA. `ssh-keygen -s ca -I id -n user user.pub` signs a user key. Add `-h` and a hostname principal for a host key.",
            "`TrustedUserCAKeys` tells sshd which CA may sign user keys. `HostCertificate` points at the host certificate. Keys still live in `/etc/ssh/` and `~/.ssh/`.",
            "`chroot` changes what `/` means for a process. It is not a security boundary once the process is root, and the jail needs its own libraries or the program will not start."
        ],
        cmd: [
            ["getcap /usr/bin/ping", "File capabilities"],
            ["capsh --print", "Capabilities of this process"],
            ["ssh-keygen -s ca -I ada -n ada ada.pub", "Sign a user key with the SSH CA"],
            ["ssh-keygen -s ca -I web -h -n web.example.com ssh_host_ed25519_key.pub", "Sign a host key"]
        ],
        files: [
            ["/etc/ssh/sshd_config", "TrustedUserCAKeys and HostCertificate"],
            ["~/.ssh/", "User keys and the user certificate next to them"],
            ["unit file", "CapabilityBoundingSet, PrivateTmp, SystemCallFilter"]
        ],
        traps: [
            "A user certificate uses principals that are usernames. A host certificate uses `-h` and principals that are hostnames. Swapping them will not authenticate.",
            "`chroot` as root can still mount disks and escape. Drop privileges inside the jail.",
            "`setcap` on a binary is sticky. `CapabilityBoundingSet=` on a unit is how you limit a service without changing the binary."
        ],
        q: [
            mc("Which ssh-keygen flag marks a host certificate?", ["-h", "-n only", "-x509", "-CA"], 0, "`-s` names the CA. `-h` makes it a host certificate. `-n` is the principal list."),
            fill("Type the sshd_config keyword that names the CA allowed to sign user keys.", ["TrustedUserCAKeys"], "`HostCertificate` is the host's own certificate, not the user CA."),
            mc("`PrivateTmp=yes` gives the service what?", ["a private copy of /tmp", "a LUKS header", "root capabilities", "an SSH CA"], 0, "It cannot see the host's /tmp. `PrivateNetwork=yes` takes the network away. `PrivateDevices=yes` takes physical devices away."),
            mc("chroot fails as a security boundary when?", ["the process still runs as root", "ASLR is on", "the disk is qcow2", "DNSSEC validates"], 0, "Root inside a chroot can still escape. Drop to an unprivileged user after the chroot.")
        ]
    });

    L({
        id: "332.2a",
        obj: "332.2",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "332",
        topicName: "Host Security",
        topicWeight: 13,
        title: "Linux Audit",
        weight: 5,
        back: "Hardening reduces what a process can do. Audit records what it did anyway, so you can see a change to `/etc/passwd` or a failed access.",
        know: [
            "`auditd` writes the log. `auditctl` loads rules now. Files in `/etc/audit/rules.d/` become the persistent rules. `auditd.conf` sets the log path, the format, and what happens when the disk is full.",
            "A watch is `auditctl -w /etc/passwd -p wa -k identity`. `-p` permissions are r, w, x, a. `-k` is the key you search for later.",
            "`ausearch -k identity` finds those events. `aureport` summarizes. The raw log is not the thing you read by hand.",
            "`pam_tty_audit.so` records what was typed on a terminal for selected users. Treat that log as secret. It contains passwords people typed.",
            "A rule that is only in the running kernel disappears at reboot. The copy under `rules.d` is the one that comes back."
        ],
        cmd: [
            ["auditctl -w /etc/passwd -p wa -k identity", "Watch writes to passwd"],
            ["ausearch -k identity", "Find those events"],
            ["aureport -au", "Authentication summary"],
            ["auditctl -l", "Rules loaded right now"]
        ],
        files: [
            ["/etc/audit/auditd.conf", "Daemon log and disk-full behavior"],
            ["/etc/audit/rules.d/", "Persistent rules"],
            ["pam_tty_audit.so", "TTY input recording"]
        ],
        traps: [
            "`auditctl` is not persistent. Reboot without a rules file and the watches are gone.",
            "TTY audit logs keystrokes. Do not ship that file to a general log host without thinking about passwords.",
            "`ausearch` without `-k` or a time filter dumps more than the question asked for. The key is how you group a watch."
        ],
        q: [
            mc("Which command loads a watch into the running kernel?", ["ausearch", "auditctl", "aureport", "aide --check"], 1, "`ausearch` searches and `aureport` summarizes. `auditctl` is what loads the rule."),
            fill("Type the auditctl option that attaches a search key to a watch.", ["-k", "-k identity"], "`-w` is the path. `-p` is the permission mask. `-k` is the key."),
            mc("`pam_tty_audit.so` records what?", ["DNSSEC validations", "terminal input for selected users", "USB devices", "LUKS headers"], 1, "It is a keystroke log. Protect the output."),
            mc("Persistent audit rules belong in?", ["/etc/audit/rules.d/", "/etc/crypttab", "httpd.conf", "~/.ssh/"], 0, "`auditctl -l` shows the live set. The directory is what survives a reboot.")
        ]
    });

    L({
        id: "332.2b",
        obj: "332.2",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "332",
        topicName: "Host Security",
        topicWeight: 13,
        title: "Integrity scanners",
        weight: 5,
        back: "Audit tells you an event happened. These tools tell you whether files on disk still match what you installed.",
        know: [
            "`rpm -V package` and `dpkg --verify` compare installed files with the package database. A changed binary that the package manager did not write is the signal.",
            "AIDE builds a database of hashes and attributes. `aide --init` creates it. You move the new database into place, store a copy where the host cannot rewrite it, then `aide --check`. Rules live in `/etc/aide/aide.conf`.",
            "If the attacker can edit the AIDE database on the same disk, the check still passes. The database has to live offline or on another machine.",
            "`rkhunter --check` looks for known rootkit traces. `rkhunter --update` refreshes its data. `/etc/rkhunter.conf` holds the policy. `chkrootkit` is the other scanner the objective names.",
            "Linux Malware Detect is `maldet`, configured in `conf.maldet`. Schedule `aide`, `rkhunter`, and `maldet` from cron or a timer.",
            "OpenSCAP checks a machine against a security policy. It is not a rootkit scanner. Know the name and that it is a compliance scan."
        ],
        cmd: [
            ["rpm -V openssh-server", "Compare files with the RPM database"],
            ["dpkg --verify", "The Debian equivalent"],
            ["aide --init", "Build the AIDE database"],
            ["aide --check", "Compare the disk with that database"],
            ["rkhunter --check", "Rootkit scan"],
            ["maldet -a /home", "Malware scan of a tree"]
        ],
        files: [
            ["/etc/aide/aide.conf", "What AIDE hashes and ignores"],
            ["/etc/rkhunter.conf", "rkhunter policy"],
            ["conf.maldet", "Linux Malware Detect settings"]
        ],
        traps: [
            "`aide --init` does not start monitoring. You have to install the new database before `--check` has anything to compare.",
            "A package update changes files on purpose. Update the AIDE database after a planned upgrade or every update looks like an intrusion.",
            "OpenSCAP and rkhunter answer different questions. A policy failure is not a rootkit hit."
        ],
        q: [
            mc("Which command compares installed files with the RPM database?", ["rpm -V", "aide --init", "ausearch -k", "cryptsetup luksOpen"], 0, "`rpm -V` uses the package database. AIDE uses the database you built yourself."),
            fill("Type the AIDE command that builds a new database.", ["aide --init", "--init"], "`aide --check` compares. `--init` creates."),
            mc("Why keep the AIDE database off the same host?", ["so DNSSEC can sign it", "so an attacker who owns the host cannot update the baseline", "so GRUB will boot", "so USBGuard allows the keyboard"], 1, "A baseline the attacker can rewrite will still match the files they changed."),
            mc("OpenSCAP is best described as what?", ["a policy compliance scanner", "a LUKS header backup", "an SSH CA", "a DNS resolver"], 0, "The objective lists it as awareness next to the rootkit and malware tools. It checks a benchmark, not a signature of a rootkit.")
        ]
    });

    L({
        id: "332.3",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "332",
        topicName: "Host Security",
        topicWeight: 13,
        title: "ulimit and cgroups",
        weight: 3,
        back: "Capabilities decide what a process may do. Limits decide how much CPU, memory, and how many processes it may consume.",
        know: [
            "`ulimit -a` shows the shell limits. `/etc/security/limits.conf` sets them at login through `pam_limits.so`. A soft limit is the current ceiling. A hard limit is as high as the user may raise the soft limit.",
            "The domain in limits.conf is a user, `@group`, or `*`. The items you will see are `nofile`, `nproc`, and `core`.",
            "cgroups are the kernel limit. Version 2 is mounted at `/sys/fs/cgroup`. Controllers include cpu, memory, io, and pids. `/proc/cgroups` lists controllers.",
            "systemd puts services in `system.slice` and user sessions in `user.slice`. A scope is a transient group. A service is the unit you already write.",
            "Inside a unit, `CPUQuota=`, `MemoryMax=`, and `TasksMax=` are the limits. `systemd-cgls` draws the tree. `systemd-cgtop` shows who is spending the budget.",
            "cgmanager and the libcgroup tools are the older way to poke cgroups by hand. On a systemd host the unit directives are the scored path."
        ],
        cmd: [
            ["ulimit -a", "Limits of this shell"],
            ["systemd-cgls", "The cgroup tree"],
            ["systemd-cgtop", "Which slice is using CPU and memory"]
        ],
        files: [
            ["/etc/security/limits.conf", "Login limits, via pam_limits"],
            ["/sys/fs/cgroup/", "The live cgroup hierarchy"],
            ["/proc/cgroups", "Which controllers exist"]
        ],
        traps: [
            "A hard limit is not the one in force. The soft limit is. The user can raise soft only up to hard.",
            "`ulimit` in a shell does not limit a systemd service. The unit needs `MemoryMax=` or `TasksMax=`.",
            "Hitting `TasksMax` looks like a fork failure, not like a disk full."
        ],
        q: [
            mc("In limits.conf, the hard value is what?", ["the limit in force right now", "the highest the user may raise the soft limit", "a cgroup controller", "a SELinux boolean"], 1, "The soft limit is current. The hard limit is the ceiling."),
            fill("Type the PAM module that applies /etc/security/limits.conf.", ["pam_limits.so", "pam_limits"], "Without it, the file is never read at login."),
            mc("`MemoryMax=` belongs in what?", ["a systemd unit", "named.conf", "a DNSKEY record", "SSLCertificateFile"], 0, "It is a cgroup limit expressed as a unit setting. `systemd-cgtop` shows the result."),
            mc("systemd-cgls shows what?", ["the cgroup tree", "revoked certificate serials", "USB allow rules", "open TCP ports"], 0, "`systemd-cgtop` is the usage view. `systemd-cgls` is the tree.")
        ]
    });

    L({
        id: "333.1",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "333",
        topicName: "Access Control",
        topicWeight: 8,
        title: "Permissions, ACLs, xattrs",
        weight: 3,
        back: "LPIC-1 mode bits are still the base. This objective adds named users on a file, and the attributes that are not mode bits.",
        know: [
            "Owner, group, and other are discretionary: the owner can change them. setuid runs as the owner. setgid on a directory makes new files inherit the directory group. The sticky bit on a directory limits delete to the owner.",
            "`setfacl -m u:ada:rw file` grants ada access the mode bits did not. `getfacl` shows it. A default ACL (`setfacl -d`) is copied onto new files in a directory.",
            "The ACL mask is the most named users and groups may have. A permission can be in the entry and still be cut by the mask.",
            "`getfattr` and `setfattr` read extended attributes. Classes you should recognize: `user`, `system`, `trusted`, and `security`. SELinux labels live in the security class.",
            "An ACL is still DAC. The owner can take it off. Mandatory access control, next lesson, does not ask the owner."
        ],
        cmd: [
            ["getfacl file", "Show ACL entries"],
            ["setfacl -m u:ada:rw file", "Grant ada read and write"],
            ["setfacl -d -m g:staff:rx dir", "Default ACL for new files"],
            ["getfattr -d file", "List extended attributes"],
            ["setfattr -n user.comment -v draft file", "Set a user attribute"]
        ],
        files: [
            ["ACL mask", "Ceiling on named user and group entries"],
            ["security.selinux", "The SELinux label, stored as an xattr"]
        ],
        traps: [
            "setgid on a directory inherits the group. setuid on a directory is not how you inherit the owner on Linux.",
            "A default ACL does nothing to files already in the directory.",
            "`chmod` can shrink the ACL mask. The named entry is still there, but the effective rights drop."
        ],
        q: [
            mc("setgid on a directory causes what?", ["new files take the directory's group", "the directory is encrypted", "new files are setuid root", "the ACL mask is removed"], 0, "That is the inheritance bit. The sticky bit is the one that restricts delete."),
            fill("Type the command that grants user ada read and write on a file.", ["setfacl -m u:ada:rw file", "setfacl -m u:ada:rw"], "`getfacl` only displays. `-m` modifies."),
            mc("The ACL mask limits whom?", ["only the file owner", "named users and named groups", "the SELinux policy", "root's capabilities"], 1, "The owner and other entries are not cut by the mask. Named entries are."),
            mc("Which xattr class holds a SELinux label?", ["user", "security", "trusted only", "system.dns"], 1, "`security.selinux` is the label. `user.*` is for arbitrary comments and is not a policy.")
        ]
    });

    L({
        id: "333.2a",
        obj: "333.2",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "333",
        topicName: "Access Control",
        topicWeight: 8,
        title: "SELinux modes and booleans",
        weight: 5,
        back: "ACLs still let the owner rewrite the rules. SELinux is mandatory: the policy decides, and the owner does not get a vote.",
        know: [
            "A context is `user:role:type:level`. Type enforcement is the part you use. A process runs in a domain, which is a type. It may touch files of the types the policy lists.",
            "Modes: enforcing blocks and logs, permissive logs only, disabled is off. `getenforce` prints the mode. `setenforce 1` or `0` changes it until reboot.",
            "The boot mode is `SELINUX=` in `/etc/selinux/config`. `sestatus` shows the mode, the policy name, and whether the policy is loaded.",
            "`getsebool` and `setsebool` flip policy switches. `setsebool -P` writes the change so it survives reboot. Without `-P` it is gone next boot. `togglesebool` flips the current value.",
            "`selinuxenabled` returns success when SELinux is on. `seinfo` describes the policy. `apol` and `seaudit` are the analysis tools the objective names."
        ],
        cmd: [
            ["getenforce", "enforcing, permissive, or disabled"],
            ["setenforce 0", "Permissive until reboot"],
            ["sestatus", "Mode, policy, and mount"],
            ["getsebool -a", "All booleans"],
            ["setsebool -P httpd_can_network_connect on", "A boolean that persists"]
        ],
        files: [
            ["/etc/selinux/config", "SELINUX= and SELINUXTYPE= for the next boot"],
            ["/etc/selinux/", "The policy store"]
        ],
        traps: [
            "`setenforce 0` is not a permanent disable. The config file is.",
            "`setsebool` without `-P` looks fixed until you reboot.",
            "Permissive still logs denials. It is how you find what enforcing would have blocked. It is not the same as disabled."
        ],
        q: [
            mc("Which mode blocks violations?", ["permissive", "enforcing", "disabled", "DAC"], 1, "Permissive only logs. Disabled does not load the policy."),
            fill("Type the setsebool option that makes a boolean survive reboot.", ["-P", "setsebool -P"], "Without `-P` the flip is runtime only."),
            mc("A SELinux domain is what?", ["a process type", "a LUKS slot", "an ACL mask", "a DNSKEY flag"], 0, "Type enforcement puts the process in a domain and the file in a type, then the policy says which pairs are allowed."),
            mc("The mode after the next boot is set in?", ["/etc/selinux/config", "limits.conf", "audit.rules", "SSLCertificateFile"], 0, "`setenforce` is now. `SELINUX=enforcing` in the config is the boot setting.")
        ]
    });

    L({
        id: "333.2b",
        obj: "333.2",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "333",
        topicName: "Access Control",
        topicWeight: 8,
        title: "SELinux contexts and other MAC",
        weight: 5,
        back: "A boolean is a switch the policy already has. A wrong file label needs a context change, and that change has to survive a relabel.",
        know: [
            "`chcon -t httpd_sys_content_t file` changes the label now. A relabel wipes it. The persistent form is `semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'` and then `restorecon -R /web`.",
            "`restorecon` applies the file-context database. `fixfiles` and `setfiles` relabel a tree or a whole filesystem. `newrole` and `runcon` start a process in a chosen context.",
            "A denial lands in the audit log. `audit2why` explains it. `audit2allow` prints a rule that would permit it. Read the denial before you allow it. Allowing every denial turns the policy off one line at a time.",
            "AppArmor is path-based MAC. A profile names the files a program may touch. Complain logs, enforce blocks. The exam wants that difference, not an AppArmor profile you write.",
            "Smack is a simpler label-based MAC. Awareness only: you will not configure it on this exam.",
            "SELinux is label-based. AppArmor is path-based. Both are mandatory. Neither one replaces file ownership."
        ],
        cmd: [
            ["ls -Z /var/www/html", "Show contexts"],
            ["chcon -t httpd_sys_content_t index.html", "Temporary label"],
            ["semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'", "Persistent mapping"],
            ["restorecon -R /web", "Apply the mapping"],
            ["audit2why", "Explain a denial"],
            ["audit2allow -a", "Draft a rule from recent denials"]
        ],
        files: [
            ["/etc/selinux/", "Policy and file-context database"],
            ["audit.log", "Where AVC denials are written"]
        ],
        traps: [
            "`chcon` does not survive `restorecon`. If the question says persistent, the answer is `semanage fcontext`.",
            "Running `audit2allow` on every denial and loading the result disables the policy by inches.",
            "AppArmor profiles follow the path. Moving a binary out of the path the profile names means the profile no longer matches. SELinux follows the label, which moves with the file."
        ],
        q: [
            mc("Which change survives a relabel?", ["chcon", "semanage fcontext plus restorecon", "setenforce 0", "chmod 777"], 1, "`chcon` is the temporary label. The file-context database is what `restorecon` reapplies."),
            fill("Type the command that resets file labels from the SELinux database.", ["restorecon", "restorecon -R"], "`setfiles` and `fixfiles` relabel too. `restorecon` is the everyday command."),
            mc("AppArmor decides access by what?", ["file paths in a profile", "DNSSEC DS records", "the LUKS passphrase", "ACL masks only"], 0, "SELinux uses types. AppArmor uses paths. Smack is the other label system you only need to recognize."),
            mc("`audit2why` is for what?", ["explaining an AVC denial", "signing a zone", "opening a LUKS device", "generating a GRUB hash"], 0, "`audit2allow` drafts a permit rule. `audit2why` tells you why the denial happened. Read that first.")
        ]
    });

    L({
        id: "334.1",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "334",
        topicName: "Network Security",
        topicWeight: 17,
        title: "Wireless, RADIUS, and captures",
        weight: 4,
        back: "Host controls stop at the machine. This objective is who may join the network, and how you read the traffic once they have.",
        know: [
            "WPA2-PSK is a shared passphrase. WPA2-Enterprise is 802.1X: the access point asks FreeRADIUS, and RADIUS asks your user directory. WEP and open networks are not acceptable answers. WPA3 is the newer handshake.",
            "FreeRADIUS tools: `radiusd` is the server, `radtest` and `radclient` send an Access-Request, `radwho` and `radlast` show sessions, `radmin` controls a running daemon. Config is `radiusd.conf` and `/etc/raddb/`.",
            "`tcpdump` and `tshark` filter on the capture. `host`, `net`, `port`, and `tcp` are the words. Wireshark display filters are a different syntax, applied after the capture.",
            "Kismet discovers wireless networks and captures their traffic. `ndpmon` watches IPv6 router advertisements so a rogue RA stands out. A rogue DHCP server is a second server answering offers.",
            "aircrack-ng and bettercap are names the objective says to recognize. They are wireless and traffic-assessment tools. Use them only on a network you are authorized to test. This lesson does not operate them."
        ],
        cmd: [
            ["radtest ada secret 127.0.0.1 0 testing123", "One RADIUS Access-Request"],
            ["tcpdump -i eth0 host 10.0.0.5 and port 53", "Capture one host's DNS"],
            ["tshark -i eth0 -f 'port 1812'", "RADIUS on the wire"]
        ],
        files: [
            ["/etc/raddb/", "FreeRADIUS clients, users, and sites"],
            ["radiusd.conf", "The daemon config"]
        ],
        traps: [
            "A capture filter and a Wireshark display filter are not the same language. `tcpdump host 10.0.0.5` is not `ip.addr == 10.0.0.5`.",
            "WPA2-PSK does not ask RADIUS. If the question says per-user network login, the answer is 802.1X and RADIUS.",
            "Seeing two DHCP offers is the rogue-server symptom. The fix is to find the extra server, not to add a third."
        ],
        q: [
            mc("WPA2-Enterprise checks the user through what?", ["a shared WEP key", "802.1X and RADIUS", "DNSSEC", "a LUKS header"], 1, "The access point is the authenticator. FreeRADIUS is the authentication server."),
            fill("Type the FreeRADIUS command that sends a test Access-Request.", ["radtest", "radtest ada secret 127.0.0.1 0 testing123"], "`radclient` is the lower-level client. `radtest` is the one-shot test."),
            mc("`ndpmon` is watching for what?", ["rogue IPv6 router advertisements", "revoked certificates", "SELinux denials", "full disks"], 0, "A rogue RA redirects IPv6 hosts. Rogue DHCP is the IPv4 cousin."),
            mc("Which filter is a tcpdump capture filter?", ["ip.addr == 10.0.0.5", "host 10.0.0.5", "http.request", "tls.handshake"], 1, "Wireshark display filters use the dotted form. tcpdump uses `host`, `net`, and `port`.")
        ]
    });

    L({
        id: "334.2",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "334",
        topicName: "Network Security",
        topicWeight: 17,
        title: "Snort and OpenVAS",
        weight: 4,
        back: "A packet capture is one conversation. Snort watches the stream for known bad patterns, and OpenVAS reports hosts that are missing patches.",
        know: [
            "`ntop` shows who is using the bandwidth. It is monitoring, not an intrusion signature.",
            "Snort is a signature engine. A rule has an action (`alert` or `drop`), a protocol, a direction, and options such as `msg` and `sid`. `alert` does not block. A drop action is the IPS behavior.",
            "Rules and config live in `/etc/snort/`. `pulledpork.pl` updates the rule set. `snort-stat` summarizes alerts. A stale rule file misses new signatures.",
            "OpenVAS is a vulnerability scanner. `openvassd` is the scanner daemon. `openvas-nvt-sync` and `openvas-feed-update` refresh the tests. `openvas-adduser` and `openvas-rmuser` manage accounts. `openvas-mkcert` makes its TLS certificate. NASL is the language of the tests. Config is under `/etc/openvas/`.",
            "A finding is a list of missing fixes on a host you are allowed to scan. It is not permission to break into that host. Patch from the report."
        ],
        cmd: [
            ["snort -c /etc/snort/snort.conf -i eth0", "Listen and alert"],
            ["pulledpork.pl -c /etc/snort/pulledpork.conf", "Update Snort rules"],
            ["openvas-nvt-sync", "Refresh vulnerability tests"],
            ["openvas-adduser", "Add a scanner account"]
        ],
        files: [
            ["/etc/snort/", "snort.conf and the rules"],
            ["/etc/openvas/", "Scanner configuration"]
        ],
        traps: [
            "An alert rule does not drop the packet. If the question says the session still completes, the rule is probably `alert`, not `drop`.",
            "A scanner feed that has not been updated reports last month's holes and misses this week's.",
            "`ntop` will not tell you a host is unpatched. That is OpenVAS."
        ],
        q: [
            mc("A Snort rule that starts with `alert` will do what?", ["drop the packet", "record the match and let it through", "revoke a certificate", "format a LUKS header"], 1, "`drop` is the action that blocks. `alert` is the action that notifies."),
            fill("Type the tool the objective names for updating Snort rules.", ["pulledpork.pl", "pulledpork"], "The rules themselves live under `/etc/snort/`. PulledPork fetches a current set."),
            mc("NASL is the language of what?", ["OpenVAS vulnerability tests", "iptables rules", "SELinux policy", "DNSSEC signatures"], 0, "The tests are NVTs. `openvas-nvt-sync` downloads them. NASL is how they are written."),
            mc("`ntop` answers which question?", ["which flows are using the link", "which files fail an AIDE check", "which certificate is revoked", "which GRUB user is set"], 0, "Bandwidth monitoring is ntop. Signatures are Snort. Missing patches are OpenVAS.")
        ]
    });

    L({
        id: "334.3a",
        obj: "334.3",
        part: [1, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "334",
        topicName: "Network Security",
        topicWeight: 17,
        title: "iptables filter",
        weight: 5,
        back: "LPIC-2 already had a host firewall. This exam wants the table, the chain, and the match, including IPv6 and large address sets.",
        know: [
            "A DMZ, or screened subnet, puts public services between two filters so a broken web server is not the inside network.",
            "The filter table has INPUT, OUTPUT, and FORWARD. nat, mangle, and raw are other tables. A packet to this host is INPUT. A packet this host sends is OUTPUT. A packet passing through is FORWARD.",
            "`-A` appends, `-I` inserts at the top, `-D` deletes, `-L -n -v` lists, `-F` flushes, `-P` sets the chain policy. The first matching terminating target wins. Order matters.",
            "`-p tcp --dport 22 -s 10.0.0.0/24 -j ACCEPT` is a match plus a target. `-m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT` lets answers in.",
            "`ip6tables` is a separate ruleset. IPv4 rules do not filter IPv6.",
            "`iptables-save` and `iptables-restore` persist the rules. Until you save them, a reboot loads whatever the distro ships. `ipset` holds a large list of addresses so one rule can match the set.",
            "nftables (`nft`) is the successor and is awareness on this version of the exam. ebtables filters bridges. conntrackd copies connection state to a failover peer. The scored commands are iptables and ip6tables."
        ],
        cmd: [
            ["iptables -L -n -v", "List the filter table"],
            ["iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT", "Allow replies"],
            ["ip6tables -L -n", "The IPv6 filter, separately"],
            ["iptables-save", "Dump rules so they can be restored"],
            ["ipset create admins hash:net", "A named address set"]
        ],
        files: [
            ["iptables-restore input", "The file your boot script loads"],
            ["ipset", "Address lists referenced by a match"]
        ],
        traps: [
            "A forwarded packet never walks INPUT. If routing is on and the rule is on INPUT, the other host is not filtered.",
            "Saving only iptables leaves IPv6 open. Save ip6tables too.",
            "nft is not the tool this objective scores. If both appear, the answer they want for a written rule is iptables unless the question says nftables."
        ],
        q: [
            mc("A packet routed through this host is judged in which chain?", ["INPUT", "FORWARD", "POSTROUTING only", "the ACL mask"], 1, "INPUT is for local delivery. OUTPUT is for locally generated packets. FORWARD is for transit."),
            fill("Type the command that prints the IPv6 filter rules.", ["ip6tables -L -n", "ip6tables -L"], "`iptables` does not show the IPv6 table."),
            mc("`iptables-save` is required because?", ["rules in the kernel are lost at reboot", "it signs the zone", "it opens a LUKS device", "it sets a SELinux boolean"], 0, "The live ruleset is memory. The save file is what comes back."),
            mc("ipset is for what?", ["matching a large address list from one rule", "storing the AIDE database", "signing SSH host keys", "stapling OCSP"], 0, "One `-m set --match-set` is easier to maintain than hundreds of `-s` rules.")
        ]
    });

    L({
        id: "334.3b",
        obj: "334.3",
        part: [2, 2],
        cert: "lpic3-303",
        exam: "303-300",
        topic: "334",
        topicName: "Network Security",
        topicWeight: 17,
        title: "NAT and connection tracking",
        weight: 5,
        back: "The filter table decides allow or deny. NAT rewrites addresses, and connection tracking is how both tables remember a flow.",
        know: [
            "States you match: NEW, ESTABLISHED, RELATED, INVALID. NEW is the first packet. ESTABLISHED is the rest of that flow. RELATED is a helper, such as FTP data. INVALID is a packet that fits no flow.",
            "The usual input policy is drop, then accept ESTABLISHED,RELATED, then accept the few NEW ports you meant to publish.",
            "SNAT and MASQUERADE are on nat POSTROUTING, as the packet leaves. DNAT is on nat PREROUTING, before the routing decision, so the filter sees the rewritten destination.",
            "MASQUERADE picks up the outbound address at send time. Use it when that address changes. SNAT uses an address you write down.",
            "A DNAT to an inside host still needs FORWARD to accept the flow. NAT does not imply a filter accept.",
            "conntrackd, from the last lesson, is how two firewalls share this state table. Awareness only."
        ],
        cmd: [
            ["iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE", "Hide inside hosts behind eth0"],
            ["iptables -t nat -A PREROUTING -p tcp --dport 443 -j DNAT --to-destination 10.0.0.20:443", "Publish an inside service"],
            ["conntrack -L", "Look at the state table"]
        ],
        files: [
            ["nat POSTROUTING", "SNAT and MASQUERADE"],
            ["nat PREROUTING", "DNAT"]
        ],
        traps: [
            "MASQUERADE on PREROUTING does not hide inside hosts. Source NAT happens after routing, on the way out.",
            "DNAT without a matching FORWARD rule accepts the rewrite and then drops the packet.",
            "ESTABLISHED on INPUT does not accept a new inbound connection. NEW is the first packet, and it still needs its own rule."
        ],
        q: [
            mc("MASQUERADE belongs on which chain?", ["nat PREROUTING", "nat POSTROUTING", "filter INPUT", "mangle OUTPUT"], 1, "The source address is rewritten as the packet leaves. DNAT happens on PREROUTING."),
            mc("When is MASQUERADE a better pick than SNAT?", ["the outbound address changes", "you are filtering a bridge", "you are signing a zone", "the host has no IPv6"], 0, "SNAT needs a fixed address. MASQUERADE reads the address from the interface."),
            fill("Type the conntrack state of the first packet of a flow.", ["NEW"], "ESTABLISHED is every later packet of that flow. RELATED is a helper connection."),
            mc("After DNAT, the packet still has to pass which filter chain?", ["FORWARD, if it is not for this host", "only POSTROUTING", "the ACL mask", "DNSKEY"], 0, "NAT rewrites the address. The filter is a separate decision. A transit packet is FORWARD.")
        ]
    });

    L({
        id: "334.4",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "334",
        topicName: "Network Security",
        topicWeight: 17,
        title: "OpenVPN, IPsec, WireGuard",
        weight: 4,
        back: "The filter and NAT assume a packet is already on your network. A VPN is how a remote host, or another site, joins that network.",
        know: [
            "A routed VPN uses a TUN device and moves IP packets. A bridged VPN uses a TAP device and moves Ethernet frames, so broadcasts and non-IP protocols cross. Bridging is heavier and is what you need only when the remote side must look like the same LAN.",
            "OpenVPN runs in userspace, usually over UDP, with TLS. Config is `/etc/openvpn/`. `dev tun` or `dev tap` chooses routed or bridged. Clients pull routes and DNS if the server pushes them.",
            "IPsec is in the kernel. ESP encrypts. AH only authenticates. Tunnel mode wraps a whole IP packet. Transport mode protects the payload between two hosts. IKEv2 negotiates the keys. strongSwan is the implementation: `swanctl`, `/etc/swanctl/swanctl.conf`, `/etc/strongswan.conf`.",
            "WireGuard is a small peer tunnel. Each peer has a key pair. `AllowedIPs` is both the route and the filter. `wg` shows and changes the live device. `wg-quick` brings up `/etc/wireguard/wg0.conf`.",
            "L2TP is awareness: it is usually paired with IPsec because L2TP itself does not encrypt.",
            "A tunnel is not a firewall. Filter the TUN or the WireGuard interface the same way you filter eth0."
        ],
        cmd: [
            ["openvpn --config /etc/openvpn/server.conf", "Start an OpenVPN server"],
            ["swanctl --load-all", "Load strongSwan connections"],
            ["wg-quick up wg0", "Bring up a WireGuard interface"],
            ["wg show", "Peers, handshakes, and allowed IPs"]
        ],
        files: [
            ["/etc/openvpn/", "OpenVPN server and client configs"],
            ["/etc/swanctl/swanctl.conf", "strongSwan connections and children"],
            ["/etc/wireguard/wg0.conf", "WireGuard interface and peers"]
        ],
        traps: [
            "ESP encrypts. AH does not. If the question says the payload is hidden, the answer is ESP.",
            "`AllowedIPs` that omits a subnet will not route that subnet, even when the peer is up.",
            "TAP is the bridge. TUN is the route. Picking TAP to reach one subnet pulls in broadcasts you did not want."
        ],
        q: [
            mc("Which device type is a routed VPN?", ["TAP", "TUN", "a bridge port", "a DNSKEY"], 1, "TUN carries IP. TAP carries Ethernet frames and is the bridged case."),
            mc("Which IPsec protocol encrypts the payload?", ["AH", "ESP", "TSIG", "NSEC3"], 1, "AH authenticates. ESP encrypts. IKEv2 is the negotiation, not the data protocol."),
            fill("Type the command that brings up a WireGuard interface from wg0.conf.", ["wg-quick up wg0", "wg-quick up"], "`wg show` displays. `wg-quick` applies the file."),
            mc("strongSwan's scored control tool is?", ["swanctl", "radtest", "auditctl", "virsh"], 0, "Connections are in `swanctl.conf`. `swanctl --load-all` reads them. OpenVPN and WireGuard have their own commands.")
        ]
    });

    L({
        id: "335.1",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "335",
        topicName: "Threats and Vulnerability Assessment",
        topicWeight: 5,
        title: "Threat types",
        weight: 2,
        back: "Every control so far answers a named threat. This lesson is the matching exercise the exam uses: name the threat, name the control.",
        know: [
            "On a host: a virus copies itself, a trojan is a program that also does something you did not ask, a rootkit hides processes and files, a keylogger records input. Integrity checks and a small set of installed packages are the controls.",
            "On the network: DoS and DDoS exhaust a service, a man-in-the-middle reads or changes traffic, ARP or NDP forgery redirects a LAN, a rogue access point or DHCP server hands out the attacker's gateway, and spoofing forges a MAC or an IP. Encryption, 802.1X, and DHCP snooping are the controls.",
            "On an application: a buffer overflow runs attacker data as code, SQL injection changes a query, cross-site scripting runs the attacker's HTML in a victim's browser, cross-site request forgery uses the victim's cookies. The controls are patches, parameterized queries, output encoding, and a CSRF token.",
            "On credentials: brute force tries passwords, a rainbow table is a precomputed list of hashes, phishing and social engineering ask the person. Salted slow hashes defeat rainbow tables. A second factor defeats a stolen password.",
            "Privilege escalation is using a bug or a leftover setuid program to become a stronger user. Patch, and remove setuid that has no job.",
            "A honeypot is a decoy service whose only job is to be touched and to log that touch. It is not a production host."
        ],
        cmd: [],
        files: [],
        traps: [
            "A rainbow table attacks unsalted hashes. A salt makes each password's hash unique, so the precomputed table does not apply.",
            "XSS runs in the browser. SQL injection runs in the database. They are not the same bug.",
            "A honeypot that also stores real customer data is just a production server with extra logging."
        ],
        q: [
            mc("A rainbow table is defeated by what?", ["a salt on the hash", "a larger MTU", "SNI", "a TAP device"], 0, "The table maps a hash back to a password. A unique salt means the stored hash is not in the table."),
            mc("SQL injection and XSS differ because?", ["SQL injection changes a database query, XSS runs in the browser", "both only affect DNS", "XSS encrypts the disk", "SQL injection is a VPN mode"], 0, "The control for SQL injection is a parameterized query. The control for XSS is encoding output as text."),
            mc("A honeypot is what?", ["a decoy that logs contact", "the LUKS master key", "a KSK", "an enforcing SELinux mode"], 0, "Nothing real should live on it. Its value is the log of who touched it."),
            mc("ARP spoofing redirects traffic by lying about what?", ["which MAC owns an IP", "which CA signed a certificate", "the GRUB superuser", "a cgroup quota"], 0, "NDP is the IPv6 version of the same lie. 802.1X and switch port security are the controls.")
        ]
    });

    L({
        id: "335.2",
        cert: "lpic3-303",
        exam: "303-300",
        topic: "335",
        topicName: "Threats and Vulnerability Assessment",
        topicWeight: 5,
        title: "Check your own exposure",
        weight: 3,
        back: "Snort and OpenVAS report what their signatures know. nmap shows which ports your firewall actually left open, which is the check this objective scores.",
        know: [
            "A test needs written permission and a scope: which hosts, which times, what must not be touched. The same scan without that permission is unauthorized access.",
            "The objective names the phases in this order: passive information gathering, active information gathering, enumeration, gaining access, privilege escalation, maintaining access, covering tracks. You need to recognize the phase. This lesson stops at finding what your own host exposes.",
            "`nmap -sT` completes a TCP handshake. `nmap -sS` sends SYN and stops, and it needs a raw socket. `nmap -sU` is UDP. `-sV` asks the service version. `-O` guesses the OS. `-p` picks ports.",
            "The Nmap Scripting Engine runs a script you name with `--script`. The exam expects you to run an existing script, such as a banner or a default-script check, against a host in scope.",
            "Metasploit is a framework. The module types to recognize are exploit, payload, auxiliary, encoder, nop, and post. An auxiliary module scans or checks. A post module only makes sense after a session already exists. Knowing the type is the exam skill.",
            "Kali Linux, Armitage, and the Social-Engineer Toolkit are names to recognize. They do not change the requirement for written scope."
        ],
        cmd: [
            ["nmap -sT -p 22,80,443 10.0.0.5", "TCP connect scan of three ports"],
            ["nmap -sS -p- 10.0.0.5", "SYN scan of all ports, as root"],
            ["nmap -sV -sU -p 53 10.0.0.5", "UDP version scan of DNS"],
            ["nmap --script default 10.0.0.5", "Run the default NSE scripts"]
        ],
        files: [],
        traps: [
            "`-sS` without permission to open raw sockets fails or falls back. `-sT` works as a normal user because it connects.",
            "UDP scans lie when ICMP is filtered. An open|filtered port is not proof the service is up.",
            "A scanner report is not a scope. If the host is outside the written list, you do not scan it."
        ],
        q: [
            mc("Which nmap scan completes the TCP handshake?", ["-sS", "-sT", "-sU", "-O"], 1, "`-sS` stops after SYN. `-sT` calls connect. `-sU` is UDP. `-O` is an OS guess."),
            fill("Type the nmap option that turns on version detection.", ["-sV"], "`-O` guesses the operating system. `-sV` asks the service."),
            mc("A Metasploit post module runs when?", ["before any scan", "after a session already exists", "instead of a firewall", "while signing a zone"], 1, "Auxiliary modules check or scan. Post modules assume access already happened. Exploit and payload are separate module types."),
            mc("What has to exist before the scan is authorized?", ["a written scope", "a LUKS header", "a KSK", "Kali Linux"], 0, "The tools do not grant permission. The scope names the hosts and the time window.")
        ]
    });
})();
