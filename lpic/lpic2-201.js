/**
 * LPIC-2 exam 201-450 (objectives version 4.5). Original exam drills.
 * The 201 study book is not in docs. These lessons follow the published objectives.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "200.1a",
        obj: "200.1",
        part: [1, 2],
        cert: "lpic2",
        exam: "201-450",
        topic: "200",
        topicName: "Capacity Planning",
        topicWeight: 8,
        title: "CPU, memory, and load",
        weight: 6,
        back: "LPIC-1 `top`, `free`, `uptime`, and `ps` are the starting tools. This objective is how you tell a CPU problem from a memory problem from processes stuck on disk.",
        know: [
            "`uptime` and the first line of `top` show load averages for 1, 5, and 15 minutes. Load is runnable plus uninterruptible tasks, not a CPU percentage.",
            "`vmstat 1` columns to read: `r` runnable, `b` blocked on I/O, `si`/`so` swap in and out, `bi`/`bo` blocks in and out, `us` user, `sy` system, `id` idle, `wa` I/O wait, `st` stolen by a hypervisor.",
            "High `wa` and high `b` means the CPU is waiting on disks. High `us` with `r` larger than the core count means CPU saturation. High `si`/`so` means the machine is paging.",
            "`sar -u` is historical CPU. `sar -r` is memory. `sar -q` is load. Data comes from the sysstat collector. Without it, `sar` has nothing to show.",
            "`free` shows memory. Linux uses free RAM as cache. The number that matters for pressure is available memory, not the raw free column. `htop` and `w` are the interactive views."
        ],
        cmd: [
            ["uptime", "Load averages"],
            ["vmstat 1 5", "Five one-second samples"],
            ["sar -u", "CPU history"],
            ["sar -r", "Memory history"],
            ["free -h", "Memory and swap"],
            ["w", "Who is logged in, plus load"]
        ],
        files: [
            ["/proc/loadavg", "The same load numbers uptime prints"],
            ["/var/log/sysstat", "Where sar stores its history on many systems"],
            ["/proc/meminfo", "What free reads"]
        ],
        traps: [
            "Load average 4 on a 16-core host is not saturation. Compare load to the number of cores.",
            "A small `free` column with a large cache is normal. Available memory is the pressure signal.",
            "`vmstat`'s first line is an average since boot. Read the later lines."
        ],
        q: [
            mc("In `vmstat`, which column counts processes blocked on I/O?", ["r", "b", "wa", "id"], 1, "`b` is the count. `wa` is the percent of CPU time spent waiting. Both rise together when the disk is the bottleneck."),
            mc("Load average is 3. What else do you need before calling the CPU saturated?", ["The number of cores", "The hostname", "Whether cron is installed", "The default route"], 0, "Load counts tasks that want to run or are stuck in I/O. Three on a two-core box is pressure. Three on a 32-core box is not."),
            fill("Type the sar option that reports CPU utilization.", ["sar -u"], "`sar -r` is memory. `sar -d` is disks, in the next lesson."),
            mc("High `si` and `so` in vmstat mean what?", ["The NIC is saturated", "The system is swapping", "The run queue is empty", "inodes are exhausted"], 1, "si and so are swap in and swap out. bi and bo are disk blocks.")
        ]
    });

    L({
        id: "200.1b",
        obj: "200.1",
        part: [2, 2],
        cert: "lpic2",
        exam: "201-450",
        topic: "200",
        topicName: "Capacity Planning",
        topicWeight: 8,
        title: "Disk and network throughput",
        weight: 6,
        back: "`b`, `wa`, `bi`, and `bo` from the previous lesson say the disk is involved. `iostat` and `iotop` name the device and the process.",
        know: [
            "`iostat -xz 1` shows extended disk stats. `%util` near 100 and high `await` means the device is the wait. `r/s` and `w/s` are operations. Throughput is `rkB/s` and `wkB/s`.",
            "`iotop` shows which processes issue the I/O. It needs root. `lsof` shows which process holds a file. A deleted file still held open is how `df` and `du` disagree.",
            "`ss -s` and `ss -tin` show socket memory and retransmits. `iptraf` is the older interactive traffic view the objective still names.",
            "Match the symptom: high load with idle CPU and high `wa` is disk. High load with high `us` is CPU. Retransmits and a full receive queue are network, not disk.",
            "Firewall and routing throughput is measured by watching packet rates and drops, not by `df`. `sar -n DEV` is the historical network counter."
        ],
        cmd: [
            ["iostat -xz 1", "Per-device utilization and await"],
            ["iotop", "Which process is writing"],
            ["lsof -p 1234", "Files that process has open"],
            ["sar -d", "Historical disk stats"],
            ["sar -n DEV", "Historical interface counters"],
            ["ss -s", "Socket summary"]
        ],
        files: [
            ["/proc/diskstats", "What iostat reads"],
            ["/proc/net/dev", "Interface byte counters"]
        ],
        traps: [
            "`%util` on a multi-queue SSD can sit at 100 while the device still has spare bandwidth. Read `await` with it, not instead of a single number in isolation when the device is NVMe. The exam still treats high `%util` plus high `await` as saturation.",
            "`iostat` without a package install is missing. It is in sysstat, with `sar`.",
            "A high block-out rate with low `%util` can be sequential streaming, which is healthy. Random I/O shows up as high `await`."
        ],
        q: [
            mc("Which pair says a disk is the bottleneck?", ["high us, low wa", "high %util and high await", "high id, r of 0", "si and so at zero while wa is zero"], 1, "`await` is how long operations take. `%util` is how busy the device looks."),
            fill("Type the command that shows which processes are performing disk I/O.", ["iotop"], "`iostat` is per device. `iotop` is per process."),
            mc("`df` shows a full filesystem and `du` shows much less. What do you check?", ["lsof for a deleted file still held open", "the GRUB timeout", "nice values", "the locale"], 0, "The blocks stay allocated until the last file descriptor closes. `lsof` shows `(deleted)`."),
            mc("Retransmits climbing, CPU idle, disks idle. Where is the problem?", ["The run queue", "The network path", "Swap", "The inode table"], 1, "Match the counter to the subsystem. Idle CPU and idle disks leave the network.")
        ]
    });

    L({
        id: "200.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "200",
        topicName: "Capacity Planning",
        topicWeight: 8,
        title: "Predict future resource needs",
        weight: 2,
        back: "`sar` history from 200.1 is the trend line. This objective is reading the slope before the resource hits zero.",
        know: [
            "Capacity planning uses a series, not one sample. Daily `sar` files show whether disk, CPU, or memory grows.",
            "The break point is when the trend hits the limit: full disk, no available memory, or load above the core count for sustained periods.",
            "Graph the same counter at the same hour. A backup window that looks like growth is a spike, not a trend.",
            "Tools the objective expects you to recognize, not build: Nagios, Icinga 2, collectd, MRTG, Cacti. They collect and graph. collectd is awareness level.",
            "A forecast needs the growth rate and the headroom. Headroom is capacity minus current use."
        ],
        cmd: [
            ["sar -r -f /var/log/sysstat/sa10", "Read one day's memory file"],
            ["df -h", "The capacity side of a disk forecast"]
        ],
        files: [
            ["/var/log/sysstat", "Daily sar data files"],
            ["/etc/sysstat/sysstat", "How long sar keeps history"]
        ],
        traps: [
            "One busy minute is not a trend. The exam wants the slope across days.",
            "MRTG and Cacti graph counters. They do not, by themselves, resize a filesystem.",
            "Predicting disk full from `df` without excluding a one-time copy will panic early."
        ],
        q: [
            mc("What makes a capacity forecast different from the vmstat sample in 200.1?", ["It uses a history and a growth rate", "It replaces the kernel", "It only measures ICMP", "It ignores disks"], 0, "One sample is troubleshooting. A series is prediction."),
            mc("Which tool is a grapher of counters, named on this objective?", ["fdisk", "Cacti", "visudo", "parted"], 1, "Cacti, MRTG, Nagios, Icinga 2, and collectd are the awareness list. collectd is awareness, not a deep config topic."),
            fill("Type the directory that usually holds daily sar data files.", ["/var/log/sysstat"], "The files are named like `sa10` for the 10th of the month."),
            mc("Disk use jumps 40 GB during the nightly backup and returns in the morning. What is that?", ["Steady growth that will fill the disk this week", "A spike, not the trend", "Inode exhaustion", "A failed RAID resync"], 1, "Forecast from the baseline between the spikes, and also make sure the spike itself fits.")
        ]
    });

    L({
        id: "201.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "201",
        topicName: "Linux Kernel",
        topicWeight: 9,
        title: "Kernel components",
        weight: 2,
        back: "LPIC-1 `lsmod` and `/boot` named the running kernel. This objective is the pieces: image type, source tree, and documentation.",
        know: [
            "The compressed kernel image is `bzImage` on x86. `zImage` is the older smaller format. xz is one of the compressors current images use.",
            "Source and documentation live in `/usr/src/linux` and `/usr/src/linux/Documentation` when the source package is installed. The running version is `uname -r`.",
            "Modules for that version live in `/lib/modules/$(uname -r)/`. A module built for a different version will not load.",
            "The kernel the bootloader loads is the file in `/boot`, typically `vmlinuz-<version>`. The source tree is not what the machine boots.",
            "Stable and longterm kernels are maintenance branches. A patch applies to a matching version. The exam wants you to know the tree and the image names, not to recite version numbers."
        ],
        cmd: [
            ["uname -r", "Running kernel release"],
            ["ls /boot/vmlinuz*", "Installed kernel images"],
            ["ls /lib/modules", "Module trees, one per installed kernel"]
        ],
        files: [
            ["/usr/src/linux", "Kernel source, when installed"],
            ["/usr/src/linux/Documentation", "Documentation that ships with the source"],
            ["/boot/vmlinuz-<version>", "The image GRUB loads"],
            ["/lib/modules/$(uname -r)", "Modules for the running kernel"]
        ],
        traps: [
            "Installing source does not change the running kernel. You still have to build and install, which is 201.2.",
            "`bzImage` is the file `make` produces. `vmlinuz` is the name it usually has once copied into `/boot`.",
            "Module directories are per version. `uname -r` must match the directory you are looking at."
        ],
        q: [
            mc("Which name is the x86 compressed kernel image the build produces?", ["zImage only, on current x86", "bzImage", "initramfs", "vmlinux.o"], 1, "`bzImage` is the big zImage. The boot file is usually renamed `vmlinuz` in `/boot`."),
            fill("Type the command that prints the running kernel release.", ["uname -r"], "That string is the directory name under `/lib/modules`."),
            mc("Where do loadable modules for the running kernel live?", ["/usr/src/linux/Documentation", "/lib/modules/$(uname -r)", "/etc/modprobe.d", "/boot/efi"], 1, "The source tree is not the module directory. `/etc/modprobe.d` holds configuration, not the `.ko` files."),
            mc("What does installing the kernel source package change by itself?", ["The image GRUB boots", "Nothing about the running kernel, until you build and install", "The default systemd target", "The partition table"], 1, "Source is input to the compile in 201.2. The boot image stays whatever is in `/boot`.")
        ]
    });

    L({
        id: "201.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "201",
        topicName: "Linux Kernel",
        topicWeight: 9,
        title: "Compile and install a kernel",
        weight: 3,
        back: "201.1 put the source in `/usr/src/linux`. This objective turns `.config` into a bootable image and an initramfs, then tells GRUB from LPIC-1 where it is.",
        know: [
            "`make menuconfig` edits `.config` in the source tree. `make oldconfig` asks only about new symbols. `make mrproper` deletes generated files and the config. Do not run `mrproper` if you still need `.config`.",
            "Build: `make`, or `make bzImage`, then `make modules`, then `make modules_install`. Modules land in `/lib/modules/<version>/`.",
            "Install the image and the map into `/boot`, build an initramfs with `mkinitramfs`, `mkinitrd`, or `dracut`, then update the bootloader so it can find the new files.",
            "DKMS rebuilds out-of-tree modules when a new kernel is installed. That is how a vendor module survives a kernel package update.",
            "`make deb-pkg` and `make rpm-pkg` wrap the result as a package. A package is easier to remove than a hand-copied `/boot` file."
        ],
        cmd: [
            ["make menuconfig", "Edit .config"],
            ["make oldconfig", "Carry an old config forward"],
            ["make bzImage", "Build the image"],
            ["make modules_install", "Install modules into /lib/modules"],
            ["mkinitramfs -o /boot/initrd.img-<version> <version>", "Build the initramfs"],
            ["dkms status", "Out-of-tree modules DKMS knows"]
        ],
        files: [
            ["/usr/src/linux/.config", "The kernel configuration you just built"],
            ["/lib/modules/<version>", "Installed modules"],
            ["/boot", "Where the image and initramfs must be for GRUB"]
        ],
        traps: [
            "`make mrproper` deletes `.config`. Run it before you start a clean tree, not after you finish menuconfig.",
            "A new image without an initramfs, or without a GRUB entry, does not boot. The bootloader has to be updated.",
            "`modules_install` without a following initramfs rebuild leaves the new kernel unable to mount the root disk if the disk driver is a module."
        ],
        q: [
            mc("Which make target asks questions only for options that are new since the last `.config`?", ["mrproper", "oldconfig", "menuconfig always starts blank", "modules_install"], 1, "`oldconfig` keeps your answers. `menuconfig` is the full UI. `mrproper` wipes the tree."),
            mc("DKMS is used for what?", ["Building the upstream bzImage", "Rebuilding out-of-tree modules for a new kernel", "Editing GRUB by hand", "Formatting swap"], 1, "In-tree modules are part of `make modules`. DKMS covers modules that live outside that tree."),
            fill("Type the file in the source tree that holds the kernel options you selected.", [".config", "/usr/src/linux/.config"], "`make` reads it. `mrproper` deletes it."),
            mc("You copied `bzImage` to `/boot` and rebooted. The disk driver is a module and the root filesystem is not found. What is missing?", ["A new initramfs that contains that module", "A higher nice value", "An entry in /etc/hosts", "ldconfig"], 0, "The initramfs has to load the modules needed to reach the real root. Then GRUB must point at both files.")
        ]
    });

    L({
        id: "201.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "201",
        topicName: "Linux Kernel",
        topicWeight: 9,
        title: "Runtime modules, sysctl, and udev",
        weight: 4,
        back: "LPIC-1 `modprobe`, `lsmod`, and `/etc/modprobe.d` still work. This objective adds sysctl, udev rules, and what to do when a module will not unload.",
        know: [
            "`modinfo name` shows parameters and the file. `modprobe name option=value` passes a parameter. Persistent options go in `/etc/modprobe.d/*.conf` as `options name option=value`.",
            "A module with a non-zero use count will not `rmmod`. Find the user with `lsmod` and `lsof`. `modprobe -r` removes unused dependencies too.",
            "`sysctl -a` lists kernel tunables. `sysctl -w net.ipv4.ip_forward=1` sets one until reboot. Persistence is `/etc/sysctl.conf` and `/etc/sysctl.d/*.conf`, applied with `sysctl --system`.",
            "udev creates `/dev` nodes from rules. Local rules belong in `/etc/udev/rules.d/`. `udevadm monitor` watches events. `udevadm control --reload` reloads rules.",
            "Boot-time kernel complaints are in `dmesg` and `journalctl -k`. A module that panics on load is blacklisted, the same blacklist file as LPIC-1, until you have a fixed version."
        ],
        cmd: [
            ["modinfo e1000e", "Parameters a module accepts"],
            ["sysctl -w vm.swappiness=10", "Change a tunable now"],
            ["sysctl --system", "Apply sysctl.d"],
            ["udevadm monitor", "Watch device events"],
            ["udevadm control --reload", "Reload udev rules"]
        ],
        files: [
            ["/etc/modprobe.d/", "Module options and blacklists"],
            ["/etc/sysctl.conf", "Persistent sysctl"],
            ["/etc/sysctl.d/", "Drop-in sysctl files"],
            ["/proc/sys/", "The live sysctl tree"],
            ["/etc/udev/rules.d/", "Local udev rules"],
            ["/lib/modules/$(uname -r)/modules.dep", "Dependency map depmod writes"]
        ],
        traps: [
            "`sysctl -w` is gone after reboot. The file under `sysctl.d` is the persistent copy.",
            "A udev rule in `/etc/udev/rules.d` overrides a same-numbered rule from `/usr/lib/udev/rules.d`. The number is the order.",
            "`rmmod` on a busy module fails. Forcing it is how you panic the kernel. The exam wants you to remove the user of the module first."
        ],
        q: [
            mc("A `sysctl -w` change vanished after reboot. Where does the persistent line go?", ["/etc/modprobe.d", "/etc/sysctl.d or /etc/sysctl.conf", "/boot/grub/grub.cfg only", "/etc/fstab"], 1, "Then `sysctl --system` applies the files without a reboot, and the next boot applies them again."),
            fill("Type the command that prints parameters accepted by the module e1000e.", ["modinfo e1000e"], "`lsmod` only shows what is already loaded."),
            mc("You need a custom device name when a disk is attached. Which directory holds your rule?", ["/etc/udev/rules.d", "/etc/cron.d", "/lib/modules", "/boot/efi"], 0, "`udevadm control --reload` picks the rule up. `udevadm monitor` shows the event."),
            mc("`rmmod` says the module is in use. What does the exam want you to do?", ["rmmod -f immediately", "Find the process or module using it, then remove that user", "Delete modules.dep", "Set the nice value to -20"], 1, "The use count is in `lsmod`. Forcing a busy module out is a crash.")
        ]
    });

    L({
        id: "202.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "202",
        topicName: "System Startup",
        topicWeight: 9,
        title: "Customize system startup",
        weight: 3,
        back: "LPIC-1 `systemctl set-default` and SysV runlevels are the map. This objective is unit directories, masking, and the LSB init scripts those targets still call.",
        know: [
            "systemd reads unit files from `/usr/lib/systemd` or `/lib/systemd`, then `/etc/systemd`, then `/run/systemd`. `/etc` overrides `/usr`. `systemd-delta` shows the overrides.",
            "`systemctl enable` installs the boot symlink. `disable` removes it. `mask` points the unit at `/dev/null` so it cannot be started. `unmask` reverses that.",
            "`systemctl isolate` switches target now. `set-default` changes the next boot. Same distinction as LPIC-1, still tested.",
            "SysV scripts live in `/etc/init.d`. `update-rc.d` on Debian and `chkconfig` on older Red Hat manage the rc symlinks. An LSB header in the script declares dependencies.",
            "`systemctl cat name` prints the unit systemd is actually using, including drop-ins from `name.service.d/`."
        ],
        cmd: [
            ["systemctl enable --now nginx", "Start now and at boot"],
            ["systemctl mask nginx", "Make the unit impossible to start"],
            ["systemctl disable nginx", "Do not start it at boot"],
            ["systemd-delta", "Show local overrides of vendor units"],
            ["systemctl cat ssh", "The unit file in effect"]
        ],
        files: [
            ["/etc/systemd/system", "Local units and overrides. These win"],
            ["/usr/lib/systemd/system", "Vendor units"],
            ["/run/systemd", "Runtime units"],
            ["/etc/init.d", "SysV scripts"],
            ["/etc/rc.d", "SysV layout on some distributions"]
        ],
        traps: [
            "`disable` does not stop a running service. `mask` is stronger than `disable`: even a manual start fails.",
            "Editing the vendor unit under `/usr/lib` is overwritten by the next package update. Put the change in `/etc/systemd/system`.",
            "`systemd-delta` is how you see that your drop-in exists. Forgetting `systemctl daemon-reload` after editing a unit leaves the old definition loaded."
        ],
        q: [
            mc("Which command prevents a unit from being started at all, even by hand?", ["systemctl disable", "systemctl mask", "systemctl isolate", "update-rc.d remove only"], 1, "`mask` links the unit to `/dev/null`. `disable` only removes the boot enablement."),
            fill("Type the command that shows how local unit files differ from the vendor copies.", ["systemd-delta"], "`systemctl cat` shows one unit. `systemd-delta` is the comparison the objective names."),
            mc("Where do you put a drop-in so a package update does not erase it?", ["/usr/lib/systemd/system, editing the vendor file", "/etc/systemd/system", "/boot/grub", "/etc/init.d only, for systemd units"], 1, "`/etc` overrides `/usr`. A directory `foo.service.d/*.conf` is the drop-in form."),
            mc("You edited a unit file and `systemctl status` still shows the old command. What did you skip?", ["daemon-reload", "ldconfig", "updatedb", "mkinitramfs always, even for a path change in ExecStart"], 0, "`systemctl daemon-reload` rereads unit files. The initramfs is for early boot, not for every unit edit.")
        ]
    });

    L({
        id: "202.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "202",
        topicName: "System Startup",
        topicWeight: 9,
        title: "System recovery",
        weight: 4,
        back: "GRUB from LPIC-1 101.2 and 102.2 is the tool. This objective is the recovery path: the GRUB shell, an init override, rescue and emergency targets, and UEFI boot entries.",
        know: [
            "GRUB 2 normal prompt is `grub>`. The rescue prompt `grub rescue>` is thinner: the modules did not load. `set root`, `linux`, `initrd`, `boot` still come from LPIC-1 once the normal prompt is up.",
            "Kernel parameters for a broken userspace: `systemd.unit=rescue.target`, `systemd.unit=emergency.target`, or `init=/bin/bash`. Then `mount -o remount,rw /` before you edit files.",
            "`fsck` the root filesystem from the rescue environment before remounting read-write if the journal is dirty.",
            "UEFI boot entries are managed with `efibootmgr`. The EFI System Partition is FAT and is usually `/boot/efi`. The firmware runs `shim.efi` or `grubx64.efi` from that partition. NVMe disks appear as `/dev/nvme*`, and the boot entry still has to point at the right disk.",
            "`grub-install` rewrites the bootloader. On UEFI it writes the EFI binary. On BIOS it writes the MBR of the disk. Then regenerate `grub.cfg`."
        ],
        cmd: [
            ["mount -o remount,rw /", "Make a rescue root writable"],
            ["fsck /dev/sda1", "Check a filesystem that is not mounted read-write"],
            ["efibootmgr", "List UEFI boot entries"],
            ["efibootmgr -o 0001,0000", "Set UEFI boot order"],
            ["grub-install", "Reinstall the bootloader"]
        ],
        files: [
            ["/boot/grub/grub.cfg", "Generated menu"],
            ["/boot/efi", "ESP mount"],
            ["/boot/efi/EFI/", "Vendor EFI binaries"],
            ["/etc/fstab", "Wrong UUIDs here are a common rescue"]
        ],
        traps: [
            "`init=/bin/bash` gives a shell and does not run the mount units. The root filesystem is often still read-only until you remount it.",
            "`efibootmgr` on a BIOS machine fails because there is no EFI variable store. Do not use it to fix an MBR install.",
            "Editing `grub.cfg` by hand is still wrong. Recovery that survives the next kernel package is `grub-install` plus `grub-mkconfig`."
        ],
        q: [
            mc("You booted with `init=/bin/bash` and `/etc/fstab` is read-only. What next?", ["reboot immediately", "mount -o remount,rw /", "efibootmgr -o", "systemctl set-default"], 1, "The bash init path does not run the normal mount setup. Remount, then fix the file."),
            mc("Which tool changes UEFI boot order?", ["efibootmgr", "fdisk", "update-rc.d", "nice"], 0, "UEFI variables hold the order. BIOS machines do not have them."),
            fill("Type the kernel parameter that boots into systemd rescue mode.", ["systemd.unit=rescue.target"], "Emergency is `systemd.unit=emergency.target`. `single` is the older alias."),
            mc("The prompt says `grub rescue>` rather than `grub>`. What is true?", ["All GRUB modules loaded", "GRUB could not load its normal module set", "systemd is already running", "The ESP is ext4"], 1, "Rescue GRUB is the minimal prompt. You often have to point `prefix` at the directory that holds the modules.")
        ]
    });

    L({
        id: "202.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "202",
        topicName: "System Startup",
        topicWeight: 9,
        title: "Alternate bootloaders",
        weight: 2,
        back: "202.2 recovered GRUB. This objective is the other loaders: SYSLINUX family for disks, ISOs, and PXE, plus awareness of systemd-boot and U-Boot.",
        know: [
            "SYSLINUX boots from a FAT filesystem. EXTLINUX boots from an ext filesystem. ISOLINUX boots from an ISO. PXELINUX boots from the network.",
            "ISOLINUX pieces: `isolinux.bin`, `isolinux.cfg`, and `isohdpfx.bin` for a hybrid ISO. `efiboot.img` is the EFI image tucked into a hybrid disc.",
            "PXELINUX: the client gets an address from DHCP, then downloads `pxelinux.0` and a config from `pxelinux.cfg/`. The config file tried is the client UUID, then the hex IP, then `default`.",
            "UEFI network boot uses `shim.efi` and `grubx64.efi` rather than `pxelinux.0`, which is a BIOS binary.",
            "systemd-boot is a simple UEFI loader that reads entries from the ESP. U-Boot is the loader common on ARM boards. Both are awareness items."
        ],
        cmd: [
            ["extlinux --install /boot/syslinux", "Install EXTLINUX into a directory"],
            ["syslinux /dev/sdb1", "Install SYSLINUX on a FAT partition"]
        ],
        files: [
            ["isolinux.bin", "ISO bootloader binary"],
            ["isolinux.cfg", "ISOLINUX menu"],
            ["pxelinux.0", "BIOS PXE bootloader"],
            ["pxelinux.cfg/", "Per-client PXE configuration"],
            ["uefi/shim.efi", "UEFI shim that starts GRUB"],
            ["uefi/grubx64.efi", "UEFI GRUB binary"]
        ],
        traps: [
            "`pxelinux.0` does not boot a UEFI client. UEFI PXE wants an EFI binary.",
            "SYSLINUX itself wants FAT. An ext filesystem is EXTLINUX.",
            "The PXE config directory is searched from the most specific name to `default`. A broken `default` is what every unmatched client gets."
        ],
        q: [
            mc("Which loader boots a BIOS client over the network?", ["pxelinux.0", "isolinux.bin", "shim.efi", "U-Boot, always"], 0, "PXELINUX is the BIOS network loader. `shim.efi` is UEFI."),
            mc("ISOLINUX is used on what media?", ["A FAT floppy only", "An ISO9660 image", "An encrypted LVM root with no /boot", "A swap partition"], 1, "The ISO uses `isolinux.bin` and `isolinux.cfg`. FAT is SYSLINUX. ext is EXTLINUX."),
            fill("Type the directory name, relative to the TFTP root, that holds PXELINUX client configs.", ["pxelinux.cfg"], "The files inside are hex IPs or `default`."),
            mc("systemd-boot and U-Boot are on this objective at what depth?", ["Full configuration of both", "Awareness of what they are", "Replacements you must compile", "They were removed with LILO"], 1, "Know that systemd-boot is a UEFI loader and U-Boot is common on ARM. LILO is no longer a detailed topic.")
        ]
    });

    L({
        id: "203.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "203",
        topicName: "Filesystem and Devices",
        topicWeight: 9,
        title: "fstab, UUID, and mount units",
        weight: 4,
        back: "LPIC-1 104.3 mounted by hand and wrote fstab. This objective adds UUID identity, systemd mount units, and swap files as well as swap partitions.",
        know: [
            "fstab fields stay: device, mount point, type, options, dump, pass. Prefer `UUID=` from `blkid` so a disk rename does not break boot.",
            "`/proc/mounts` is the kernel table. `/etc/mtab` is often a symlink to it. `findmnt` prints the same information as a tree.",
            "A systemd `.mount` unit names the mount point by escaping it: `home-data.mount` mounts `/home/data`. `systemctl daemon-reload` after you add one. An entry in fstab is turned into a mount unit by the generator.",
            "Swap: `mkswap` on a partition or a file, `swapon`, and an fstab line of type `swap`. `swapon --show` lists what is active.",
            "`noatime` skips access-time updates. `relatime` updates them less often and is the usual default. `discard` asks for TRIM on the mount."
        ],
        cmd: [
            ["blkid", "UUID and label"],
            ["findmnt", "What is mounted"],
            ["swapon --show", "Active swap"],
            ["systemctl daemon-reload", "Pick up a new mount unit"]
        ],
        files: [
            ["/etc/fstab", "Generated into mount units at boot"],
            ["/proc/mounts", "Kernel mount table"],
            ["/etc/systemd/system/home-data.mount", "A hand-written mount unit for /home/data"]
        ],
        traps: [
            "A mount unit's filename must match the path. `data.mount` does not mount `/home/data`.",
            "A UUID typo in fstab drops the system to emergency mode. That is a 202.2 recovery.",
            "`swapon` on a file requires the file to exist and to have a swap signature. The fstab line alone does not create it."
        ],
        q: [
            mc("Why put `UUID=` in fstab instead of `/dev/sdb1`?", ["UUIDs are shorter", "The kernel name /dev/sdb can change between boots", "ext4 cannot be mounted by device name", "systemd ignores device names"], 1, "`blkid` prints the UUID. The filesystem keeps it across a controller change."),
            fill("Type the systemd unit name that mounts /home/data.", ["home-data.mount"], "Slashes become dashes. The root filesystem is `-.mount`."),
            mc("`/etc/mtab` on a current systemd system is usually what?", ["A second, independent database you must edit", "A symlink to /proc/mounts", "The GRUB menu", "The swap signature"], 1, "The kernel table in `/proc/mounts` is the truth. Do not hand-edit mtab."),
            mc("You added a swap file and an fstab line, and `swapon --show` is empty after `swapon -a`. What was skipped?", ["mkswap on the file", "ldconfig", "a PXE config", "visudo"], 0, "`mkswap` writes the signature. `swapon` activates it. fstab only records the intent.")
        ]
    });

    L({
        id: "203.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "203",
        topicName: "Filesystem and Devices",
        topicWeight: 9,
        title: "ext, XFS, Btrfs, and SMART",
        weight: 3,
        back: "LPIC-1 `fsck`, `tune2fs`, and `df` covered ext integrity. This objective adds XFS tools, basic Btrfs, and SMART health.",
        know: [
            "ext: `tune2fs -l`, `dumpe2fs`, `debugfs`, `e2fsck`, `resize2fs`. `tune2fs -O` can set features. You still unmount before a full check.",
            "XFS: `xfs_info` prints geometry, `xfs_repair` fixes, `xfsdump` and `xfsrestore` back up. Grow XFS online with `xfs_growfs` after the block device grew. XFS does not shrink.",
            "Btrfs: `btrfs subvolume create`, `btrfs subvolume snapshot`. A snapshot is a subvolume that shares data with its parent. `btrfs filesystem df` is the space command, not plain `df` alone, when you need RAID or metadata detail.",
            "ZFS is awareness: pools and datasets, not a procedure you are expected to write out.",
            "SMART: `smartctl -a /dev/sda` reads health. `smartd` watches in the background. Reallocated sectors and pending sectors are the counters that mean replace the disk."
        ],
        cmd: [
            ["tune2fs -l /dev/sdb1", "ext superblock"],
            ["xfs_repair /dev/sdb1", "Repair an unmounted XFS"],
            ["xfs_growfs /mnt", "Grow a mounted XFS after the device grew"],
            ["btrfs subvolume snapshot /mnt /mnt/snap1", "Btrfs snapshot"],
            ["smartctl -H /dev/sda", "SMART health summary"]
        ],
        files: [
            ["/etc/smartd.conf", "What smartd watches"],
            ["/proc/mdstat", "Not SMART. That is RAID, next topic"]
        ],
        traps: [
            "`xfs_repair` is not `fsck.ext4`. Running the ext checker on XFS is the wrong tool.",
            "XFS can grow and cannot shrink. The exam uses that limit.",
            "`smartctl -H` passing does not mean the disk is fine if reallocated sectors are climbing. Read `-a`."
        ],
        q: [
            mc("Which command grows a mounted XFS filesystem after you enlarged the partition?", ["resize2fs", "xfs_growfs", "xfs_repair", "btrfs subvolume snapshot"], 1, "`resize2fs` is ext. `xfs_repair` checks. `xfs_growfs` grows."),
            mc("A Btrfs snapshot is what?", ["A dd image on another disk", "A subvolume that shares data with the source", "An LVM thin pool only", "A SMART test"], 1, "Snapshots are subvolumes. They are not a substitute for a backup on another machine."),
            fill("Type the command that prints the SMART report for /dev/sda.", ["smartctl -a /dev/sda"], "`-H` is the one-line health. `-a` is the full report."),
            mc("Which filesystem on this objective cannot shrink?", ["ext4, with resize2fs", "XFS", "a swap file", "vfat, in principle, with other tools"], 1, "XFS grows with `xfs_growfs` and does not shrink. ext can shrink offline with `resize2fs`.")
        ]
    });

    L({
        id: "203.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "203",
        topicName: "Filesystem and Devices",
        topicWeight: 9,
        title: "autofs, optical media, and LUKS",
        weight: 2,
        back: "Mounts from 203.1 stay mounted. autofs mounts on access and unmounts after idle. LUKS is the encryption layer under the filesystem you already know how to create.",
        know: [
            "`/etc/auto.master` maps a directory to a map file. `/etc/auto.misc` or a map you name holds `key options location`. Accessing the key directory triggers the mount.",
            "A systemd automount unit (or `x-systemd.automount` in fstab) is the other implementation. Do not run autofs and a systemd automount on the same path.",
            "ISO9660 is the CD filesystem. Joliet and Rock Ridge are name extensions. El Torito is the boot image on an optical disc. UDF is the DVD and Blu-ray filesystem. `mkisofs` or `genisoimage` builds an ISO.",
            "HFS is awareness, for older Mac media.",
            "LUKS: `cryptsetup luksFormat /dev/sdb1` destroys the partition and writes the header. `cryptsetup luksOpen /dev/sdb1 secret` creates `/dev/mapper/secret`. Then `mkfs` that mapper device, not the raw partition."
        ],
        cmd: [
            ["cryptsetup luksFormat /dev/sdb1", "Create a LUKS container. This erases the device"],
            ["cryptsetup luksOpen /dev/sdb1 secret", "Unlock to /dev/mapper/secret"],
            ["mkisofs -o disc.iso dir", "Build an ISO"],
            ["systemctl restart autofs", "Reload maps"]
        ],
        files: [
            ["/etc/auto.master", "autofs master map"],
            ["/etc/auto.misc", "A direct or indirect map included from the master"],
            ["/dev/mapper/secret", "The unlocked LUKS device"]
        ],
        traps: [
            "`luksFormat` is destructive. The exam still expects that command when the question is how to initialize.",
            "You mount the mapper device, not `/dev/sdb1`, after `luksOpen`. The raw device is ciphertext.",
            "El Torito is bootable optical media, not a Linux filesystem type you put in fstab."
        ],
        q: [
            mc("After `cryptsetup luksOpen /dev/sdb1 vault`, where do you run `mkfs`?", ["/dev/sdb1", "/dev/mapper/vault", "/etc/auto.master", "the ISO"], 1, "The mapper device is the plaintext. The partition holds the LUKS header and ciphertext."),
            fill("Type the autofs file that points a mount point at a map.", ["/etc/auto.master"], "The map file, often `/etc/auto.misc`, holds the individual keys."),
            mc("What is El Torito?", ["A LUKS cipher", "The boot specification on a CD image", "An XFS feature", "A SMART attribute"], 1, "Joliet and Rock Ridge are filename extensions. UDF is the newer disc filesystem. El Torito is how the disc boots."),
            mc("`luksFormat` on a device that already has data does what?", ["Adds a key and keeps the filesystem", "Erases the device and writes a LUKS header", "Mounts it read-only", "Converts ext4 to XFS in place"], 1, "Initialize only a disk you intend to wipe. Opening an existing volume is `luksOpen`.")
        ]
    });

    L({
        id: "204.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "204",
        topicName: "Advanced Storage",
        topicWeight: 8,
        title: "Software RAID",
        weight: 3,
        back: "Partitions from LPIC-1 become RAID members. The filesystem from 203.2 is created on the RAID device, not on the members.",
        know: [
            "RAID 0 stripes and has no redundancy. RAID 1 mirrors. RAID 5 stripes with one parity disk and survives one failure. The objective stops at 0, 1, and 5.",
            "`mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1` builds an array. A spare is `--spare-devices=1` and an extra disk.",
            "`/proc/mdstat` shows state and resync. `mdadm --detail /dev/md0` is the long form. `mdadm --fail`, `--remove`, and `--add` replace a disk.",
            "Persist the array in `/etc/mdadm/mdadm.conf` or `/etc/mdadm.conf` with `mdadm --detail --scan`. Without that file, the array may not assemble at boot.",
            "The old partition type for Linux RAID is `0xFD`. The filesystem goes on `/dev/md0`."
        ],
        cmd: [
            ["mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1", "Create a mirror"],
            ["mdadm --detail /dev/md0", "Array details"],
            ["mdadm --fail /dev/md0 /dev/sdb1", "Mark a member failed"],
            ["mdadm --add /dev/md0 /dev/sdd1", "Add a replacement"],
            ["cat /proc/mdstat", "Short status and resync percent"]
        ],
        files: [
            ["/proc/mdstat", "Live RAID status"],
            ["/etc/mdadm/mdadm.conf", "Assembly information. Path varies by distro"],
            ["/dev/md0", "The array you format and mount"]
        ],
        traps: [
            "Creating the filesystem on `/dev/sdb1` instead of `/dev/md0` bypasses the array.",
            "RAID 0 has no spare strategy that saves data. One disk failure loses the array.",
            "Forgetting `mdadm.conf` means the initramfs may not assemble the array that holds root."
        ],
        q: [
            mc("Which RAID level survives one disk failure and uses distributed parity?", ["RAID 0", "RAID 1", "RAID 5", "a single partition"], 2, "RAID 1 survives by a full copy. RAID 5 survives by parity. RAID 0 does not survive."),
            fill("Type the file that shows whether an md array is resyncing.", ["/proc/mdstat"], "`mdadm --detail` is the long view. `/proc/mdstat` is the one-screen status."),
            mc("You replace a failed member. Which order is right?", ["add, then fail", "fail, remove, add", "mkfs on the member, then add", "delete mdadm.conf first"], 1, "`--fail` if the kernel has not already failed it, `--remove`, then `--add` the new disk."),
            mc("Where does the ext4 filesystem belong?", ["On each member partition", "On /dev/md0", "On the spare only", "Inside mdadm.conf"], 1, "Members hold RAID metadata. The filesystem sees one device.")
        ]
    });

    L({
        id: "204.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "204",
        topicName: "Advanced Storage",
        topicWeight: 8,
        title: "SSD, NVMe, and iSCSI",
        weight: 2,
        back: "RAID members from 204.1 are still physical disks. This objective is how those disks are tuned, identified, and reached over a SAN.",
        know: [
            "`hdparm` reads and sets ATA parameters and can time a read. `sdparm` is the SCSI counterpart. Both can make a disk unbootable if you change the wrong flag. Read before you write.",
            "NVMe devices are `/dev/nvme0n1` and namespaces. `nvme list` shows them. TRIM for an SSD filesystem is `fstrim`. Mount option `discard` trims continuously. A weekly `fstrim` is the other approach.",
            "AHCI is the SATA controller mode. NVMe is not AHCI.",
            "iSCSI: `iscsid` is the daemon, `/etc/iscsi/iscsid.conf` its config, `iscsiadm` discovers and logs in. A LUN is the unit of storage the target presents. WWN and WWID identify the device independent of `/dev/sdX`.",
            "SAN protocols to recognize: iSCSI, AoE, FCoE. Awareness, not a full fabric design."
        ],
        cmd: [
            ["hdparm -I /dev/sda", "Identify an ATA disk"],
            ["nvme list", "NVMe controllers and namespaces"],
            ["fstrim -av", "Trim mounted filesystems that support it"],
            ["iscsiadm -m session", "Active iSCSI sessions"],
            ["ls -l /dev/disk/by-id", "Stable names, including WWN"]
        ],
        files: [
            ["/dev/nvme0n1", "First NVMe namespace"],
            ["/dev/disk/by-id", "Names that survive a reboot better than /dev/sdX"],
            ["/etc/iscsi/iscsid.conf", "iSCSI initiator settings"]
        ],
        traps: [
            "`hdparm` write flags are how you disable a disk's write cache or set a password you then forget. The exam expects the tool name and caution.",
            "Treat `/dev/sdX` for an iSCSI LUN as unstable. Use the by-id or WWID name in fstab.",
            "`discard` on a mount and a weekly `fstrim` are two TRIM strategies. Know both words."
        ],
        q: [
            mc("Which device name is an NVMe namespace?", ["/dev/sda", "/dev/nvme0n1", "/dev/md0", "/dev/mapper/vault"], 1, "SCSI and SATA are `/dev/sdX`. RAID is `/dev/mdX`. LUKS is `/dev/mapper`."),
            fill("Type the command that trims free space on mounted filesystems that support TRIM.", ["fstrim -av", "fstrim -a"], "The mount option `discard` trims as files are deleted instead."),
            mc("What does `iscsiadm` talk to?", ["The local md array", "An iSCSI target, to discover and log in to LUNs", "A SATA drive's write cache", "GRUB"], 1, "The daemon is `iscsid`. A LUN is the disk the target exports."),
            mc("WWID is used so that what stays true when `/dev/sdb` becomes `/dev/sdc`?", ["The filesystem UUID changes", "You can still identify the same physical device", "RAID level changes", "TRIM is disabled"], 1, "by-id links use that identifier. fstab should not depend on discovery order.")
        ]
    });

    L({
        id: "204.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "204",
        topicName: "Advanced Storage",
        topicWeight: 8,
        title: "LVM",
        weight: 3,
        back: "LPIC-1 named PV, VG, and LV. This objective is the commands: create, extend, snapshot, and the device-mapper path you mount.",
        know: [
            "`pvcreate /dev/sdb1`, `vgcreate vg0 /dev/sdb1`, `lvcreate -n data -L 10G vg0`. The filesystem is then made on `/dev/vg0/data`, which is a link to `/dev/mapper/vg0-data`.",
            "Extend: `lvextend -L +5G /dev/vg0/data`, then `resize2fs` for ext or `xfs_growfs` for XFS. Growing the logical volume does not grow the filesystem.",
            "A snapshot is `lvcreate -s -n snap -L 2G /dev/vg0/data`. The snapshot size is the room for changes, not a full copy. If it fills, it becomes invalid.",
            "`vgchange -ay` activates groups. `pvmove` moves extents off a disk so you can remove it. `vgreduce` and `pvremove` come after the disk is empty.",
            "`/etc/lvm/lvm.conf` holds filters and locking. A filter that hides a disk makes the PV disappear."
        ],
        cmd: [
            ["pvcreate /dev/sdb1", "Mark a physical volume"],
            ["vgcreate vg0 /dev/sdb1", "Create a volume group"],
            ["lvcreate -n data -L 10G vg0", "Create a logical volume"],
            ["lvextend -L +5G -r /dev/vg0/data", "Grow the LV. -r also resizes a filesystem LVM knows"],
            ["lvcreate -s -n snap -L 1G /dev/vg0/data", "Snapshot"],
            ["pvs", "List physical volumes. Also vgs and lvs"]
        ],
        files: [
            ["/dev/mapper/vg0-data", "The device you mount"],
            ["/etc/lvm/lvm.conf", "LVM filters and settings"]
        ],
        traps: [
            "Extending the LV and forgetting `resize2fs` or `xfs_growfs` leaves the new space invisible to `df`.",
            "A snapshot is not a backup. It lives on the same volume group. If the VG's disks die, the snapshot dies.",
            "You mount the logical volume, not the physical volume."
        ],
        q: [
            mc("You ran `lvextend` and `df` still shows the old size on an ext4 filesystem. What is missing?", ["resize2fs", "pvcreate again", "a RAID resync", "fstrim"], 0, "The LV grew. The filesystem has its own size. `lvextend -r` can call the resizer for you."),
            fill("Type the device path, under /dev/mapper, for logical volume data in volume group vg0.", ["/dev/mapper/vg0-data"], "The friendly path `/dev/vg0/data` points at this mapper device."),
            mc("An LVM snapshot's size is the space for what?", ["A full second copy of every block", "The blocks that change after the snapshot", "The journal only", "The EFI partition"], 1, "When that space fills, the snapshot fails. It is copy-on-write, not a mirror."),
            mc("`pvmove` is the step you take before what?", ["Creating the first PV", "Removing a disk from the volume group", "Running fsck on a mounted ext4", "Enabling swap"], 1, "Move the extents off, then `vgreduce`, then `pvremove`.")
        ]
    });

    L({
        id: "205.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "205",
        topicName: "Networking Configuration",
        topicWeight: 11,
        title: "Basic network configuration",
        weight: 3,
        back: "LPIC-1 `ip addr`, `ip link`, and the persistent files in 109.2 are assumed. This objective adds wireless and multi-interface hosts.",
        know: [
            "`ip link` and `ip addr` are the tools. `ifconfig` is the legacy command the objective still lists. Prefer `ip`.",
            "A multi-homed host has more than one interface. Each needs its own address and prefix. It does not automatically route between them. Forwarding is 212.1 on the other exam, but the host still needs a correct address on each link here.",
            "Wireless: `iw dev` lists devices, `iw dev wlan0 link` shows association. `wpa_supplicant` does the association using a conf file. NetworkManager often owns this on a laptop.",
            "Bring a link up before you expect addresses to work: `ip link set eth0 up`.",
            "IPv6 on-link configuration may appear from router advertisements without a static file. `ip -6 addr` shows it."
        ],
        cmd: [
            ["ip link show", "Interfaces"],
            ["ip addr add 10.0.0.5/24 dev eth1", "Address on a second interface"],
            ["iw dev", "Wireless devices"],
            ["iw dev wlan0 link", "Current association"]
        ],
        files: [
            ["/etc/wpa_supplicant/wpa_supplicant.conf", "Network and PSK, when you run wpa_supplicant yourself"],
            ["/etc/network/interfaces", "Still the Debian ifupdown file from LPIC-1"]
        ],
        traps: [
            "Two interfaces in the same subnet with two default routes is a messy host. Know which device owns the default route.",
            "`ifconfig` not found is normal. The objective lists it because older questions use it. The answer on a current system is `ip`.",
            "Wireless association is not an IP address. `iw` can show associated while `ip addr` still has no address."
        ],
        q: [
            mc("Which command shows whether wlan0 is associated to an access point?", ["ip route", "iw dev wlan0 link", "fsck wlan0", "mdadm --detail"], 1, "`ip link` shows the device is up. `iw` shows the wireless link."),
            mc("A host with eth0 and eth1 is described as what?", ["a bridge, always", "multi-homed", "a RAID member", "a null client"], 1, "Multi-homed means more than one network interface. Bridging and routing are extra configuration."),
            fill("Type the ip command that lists addresses, including IPv6.", ["ip addr", "ip address"], "`ip -6 addr` limits the list to IPv6."),
            mc("`ifconfig` is missing and the exam question shows it. What do you use?", ["ifconfig from GRUB", "the ip command", "hdparm", "chronyc"], 1, "`ip addr`, `ip link`, and `ip route` replace `ifconfig` and `route`.")
        ]
    });

    L({
        id: "205.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "205",
        topicName: "Networking Configuration",
        topicWeight: 11,
        title: "Routes and packet capture",
        weight: 4,
        back: "The default route from LPIC-1 109.3 is one table. This objective is additional routes, and `tcpdump` to see whether packets match what the table says.",
        know: [
            "`ip route add 10.2.0.0/16 via 10.1.0.1 dev eth0` adds a network route. `ip route del` removes it. `ip route` shows the table.",
            "A multi-homed host sends replies out the interface the route chooses, which may not be the interface the request arrived on. That asymmetry breaks connections. Policy routing (`ip rule`) is the awareness-level fix.",
            "`ping` and `ping6` test reachability. They do not show the path. `traceroute` and `tracepath` do.",
            "`tcpdump -i eth0 -n host 10.1.0.5 and port 22` captures that flow. `-n` skips DNS. `-w file` writes pcap. You need root or `CAP_NET_RAW`.",
            "A capture on the wrong interface shows nothing and looks like a dead network. Confirm the interface with `ip route get DESTINATION`."
        ],
        cmd: [
            ["ip route add 10.2.0.0/16 via 10.1.0.1", "Static route"],
            ["ip route get 8.8.8.8", "Which path the kernel would use"],
            ["tcpdump -i eth0 -n port 53", "DNS packets on eth0"],
            ["ping6 -c 2 2001:db8::1", "IPv6 reachability"]
        ],
        files: [
            ["/proc/net/route", "IPv4 table in hex"],
            ["/etc/iproute2/rt_tables", "Named extra tables for policy routing"]
        ],
        traps: [
            "`tcpdump` without `-n` stalls on reverse DNS while you are debugging DNS.",
            "Adding a route via a next hop that is not on-link fails. The next hop has to be reachable by a connected route.",
            "`ping` success does not show which interface was used. `ip route get` does."
        ],
        q: [
            mc("Which command shows the interface and gateway the kernel would use to reach 8.8.8.8?", ["ip route get 8.8.8.8", "tcpdump", "iw dev", "pvdisplay"], 0, "The routing decision is `ip route get`. The capture is how you check the packets that follow."),
            fill("Type the tcpdump option that stops DNS lookups of addresses in the output.", ["-n"], "Combine it with `-i` for the interface."),
            mc("A static route's next hop must be what?", ["On a different planet", "Reachable through a connected route", "The hostname of the client", "A RAID member"], 1, "The kernel has to ARP or NDP for the next hop on a local link."),
            mc("Replies leave a different interface than the request arrived on. What is the situation called?", ["RAID resync", "asymmetric routing on a multi-homed host", "TRIM", "a sticky bit"], 1, "Policy routing with `ip rule` pins the reply to the arrival interface when that matters.")
        ]
    });

    L({
        id: "205.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "205",
        topicName: "Networking Configuration",
        topicWeight: 11,
        title: "Troubleshoot network issues",
        weight: 4,
        back: "LPIC-1 109.3 and 109.4 are the client tools. This objective is the same tools plus logs, TCP wrappers, and NetworkManager getting in the way of the file you edited.",
        know: [
            "Order of checks: link (`ip link`), address (`ip addr`), route (`ip route`), neighbor (`ip neigh`), DNS (`getent hosts` versus `dig`), then the service (`ss -lnt`).",
            "`mtr` combines ping and traceroute. `traceroute -n` and `tracepath` are the one-shot forms.",
            "Logs: `/var/log/syslog`, `/var/log/messages`, and `journalctl -u NetworkManager`. `dmesg` shows driver and link-up lines.",
            "`/etc/hosts.allow` and `/etc/hosts.deny` still affect libwrap services. They do not explain a failure that `ping` also sees.",
            "If NetworkManager or networkd is running, a hand edit to `/etc/network/interfaces` may be ignored. `nmcli` is then the place the address really comes from."
        ],
        cmd: [
            ["ip route", "Routes"],
            ["mtr -n 8.8.8.8", "Continuous path and loss"],
            ["journalctl -u NetworkManager -b", "This boot's NetworkManager log"],
            ["ss -lnt", "Listeners"],
            ["dig +short example.com", "DNS, skipping /etc/hosts"]
        ],
        files: [
            ["/etc/resolv.conf", "Resolver"],
            ["/etc/hosts", "Static names"],
            ["/etc/hostname", "This machine's name"],
            ["/etc/hosts.allow", "TCP wrappers"],
            ["/etc/network/interfaces", "Ignored when another manager owns the device"]
        ],
        traps: [
            "A ping failure and a name failure are different layers. Do not edit `resolv.conf` when `ping` to a numeric address already fails.",
            "TCP wrappers cannot drop ICMP. If ping fails, wrappers are not the cause.",
            "Two network managers still fight. Troubleshooting starts by identifying which one is running."
        ],
        q: [
            mc("`ping 192.168.1.1` fails. Which check is useless as the first step?", ["ip link and ip addr", "rewriting /etc/resolv.conf", "ip route", "dmesg for a NIC error"], 1, "Numeric ping does not use DNS. Fix the link, address, or route first."),
            mc("`mtr` is best described as what?", ["A RAID checker", "ping plus a hop-by-hop view", "an iSCSI login", "a LUKS command"], 1, "It keeps running so you can see loss per hop. `traceroute` is a single pass."),
            fill("Type the journalctl command that shows NetworkManager messages from this boot.", ["journalctl -u NetworkManager -b"], "`-u` selects the unit. `-b` selects the boot."),
            mc("You edited `/etc/network/interfaces` and the address did not change. NetworkManager is active. Why?", ["interfaces is world-writable", "NetworkManager is the manager and is not reading that file", "ARP replaced the file", "the route metric must be 0"], 1, "One manager owns the interface. Change the NetworkManager profile, or stop NetworkManager and use ifupdown on purpose.")
        ]
    });

    L({
        id: "206.1",
        cert: "lpic2",
        exam: "201-450",
        topic: "206",
        topicName: "System Maintenance",
        topicWeight: 6,
        title: "Build software from source",
        weight: 2,
        back: "The kernel build in 201.2 is the same idea: configure, make, install. This objective is userspace source, usually under `/usr/src` or a home directory.",
        know: [
            "Unpack with `tar -xvf`, and `tar -xzf` or `-xJf` when the tarball is gzip or xz. `gzip -d`, `bzip2 -d`, and `xz -d` decompress a lone compressed file.",
            "`./configure --prefix=/usr/local` writes Makefiles and chooses the install root. `--prefix` defaults to `/usr/local`, which matches the FHS place for local software.",
            "`make` builds. `make install` copies files into the prefix. `make install DESTDIR=/tmp/stage` installs into a staging tree so you can package the result.",
            "A missing compiler or header fails at `./configure` or `make`, not at runtime. Read the last lines of the error. Kernel headers for a module must match `uname -r`.",
            "Source you were given as a tarball does not get security updates from `apt` or `dnf`. That is the cost of installing outside the package manager."
        ],
        cmd: [
            ["./configure --prefix=/usr/local", "Prepare the build"],
            ["make", "Compile"],
            ["make install", "Install into the prefix"],
            ["tar -xzf pkg.tar.gz", "Unpack a gzip tarball"]
        ],
        files: [
            ["/usr/local", "Default prefix for local software"],
            ["/usr/src", "A common place to keep source trees"],
            ["config.log", "What configure actually found"]
        ],
        traps: [
            "`make install` into `/usr` overwrites packaged files. Use `/usr/local` or a package.",
            "`./configure` is not optional on projects that ship it. `make` without it fails because the Makefile does not exist yet.",
            "Forgetting to rerun `ldconfig` after installing a shared library into a new directory is the LPIC-1 102.3 failure, still possible here."
        ],
        q: [
            mc("Which prefix matches the FHS directory for software installed outside the distro packages?", ["/bin", "/usr/local", "/proc", "/etc"], 1, "`/usr/local/bin` should be on `PATH`. `/usr` belongs to the package manager."),
            fill("Type the configure option that sets the install root to /usr/local.", ["--prefix=/usr/local"], "Then `make` and `make install`."),
            mc("`make` says there is no Makefile. What was skipped?", ["./configure", "ldconfig", "swapon", "visudo"], 0, "`configure` generates the Makefile. Some projects use `cmake` or `meson` instead. The objective names `configure`."),
            mc("`DESTDIR=/tmp/stage make install` does what?", ["Formats /tmp", "Installs under /tmp/stage instead of the real prefix", "Runs the test suite only", "Sets the kernel bzImage"], 1, "The files land in a staging directory you can turn into a package. The built-in prefix is appended under DESTDIR.")
        ]
    });

    L({
        id: "206.2",
        cert: "lpic2",
        exam: "201-450",
        topic: "206",
        topicName: "System Maintenance",
        topicWeight: 6,
        title: "Backups",
        weight: 3,
        back: "`tar` from LPIC-1 is the archive. This objective adds tape devices, `rsync`, what to include, and how you prove a backup can be read.",
        know: [
            "Include `/etc`, `/home`, and the parts of `/var` that hold data. Exclude `/proc`, `/sys`, `/dev`, `/run`, and `/tmp`. A backup of `/proc` is meaningless.",
            "`tar -czf` creates a compressed archive. `tar -tzf` lists it. `tar -xzf` extracts it. A backup you have not listed or restored is unverified.",
            "`dd if=/dev/sda of=disk.img bs=4M status=progress` is a raw image. It copies empty space too. It is the wrong tool for a single directory.",
            "`rsync -aHAX --delete source/ dest/` mirrors a tree and can run over SSH. `-a` is archive mode. Test `--delete` on a copy before you point it at the only good backup.",
            "Tape: `/dev/st0` rewinds on close. `/dev/nst0` does not. `mt -f /dev/nst0 status` and `mt rewind` control it. Network backup systems to recognize: Amanda, Bacula, Bareos, BackupPC."
        ],
        cmd: [
            ["tar -czf etc.tgz /etc", "Archive configuration"],
            ["tar -tzf etc.tgz", "Prove the archive lists files"],
            ["rsync -a /home/ /backup/home/", "Mirror a tree"],
            ["mt -f /dev/nst0 rewind", "Rewind a non-rewinding tape device"],
            ["dd if=/dev/sda of=/backup/sda.img bs=4M", "Raw disk image"]
        ],
        files: [
            ["/dev/st0", "Rewinding tape device"],
            ["/dev/nst0", "Non-rewinding tape device"],
            ["/etc", "Must be in a system backup"],
            ["/proc", "Must not be backed up as if it were data"]
        ],
        traps: [
            "`/dev/st0` rewinds when the program exits, so a second `tar` on `st0` overwrites the first. Use `nst0` to append.",
            "`rsync --delete` makes the destination match the source, including deletions. Pointed at the wrong directory, it is the outage.",
            "Amanda, Bacula, Bareos, and BackupPC are names you must recognize. You are not expected to write their full configuration on this objective."
        ],
        q: [
            mc("Which tape device does not rewind when the program closes it?", ["/dev/st0", "/dev/nst0", "/dev/nvme0n1", "/dev/md0"], 1, "`st` rewinds. `nst` does not. That is how you put a second archive after the first."),
            mc("Which directory should a filesystem backup skip?", ["/etc", "/home", "/proc", "/var/www"], 2, "`/proc` and `/sys` are kernel views. `/etc` and user data are the point of the backup."),
            fill("Type the tar command that lists the contents of etc.tgz without extracting it.", ["tar -tzf etc.tgz"], "`-t` lists. `-x` extracts. `-z` is gzip."),
            mc("What does `rsync -a --delete` do to files that exist only on the destination?", ["Leaves them", "Deletes them so the destination matches the source", "Compresses them onto tape", "Moves them to /proc"], 1, "That is the dangerous flag. Verify the destination path before you use it.")
        ]
    });

    L({
        id: "206.3",
        cert: "lpic2",
        exam: "201-450",
        topic: "206",
        topicName: "System Maintenance",
        topicWeight: 6,
        title: "Notify users",
        weight: 1,
        back: "`shutdown` from LPIC-1 already warns logged-in users. This objective is the files they see at login, and `wall` when you need to tell them now.",
        know: [
            "`/etc/issue` is printed before local login. `/etc/issue.net` is printed before network login, if the daemon is configured to show it. SSH hides it unless `Banner` is set.",
            "`/etc/motd` is printed after a successful login.",
            "`wall 'rebooting in 5 minutes'` writes to every logged-in terminal.",
            "`shutdown` sends its own warning. `systemctl` scheduled poweroffs can be paired with `wall` when you need a custom message.",
            "These files are notices, not access control. They do not replace `hosts.allow` or a firewall."
        ],
        cmd: [
            ["wall 'maintenance at 18:00'", "Message every terminal"],
            ["shutdown -r +10 'rebooting for kernel'", "Scheduled reboot that also warns"]
        ],
        files: [
            ["/etc/issue", "Before local login"],
            ["/etc/issue.net", "Before network login"],
            ["/etc/motd", "After login"]
        ],
        traps: [
            "`/etc/issue` is before authentication. Do not put secrets in it.",
            "`motd` is not shown by every non-login scp or sftp session. It is for interactive login.",
            "`wall` only reaches users who have a terminal. It does not email anyone."
        ],
        q: [
            mc("Which file is shown after a successful interactive login?", ["/etc/issue", "/etc/motd", "/etc/hostname", "/etc/fstab"], 1, "`issue` is before login. `motd` is the message of the day after it."),
            fill("Type the command that writes a one-line warning to every logged-in terminal.", ["wall"], "`shutdown` warns as a side effect of a scheduled halt. `wall` is the message itself."),
            mc("`/etc/issue.net` is used for what?", ["The message before a network login", "The default route", "The RAID superblock", "The list of sudoers"], 0, "Local consoles use `/etc/issue`. SSH shows a banner only when configured.")
        ]
    });
})();
