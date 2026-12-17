/**
 * LPIC-1 exam 101-500 (version 5.0). Original exam drills.
 * Objective order matches the learning book in docs.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "101.1",
        cert: "lpic1",
        exam: "101-500",
        topic: "101",
        topicName: "System Architecture",
        topicWeight: 8,
        title: "Hardware settings",
        weight: 2,
        know: [
            "Firmware first: BIOS or UEFI enables or disables devices before Linux boots. A disabled controller never appears in Linux.",
            "`lsmod` lists loaded modules: name, size, use count, and what uses them. `modprobe name` loads a module and its dependencies. `modprobe -r name` removes it and unused dependencies.",
            "`insmod /path/file.ko` loads one file and does not pull dependencies. `rmmod name` removes one module and fails if something still uses it.",
            "`lspci` and `lsusb` list buses. `lspci -k` adds the kernel driver in use. `lspci -nn` adds numeric vendor and device ids.",
            "Block disks show up as `/dev/sdX` (SCSI, SATA, USB) or `/dev/nvmeXnY` (NVMe). Optical is often `/dev/sr0`. `lsblk` maps disks to partitions.",
            "Module options, aliases, and blacklists live in `/etc/modprobe.d/*.conf`. `blacklist name` stops automatic load. `depmod` rebuilds `modules.dep`."
        ],
        cmd: [
            ["lsmod", "Loaded modules"],
            ["modprobe name", "Load with dependencies"],
            ["modprobe -r name", "Unload with unused dependencies"],
            ["insmod /path/file.ko", "Load one file, no dependencies"],
            ["rmmod name", "Unload one module"],
            ["modinfo name", "Parameters, alias, filename"],
            ["lspci -k", "PCI devices and the driver"],
            ["lsusb", "USB devices"],
            ["lsblk", "Disks and partitions"],
            ["dmesg", "Kernel ring buffer, including hardware detection"]
        ],
        files: [
            ["/proc/cpuinfo", "CPU model and flags"],
            ["/proc/meminfo", "RAM"],
            ["/proc/interrupts", "IRQ assignments"],
            ["/proc/ioports", "I/O ports"],
            ["/proc/dma", "DMA channels"],
            ["/sys", "Devices, buses, and drivers as files"],
            ["/etc/modprobe.d/", "Aliases, options, blacklist"],
            ["/lib/modules/$(uname -r)/modules.dep", "Module dependency map"]
        ],
        traps: [
            "`insmod` does not read `modules.dep`. If the question says dependencies, the answer is `modprobe`.",
            "Blacklisting is a config file, not `rmmod`. `rmmod` lasts only until the next load.",
            "`/proc` and `/sys` are not real disks. They are kernel views."
        ],
        q: [
            mc("Which command loads a kernel module and the modules it depends on?", ["insmod", "modprobe", "rmmod", "lsmod"], 1, "`modprobe` uses `modules.dep`. `insmod` loads a single file and stops."),
            mc("What does `lspci -k` add that plain `lspci` does not?", ["USB speed", "The kernel driver in use", "The partition table", "The default runlevel"], 1, "`-k` is the kernel driver line. Numeric ids are `-nn`."),
            fill("Type the path of the file that shows the CPU model and flags.", ["/proc/cpuinfo"], "Memory is `/proc/meminfo`. Interrupts are `/proc/interrupts`."),
            mc("A module must not load at boot. Where does that belong?", ["rmmod in ~/.bashrc", "A blacklist line in /etc/modprobe.d/", "Deleting the row from lsmod", "An entry in /etc/fstab"], 1, "Blacklist files under `/etc/modprobe.d/` stop automatic loading. `rmmod` is temporary.")
        ]
    });

    L({
        id: "101.2",
        cert: "lpic1",
        exam: "101-500",
        topic: "101",
        topicName: "System Architecture",
        topicWeight: 8,
        title: "Boot the system",
        weight: 3,
        back: "Firmware from 101.1 hands off to the bootloader. Hardware that firmware left disabled never reaches this chain.",
        know: [
            "Order: firmware (BIOS or UEFI), bootloader, kernel plus initramfs, then init (systemd or SysV).",
            "BIOS reads the MBR. UEFI reads an EFI application from the EFI System Partition, usually mounted at `/boot/efi`.",
            "Kernels and initramfs images live in `/boot` (`vmlinuz`, `initrd` or `initramfs`).",
            "GRUB 2's menu is `/boot/grub/grub.cfg`. Do not edit it by hand. Change `/etc/default/grub` and `/etc/grub.d/`, then run `grub-mkconfig -o /boot/grub/grub.cfg` or `update-grub`.",
            "Useful kernel arguments: `root=` (root filesystem), `ro`, `init=`, `quiet`, `single`, `systemd.unit=rescue.target`.",
            "GRUB Legacy menu is `menu.lst` or `grub.conf`. Partitions count from 0. GRUB 2 counts from 1: `(hd0,msdos1)` is the first partition."
        ],
        cmd: [
            ["grub-mkconfig -o /boot/grub/grub.cfg", "Rebuild the GRUB 2 menu"],
            ["update-grub", "Debian wrapper around grub-mkconfig"],
            ["dmesg", "Kernel messages from this boot"],
            ["journalctl -k", "Kernel messages when journald is the log"]
        ],
        files: [
            ["/boot/grub/grub.cfg", "Generated GRUB 2 menu"],
            ["/etc/default/grub", "Timeout, default entry, kernel command line"],
            ["/etc/grub.d/", "Scripts that grub-mkconfig runs"],
            ["/boot/efi", "Usual mount of the EFI System Partition"],
            ["/boot/grub/menu.lst", "GRUB Legacy menu on many systems"]
        ],
        traps: [
            "Hand-editing `grub.cfg` is wiped by the next `grub-mkconfig`.",
            "GRUB Legacy `(hd0,0)` and GRUB 2 `(hd0,msdos1)` both mean the first partition. Mixing the numbers picks the wrong partition.",
            "`root=` is the Linux root filesystem. It is not the GRUB `set root=` line, which only tells GRUB where to find its files."
        ],
        q: [
            mc("Which order is the boot chain?", ["kernel, firmware, bootloader, init", "firmware, bootloader, kernel and initramfs, init", "init, kernel, bootloader, firmware", "bootloader, firmware, init, kernel"], 1, "Firmware starts the bootloader. The bootloader loads the kernel and initramfs. Init is last."),
            mc("Where do you change the GRUB 2 kernel command line so it survives the next update?", ["/boot/grub/grub.cfg", "/etc/default/grub", "/etc/inittab", "/proc/cmdline"], 1, "`/proc/cmdline` is the running line, read-only. `grub.cfg` is generated from `/etc/default/grub`."),
            fill("Type the GRUB 2 command that writes a new menu to /boot/grub/grub.cfg.", ["grub-mkconfig -o /boot/grub/grub.cfg", "update-grub"], "Both rebuild the menu. `update-grub` is the Debian wrapper."),
            mc("In GRUB 2, which name is the first partition of the first disk?", ["(hd0,0)", "(hd0,msdos1)", "(hd1,msdos0)", "(sd0,1)"], 1, "GRUB 2 partition numbers start at 1. `(hd0,0)` is GRUB Legacy syntax.")
        ]
    });

    L({
        id: "101.3",
        cert: "lpic1",
        exam: "101-500",
        topic: "101",
        topicName: "System Architecture",
        topicWeight: 8,
        title: "Targets, runlevels, shutdown",
        weight: 3,
        back: "101.2 ends when init starts. This objective is what init does next, and how you stop the machine.",
        know: [
            "systemd targets you must know: `poweroff.target`, `rescue.target`, `multi-user.target`, `graphical.target`, `reboot.target`, `emergency.target`.",
            "`systemctl get-default` and `systemctl set-default graphical.target` change the boot target. `systemctl isolate multi-user.target` switches now and does not change the default.",
            "`rescue.target` mounts local filesystems and asks for the root password. `emergency.target` is earlier: a root shell, not a full mount of everything.",
            "SysV runlevels: 0 halt, 1 single user, 6 reboot. 2 through 5 are multi-user. Red Hat uses 3 for text and 5 for graphical. Debian has often used 2 as the default multi-user runlevel.",
            "`shutdown -h now` halts. `shutdown -r +10` reboots in 10 minutes and warns users. `shutdown -c` cancels. `reboot`, `poweroff`, and `halt` do what they say.",
            "SysV default is `id:3:initdefault:` in `/etc/inittab`. `telinit 1` or `systemctl isolate rescue.target` is single-user style maintenance."
        ],
        cmd: [
            ["systemctl get-default", "Target used at boot"],
            ["systemctl set-default graphical.target", "Change the boot target"],
            ["systemctl isolate multi-user.target", "Switch now, leave the default alone"],
            ["shutdown -h now", "Halt"],
            ["shutdown -r +10", "Reboot in 10 minutes"],
            ["shutdown -c", "Cancel a pending shutdown"],
            ["telinit 1", "SysV single user"],
            ["who -r", "Current runlevel"]
        ],
        files: [
            ["/etc/systemd/system/default.target", "Symlink set by systemctl set-default"],
            ["/etc/inittab", "SysV default runlevel"],
            ["/usr/lib/systemd/system/", "Shipped unit files"]
        ],
        traps: [
            "`isolate` is temporary. `set-default` is the next boot. The exam swaps them.",
            "Runlevel 0 and 6 are not login states. 0 is halt, 6 is reboot.",
            "`emergency.target` is thinner than `rescue.target`. Rescue mounts filesystems. Emergency does not bring the system that far."
        ],
        q: [
            mc("Which command changes the target used on the next boot?", ["systemctl isolate graphical.target", "systemctl set-default graphical.target", "systemctl start graphical.target", "telinit 5 only, on systemd"], 1, "`isolate` and `start` affect the running system. `set-default` changes the default."),
            mc("SysV runlevel 6 means what?", ["Single user", "Multi-user with network", "Reboot", "Halt"], 2, "0 halts. 1 is single user. 6 reboots."),
            mc("You need a root shell before local filesystems are all mounted. Which target?", ["graphical.target", "multi-user.target", "rescue.target", "emergency.target"], 3, "Emergency is the early shell. Rescue mounts local filesystems first."),
            fill("Type the command that reboots the machine in 10 minutes and warns logged-in users.", ["shutdown -r +10"], "`shutdown -h` halts. `-r` reboots. The number is minutes.")
        ]
    });

    L({
        id: "102.1",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "Disk layout",
        weight: 2,
        back: "The bootloader from 101.2 can only read `/boot` if that filesystem is one the firmware and GRUB understand. Layout is decided before install.",
        know: [
            "A Linux install needs a root filesystem. Swap can be a partition or a file. Separate `/home`, `/var`, `/tmp`, and `/boot` limit damage and fill.",
            "`/boot` must be readable by the bootloader. Keep it off encrypted or LVM volumes unless you know the bootloader can read them. A small unencrypted `/boot` is the usual fix.",
            "UEFI needs an EFI System Partition: FAT, often mounted at `/boot/efi`.",
            "MBR: 4 primary partitions, one of which can be an extended partition holding logical partitions. Disks over 2 TiB need GPT. UEFI expects GPT.",
            "Swap for hibernation must be at least as large as RAM. Otherwise size swap for the workload, not an old formula.",
            "LVM: physical volumes go into a volume group, logical volumes are carved out of the group. You can extend a logical volume later. Plain partitions cannot grow past their neighbors as easily."
        ],
        cmd: [
            ["lsblk", "See the layout you actually have"],
            ["fdisk -l", "Partition tables"],
            ["free -h", "RAM and swap in use"]
        ],
        files: [
            ["/boot", "Kernels. Often its own partition"],
            ["/boot/efi", "EFI System Partition mount"],
            ["/home", "User data. Worth its own filesystem"],
            ["/var", "Logs, mail, databases. Grows"],
            ["/tmp", "World-writable scratch space"]
        ],
        traps: [
            "Putting `/boot` only inside an encrypted LVM, with no separate unencrypted boot, is how GRUB fails to find the kernel.",
            "MBR does not do disks larger than 2 TiB. That is a GPT job.",
            "The EFI System Partition is FAT, not ext4."
        ],
        q: [
            mc("Why is `/boot` often a separate unencrypted partition?", ["So logs cannot fill it", "So the bootloader can read the kernel without opening LVM or encryption", "Because ext4 cannot be mounted at /", "Because UEFI requires ext4 for /boot"], 1, "GRUB has to read the kernel before Linux decrypts disks or starts LVM."),
            mc("A 4 TB disk will not use all of its space under MBR. What is required?", ["More primary partitions", "GPT", "A larger swap", "ext2 instead of ext4"], 1, "MBR stops at 2 TiB. GPT is the table for larger disks and for UEFI."),
            mc("Which filesystem belongs on the EFI System Partition?", ["ext4", "xfs", "FAT", "btrfs"], 2, "UEFI firmware reads FAT. The mount point is usually `/boot/efi`."),
            fill("Type the three LVM layers in order from disk slice to the filesystem you mount. Use the short names PV, VG, LV separated by spaces.", ["PV VG LV", "pv vg lv"], "Physical volume, then volume group, then logical volume.")
        ]
    });

    L({
        id: "102.2",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "Install a boot manager",
        weight: 2,
        back: "102.1 decided where `/boot` sits. This objective writes the bootloader into the disk or the EFI partition from 101.2.",
        know: [
            "BIOS install target is the disk, not a partition: `grub-install /dev/sda` writes the MBR gap. `/dev/sda1` is the wrong target for that style of install.",
            "UEFI: `grub-install --target=x86_64-efi --efi-directory=/boot/efi` puts an EFI binary on the ESP.",
            "After install or after editing `/etc/default/grub`, regenerate the menu with `grub-mkconfig -o /boot/grub/grub.cfg`.",
            "GRUB Legacy config is edited directly (`menu.lst` or `grub.conf`): a `title` block, `root (hd0,0)`, `kernel`, `initrd`.",
            "At the `grub>` prompt: `ls`, `set root=`, `linux`, `initrd`, `boot`. That is how you boot once when the menu is wrong.",
            "Chainloading hands off to another bootloader, used for dual boot."
        ],
        cmd: [
            ["grub-install /dev/sda", "BIOS: write GRUB to the disk MBR"],
            ["grub-install --target=x86_64-efi --efi-directory=/boot/efi", "UEFI install"],
            ["grub-mkconfig -o /boot/grub/grub.cfg", "Write the menu"],
            ["update-grub", "Debian menu rebuild"]
        ],
        files: [
            ["/etc/default/grub", "GRUB_DEFAULT, GRUB_TIMEOUT, GRUB_CMDLINE_LINUX"],
            ["/boot/grub/grub.cfg", "Generated menu"],
            ["/boot/grub/menu.lst", "GRUB Legacy menu"],
            ["/boot/efi", "ESP used by UEFI grub-install"]
        ],
        traps: [
            "`grub-install /dev/sda1` on a BIOS disk installs to a partition boot sector and the firmware never runs it.",
            "Installing the bootloader does not rebuild the menu. You still need `grub-mkconfig`.",
            "GRUB Legacy `root (hd0,0)` is not valid GRUB 2 syntax."
        ],
        q: [
            mc("BIOS firmware should find GRUB. Which install command is right?", ["grub-install /dev/sda1", "grub-install /dev/sda", "grub-mkconfig /dev/sda", "update-grub /dev/sda1"], 1, "The MBR lives on the disk. `grub-mkconfig` only writes the menu."),
            fill("Type the file you edit to change GRUB_TIMEOUT.", ["/etc/default/grub"], "Then regenerate `grub.cfg`. Do not set the timeout only in the generated file."),
            mc("The GRUB 2 menu is broken but the prompt works. Which sequence boots once?", ["title, root, kernel, boot", "ls, set root, linux, initrd, boot", "systemctl isolate rescue.target from the prompt", "update-grub inside the grub> shell"], 1, "GRUB 2 uses `linux` and `initrd`, then `boot`. `title`/`kernel` is Legacy."),
            mc("What does chainloading do?", ["Compresses the kernel", "Starts a second bootloader", "Mounts /boot over NFS", "Sets the default systemd target"], 1, "Used so another operating system's bootloader can take over.")
        ]
    });

    L({
        id: "102.3",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "Shared libraries",
        weight: 1,
        back: "Packages in the next two objectives install these libraries. You still have to tell the dynamic linker where they are.",
        know: [
            "`ldd /path/program` prints the shared libraries a binary needs.",
            "A library has three names: `libfoo.so.1.2.3` is the real file, `libfoo.so.1` is the SONAME programs link against, `libfoo.so` is the compile-time linker name.",
            "Search path: `/etc/ld.so.conf` and `/etc/ld.so.conf.d/*.conf`, plus the cache `/etc/ld.so.cache`. After a path change, run `ldconfig`. `ldconfig -p` prints the cache.",
            "Usual directories: `/lib`, `/lib64`, `/usr/lib`, `/usr/local/lib`.",
            "`LD_LIBRARY_PATH` prepends directories for one run. Setuid programs ignore it."
        ],
        cmd: [
            ["ldd /usr/bin/passwd", "Libraries one binary needs"],
            ["ldconfig", "Rebuild /etc/ld.so.cache"],
            ["ldconfig -p", "Print the cache"]
        ],
        files: [
            ["/etc/ld.so.conf", "Library path list"],
            ["/etc/ld.so.conf.d/", "Drop-in path files"],
            ["/etc/ld.so.cache", "Binary cache ldconfig writes"],
            ["/lib", "Essential shared libraries"],
            ["/usr/lib", "The rest of the system libraries"]
        ],
        traps: [
            "Editing `ld.so.conf` does nothing until `ldconfig` runs.",
            "`LD_LIBRARY_PATH` does not affect setuid binaries. Do not use it as the system-wide fix.",
            "Programs load the SONAME (`libfoo.so.1`), not the plain `libfoo.so` symlink."
        ],
        q: [
            mc("You added a directory to `/etc/ld.so.conf`. Programs still cannot find the library. What did you skip?", ["ldd", "ldconfig", "modprobe", "updatedb"], 1, "`ldconfig` rebuilds `/etc/ld.so.cache`. The linker reads the cache."),
            fill("Type the command that lists shared libraries required by /usr/bin/ssh.", ["ldd /usr/bin/ssh"], "`ldd` takes the binary path."),
            mc("Which name do running programs load?", ["libfoo.so", "libfoo.so.1", "libfoo.a", "libfoo.ko"], 1, "The SONAME is the runtime name. `libfoo.so` is for the linker at compile time. `.a` is a static archive. `.ko` is a kernel module."),
            mc("Why will `LD_LIBRARY_PATH` not help `/usr/bin/passwd` find a private library?", ["passwd is a shell script", "Setuid programs ignore LD_LIBRARY_PATH", "passwd does not use shared libraries", "The variable works only for root's shell"], 1, "The dynamic linker drops `LD_LIBRARY_PATH` for setuid and setgid binaries.")
        ]
    });

    L({
        id: "102.4",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "Debian packages",
        weight: 3,
        back: "Shared libraries from 102.3 are what broken dependencies complain about. `dpkg` will not fetch them. `apt` will.",
        know: [
            "`dpkg -i package.deb` installs a file. `dpkg -r package` removes it and leaves config files. `dpkg -P package` purges config files too.",
            "`dpkg` does not resolve dependencies. `apt-get` and `apt` do.",
            "Queries: `dpkg -l` list, `dpkg -L pkg` files in a package, `dpkg -S /path` which package owns a file, `dpkg -s pkg` status.",
            "`apt-get update` refreshes package lists. Then `install`, `remove`, `purge`, `upgrade`, `autoremove`. `dist-upgrade` may remove packages to finish upgrades. `upgrade` will not remove packages.",
            "`apt-cache search`, `apt-cache show`, `apt-cache depends`. `apt-cache search` is not an install.",
            "Sources: `/etc/apt/sources.list` and `/etc/apt/sources.list.d/`. Status database: `/var/lib/dpkg/status`. Downloaded debs: `/var/cache/apt/archives/`."
        ],
        cmd: [
            ["dpkg -i pkg.deb", "Install a local deb"],
            ["dpkg -r pkg", "Remove, keep config"],
            ["dpkg -P pkg", "Purge config too"],
            ["dpkg -S /bin/ls", "Which package owns this file"],
            ["dpkg -L coreutils", "Files shipped by the package"],
            ["apt-get update", "Refresh lists"],
            ["apt-get install pkg", "Install and dependencies"],
            ["apt-get dist-upgrade", "Upgrade, and allow removals"],
            ["apt-cache search word", "Search package lists"],
            ["dpkg-reconfigure pkg", "Rerun the package questions"]
        ],
        files: [
            ["/etc/apt/sources.list", "Repository lines"],
            ["/etc/apt/sources.list.d/", "Extra repository files"],
            ["/var/lib/dpkg/status", "Installed package database"],
            ["/var/cache/apt/archives/", "Cached .deb files"]
        ],
        traps: [
            "`dpkg -r` keeps conffiles. The exam word for deleting them is purge, `dpkg -P` or `apt-get purge`.",
            "`apt-get upgrade` refuses to remove packages. `dist-upgrade` may.",
            "`dpkg -S` takes a file. `dpkg -L` takes a package name. They are easy to swap."
        ],
        q: [
            mc("A `.deb` fails because another package is missing. Which tool fetches the dependency?", ["dpkg -i", "dpkg -S", "apt-get install", "ldconfig"], 2, "`dpkg` installs the file you hand it. APT resolves dependencies."),
            mc("`dpkg -r nginx` versus `dpkg -P nginx`. What is the difference?", ["-r also removes dependencies", "-P removes config files too", "-P only prints the file list", "-r reboots the service"], 1, "Remove keeps conffiles. Purge deletes them."),
            fill("Type the command that answers: which package owns /etc/ssh/sshd_config?", ["dpkg -S /etc/ssh/sshd_config"], "`-S` searches by file. `-L` lists files inside a package."),
            mc("You need package lists to include today's security updates before installing. What comes first?", ["apt-get upgrade", "apt-get update", "dpkg -l", "apt-cache depends"], 1, "`update` refreshes the lists. `upgrade` installs from the lists you already have.")
        ]
    });

    L({
        id: "102.5",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "RPM, YUM, DNF, Zypper",
        weight: 3,
        back: "Same job as Debian in 102.4, different commands. `rpm` is `dpkg`. `yum`/`dnf`/`zypper` are `apt`.",
        know: [
            "`rpm -i` installs and fails if the package is already there. `rpm -U` upgrades or installs. `rpm -F` freshens: upgrade only if an older copy is installed. `rpm -e` erases.",
            "`rpm` does not resolve dependencies. `yum` and `dnf` do. `dnf` replaces `yum` and keeps the same verbs: `install`, `remove`, `update`, `search`, `info`, `provides`.",
            "Queries: `rpm -q pkg`, `rpm -qa` all, `rpm -qi` info, `rpm -ql` file list, `rpm -qf /path` owner, `rpm -qc` config files, `rpm -V pkg` verify, `rpm -K` check a signature.",
            "`yum provides` or `dnf provides` answers which package contains a file, including packages not installed. `rpm -qf` only works for installed files.",
            "Zypper: `zypper refresh`, `zypper install`, `zypper remove`, `zypper search`, `zypper info`.",
            "Repo files: `/etc/yum.repos.d/` and `/etc/zypp/repos.d/`."
        ],
        cmd: [
            ["rpm -Uvh pkg.rpm", "Upgrade or install"],
            ["rpm -ivh pkg.rpm", "Install only"],
            ["rpm -e pkg", "Erase"],
            ["rpm -qf /bin/bash", "Owning package, if installed"],
            ["rpm -ql bash", "Files in an installed package"],
            ["rpm -V bash", "Verify files against the rpm database"],
            ["dnf install pkg", "Install with dependencies"],
            ["dnf provides */named", "Which package ships that file"],
            ["yum update", "Upgrade installed packages"],
            ["zypper refresh", "Refresh openSUSE repo metadata"]
        ],
        files: [
            ["/etc/yum.repos.d/", "YUM and DNF repository files"],
            ["/etc/zypp/repos.d/", "Zypper repositories"],
            ["/var/lib/rpm/", "RPM database"]
        ],
        traps: [
            "`rpm -i` on an already installed package errors. Use `-U` to upgrade.",
            "`rpm -qf` cannot see uninstalled packages. `dnf provides` can.",
            "`rpm -ql` takes a package name. `rpm -qf` takes a file. Same swap as `dpkg -L` and `dpkg -S`."
        ],
        q: [
            mc("The package is already installed and you have a newer rpm. Which flag upgrades it?", ["-i", "-U", "-e", "-q"], 1, "`-i` refuses an installed package. `-U` upgrades or installs. `-F` upgrades only if it is already installed."),
            mc("Which command finds the package that contains `/bin/ls` when that file is not from an installed package?", ["rpm -qf /bin/ls", "rpm -ql /bin/ls", "dnf provides /bin/ls", "rpm -V /bin/ls"], 2, "`rpm -qf` only searches the local database of installed packages."),
            fill("Type the rpm query that lists every file in the installed bash package.", ["rpm -ql bash"], "`-ql` is query list. `-qf` is query file."),
            mc("On openSUSE, which tool installs a package and its dependencies?", ["rpm", "dpkg", "zypper", "ldconfig"], 2, "`rpm` does not solve dependencies. Zypper does.")
        ]
    });

    L({
        id: "102.6",
        cert: "lpic1",
        exam: "101-500",
        topic: "102",
        topicName: "Installation and Package Management",
        topicWeight: 12,
        title: "Linux as a virtualization guest",
        weight: 1,
        back: "A guest still boots through the 101.2 chain and still installs packages with 102.4 or 102.5. The disk it sees may be a virtual disk, not a physical one from 102.1.",
        know: [
            "A virtual machine has its own kernel. A container shares the host kernel. That is the difference the exam wants.",
            "Type 1 hypervisor runs on bare metal. Type 2 runs on a host operating system.",
            "Cloud pieces: image or template, instance (the running VM), block storage (virtual disk), virtual network. `cloud-init` applies hostname, users, and keys on first boot.",
            "Templates are shipped as OVF or OVA. You clone a template into an instance. You do not treat the template as the machine you patch.",
            "Guest drivers (virtio for disk and network) are how the VM talks to the hypervisor efficiently. Install them in the guest."
        ],
        cmd: [
            ["cloud-init status", "Did first-boot configuration finish"],
            ["systemd-detect-virt", "Name the hypervisor, if systemd can tell"]
        ],
        files: [
            ["/etc/cloud/cloud.cfg", "cloud-init modules and defaults"],
            ["/var/lib/cloud/", "cloud-init state, so it does not redo first boot"]
        ],
        traps: [
            "Containers do not boot their own kernel. If the question says a separate kernel, it is a VM.",
            "An OVA is a template package, not a running instance.",
            "Block storage attached to an instance is still partitioned and mounted by the guest like a normal disk."
        ],
        q: [
            mc("What do a container and a virtual machine not share?", ["The host CPU", "A kernel of their own: the VM has one, the container uses the host kernel", "A network", "Disk files"], 1, "VMs boot a guest kernel. Containers are processes on the host kernel."),
            mc("Which piece is the saved machine you clone, not the running one?", ["Instance", "OVF or OVA template", "Block device already mounted", "cloud-init status"], 1, "The template is the image. The instance is the clone that runs."),
            mc("What does cloud-init do on a new cloud instance?", ["Replaces GRUB", "Applies first-boot settings such as users, hostname, and keys", "Compiles the guest kernel", "Purges apt lists"], 1, "It is first-boot configuration, then it records state so it does not repeat.")
        ]
    });

    L({
        id: "103.1a",
        obj: "103.1",
        part: [1, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Command line, help, history",
        weight: 4,
        back: "Every earlier objective was a command. This is how you find the next one and repeat the last one.",
        know: [
            "`man 1` is user commands, `man 5` is file formats, `man 8` is admin commands. `man -k word` and `apropos word` search the whatis database. `whatis cmd` is the one-line summary.",
            "`type cmd` says alias, function, builtin, or file. `which cmd` prints the path on `$PATH`. `whereis cmd` prints binary, source, and man page.",
            "History: `history`, `!n` reruns line n, `!!` reruns the last command, `!string` reruns the last command that started with that string. Ctrl-R searches backward.",
            "`HISTFILE` is usually `~/.bash_history`. `HISTSIZE` is how many lines the shell keeps.",
            "`uname -a` is kernel and machine. `hostname` is the name. `date` is the clock."
        ],
        cmd: [
            ["man 5 passwd", "Manual for the passwd file, not the command"],
            ["man -k cron", "Search man pages"],
            ["whatis ls", "One-line description"],
            ["type cd", "cd is a shell builtin"],
            ["which ls", "Path of the ls that PATH would run"],
            ["whereis passwd", "Binary and man page locations"],
            ["history", "Numbered command list"],
            ["!!", "Repeat the previous command"],
            ["uname -a", "Kernel, hostname, architecture"]
        ],
        files: [
            ["~/.bash_history", "Saved history, named by HISTFILE"],
            ["/usr/share/man", "Man page files"]
        ],
        traps: [
            "`man passwd` opens section 1, the command. The file format is `man 5 passwd`.",
            "`which` does not see shell builtins. `type` does. `cd` has no `which` result that matters.",
            "`!!` runs immediately. It is not a preview."
        ],
        q: [
            mc("You want the file format of `/etc/passwd`, not the `passwd` command. Which invocation?", ["man passwd", "man 5 passwd", "man 8 passwd", "whatis 5"], 1, "Section 5 is file formats. Section 1 is commands. Section 8 is system administration."),
            mc("Which command tells you that `cd` is a shell builtin?", ["which cd", "whereis cd", "type cd", "find cd"], 2, "`type` knows aliases, functions, and builtins. `which` only searches `$PATH`."),
            fill("Type the history expansion that repeats the previous command.", ["!!"], "`!n` repeats a numbered line. `!!` is the last one."),
            mc("`man -k partition` is the same idea as which command?", ["whatis partition", "apropos partition", "whereis partition", "type partition"], 1, "`man -k` and `apropos` search the short descriptions. `whatis` is one page.")
        ]
    });

    L({
        id: "103.1b",
        obj: "103.1",
        part: [2, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Variables and quoting",
        weight: 4,
        back: "`HISTSIZE` and `HISTFILE` from the previous lesson are shell variables. This lesson is how every variable is set, exported, and quoted.",
        know: [
            "`NAME=value` sets a shell variable for this shell only. `export NAME` puts it in the environment of child processes. `export NAME=value` does both.",
            "`env` and `printenv` show the environment. `set` shows shell variables too, including ones that were not exported.",
            "`NAME=value command` sets the variable for that one command. The shell's own copy is unchanged.",
            "Single quotes are literal. Double quotes expand `$VAR` and backticks. Backslash escapes the next character.",
            "`unset NAME` removes it. `$PATH` is the search list. The shell hashes command locations. `hash -r` forgets them."
        ],
        cmd: [
            ["export PATH=$PATH:/opt/bin", "Add a directory for child processes"],
            ["NAME=value command", "Environment for one command"],
            ["env", "Print the environment"],
            ["set", "Print shell variables"],
            ["unset NAME", "Remove a variable"],
            ["echo \"$HOME\"", "Expand, and keep spaces"]
        ],
        files: [
            ["/etc/environment", "Simple KEY=value pairs for login on some systems"],
            ["~/.bashrc", "Interactive shell variables. Covered again in 105.1"]
        ],
        traps: [
            "A variable set without `export` is invisible to scripts and other programs you launch.",
            "Single quotes do not expand `$HOME`. Double quotes do.",
            "`VAR=1` with a space around `=` is a command named `VAR`, not an assignment."
        ],
        q: [
            mc("A script you start cannot see `EDITOR`, which you set in this shell. Why?", ["EDITOR was not exported", "EDITOR must live in /etc/fstab", "Only root can set variables", "echo was not used"], 0, "Child processes receive the environment. `export` copies the variable there."),
            mc("Which quoting keeps the text `$HOME` as those five characters?", ["double quotes", "single quotes", "no quotes", "backticks"], 1, "Single quotes suppress expansion. Double quotes expand variables."),
            fill("Type the assignment that runs one command with DEBUG=1 and does not change the shell's DEBUG.", ["DEBUG=1 command"], "The form is NAME=value immediately followed by the command. No semicolon."),
            mc("`env` versus `set` in bash. Which shows a variable that was not exported?", ["env only", "set", "neither", "printenv only"], 1, "`set` prints shell variables. `env` and `printenv` print the environment.")
        ]
    });

    L({
        id: "103.2",
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Text filters",
        weight: 2,
        back: "Quoting from 103.1 matters the moment a filter sees spaces. These tools only change text streams. They do not search the disk. That is `find`, later.",
        know: [
            "`cat` concatenates. `tac` reverses lines. `head` and `tail` take the ends. `tail -f` follows a growing file. `nl` numbers lines.",
            "`wc -l` lines, `wc -w` words, `wc -c` bytes.",
            "`sort` orders lines. `sort -n` is numeric. `uniq` removes adjacent duplicates, so it almost always follows `sort`. `uniq -c` counts runs. `uniq -u` prints lines that were unique.",
            "`cut -d: -f1` picks a field. `paste` joins lines of files. `tr a-z A-Z` translates. `tr -d` deletes a set. `tr -s` squeezes repeats.",
            "Also on the list: `od` (octal dump), `split`, `fmt`, `pr`, `expand` and `unexpand` (tabs), `join`."
        ],
        cmd: [
            ["tail -n 20 file", "Last 20 lines"],
            ["tail -f /var/log/syslog", "Follow new lines"],
            ["wc -l file", "Line count"],
            ["sort file | uniq -c", "Counts of identical lines"],
            ["cut -d: -f1,3 /etc/passwd", "Fields 1 and 3"],
            ["tr -d '\\r'", "Delete characters"],
            ["nl file", "Number lines"],
            ["od -c file", "Show bytes"]
        ],
        files: [
            ["/etc/passwd", "The usual cut practice file: colon-separated"],
            ["/usr/share/dict/words", "A word list several filters are demonstrated on"]
        ],
        traps: [
            "`uniq` only collapses neighbors. Unsorted input keeps duplicates that are not adjacent.",
            "`sort` without `-n` sorts `10` before `2`.",
            "`cut -f` without `-d` splits on tab, not on spaces."
        ],
        q: [
            mc("Why does `uniq` leave duplicate lines in a file?", ["uniq only works on numbers", "The duplicate lines are not next to each other", "uniq cannot read pipes", "The file is over 100 lines"], 1, "Sort first. `uniq` only compares a line to the one before it."),
            mc("Which command prints the login name, field 1, from `/etc/passwd`?", ["cut -d: -f1 /etc/passwd", "cut -d' ' -f1 /etc/passwd", "tr : /etc/passwd", "wc -l /etc/passwd"], 0, "The separator is a colon. Field 1 is the name. Field 3 is the uid."),
            fill("Type the command that follows a log file and prints lines as they are appended.", ["tail -f"], "`tail` without `-f` prints once and exits. `-n` chooses how many lines."),
            mc("`sort | uniq -c` is used instead of `uniq` alone because you need what?", ["A numeric sort of the original file", "A count of how many times each line occurs", "The first column only", "Carriage returns removed"], 1, "`-c` prefixes each surviving line with its count. Sort makes the equals adjacent.")
        ]
    });

    L({
        id: "103.3a",
        obj: "103.3",
        part: [1, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Files, directories, globs",
        weight: 4,
        back: "Filters in 103.2 read files. This objective creates, copies, moves, and deletes the files those filters see.",
        know: [
            "`cp`, `mv`, `rm`, `mkdir`, `rmdir`, `touch`. `mv` is also rename.",
            "`cp -r` and `rm -r` recurse. `cp -a` preserves ownership, permissions, and links as far as the user can. `cp -i` and `rm -i` ask before overwrite or delete.",
            "`rmdir` only removes empty directories. `rm -r` removes a directory that still has files.",
            "Globs are expanded by the shell before the command runs: `*` any string, `?` one character, `[abc]` one of those characters, `[a-z]` a range, `[!a]` or `[^a]` one character that is not a.",
            "A glob that matches nothing is left as the literal text in bash unless `nullglob` is set. A leading dot is not matched by `*`."
        ],
        cmd: [
            ["cp -a src dest", "Copy and keep attributes"],
            ["cp -r dir backup", "Copy a directory tree"],
            ["mv old new", "Rename or move"],
            ["rm -r dir", "Delete a non-empty directory"],
            ["mkdir -p a/b/c", "Create parent directories"],
            ["touch file", "Create an empty file or update mtime"]
        ],
        files: [
            [".", "Current directory. Not matched as a name you delete by accident if you know what `*` skips"],
            ["~", "Home, expanded by the shell like a glob"]
        ],
        traps: [
            "`rm -rf /` style questions: there is no trash. `-f` means do not ask.",
            "`*` does not match hidden names starting with `.`.",
            "The shell expands `*.log` before `rm` runs. `rm` does not see the asterisk."
        ],
        q: [
            mc("Which copy keeps permissions and ownership when you are allowed to?", ["cp -r", "cp -a", "cp -i", "mv -a"], 1, "`-a` is archive mode. `-r` recurses but does not promise the same attribute copy. `-i` only prompts."),
            mc("Which glob matches exactly three-letter names ending in `t`, such as `cat`?", ["*t", "?t", "??t", "[cat]"], 2, "`?` is one character. Two question marks plus `t` is three characters. `*t` can be any length."),
            fill("Type the command that creates the directory path work/logs including parents.", ["mkdir -p work/logs"], "Without `-p`, mkdir fails if `work` does not exist."),
            mc("Why does `rm *` leave `.secret` in the directory?", ["rm skips unreadable files", "The shell glob * does not match names that start with a dot", "rm only deletes one file", ".secret is a directory"], 1, "Hidden names need an explicit pattern such as `.*` or the literal name.")
        ]
    });

    L({
        id: "103.3b",
        obj: "103.3",
        part: [2, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "find and archives",
        weight: 4,
        back: "Globs from 103.3a only see one directory's names. `find` walks a tree. Archives then pack that tree into one file.",
        know: [
            "`find /path -name '*.conf' -type f`. `-name` is case-sensitive. `-iname` is not. `-type f` file, `d` directory, `l` symlink.",
            "`-mtime 1` is 24 to 48 hours ago. `-mtime -1` is less than 1 day. `-mtime +1` is more than 1 day. `-user`, `-size +10M`, `-perm -4000` (all of those mode bits, used for suid).",
            "`-exec command {} \\;` runs once per file. `-exec command {} +` batches. `find -print0 | xargs -0` is the safe pipe when names contain spaces.",
            "`locate name` uses a database built by `updatedb`. It is fast and stale.",
            "`tar -cvf out.tar dir` creates, `-xvf` extracts, `-tvf` lists. `-z` gzip, `-j` bzip2, `-J` xz. The archive name follows `-f`.",
            "`gzip`, `bzip2`, `xz` compress a file in place. Add `-d` to decompress. `dd if= of= bs= count=` copies raw bytes. `cpio` and `file` are on the objective too. `file` reports the type."
        ],
        cmd: [
            ["find /etc -name '*.conf' -type f", "Files by name"],
            ["find /var -mtime -1 -type f", "Modified in the last day"],
            ["find . -exec ls -l {} \\;", "Run a command per file"],
            ["updatedb", "Refresh the locate database"],
            ["locate passwd", "Search that database"],
            ["tar -czf backup.tar.gz /etc", "Gzipped tar archive"],
            ["tar -tzf backup.tar.gz", "List a gzipped archive"],
            ["dd if=/dev/sda of=disk.img bs=4M", "Raw copy"],
            ["file /bin/ls", "What kind of file this is"]
        ],
        files: [
            ["/var/lib/mlocate/mlocate.db", "One common locate database path"],
            ["/etc/updatedb.conf", "Paths updatedb skips"]
        ],
        traps: [
            "`-mtime -1` is not `exactly one day`. The sign is the whole question.",
            "`tar -f` must be next to the archive name. `tar -cfz out.tgz dir` can take `z` as the archive name.",
            "`locate` will not see a file created after the last `updatedb`."
        ],
        q: [
            mc("Which `find` test selects files modified less than one day ago?", ["-mtime 1", "-mtime -1", "-mtime +1", "-mmin 1"], 1, "No sign means the 24-to-48-hour bucket. Minus means younger than that many days. Plus means older."),
            fill("Type the full tar command that creates a gzip archive site.tar.gz from the directory site.", ["tar -czf site.tar.gz site"], "`-c` create, `-z` gzip, `-f` then the archive name."),
            mc("`locate` does not list a file you just created. Why?", ["locate only sees /usr", "The locate database has not been rebuilt", "The file is not a text file", "locate ignores names shorter than 5 characters"], 1, "Run `updatedb`. `locate` does not walk the disk live."),
            mc("Which invocation deletes class files even when a name contains a space?", ["find . -name '*.class' | xargs rm", "find . -name '*.class' -print0 | xargs -0 rm", "rm find *.class", "locate -0 class"], 1, "`-print0` and `xargs -0` use NUL separators, so spaces stay inside one name.")
        ]
    });

    L({
        id: "103.4a",
        obj: "103.4",
        part: [1, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Redirects and here documents",
        weight: 4,
        back: "103.2 filters read stdin and write stdout. This objective is how you point those streams at files.",
        know: [
            "File descriptor 0 is stdin, 1 is stdout, 2 is stderr. `>` writes stdout and truncates. `>>` appends. `<` reads stdin from a file.",
            "`2>` redirects stderr. `2>>` appends it. `>file 2>&1` sends both to the file. `&>file` is the bash shortcut for the same thing.",
            "Order matters. `2>&1 >file` points stderr at the current stdout (the terminal), then points stdout at the file. Stderr does not follow.",
            "`<<END` is a here document. The shell feeds the following lines until a line that is only `END`. `<<<'text'` is a here string.",
            "`/dev/null` discards data. `/dev/zero` supplies zero bytes. `cmd </dev/null` gives a command immediate end of file."
        ],
        cmd: [
            ["cmd >out 2>err", "Split stdout and stderr"],
            ["cmd >out 2>&1", "Both streams into out"],
            ["cmd >>log", "Append stdout"],
            ["cmd <<EOF", "Here document until a line EOF"],
            ["cmd <<<'one line'", "Here string"],
            ["cmd >/dev/null 2>&1", "Throw both streams away"]
        ],
        files: [
            ["/dev/null", "Discard"],
            ["/dev/zero", "Infinite zero bytes"]
        ],
        traps: [
            "`2>&1 >file` is not the same as `>file 2>&1`. Only the second one files both streams.",
            "`>` truncates before the command runs. Redirecting a file onto itself can empty it.",
            "A here-document terminator must be alone on the line. Spaces in front of it do not count unless you quoted the operator in the way bash expects."
        ],
        q: [
            mc("Which redirection stores both stdout and stderr in `build.log`?", ["cmd 2>&1 >build.log", "cmd >build.log 2>&1", "cmd 2>build.log", "cmd <build.log 2>&1"], 1, "Point stdout at the file first, then point stderr at stdout."),
            mc("What does `>>` do that `>` does not?", ["Redirects stderr", "Appends instead of truncating", "Reads the file as stdin", "Closes the descriptor"], 1, "`>` truncates. `>>` adds to the end."),
            fill("Type the device file that discards any data written to it.", ["/dev/null"], "`/dev/zero` is a source of zeros, not a drain."),
            mc("A here document ends when what happens?", ["The command exits", "A line contains only the terminator word", "stdin is /dev/zero", "The file reaches 4 KB"], 1, "The word after `<<` is the terminator. It must appear alone.")
        ]
    });

    L({
        id: "103.4b",
        obj: "103.4",
        part: [2, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Pipes and substitution",
        weight: 4,
        back: "Redirects in 103.4a attach streams to files. A pipe attaches stdout of one command to stdin of the next. `find -print0 | xargs -0` from 103.3b is this objective.",
        know: [
            "`cmd1 | cmd2` connects stdout to stdin. Stderr does not enter the pipe unless you add `2>&1`.",
            "`tee file` copies stdin to stdout and to the file. It is how you watch a pipeline and save it.",
            "`xargs` turns stdin lines into arguments. `xargs -0` expects NUL separators.",
            "Command substitution: `$(cmd)` or backticks. The shell replaces the substitution with the command's stdout, then runs the outer command.",
            "Backticks and `$()` do not capture stderr. A failing command can still produce empty substitution."
        ],
        cmd: [
            ["cmd1 | cmd2", "Stdout of the first is stdin of the second"],
            ["cmd | tee saved.txt", "Save a copy and pass the stream on"],
            ["cmd | xargs -n 1 rm", "Turn lines into arguments"],
            ["echo $(date)", "Substitution becomes arguments"],
            ["cmd 2>&1 | tee log", "Capture stderr in the pipe too"]
        ],
        files: [
            ["/dev/stdin", "A name for standard input when a program insists on a path"]
        ],
        traps: [
            "A pipe does not carry stderr. Errors still hit the terminal and are missing from `tee` unless you merged them.",
            "`xargs` splits on whitespace. Names with spaces need `-0` and a NUL producer.",
            "`$(cmd)` output used unquoted is split by the shell. Quote it when it is one argument."
        ],
        q: [
            mc("Stderr of `make` is missing from the log. You used `make | tee log`. What is wrong?", ["tee only stores stderr", "A pipe carries stdout, not stderr", "tee must be first", "make writes logs only to syslog"], 1, "Add `2>&1` before the pipe if the log should contain errors."),
            fill("Type the command that saves stdin to audit.txt and also passes that same stream to the next command.", ["tee audit.txt"], "`tee` is the split. A plain redirect would not pass the stream on."),
            mc("What does `$(uname -r)` become in a command line?", ["The literal text $(uname -r)", "The stdout of uname -r", "The stderr of uname", "A background job"], 1, "Command substitution inserts stdout. Stderr is not inserted."),
            mc("Which pipeline deletes files whose names contain spaces, given NUL-separated input?", ["xargs rm", "xargs -0 rm", "xargs -n rm", "tee -0 rm"], 1, "`-0` is the NUL mode. Default `xargs` splits on spaces.")
        ]
    });

    L({
        id: "103.5a",
        obj: "103.5",
        part: [1, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Processes and signals",
        weight: 4,
        back: "A pipeline from 103.4b is several processes. This objective is how you list them, stop them, and keep one running after logout.",
        know: [
            "`ps aux` and `ps -ef` list processes. `pstree` shows parents. `top` refreshes. `pgrep name` prints pids. `pkill name` signals by name. `killall name` too.",
            "Job control: `cmd &` backgrounds, Ctrl-Z stops, `bg` resumes in the background, `fg` brings it to the foreground, `jobs` lists shell jobs.",
            "`kill pid` sends SIGTERM (15). The process can catch it and clean up. `kill -9 pid` is SIGKILL. It cannot be caught or ignored. `kill -l` lists names.",
            "SIGHUP is 1. Terminal hangup sends it. `nohup cmd &` ignores SIGHUP and writes to `nohup.out` if stdout is still the terminal. `disown` removes a job from the shell's list.",
            "`uptime` and the first line of `top` show load. `free` shows memory. `/proc/PID/` is the kernel's view of one process."
        ],
        cmd: [
            ["ps aux", "BSD-style process list"],
            ["ps -ef", "Every process, full format"],
            ["pgrep -a sshd", "Pids matching a name"],
            ["kill 1234", "SIGTERM"],
            ["kill -9 1234", "SIGKILL"],
            ["kill -l", "Signal names and numbers"],
            ["jobs", "Jobs of this shell"],
            ["nohup cmd &", "Ignore hangup"],
            ["fg %1", "Foreground job 1"]
        ],
        files: [
            ["/proc", "One directory per pid"],
            ["nohup.out", "Default nohup stdout if you did not redirect"]
        ],
        traps: [
            "SIGKILL cannot be handled. If the question says the program must flush its files, the signal is SIGTERM, not 9.",
            "`kill` with no signal is 15, not 9.",
            "`ps` without options shows this terminal only. The exam list of everyone is `ps aux` or `ps -ef`."
        ],
        q: [
            mc("A process ignores `kill pid` and you accept data loss. What do you send?", ["SIGHUP", "SIGTERM", "SIGKILL", "SIGSTOP"], 2, "15 can be caught. 9 cannot. The default `kill` is 15."),
            fill("Type the signal number of SIGTERM.", ["15"], "1 is SIGHUP. 9 is SIGKILL. 15 is SIGTERM."),
            mc("Ctrl-Z then `bg` does what?", ["Kills the job", "Stops the job, then resumes it in the background", "Sends SIGKILL", "Detaches a screen session"], 1, "Ctrl-Z is SIGTSTP, a stop. `bg` continues that job in the background. `fg` would put it back in front."),
            mc("Why start a long job with `nohup`?", ["To raise its priority", "So SIGHUP on logout does not stop it", "To bind it to port 1", "So it runs as root"], 1, "`nohup` makes the process ignore hangup. It is not a priority tool. That is `nice`.")
        ]
    });

    L({
        id: "103.5b",
        obj: "103.5",
        part: [2, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "screen and tmux",
        weight: 4,
        back: "`nohup` from 103.5a keeps one command alive. A multiplexer keeps a whole terminal session you can detach and reattach.",
        know: [
            "GNU screen: `screen` starts, `screen -ls` lists, `screen -r` reattaches, `screen -S name` names a session.",
            "Default screen prefix is Ctrl-A. Then `d` detaches. `c` creates a window. `n` and `p` move between windows.",
            "tmux: `tmux` starts, `tmux ls` lists, `tmux attach` or `tmux a` reattaches, `tmux new -s name` names a session.",
            "Default tmux prefix is Ctrl-B. Then `d` detaches. `c` creates a window. `%` and `\"` split panes.",
            "Detach survives SSH disconnect. The session stays on the server under your user."
        ],
        cmd: [
            ["screen -S work", "Named screen session"],
            ["screen -ls", "List screen sessions"],
            ["screen -r work", "Reattach"],
            ["tmux new -s work", "Named tmux session"],
            ["tmux ls", "List tmux sessions"],
            ["tmux attach -t work", "Reattach"]
        ],
        files: [
            ["~/.screenrc", "screen defaults"],
            ["~/.tmux.conf", "tmux defaults"]
        ],
        traps: [
            "Ctrl-A is screen. Ctrl-B is tmux. The exam swaps the prefix.",
            "`screen -r` fails if the session is still attached elsewhere. `-d -r` detaches the other client first.",
            "Closing the last window ends the session. Detach does not."
        ],
        q: [
            mc("Which prefix does GNU screen use by default?", ["Ctrl-B", "Ctrl-A", "Ctrl-Z", "Ctrl-D"], 1, "screen is Ctrl-A. tmux is Ctrl-B. Ctrl-Z is job stop. Ctrl-D is end of file."),
            fill("Type the tmux command that reattaches to a session named work.", ["tmux attach -t work", "tmux a -t work"], "`screen -r work` is the screen equivalent, not tmux."),
            mc("SSH drops. The editor was inside a detached multiplexer. What is true?", ["The editor received SIGKILL when SSH died", "The session is still on the server and can be reattached", "nohup.out holds the editor", "The process moved to pid 1 and exited"], 1, "Detach is the point. The session is not a child of the dead SSH in a way that kills it."),
            mc("`screen -ls` shows a session as Attached and `screen -r` refuses. What flag detaches the other client and attaches you?", ["screen -d -r", "screen -S", "screen -wipe only", "tmux kill-server"], 0, "`-d -r` detaches the existing client, then attaches you.")
        ]
    });

    L({
        id: "103.6",
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Nice and renice",
        weight: 2,
        back: "103.5a listed processes in `top`. The NI column is this objective. A higher nice value means a lower scheduling priority.",
        know: [
            "Nice values run from -20 (most favored) to 19 (least favored). The default for a new process is 0.",
            "`nice -n 10 cmd` starts a command with nice 10. Only root can set a negative nice (raise priority above normal).",
            "`renice -n 5 -p PID` changes a running process. `renice -n 5 -u user` changes that user's processes.",
            "In `top`, press `r` to renice. NI is the nice value. PRI is the priority the scheduler is using.",
            "Nice is not a limit on CPU time. It is a hint used when the CPU is busy."
        ],
        cmd: [
            ["nice -n 10 cmd", "Start slower than normal"],
            ["nice -n -5 cmd", "Start more favored. Root only"],
            ["renice -n 15 -p 1234", "Change a running pid"],
            ["renice -n 10 -u maria", "Change one user's processes"]
        ],
        files: [
            ["/proc/PID/stat", "Raw priority and nice fields"]
        ],
        traps: [
            "A bigger nice number is less urgent, not more. -20 is the aggressive end.",
            "A normal user cannot `renice` down to a negative value, and cannot raise priority back once they have niced a process up.",
            "`nice` with no `-n` adds 10. `nice cmd` is nice 10, not nice 0."
        ],
        q: [
            mc("Which nice value is the most favored by the scheduler?", ["19", "10", "0", "-20"], 3, "Negative is higher priority. 19 is the nicest, meaning it yields."),
            mc("A normal user runs `nice -n -5 make`. What happens?", ["make runs at nice -5", "The kernel rejects it because only root can lower the nice value", "make runs at nice 5", "The load average is capped at 5"], 1, "Negative nice is a priority increase. Unprivileged users cannot do it."),
            fill("Type the command that sets pid 4400 to nice 12.", ["renice -n 12 -p 4400"], "`nice` starts a new command. `renice` changes a pid."),
            mc("`nice backup` with no number starts backup at which nice value?", ["0", "1", "10", "19"], 2, "The default adjustment is +10 when `-n` is omitted.")
        ]
    });

    L({
        id: "103.7a",
        obj: "103.7",
        part: [1, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "Regular expressions",
        weight: 3,
        back: "Globs from 103.3a are shell filename patterns. Regular expressions are a different language, used by `grep` and `sed` next.",
        know: [
            "`.` is any one character. `*` repeats the previous atom zero or more times. `.*` is any string. A bare `*` is not 'anything'.",
            "`^` anchors the start of the line. `$` anchors the end. `^$` is an empty line.",
            "`[abc]` is one of those characters. `[a-z]` is a range. `[^abc]` is one character that is not a, b, or c.",
            "Basic regex (grep's default, and sed): `+`, `?`, `|`, `()`, and `{}` are literal unless you backslash them. Extended regex (`grep -E`) gives those operators their special meaning without the backslash.",
            "`grep -F` or `fgrep` is a fixed string. Dots and stars are not special."
        ],
        cmd: [
            ["grep '^root' /etc/passwd", "Lines starting with root"],
            ["grep 'sh$' /etc/passwd", "Lines ending in sh"],
            ["grep -E 'a+' file", "Extended regex, one or more a"],
            ["grep -F 'file.txt' log", "Literal dot, not any character"]
        ],
        files: [
            ["/etc/passwd", "The file most regex examples are run against"]
        ],
        traps: [
            "A glob `*` and a regex `*` are not the same. In a regex, `*` needs something in front of it to repeat.",
            "`[^0-9]` is 'not a digit'. `^` at the start of the line is an anchor. `^` just inside `[]` is negation.",
            "Default `grep` will not treat `a+` as one-or-more. You need `a\\+` or `grep -E 'a+'`."
        ],
        q: [
            mc("In a regular expression, what does `*` apply to?", ["The whole line", "The previous atom", "The next atom", "Any filename"], 1, "`*` is a quantifier. `.*` means any character, repeated. A glob `*` is a different syntax."),
            mc("Which pattern matches only lines that end with `sh`?", ["sh$", "^sh", "sh*", "[sh]"], 0, "`$` is the end anchor. `^sh` is the start. `sh*` is s followed by zero or more h."),
            fill("Type the grep option that turns on extended regular expressions.", ["-E"], "Extended means `+ ? | () {}` work without backslashes. `-F` is the opposite: fixed strings."),
            mc("What does `[^0-9]` match?", ["A line that starts with a digit", "One character that is not a digit", "The end of the line", "Zero or more digits"], 1, "Inside brackets, a leading caret negates the class. It matches one character.")
        ]
    });

    L({
        id: "103.7b",
        obj: "103.7",
        part: [2, 2],
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "grep and sed",
        weight: 3,
        back: "The regex from 103.7a is useless until a tool applies it. `grep` selects lines. `sed` changes them. Both default to basic regex.",
        know: [
            "`grep -i` ignores case. `-v` inverts. `-n` adds line numbers. `-c` counts matching lines. `-l` prints filenames only. `-r` recurses. `-w` is a whole word. `-E` is extended. `-F` is fixed.",
            "`sed 's/old/new/'` replaces the first match on each line. `s/old/new/g` replaces all on the line. `&` in the replacement is the text that matched.",
            "`sed -n '5,10p'` prints only those lines. Without `-n`, sed prints every line, plus the `p` flag would double the matches.",
            "`sed -i` edits the file in place. On some builds `-i` wants a backup suffix. The exam cares that `-i` writes the file.",
            "Addresses: `sed '/^#/d'` deletes comment lines. `sed '1d'` deletes line 1. `sed -n '/error/p'` prints matching lines."
        ],
        cmd: [
            ["grep -n error log", "Matches with line numbers"],
            ["grep -v '^#' file", "Lines that are not comments"],
            ["grep -rl TODO src", "Files that contain the pattern"],
            ["sed 's/foo/bar/g' file", "Replace all on each line"],
            ["sed -n '1,5p' file", "Print a range and nothing else"],
            ["sed -i 's/old/new/g' file", "Edit the file itself"]
        ],
        files: [
            ["/etc/passwd", "Still the practice file for both tools"]
        ],
        traps: [
            "`grep -c` counts matching lines, not matches. Two hits on one line count as 1.",
            "`sed` without `g` changes only the first match on each line.",
            "`sed -n` without `p` prints nothing. People add `-n` and then wonder where the output went."
        ],
        q: [
            mc("Which `grep` prints names of files under `src` that contain `TODO`, and not the matching lines?", ["grep -n TODO src", "grep -rl TODO src", "grep -c TODO src", "grep -v TODO src"], 1, "`-l` is filenames. `-r` walks directories. `-c` is a count. `-v` inverts."),
            fill("Type the sed expression that replaces every foo on each line with bar. Do not include the sed command, only the expression in single quotes as you would type it, starting with s.", ["s/foo/bar/g"], "Without `g`, only the first foo on each line changes."),
            mc("`sed -n '3p' file` prints what?", ["The whole file, and line 3 twice", "Only line 3", "Nothing, because -n blocks p", "Lines 1 through 3"], 1, "`-n` suppresses automatic printing. `p` prints the addressed line."),
            mc("`grep -c root /etc/passwd` returns 1 even though the letters root appear in a comment on that same line twice. Why is the count 1?", ["-c counts lines, not matches", "-c stops at the first file", "root is a username so it is ignored", "-c is case sensitive and the second hit differs"], 0, "The count is matching lines. Use another tool if you need the number of hits inside a line.")
        ]
    });

    L({
        id: "103.8",
        cert: "lpic1",
        exam: "101-500",
        topic: "103",
        topicName: "GNU and Unix Commands",
        topicWeight: 26,
        title: "vi",
        weight: 3,
        back: "`sed` from 103.7b edits streams. `vi` edits a file on screen. The exam tests modes and the commands, not a config file.",
        know: [
            "Three modes: normal (keys are commands), insert (keys are text), and command-line (a `:` prompt). Esc returns to normal.",
            "Enter insert: `i` before the cursor, `a` after, `o` on a new line below, `O` on a new line above. `I` at the start of the line, `A` at the end.",
            "Movement in normal mode: `h j k l`, `w` next word, `b` back a word, `0` start of line, `$` end of line, `gg` top, `G` bottom, `:n` go to line n.",
            "`x` deletes a character. `dd` deletes a line. `yy` yanks a line. `p` pastes after the cursor. `u` undoes. Ctrl-R redoes in vim, which is the `vi` on Linux. `/pat` searches forward, `n` repeats, `N` reverses.",
            "`:w` writes. `:q` quits. `:wq` or `:x` or `ZZ` writes and quits. `:q!` quits and drops changes. `:set number` shows line numbers."
        ],
        cmd: [
            ["vi file", "Open a file"],
            ["i", "Insert before the cursor"],
            ["dd", "Delete the current line"],
            ["yy", "Yank the current line"],
            ["p", "Put the yanked text after the cursor"],
            [":wq", "Save and quit"],
            [":q!", "Quit without saving"],
            ["/error", "Search forward"]
        ],
        files: [
            ["~/.vimrc", "vim settings. Not required to pass, but :set number can live here"]
        ],
        traps: [
            "Typing `dd` while still in insert mode writes the letters dd into the file. Esc first.",
            "`:q` refuses if the buffer changed. `:q!` is the discard. `:wq` is the save.",
            "`ZZ` writes. It is not an undo. Undo is `u`."
        ],
        q: [
            mc("You opened vi and need to type text immediately before the cursor. Which key, from normal mode?", ["a", "i", ":i", "o"], 1, "`i` inserts before the cursor. `a` inserts after it. `o` opens a new line below."),
            mc("Which command saves and quits?", [":q!", ":wq", ":set number", "u"], 1, "`:q!` discards. `u` undoes. `:wq`, `:x`, and `ZZ` save and quit."),
            fill("Type the normal-mode command that deletes the current line.", ["dd"], "`x` deletes one character. `dw` deletes a word."),
            mc("Searches and `dd` do nothing useful and the letters appear in the file. Which mode are you in?", ["normal", "insert", "command-line", "visual"], 1, "Insert mode types text. Esc returns to normal, where `dd` and `/` are commands.")
        ]
    });

    L({
        id: "104.1",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "Partitions and filesystems",
        weight: 2,
        back: "102.1 chose the layout. This objective creates it: partition table, filesystem, swap. `fdisk -l` from that lesson is the inspection half.",
        know: [
            "MBR tools: `fdisk`. GPT tools: `gdisk`. `parted` does both. Write the table before you leave the tool (`w` in fdisk).",
            "Partition type codes you may see: 83 Linux, 82 swap, fd Linux RAID. GPT has GUID types with the same roles.",
            "`mkfs.ext4 /dev/sdb1`, also `mkfs.xfs`, `mkfs.vfat`. `mkfs` calls the type-specific program. This destroys existing data on that partition.",
            "`mkswap /dev/sdb2` then `swapon /dev/sdb2`. `swapoff` disables it. Swap entries in fstab use type `swap`.",
            "ext2 has no journal. ext3 adds a journal. ext4 adds extents. XFS is a separate filesystem with its own tools."
        ],
        cmd: [
            ["fdisk /dev/sdb", "MBR partition editor"],
            ["gdisk /dev/sdb", "GPT partition editor"],
            ["parted /dev/sdb", "Either table type"],
            ["mkfs.ext4 /dev/sdb1", "Create an ext4 filesystem"],
            ["mkswap /dev/sdb2", "Create a swap signature"],
            ["swapon -a", "Enable swap from fstab"]
        ],
        files: [
            ["/etc/fstab", "Swap and filesystem mounts. Details are 104.3"],
            ["/proc/swaps", "Swap that is actually on"]
        ],
        traps: [
            "`mkfs` on the wrong device wipes it. The exam still expects you to know that `mkfs.ext4` takes the partition, not the mount point.",
            "Creating a partition does not create a filesystem. `fdisk` then `mkfs` are two steps.",
            "`mkswap` does not enable swap. `swapon` does."
        ],
        q: [
            mc("You partitioned `/dev/sdb1` with fdisk. `mount` says it has no filesystem. What is missing?", ["swapon", "mkfs.ext4 /dev/sdb1", "grub-install /dev/sdb1", "ldconfig"], 1, "The partition table only reserves space. `mkfs` builds the filesystem."),
            fill("Type the command that writes a swap signature on /dev/sdb2.", ["mkswap /dev/sdb2"], "Enabling it is a second command, `swapon`."),
            mc("Which tool is the GPT partition editor on this objective?", ["mkswap", "gdisk", "e2fsck", "ldconfig"], 1, "`gdisk` edits GPT. `parted` can too. `fdisk` is the MBR tool the objective pairs against it."),
            mc("ext3 differs from ext2 by adding what?", ["GPT support", "A journal", "LVM snapshots", "A FAT compatibility layer"], 1, "The journal is the ext3 change. ext4 then adds extents and larger limits.")
        ]
    });

    L({
        id: "104.2",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "Filesystem integrity",
        weight: 2,
        back: "104.1 created the filesystem. This objective checks it, repairs it, and reports free space and free inodes.",
        know: [
            "`df -h` is free space in human units. `df -i` is free inodes. A disk can have free bytes and still fail creates because inodes are gone.",
            "`du -sh dir` is how much a tree uses. `du` walks files. `df` asks the filesystem.",
            "`fsck` and `e2fsck` repair ext filesystems. The filesystem must be unmounted, or mounted read-only. Root is checked before it is mounted read-write.",
            "`tune2fs -l /dev/sdb1` lists superblock settings. `tune2fs -c` and `-i` set mount-count and time intervals between checks. `dumpe2fs` dumps the same family of details.",
            "XFS repair is `xfs_repair`, not `fsck.ext4`. The fstab pass field: 0 means do not fsck, 1 is root, 2 is other filesystems."
        ],
        cmd: [
            ["df -h", "Free space"],
            ["df -i", "Free inodes"],
            ["du -sh /var", "Space used by a tree"],
            ["fsck /dev/sdb1", "Check an unmounted filesystem"],
            ["tune2fs -l /dev/sdb1", "Show ext superblock"],
            ["xfs_repair /dev/sdb1", "Repair XFS"],
            ["dumpe2fs /dev/sdb1", "Detailed ext dump"]
        ],
        files: [
            ["/etc/fstab", "The sixth field is the fsck pass"],
            ["/lost+found", "Orphaned files fsck reconnects on ext filesystems"]
        ],
        traps: [
            "Running a full `e2fsck` on a mounted read-write filesystem corrupts it. Unmount first.",
            "`df` and `du` disagree when a deleted file is still held open by a process. `df` still counts those blocks.",
            "Out of inodes is not out of space. `df -h` can look fine while `df -i` is at 100%."
        ],
        q: [
            mc("Users cannot create files. `df -h` shows free space. What do you check next?", ["df -i", "swapon", "ldconfig -p", "the GRUB timeout"], 0, "Inodes can run out while bytes remain. `df -i` shows that."),
            mc("When is it safe to run `e2fsck` on a data filesystem?", ["While it is mounted read-write", "While it is unmounted", "While packages are installing to it", "Any time, e2fsck takes a snapshot"], 1, "Unmount it. Root is the special case, checked before remounting read-write."),
            fill("Type the command that prints ext superblock settings for /dev/sdb1.", ["tune2fs -l /dev/sdb1"], "`dumpe2fs` is the longer dump. `tune2fs -l` is the superblock listing the exam names."),
            mc("The sixth field of a data filesystem in fstab is 2. The root filesystem uses 1. Why the difference?", ["2 means skip fsck", "Root is checked first. Other filesystems use 2 and can be checked together", "2 means XFS", "1 means the filesystem is swap"], 1, "0 skips. 1 is reserved for root so it is checked before the rest. 2 is everyone else.")
        ]
    });

    L({
        id: "104.3",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "Mounting",
        weight: 3,
        back: "104.1 built the filesystem and 104.2 checks it. Nothing is visible in the tree until it is mounted. fstab is how 101.3's boot finishes the mounts.",
        know: [
            "`mount /dev/sdb1 /mnt` and `umount /mnt`. `umount` takes the mount point or the device. It fails if the filesystem is busy.",
            "fstab fields, in order: device, mount point, type, options, dump, pass. `mount -a` mounts everything in fstab that is not `noauto`.",
            "Prefer `UUID=` or `LABEL=` from `blkid`. Device names like `/dev/sdb` can change between boots.",
            "Options: `defaults` is rw, suid, dev, exec, auto, nouser, async. `user` lets a user mount and that same user unmount. `users` lets any user unmount. `noexec`, `nosuid`, `nodev`, `ro`, `noauto`.",
            "`/proc/mounts` and `/etc/mtab` show what is mounted. `/proc/mounts` is the kernel's list. systemd `.mount` units are another way to express the same mount."
        ],
        cmd: [
            ["mount /dev/sdb1 /mnt", "Mount one filesystem"],
            ["umount /mnt", "Unmount"],
            ["mount -a", "Mount all auto entries in fstab"],
            ["blkid", "UUIDs and labels"],
            ["findmnt", "Current mount tree"],
            ["lsblk -f", "Filesystems and where they are mounted"]
        ],
        files: [
            ["/etc/fstab", "Persistent mounts"],
            ["/proc/mounts", "Kernel mount table"],
            ["/etc/mtab", "What the mount command recorded. Often a symlink to /proc/mounts"],
            ["/etc/systemd/system/*.mount", "systemd mount units"]
        ],
        traps: [
            "`user` and `users` are different. `users` allows someone else to unmount what you mounted.",
            "`defaults` includes `auto`. `noauto` is how you keep `mount -a` from grabbing a removable disk.",
            "The pass field is not an option string. It is the sixth field, used by fsck as in 104.2."
        ],
        q: [
            mc("Which fstab option lets an ordinary user mount the filesystem and lets any user unmount it?", ["user", "users", "nouser", "owner"], 1, "`user` restricts unmount to the user who mounted it. `users` allows any user to unmount."),
            fill("Type the command that prints UUIDs for block devices.", ["blkid"], "Those UUIDs go in fstab as `UUID=` so a renamed `/dev/sdX` does not matter."),
            mc("`mount -a` skips a line in fstab. Which option causes that on purpose?", ["defaults", "rw", "noauto", "exec"], 2, "`noauto` is excluded from `mount -a`. You mount that entry by hand."),
            mc("The six fstab fields end with dump and pass. What is pass for?", ["The nice value of mount", "fsck order", "The USB port", "How many users may mount it"], 1, "0 skips fsck, 1 is root, 2 is the rest. Dump is the old backup flag.")
        ]
    });

    L({
        id: "104.5",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "Permissions and ownership",
        weight: 3,
        back: "A filesystem mounted in 104.3 still rejects writes until the mode and the owner allow them. `find -perm -4000` from 103.3b was looking for the special bit taught here.",
        know: [
            "Nine bits: rwx for user, group, other. `chmod 754 file` or `chmod u+x file`. Directory `x` means you may traverse it. Directory `w` lets you create and delete names, but only if you also have `x`.",
            "`chown user:group file` sets both. `chown :group` or `chgrp` sets the group. Only root changes the owner.",
            "umask bits are cleared on new objects. Start from 666 for files and 777 for directories. umask `022` gives files `644` and directories `755`.",
            "Special bits: setuid 4000, setgid 2000, sticky 1000. `chmod 4755` is setuid. `chmod 2775` is setgid. `chmod 1777` is the sticky bit used on `/tmp`.",
            "`ls -l` shows `s` when setuid or setgid includes execute, and `S` when the special bit is set without execute. Sticky shows `t`, or `T` without execute.",
            "Setuid on an executable runs it as the file owner. Setgid on a directory makes new files inherit the directory's group. Sticky on a directory means only the file owner (or root) can delete a file inside it."
        ],
        cmd: [
            ["chmod 640 file", "rw-r-----"],
            ["chmod u+x script", "Add user execute"],
            ["chown maria:staff file", "Owner and group"],
            ["chgrp staff file", "Group only"],
            ["umask", "Show the mask"],
            ["umask 022", "Set it for this shell"],
            ["ls -l", "See mode, owner, group"]
        ],
        files: [
            ["/etc/passwd", "User names. The file mode itself is not 777"],
            ["/tmp", "Sticky directory, mode 1777"],
            ["/etc/shadow", "Root-only. passwd is setuid so users can still change their own password"]
        ],
        traps: [
            "A capital `S` or `T` means the special bit is set and the underlying execute bit is not. The binary will not run as setuid if the user execute bit is off.",
            "umask is not the mode. umask `022` does not create files with mode `022`.",
            "Write permission on a directory lets you delete names in it. The sticky bit is what stops that in `/tmp`."
        ],
        q: [
            mc("New files are mode 644 and new directories are 755. Which umask is that?", ["0666", "022", "755", "0777"], 1, "Files start at 666 and directories at 777. Clearing group-write and other-write (`022`) leaves 644 and 755."),
            mc("What does the sticky bit on a directory do?", ["Runs new files as root", "Only the file's owner may delete that file", "Forces the group to root", "Disables execute"], 1, "That is `/tmp`. Setgid on a directory is the one that inherits the group. Setuid is for executables."),
            fill("Type the chmod numeric mode for setuid, owner rwx, group and other rx.", ["4755"], "4000 is setuid. 755 is rwxr-xr-x. Together they are 4755."),
            mc("`ls -l` shows `rwSr--r--` on an executable. What is wrong with the setuid bit?", ["It is not set", "It is set, but the owner execute bit is missing, so it will not run that way", "The sticky bit replaced it", "The file is a directory"], 1, "Capital S means setuid without execute. Lowercase s means setuid and execute.")
        ]
    });

    L({
        id: "104.6",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "Hard and symbolic links",
        weight: 2,
        back: "Permissions from 104.5 apply to the inode a hard link names. A symlink is another inode whose content is a path.",
        know: [
            "`ln target link` creates a hard link. `ln -s target link` creates a symbolic link.",
            "A hard link is a second name for the same inode. The data is gone only when the link count reaches zero and no process has the file open. Hard links cannot cross filesystems and cannot point at directories (for normal users).",
            "A symlink has its own inode. It can cross filesystems. It can dangle if the target is missing. `ls -l` shows the target. The link's own permission bits are not what the kernel checks on the way to the target.",
            "`ls -i` prints inode numbers. Two hard links show the same number. `readlink` prints a symlink target.",
            "`cp` copies bytes into a new inode. `mv` on the same filesystem is a new directory entry, not a copy. `rm` removes one name."
        ],
        cmd: [
            ["ln file file2", "Hard link"],
            ["ln -s /etc/hosts ~/hosts", "Symbolic link"],
            ["ls -i", "Inode numbers"],
            ["readlink link", "Print the symlink target"],
            ["stat file", "Link count and inode"]
        ],
        files: [
            ["/etc/mtab", "Often a symlink to /proc/mounts. Treat it as a link, not a second database"]
        ],
        traps: [
            "Hard link across `/home` and `/var` when they are different filesystems fails. Use a symlink.",
            "`rm` on one hard link does not delete the data while another name remains.",
            "`ln -s target link` stores the target string. If you use a relative target, it is resolved from the link's directory, not from the directory you were standing in."
        ],
        q: [
            mc("Which link can point from one filesystem at a file on another?", ["hard link", "symbolic link", "both", "neither"], 1, "A hard link must share the inode, so it stays on one filesystem."),
            fill("Type the command that creates a symbolic link at ~/bin/python pointing at /usr/bin/python3.", ["ln -s /usr/bin/python3 ~/bin/python"], "Without `-s`, `ln` tries a hard link and fails across filesystems or is the wrong kind."),
            mc("Two names show the same inode in `ls -i`, and the link count is 2. What are they?", ["A symlink and its target", "Two hard links to one file", "A directory and its .. entry only", "A copy made by cp"], 1, "`cp` allocates a new inode. A symlink has its own inode. Matching inodes mean hard links."),
            mc("You `rm` one of two hard links. What happens to the data?", ["It is deleted immediately", "It remains, because the link count is still 1", "It moves to /lost+found", "The other name becomes a dangling symlink"], 1, "The inode lives until the last name is removed and nobody has it open.")
        ]
    });

    L({
        id: "104.7",
        cert: "lpic1",
        exam: "101-500",
        topic: "104",
        topicName: "Devices, Filesystems, FHS",
        topicWeight: 14,
        title: "FHS and finding files",
        weight: 2,
        back: "`find`, `locate`, `which`, and `whereis` from 103.1 and 103.3 are how you search. This objective is where the Filesystem Hierarchy Standard says the file belongs.",
        know: [
            "`/bin` and `/sbin` are essential commands, needed before `/usr` is mounted. `/usr/bin` and `/usr/sbin` hold the rest. `/usr/local` is for software installed outside the package manager.",
            "`/etc` is host configuration. `/home` is users. `/root` is root's home. `/var` is variable data: logs in `/var/log`, spools, caches. `/tmp` is wiped across boots on many systems. `/var/tmp` survives reboot.",
            "`/boot` is kernels. `/dev` is device nodes. `/proc` and `/sys` are virtual. `/lib` is libraries for `/bin` and `/sbin`. `/opt` is add-on packages. `/media` and `/mnt` are mount points.",
            "`/usr/share` is architecture-independent data, including man pages. `/usr` can be shared read-only among machines of the same architecture.",
            "Finding tools, again: `which` and `type` use `$PATH`, `whereis` checks standard binary and man locations, `find` walks a tree, `locate` uses the database."
        ],
        cmd: [
            ["which ssh", "The ssh that PATH would run"],
            ["whereis ssh", "Binary, source, and man"],
            ["find /etc -name 'sshd_config'", "Walk a tree"],
            ["locate sshd_config", "Database search"]
        ],
        files: [
            ["/bin", "Essential user commands"],
            ["/sbin", "Essential admin commands"],
            ["/etc", "Configuration"],
            ["/var/log", "Logs"],
            ["/usr/local", "Locally installed software"],
            ["/proc", "Process and kernel information, not a disk"],
            ["/tmp", "Temporary, often cleared at boot"],
            ["/var/tmp", "Temporary that survives reboot"]
        ],
        traps: [
            "Logs do not belong in `/etc`. Configuration does not belong in `/var`.",
            "`/bin/ls` moving to `/usr/bin/ls` on merged-/usr systems still has to obey the rule: do not require `/usr` for early boot if `/usr` is separate. The exam still uses the classic paths.",
            "`/tmp` and `/var/tmp` are not the same lifetime."
        ],
        q: [
            mc("Where does host-specific configuration belong?", ["/var/lib", "/etc", "/usr/share", "/proc"], 1, "`/etc` is configuration. `/usr/share` is shareable data. `/proc` is kernel state. `/var` is changing data."),
            mc("Which directory is the right place for a log that grows every day?", ["/etc", "/usr/bin", "/var/log", "/boot"], 2, "`/var` is variable data. `/boot` is kernels. `/etc` would fill with data that is not configuration."),
            fill("Type the directory for software you compiled and installed yourself, outside the distribution packages.", ["/usr/local"], "Binaries then land in `/usr/local/bin`, which should be on `PATH`."),
            mc("`locate` versus `find / -name`. Which statement is true?", ["find uses the locate database", "locate is faster and can be stale. find walks what is on disk now", "find does not see /etc", "locate always needs root and find never does"], 1, "That is the same tradeoff as 103.3b, now applied to FHS searches.")
        ]
    });
})();
