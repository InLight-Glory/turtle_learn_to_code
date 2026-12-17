/**
 * LPIC-3 Virtualization and Containerization, exam 305-300 (objectives version 3.0).
 * Original exam drills from the published objective list. The study book is not in docs.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "351.1a",
        obj: "351.1",
        part: [1, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "Hypervisors and CPU virtualization",
        weight: 6,
        back: "LPIC-1 asked you to notice when Linux itself is a guest. This exam is the host: the hypervisor those guests run on.",
        know: [
            "The host runs the hypervisor. A guest is a virtual machine. A hypervisor, or virtual machine monitor, is the layer that hands the guest virtual CPUs, memory, and devices.",
            "Type 1 runs on the hardware. Xen is type 1. KVM is in the Linux kernel, so it is treated as type 1 on this exam. Type 2 runs as a program on a host operating system. VirtualBox is the type 2 the objective says to recognize.",
            "Full virtualization, or HVM, runs an unmodified guest by using CPU virtualization extensions. Paravirtualization, or PV, needs a guest that knows it is virtual and uses special drivers. Emulation pretends to be a different CPU and is slow. Simulation is the same idea at a higher level.",
            "Intel VT-x shows up as the `vmx` flag in `/proc/cpuinfo`. AMD-V shows up as `svm`. No flag means hardware virtualization is off in the firmware or missing.",
            "Density, snapshots, and isolation are the gains. The costs are overhead, noisy neighbors, and one host failure taking every guest with it."
        ],
        cmd: [
            ["grep -E 'vmx|svm' /proc/cpuinfo", "See if the CPU can virtualize"]
        ],
        files: [
            ["/proc/cpuinfo", "vmx or svm flags"]
        ],
        traps: [
            "Emulation and virtualization are not the same answer. Emulation is a different CPU. HVM is the same CPU with hardware help.",
            "A missing `vmx` flag is often a firmware switch, not a missing kernel module.",
            "Type 2 is not worse at every job. It is the wrong picture of Xen, which runs under the guests rather than inside a desktop OS."
        ],
        q: [
            mc("Which flag means Intel VT-x?", ["svm", "vmx", "sse4", "nx"], 1, "`svm` is AMD-V. `vmx` is Intel. Both are read from `/proc/cpuinfo`."),
            mc("Paravirtualization requires what?", ["an unmodified guest", "a guest that knows it is virtual", "a different CPU architecture", "a TAP device"], 1, "HVM runs an unmodified guest. PV uses guest drivers that talk to the hypervisor on purpose."),
            mc("Xen is which kind of hypervisor?", ["type 1, on the hardware", "type 2, inside a desktop OS", "a container runtime", "a disk image format"], 0, "VirtualBox is the type 2 name to recognize. Xen sits under Dom0."),
            fill("Type the /proc file that shows vmx or svm.", ["/proc/cpuinfo"], "`/proc/cpuinfo` flags, not the vulnerability directory from the Security exam.")
        ]
    });

    L({
        id: "351.1b",
        obj: "351.1",
        part: [2, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "Migration, snapshots, and clones",
        weight: 6,
        back: "A guest is only useful if you can move it, freeze it, and copy it without giving every copy the same identity.",
        know: [
            "P2V copies a physical machine into a guest. V2V converts a guest from one hypervisor to another. Live migration moves a running guest. The disk has to be shared, or copied, or the guest cannot keep running.",
            "A snapshot is a point in time on the same storage. It is not a backup if that disk dies. Pause and suspend keep memory. A shutdown does not.",
            "A clone copies the disk and also copies the identity: SSH host keys, machine-id, MAC address, and IP. Those have to be rebuilt or the two guests collide.",
            "CPU, memory, and I/O limits stop one guest from starving the host. A limit is a hypervisor setting, not a hope.",
            "Names to recognize, not to operate on this exam: oVirt, Proxmox, systemd-machined, VirtualBox, and Open vSwitch."
        ],
        cmd: [],
        files: [],
        traps: [
            "Live migration of memory still fails if the destination cannot see the disk.",
            "A snapshot on the same volume is not an off-host backup.",
            "Two clones with the same SSH host key make clients warn, and two clones with the same IP make the network lie."
        ],
        q: [
            mc("P2V means what?", ["physical machine into a virtual guest", "a container into a VM", "IPv4 into IPv6", "a snapshot into a backup tape"], 0, "V2V is hypervisor to hypervisor. P2V is the physical source."),
            mc("A snapshot fails as a backup when?", ["it lives on the same disk that can die", "the guest has a VirtIO disk", "the CPU flag is vmx", "the guest uses DHCP"], 0, "A snapshot speeds up a rollback. A backup is a copy somewhere else."),
            mc("Which identity does a raw clone keep, and should not?", ["the SSH host keys", "the hypervisor type", "the host's /proc/cpuinfo", "the QEMU version"], 0, "Host keys, machine-id, MAC, and static IP all have to be regenerated. virt-sysprep does that job later."),
            mc("Open vSwitch and Proxmox are?", ["names you should recognize", "iptables targets", "DNSSEC record types", "LUKS slot names"], 0, "Awareness only. oVirt, systemd-machined, and VirtualBox are on the same list.")
        ]
    });

    L({
        id: "351.2",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "Xen",
        weight: 3,
        back: "Type 1 was the category. Xen is the hypervisor the exam asks you to drive with `xl`.",
        know: [
            "The Xen hypervisor is under everything. Dom0 is the privileged Linux that owns the hardware and starts guests. A DomU is a guest.",
            "A PV DomU uses paravirtual drivers. An HVM DomU uses the CPU extensions and emulated devices. Xen 4.x is the version on the exam.",
            "`xl` is the tool. `xl list`, `xl create`, `xl shutdown`, `xl console`, `xl migrate`. `xm` is the old tool. Recognize it, do not prefer it.",
            "A guest's config is an `xl.cfg`. The tool's own config is `xl.conf`. Both live under `/etc/xen/`. `xentop` is the usage view.",
            "Networking is a bridge in Dom0. Storage is a block device or a file handed to the DomU. The guest does not drive the physical NIC.",
            "XAPI is the Xen API used by XenServer and XCP-ng. XenStore is the shared configuration tree. Xen boot parameters are awareness. You will not be asked to write an XAPI client."
        ],
        cmd: [
            ["xl list", "Running domains"],
            ["xl create /etc/xen/web.cfg", "Start a DomU"],
            ["xl shutdown web", "Ask the guest to power off"],
            ["xl console web", "Attach to the guest console"],
            ["xl migrate web otherhost", "Move the domain"],
            ["xentop", "CPU and memory by domain"]
        ],
        files: [
            ["/etc/xen/", "Guest configs and xl.conf"],
            ["xl.cfg", "One DomU: kernel or disk, memory, vcpus, vif"]
        ],
        traps: [
            "`xl` is current. `xm` is the name in old documentation. If both appear, pick `xl`.",
            "Dom0 is not a normal guest. Rebooting Dom0 takes the guests with it.",
            "HVM and PV are properties of the DomU, not two different hypervisors."
        ],
        q: [
            mc("Dom0 is what?", ["the privileged domain that drives the hardware", "an unprivileged guest", "a disk image format", "a container runtime"], 0, "DomU is the guest. Dom0 is the control domain."),
            fill("Type the Xen command that lists domains.", ["xl list"], "`xm list` is the old tool. `xentop` is the usage display."),
            mc("A PV DomU differs from an HVM DomU because?", ["PV needs guest drivers that know about Xen", "PV emulates a different CPU", "HVM has no disk", "PV is a container"], 0, "HVM uses hardware virtualization and can boot an unmodified OS."),
            mc("XAPI is?", ["the Xen management API, awareness", "a qcow2 feature", "an iptables table", "a SELinux boolean"], 0, "XenStore and Xen boot parameters are the other awareness items. `xl` is what you operate.")
        ]
    });

    L({
        id: "351.3",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "QEMU and KVM",
        weight: 4,
        back: "Xen brings its own hypervisor. QEMU is the other path: emulation, plus KVM when the CPU can run the guest for real.",
        know: [
            "QEMU emulates devices and, without help, emulates the CPU. KVM (`kvm`, `kvm-intel`, `kvm-amd`) runs guest code on the real CPU through `/dev/kvm`. No KVM means the guest is slow.",
            "`qemu-system-x86_64 -enable-kvm -m 2048 -drive file=disk.qcow2,if=virtio` is a starting command line. The monitor is how you inspect that process.",
            "User-mode networking (SLIRP) NATs the guest and does not accept inbound connections. A tap plus a bridge does. The objective names `tunctl`, `brctl`, and `ip`.",
            "In the monitor, `savevm`, `loadvm`, and `delvm` are qcow2 snapshots. `info status` tells you if the guest is running.",
            "VirtIO (`virtio-net`, `virtio-blk`, `virtio-balloon`) is the fast device model. Emulated e1000 or IDE works and is slower. The QEMU guest agent lets the host ask for a clean shutdown and a filesystem freeze.",
            "When a guest has no network, check that the tap exists, that it is in the bridge, and that the process could open `/dev/kvm`."
        ],
        cmd: [
            ["lsmod | grep kvm", "Is KVM loaded"],
            ["qemu-system-x86_64 -enable-kvm -m 2048 -drive file=disk.qcow2,if=virtio", "Boot a guest"],
            ["tunctl -t tap0", "Create a tap"],
            ["brctl addif br0 tap0", "Put the tap on the bridge"]
        ],
        files: [
            ["/dev/kvm", "The KVM device node"],
            ["QEMU monitor", "savevm, loadvm, info status"]
        ],
        traps: [
            "A guest without `-enable-kvm` still boots. It is emulated, and the exam expects you to notice why it is slow.",
            "SLIRP will not let the LAN connect in. That needs a tap on a bridge.",
            "`savevm` needs qcow2. A raw disk has nowhere to store the internal snapshot."
        ],
        q: [
            mc("Without KVM, QEMU does what?", ["emulates the CPU and runs slowly", "refuses to start", "becomes Xen Dom0", "switches to a container"], 0, "`/dev/kvm` and the kvm module are what turn emulation into hardware virtualization."),
            fill("Type the device node KVM uses.", ["/dev/kvm"], "The modules are `kvm` plus `kvm-intel` or `kvm-amd`."),
            mc("SLIRP networking cannot do what?", ["outbound NAT", "accept new inbound connections from the LAN", "boot a kernel", "use a qcow2 disk"], 1, "A tap on a bridge is the path that puts the guest on the LAN."),
            mc("`savevm` in the monitor stores the snapshot where?", ["inside a qcow2 disk", "in the GRUB config", "in an ACL", "in DNSKEY"], 0, "Raw images do not hold internal snapshots. `loadvm` returns to one. `delvm` removes it.")
        ]
    });

    L({
        id: "351.4a",
        obj: "351.4",
        part: [1, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "virsh domains",
        weight: 9,
        back: "QEMU and Xen are the hypervisors. libvirt is the daemon and the XML that drive both, and `virsh` is the command.",
        know: [
            "`libvirtd` is the management daemon. It is not a hypervisor. It starts QEMU or talks to Xen from a domain XML file.",
            "Connection URIs: `qemu:///system` is the system instance, `qemu:///session` is per user, `xen:///` is Xen. `virsh -c URI` picks one.",
            "`virsh list --all` includes shut-off domains. `start` boots, `shutdown` asks the guest OS to stop, `destroy` is a power-off and does not delete the definition, `undefine` deletes the definition.",
            "`dumpxml` prints the definition. `define` loads an XML file. `edit` opens it. Snapshots: `snapshot-create-as`, `snapshot-list`, `snapshot-revert`.",
            "`dominfo`, `vcpuinfo`, and `dommemstat` are the resource questions. virtlogd collects guest logs. virtlockd stops two hosts using one disk. Both are awareness."
        ],
        cmd: [
            ["virsh list --all", "Every domain, including shut off"],
            ["virsh start web", "Boot a defined domain"],
            ["virsh shutdown web", "Ask the guest to halt"],
            ["virsh destroy web", "Power off without a guest shutdown"],
            ["virsh dumpxml web", "Print the XML"],
            ["virsh snapshot-create-as web before-upgrade", "Name a snapshot"]
        ],
        files: [
            ["/etc/libvirt/", "Daemon and network and storage definitions"],
            ["domain XML", "memory, vcpu, disk, interface"]
        ],
        traps: [
            "`destroy` does not delete the VM. `undefine` does. `shutdown` can hang if the guest agent is missing.",
            "`qemu:///session` cannot see domains created on `qemu:///system`.",
            "libvirt does not replace KVM. If `/dev/kvm` is missing, `virsh start` fails inside QEMU."
        ],
        q: [
            mc("`virsh destroy` does what?", ["powers the domain off and keeps the definition", "deletes the XML", "converts qcow2 to raw", "signs a certificate"], 0, "`undefine` removes the definition. `shutdown` asks the guest. `destroy` cuts the power."),
            fill("Type the URI for the system QEMU instance.", ["qemu:///system"], "`qemu:///session` is the per-user instance. `xen:///` is Xen."),
            mc("libvirtd is?", ["a management daemon in front of QEMU or Xen", "a hypervisor of its own", "a container runtime", "a disk format"], 0, "The hypervisor is still QEMU/KVM or Xen. libvirt stores the XML and starts them."),
            mc("Which command includes shut-off domains?", ["virsh list", "virsh list --all", "xl info", "xentop"], 1, "Plain `virsh list` is running only. `--all` is the one that shows the defined-but-stopped guest.")
        ]
    });

    L({
        id: "351.4b",
        obj: "351.4",
        part: [2, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "libvirt storage and networks",
        weight: 9,
        back: "A domain XML points at a volume and a network. Those are pools and virtual networks, and libvirt runs dnsmasq to serve the NAT network.",
        know: [
            "A storage pool is where volumes live: dir, logical (LVM), disk, netfs, iscsi. `pool-define-as`, `pool-start`, `pool-autostart`, `vol-create-as`, `vol-list`.",
            "The default network is NAT. libvirt starts dnsmasq on it for DHCP and DNS. An isolated network has no forward mode. A bridged network uses a bridge that already exists on the host.",
            "`net-list`, `net-start`, `net-dumpxml`, `net-autostart`. IPv6 router advertisements on a libvirt network come from radvd.",
            "The domain XML elements you must recognize: `memory`, `vcpu`, `os`, `disk`, `interface`, `graphics`. `virsh edit` is how you change them without hand-editing a live file badly.",
            "A disk `type='file'` points at a path. `type='block'` points at a device. An interface `type='network'` uses a libvirt network. `type='bridge'` uses a host bridge."
        ],
        cmd: [
            ["virsh pool-list", "Storage pools"],
            ["virsh vol-list default", "Volumes in a pool"],
            ["virsh net-list", "Virtual networks"],
            ["virsh net-dumpxml default", "See the NAT network and its address"],
            ["virsh edit web", "Change the domain XML"]
        ],
        files: [
            ["/etc/libvirt/storage/", "Pool XML"],
            ["/etc/libvirt/qemu/networks/", "Network XML, including default"]
        ],
        traps: [
            "The default network's DHCP is dnsmasq, started by libvirt. Stopping the system dnsmasq is a different daemon.",
            "An isolated network will not reach the internet. That is the point of isolated. NAT is the one that masquerades.",
            "`pool-define-as` does not start the pool. `pool-start` does, and `pool-autostart` makes that survive reboot."
        ],
        q: [
            mc("The default libvirt network hands out addresses using?", ["dnsmasq", "BIND with DNSSEC", "FreeRADIUS", "WireGuard"], 0, "libvirt starts dnsmasq for that virtual network. radvd is the IPv6 advertisement piece."),
            mc("An isolated network has what?", ["no route off the host", "a public bridge", "a Xen Dom0", "a qcow2 backing file"], 0, "NAT forwards and masquerades. Bridge joins a host bridge. Isolated stays on the host."),
            fill("Type the virsh subcommand that prints a network's XML.", ["net-dumpxml", "virsh net-dumpxml"], "`net-list` only names them. `dumpxml` is the domain form of the same idea."),
            mc("Which pool type is LVM?", ["dir", "logical", "netfs", "iscsi only"], 1, "dir is a folder of files. logical is LVM. iscsi and netfs are the remote kinds.")
        ]
    });

    L({
        id: "351.4c",
        obj: "351.4",
        part: [3, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "Live migration",
        weight: 9,
        back: "P2V and V2V were the ideas. `virsh migrate` is the command, and the CPU mode decides whether the destination can resume the guest.",
        know: [
            "`virsh migrate --live web qemu+ssh://dest/system` moves a running domain. `--persistent` defines it on the destination. Without shared storage, add `--copy-storage-all` or the disk stays behind.",
            "The destination needs the same hypervisor, a compatible CPU, and a network path for the migration URI. A failed migration should leave the guest running on the source.",
            "`host-passthrough` exposes the source CPU exactly and migrates poorly. `host-model` asks for a named model close to the host and migrates further. A custom baseline CPU migrates best and is the slowest to set up.",
            "libvirt turns the domain XML into a QEMU command line, or into an `xl` config. When the guest fails at start, `virsh dumpxml` and the libvirt log show the command it tried.",
            "virtlockd is what stops a second host from opening a disk that is still in use. A migration that ignores locks can corrupt the image."
        ],
        cmd: [
            ["virsh migrate --live --persistent web qemu+ssh://dest/system", "Live migrate"],
            ["virsh migrate --live --copy-storage-all web qemu+ssh://dest/system", "Migrate the disk too"],
            ["virsh dumpxml web", "See the CPU mode and the disks"]
        ],
        files: [
            ["/etc/libvirt/qemu.conf", "Migration and listening addresses"],
            ["domain XML cpu mode", "host-passthrough versus host-model"]
        ],
        traps: [
            "`--live` without shared storage or `--copy-storage-all` moves the memory and loses the disk.",
            "`host-passthrough` is the mode that breaks when the destination CPU is older.",
            "Migration uses the libvirt URI on the destination, not the guest's own IP."
        ],
        q: [
            mc("`--copy-storage-all` is required when?", ["the destination cannot see the source disk", "the guest uses VirtIO", "the CPU flag is svm", "you only want a snapshot"], 0, "Shared storage needs no copy. Local disks do."),
            mc("Which CPU mode migrates most poorly?", ["host-passthrough", "a common baseline model", "host-model", "no CPU element"], 0, "Passthrough exposes every flag of the source CPU. An older destination cannot resume those flags."),
            fill("Type the virsh subcommand that moves a domain to another host.", ["migrate", "virsh migrate"], "`snapshot-create-as` stays on this host. `migrate` leaves."),
            mc("virtlockd exists to prevent what?", ["two hosts writing one disk", "a weak TLS cipher", "an unsigned DNS zone", "a missing GRUB password"], 0, "It is the disk lock. virtlogd is the log collector. Both are awareness next to the migrate command.")
        ]
    });

    L({
        id: "351.5",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "351",
        topicName: "Full Virtualization",
        topicWeight: 25,
        title: "Disk images",
        weight: 3,
        back: "Live migration moves a domain. The disk file has its own tools: format, convert, look inside, and strip the identity before you clone.",
        know: [
            "raw is a plain file, simple and fast, with no internal snapshots. qcow2 is copy-on-write: snapshots, compression, and a backing file. VMDK is VMware's format. OVF is a package description, not a disk format.",
            "`qemu-img create -f qcow2 disk.qcow2 20G` makes one. `qemu-img convert -O qcow2 in.vmdk out.qcow2` changes format. `qemu-img info` shows the virtual size, the format, and the backing file.",
            "A qcow2 backing file must stay where the overlay expects it. `qemu-img rebase` rewrites that pointer. Deleting the backing file blanks the overlay.",
            "libguestfs reads the filesystems inside an image. `guestfish`, `guestmount`, `virt-cat`, `virt-copy-in`, `virt-copy-out`, `virt-df`, `virt-filesystems`, `virt-inspector`, `virt-diff`, `virt-rescue`, `virt-resize`, `virt-sparsify`.",
            "`virt-p2v` copies a physical disk into an image. `virt-v2v` converts between hypervisors. `virt-sysprep` removes machine-id, SSH host keys, and logs before you clone.",
            "Do not convert a guest that is writing. Freeze it, or shut it down, or the image is a torn filesystem."
        ],
        cmd: [
            ["qemu-img create -f qcow2 disk.qcow2 20G", "A new qcow2"],
            ["qemu-img convert -O qcow2 disk.raw disk.qcow2", "raw to qcow2"],
            ["qemu-img info disk.qcow2", "Format, size, backing file"],
            ["guestmount -a disk.qcow2 -m /dev/sda1 /mnt", "Mount a partition from the image"],
            ["virt-sysprep -a disk.qcow2", "Strip identity before cloning"]
        ],
        files: [
            ["qcow2 backing file", "The read-only base an overlay depends on"],
            ["OVF", "A descriptor that points at disks. Not a disk."]
        ],
        traps: [
            "OVF is not qcow2. Converting a disk does not produce an OVF by itself.",
            "`virt-sysprep` on the only copy of a running production image is how you wipe its host keys. Use it on the clone.",
            "guestmount of a live image races the guest. Mount read-only, or mount a snapshot."
        ],
        q: [
            mc("Which format stores internal snapshots and a backing file?", ["raw", "qcow2", "OVF", "PEM"], 1, "raw is a flat file. OVF describes a package. qcow2 is the featureful disk."),
            fill("Type the qemu-img subcommand that changes an image from one format to another.", ["convert", "qemu-img convert"], "`create` makes a new file. `info` prints. `convert` rewrites."),
            mc("`virt-sysprep` is for what?", ["removing identity from an image before you clone it", "starting a Xen domain", "signing a zone", "loading audit rules"], 0, "SSH host keys and machine-id must not be copied. sysprep clears them."),
            mc("Deleting a qcow2 backing file does what to the overlay?", ["makes the overlay incomplete", "converts it to VMDK", "enables KVM", "fills the LUKS header"], 0, "The overlay stores only the changes. `qemu-img rebase` is how you point it somewhere else on purpose.")
        ]
    });

    L({
        id: "352.1a",
        obj: "352.1",
        part: [1, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Namespaces and cgroups",
        weight: 7,
        back: "A virtual machine has its own kernel. A container shares the host kernel and is isolated by namespaces and limited by cgroups.",
        know: [
            "A system container looks like a machine: init, several services. LXC is that shape. An application container is one process and its files. Docker is that shape.",
            "Namespaces change what a process can see. pid, net, mnt, uts, ipc, user, and cgroup are the ones to name. They do not give the process a private kernel.",
            "`/proc/PID/ns` is the namespace. `lsns` lists them. `nsenter -t PID -n` joins one. `unshare` starts a process in new namespaces. `ip netns` is the network namespace tool.",
            "cgroups limit cpu, memory, and io. The hierarchy is `/sys/fs/cgroup`. A container escape matters because the kernel is shared. A VM escape has to cross a hypervisor.",
            "The Security exam used cgroups as a host limit. Here they are one of the four pieces that make a container: namespaces, cgroups, dropped capabilities, and a syscall filter."
        ],
        cmd: [
            ["lsns", "Namespaces on this host"],
            ["nsenter -t 1234 -n -- ip addr", "See another process's network namespace"],
            ["unshare --pid --fork --mount-proc bash", "A new PID namespace"],
            ["ip netns list", "Named network namespaces"]
        ],
        files: [
            ["/proc/PID/ns", "The namespace links"],
            ["/sys/fs/cgroup/", "The limit hierarchy"],
            ["/proc/PID/status", "CapEff and NStgid, among other fields"]
        ],
        traps: [
            "A container is not a lightweight VM. `uname` inside it still prints the host kernel.",
            "`nsenter` joins an existing namespace. `unshare` makes a new one. They are not synonyms.",
            "A user namespace can map container root to an unprivileged host user. Without that map, container root is host root."
        ],
        q: [
            mc("A container shares what with the host?", ["the kernel", "the guest firmware", "a separate Xen hypervisor", "the LUKS header"], 0, "Namespaces hide PIDs, mounts, and the network. They do not boot a second kernel."),
            fill("Type the command that runs a process in newly created namespaces.", ["unshare"], "`nsenter` enters a namespace that already exists."),
            mc("Which namespace hides process IDs?", ["net", "pid", "uts", "mnt only"], 1, "net is interfaces and routes. uts is hostname. mnt is the mount table. pid is the process numbers."),
            mc("An application container differs from a system container because?", ["it is meant to be one process, not a whole init system", "it has its own kernel", "it cannot use cgroups", "it requires Xen"], 0, "LXC is the system shape. Docker is the application shape. Both use namespaces.")
        ]
    });

    L({
        id: "352.1b",
        obj: "352.1",
        part: [2, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Capabilities and container runtimes",
        weight: 7,
        back: "Namespaces hide the view. Capabilities and seccomp take away what root inside that view is allowed to ask the kernel.",
        know: [
            "`CapEff` in `/proc/PID/status` is the effective set. `capsh --print` shows the shell. A container should drop capabilities it does not need, especially `SYS_ADMIN`.",
            "seccomp blocks system calls. SELinux or AppArmor labels the container process. LXC and Docker both stack namespaces, cgroups, dropped capabilities, seccomp, and optional MAC.",
            "`runc` is the OCI runtime that actually creates the container from a runtime spec. containerd calls runc. Docker talks to containerd. CRI-O is the other runtime that calls runc, for Kubernetes.",
            "The OCI image spec is how layers are packed. The OCI runtime spec is how a container is started. They are not the same document.",
            "CRI is how Kubernetes talks to a runtime. podman runs containers without a daemon. buildah builds images. skopeo copies images between registries.",
            "Also recognize, and do not operate: rkt, OpenVZ, systemd-nspawn, and BSD jails."
        ],
        cmd: [
            ["capsh --print", "Capabilities of this process"],
            ["grep CapEff /proc/1/status", "Effective set of a process"],
            ["runc --version", "The OCI runtime"]
        ],
        files: [
            ["/proc/PID/status", "CapEff, CapBnd, NStgid"],
            ["OCI runtime spec", "What runc consumes"],
            ["OCI image spec", "How image layers are stored"]
        ],
        traps: [
            "Docker is not the runtime. runc is. Docker and containerd are the managers above it.",
            "podman is not a registry. skopeo copies images. buildah builds them. podman runs them.",
            "Dropping capabilities is not a namespace. A process can be in its own PID namespace and still hold `SYS_ADMIN`."
        ],
        q: [
            mc("Which program is the OCI runtime that creates the container?", ["runc", "dockerd", "dnsmasq", "xl"], 0, "containerd and CRI-O call runc. Docker talks to containerd."),
            mc("CRI is the interface between Kubernetes and what?", ["a container runtime", "a LUKS slot", "a DNS resolver", "GRUB"], 0, "CRI-O and containerd both speak CRI. The kubelet uses it so Kubernetes is not tied to one engine."),
            fill("Type the field in /proc/PID/status that shows effective capabilities.", ["CapEff"], "`capsh --print` is the readable form. CapEff is the bitmask in the status file."),
            mc("skopeo is for what?", ["copying images between registries", "live migration of a Xen domain", "signing a zone", "loading audit rules"], 0, "buildah builds. podman runs. skopeo copies. rkt, OpenVZ, systemd-nspawn, and jails are the other names to recognize.")
        ]
    });

    L({
        id: "352.2a",
        obj: "352.2",
        part: [1, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "LXD containers",
        weight: 6,
        back: "Namespaces were the mechanism. LXD is the system-container service the exam wants you to launch, stop, and attach to. LXC 3.0 or newer.",
        know: [
            "LXC is the container runtime. LXD is the daemon that stores images, profiles, and the REST API. The client command is `lxc`, talking to `lxd`.",
            "`lxc launch ubuntu:22.04 web` pulls an image and starts a container. `lxc list`, `lxc info web`, `lxc exec web -- bash`, `lxc stop web`, `lxc delete web`.",
            "The default network is a bridge, often `lxdbr0`. macvlan puts the container on the physical network with its own MAC. Storage pools can be dir, zfs, btrfs, or lvm.",
            "Images come from a remote such as `images:` or `ubuntu:`. `lxc image list` shows what is cached locally. A container is an instance of an image plus a writable layer.",
            "The older tools `lxc-create` and `lxc-start` are the traditional LXC path. Recognize them. The scored workflow is `lxc` against LXD."
        ],
        cmd: [
            ["lxc launch ubuntu:22.04 web", "Create and start from an image"],
            ["lxc list", "State, address, and name"],
            ["lxc exec web -- bash", "A shell inside"],
            ["lxc stop web", "Stop it"],
            ["lxc image list", "Cached images"]
        ],
        files: [
            ["LXD storage pool", "dir, zfs, btrfs, or lvm"],
            ["lxdbr0", "The usual managed bridge"]
        ],
        traps: [
            "`lxc` here is the LXD client, not the old `lxc-start` family. The hyphenated commands are the legacy tools.",
            "`lxc delete` on a running container fails until you stop it, unless you force it.",
            "macvlan does not let the host talk to the container on that interface. A bridge does."
        ],
        q: [
            mc("The LXD client command is?", ["lxc", "lxc-start", "xl", "virsh"], 0, "`lxd` is the daemon. `lxc` is the client. `lxc-start` is the older LXC tool."),
            fill("Type the lxc subcommand that opens a shell in a container. The container name follows it.", ["exec", "lxc exec"], "`lxc info` prints metadata. `exec` runs a command inside."),
            mc("A dir storage pool keeps containers as what?", ["a directory tree on the filesystem", "a qcow2 snapshot chain only", "a DNS zone", "an iptables table"], 0, "zfs, btrfs, and lvm are the other pool types. dir is the simple one."),
            mc("Traditional LXC tools are?", ["awareness, hyphenated commands such as lxc-start", "the only scored interface", "part of QEMU", "WireGuard peers"], 0, "The exam says to be aware of them. Day-to-day management is `lxc` and LXD.")
        ]
    });

    L({
        id: "352.2b",
        obj: "352.2",
        part: [2, 2],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "LXD profiles and limits",
        weight: 6,
        back: "One container's config does not scale. A profile applies the same NIC, disk, and limits to many containers.",
        know: [
            "The `default` profile is applied at launch and usually holds the NIC and the root disk. `lxc profile show default` prints it. `lxc profile assign web default,locked` replaces the set.",
            "Limits are config keys: `limits.cpu` and `limits.memory`. `lxc config set web limits.memory 512MB` sets one container. The same key in a profile sets every container that uses the profile.",
            "`security.privileged=true` runs the container as host root. That is a bigger breakout. Leave it false unless you have a reason you can name.",
            "`security.nesting=true` lets the container run containers. It is a switch, not the default.",
            "`lxc config device add web proxy proxy listen=tcp:0.0.0.0:8080 connect=tcp:127.0.0.1:80` publishes a port. Devices are NICs, disks, and proxies.",
            "`lxc image copy` and remotes move images between servers. A profile does not move with an image unless you copy it too."
        ],
        cmd: [
            ["lxc profile show default", "The profile new containers get"],
            ["lxc profile assign web default", "Attach a profile"],
            ["lxc config set web limits.memory 512MB", "One container's memory cap"],
            ["lxc config show web", "Expanded config, including profiles"]
        ],
        files: [
            ["default profile", "NIC and root disk for new containers"],
            ["limits.memory", "A cgroup limit expressed as LXD config"]
        ],
        traps: [
            "Assigning a profile replaces the list. Forgetting `default` removes the NIC and the disk.",
            "`security.privileged` is not a performance tuning. It is host root inside the container.",
            "A limit on the profile does nothing for a container that is not assigned that profile."
        ],
        q: [
            mc("The default LXD profile usually contains what?", ["the NIC and the root disk", "the DNSSEC keys", "the LUKS header", "the iptables nat table"], 0, "Without it, a new container has no network device and no root disk from the pool."),
            fill("Type the config key that caps a container's memory.", ["limits.memory"], "`limits.cpu` is the CPU key. Both can live on the container or on a profile."),
            mc("`security.privileged=true` means?", ["container root is host root", "the container is nested", "the disk is qcow2", "SELinux is permissive"], 0, "Nesting is `security.nesting`. Privileged is the dangerous one."),
            mc("`lxc profile assign web other` does what to the default profile?", ["removes it unless you list it too", "merges it automatically", "converts the container to a VM", "signs the image"], 0, "Assign replaces the whole list. Include every profile the container should keep.")
        ]
    });

    L({
        id: "352.3a",
        obj: "352.3",
        part: [1, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Run Docker containers",
        weight: 9,
        back: "LXD launched a system container from an image. Docker launches an application container from a registry image, and the daemon is `dockerd`.",
        know: [
            "`dockerd` is the daemon. The `docker` CLI talks to it. Under it, containerd calls runc. Images and container writable layers live in `/var/lib/docker/`. Daemon settings are `/etc/docker/daemon.json`.",
            "`docker pull`, `docker run`, `docker ps`, `docker stop`, `docker rm`, `docker logs`, `docker exec`. `-d` detaches. `--name` names. `--rm` deletes on exit. `-p 8080:80` publishes a port.",
            "The default registry is Docker Hub. A private registry is itself a container, from the `registry` image, which is a later lesson.",
            "`docker logs` reads the json-file logging driver. If the daemon is set to `syslog` or `journald`, `docker logs` is the wrong place to look.",
            "A container is a process. `docker stop` sends a signal and waits. `docker kill` does not wait. `docker rm` cannot remove a running container unless you force it."
        ],
        cmd: [
            ["docker pull nginx", "Fetch an image"],
            ["docker run -d --name web -p 8080:80 nginx", "Detached, published"],
            ["docker ps", "Running containers"],
            ["docker exec -it web sh", "A shell in the container"],
            ["docker logs web", "The json-file log"]
        ],
        files: [
            ["/etc/docker/daemon.json", "Daemon settings, including the log driver"],
            ["/var/lib/docker/", "Images, containers, and volumes"]
        ],
        traps: [
            "`-p` publishes. `EXPOSE` in a Dockerfile does not. A container with no `-p` is not on the host's ports.",
            "`docker logs` is empty when the log driver is syslog. Read the system log instead.",
            "The container's filesystem changes disappear when the container is removed, unless the data is in a volume."
        ],
        q: [
            mc("Which process is the Docker daemon?", ["dockerd", "runc", "xl", "libvirtd"], 0, "runc creates the container. dockerd is the service the CLI talks to. containerd sits between them."),
            fill("Type the docker run flag that removes the container when it exits.", ["--rm"], "`-d` detaches. `--name` names it. `--rm` deletes it on exit."),
            mc("`docker logs` fails to show output when?", ["the log driver is syslog or journald", "the image is nginx", "the port is published", "the container is detached"], 0, "json-file is the driver `docker logs` knows how to read."),
            mc("Image and container data on disk live in?", ["/var/lib/docker/", "/etc/xen/", "/etc/selinux/", "/var/lib/cloud/"], 0, "daemon.json is the config. `/var/lib/docker/` is the content.")
        ]
    });

    L({
        id: "352.3b",
        obj: "352.3",
        part: [2, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Images, Dockerfiles, volumes",
        weight: 9,
        back: "`docker pull` used someone else's image. A Dockerfile is how you build your own, and a volume is how the data outlives the container.",
        know: [
            "An image is a stack of read-only layers. A container adds one writable layer. Deleting the container deletes that layer.",
            "Dockerfile instructions to know: `FROM`, `RUN`, `COPY`, `ENV`, `EXPOSE`, `CMD`, `ENTRYPOINT`. `EXPOSE` documents a port. It does not publish it.",
            "`CMD` is the default arguments and is replaced by the arguments on `docker run`. `ENTRYPOINT` is the executable. `docker run --entrypoint` replaces that. Using both, the run arguments are appended to the entrypoint.",
            "`docker build -t web:1 .` reads the Dockerfile in the context directory. The context is what `COPY` can see. Files outside it are invisible.",
            "A bind mount is `-v /host/path:/path`. A named volume is `-v name:/path` and Docker keeps it under `/var/lib/docker/volumes`. Use a volume for data you mean to keep.",
            "Logging was the json-file driver. A volume is unrelated. Logs are not a backup of the database file."
        ],
        cmd: [
            ["docker build -t web:1 .", "Build from a Dockerfile"],
            ["docker run -d -v webdata:/var/lib/app web:1", "A named volume"],
            ["docker volume ls", "Volumes that outlive containers"],
            ["docker image ls", "Local images and tags"]
        ],
        files: [
            ["Dockerfile", "FROM, RUN, COPY, CMD, ENTRYPOINT"],
            ["/var/lib/docker/volumes/", "Named volume data"]
        ],
        traps: [
            "`CMD` and `ENTRYPOINT` are not interchangeable. Extra words on `docker run` replace `CMD` and are appended to `ENTRYPOINT`.",
            "`EXPOSE 80` does not mean the host is listening on 80. `-p` does.",
            "Data written outside a volume is gone with `docker rm`."
        ],
        q: [
            mc("`EXPOSE 80` does what?", ["documents the port", "publishes host port 80", "opens the firewall", "creates a volume"], 0, "Publishing is `-p` on `docker run`. EXPOSE is metadata."),
            mc("Arguments on `docker run` replace which instruction?", ["CMD", "FROM", "a named volume", "ENTRYPOINT always"], 0, "Extra arguments replace `CMD`. `ENTRYPOINT` stays unless you pass `--entrypoint`."),
            fill("Type the Dockerfile instruction that sets the executable, not the default arguments.", ["ENTRYPOINT"], "`CMD` is the default arguments. `ENTRYPOINT` is the program."),
            mc("A named volume survives what?", ["docker rm of the container", "deletion of the volume itself", "a host disk failure", "qemu-img convert"], 0, "The writable layer does not survive. The volume does, until you remove the volume.")
        ]
    });

    L({
        id: "352.3c",
        obj: "352.3",
        part: [3, 3],
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Docker networks and a private registry",
        weight: 9,
        back: "A published port reaches one container from the host. A user-defined network is how containers reach each other by name, and a private registry is where those images live.",
        know: [
            "Network drivers: bridge is the default, host shares the host network namespace and has no isolation, none has no network, overlay is for Swarm, macvlan gives the container its own MAC on the LAN.",
            "The default bridge does not resolve container names. A user-defined bridge does. `docker network create app` then `docker run --network app` and the containers can use each other's names.",
            "`-p 8080:80` maps a host port to a container port. Without it, the container is reachable only from its own Docker network.",
            "Run a registry with `docker run -d -p 5000:5000 registry`. Tag an image `localhost:5000/web:1` and `docker push` it. A registry that listens on the network needs TLS. The exam wants you to know you can run one from the registry image.",
            "`docker network connect` adds a running container to another network. A container can be on more than one."
        ],
        cmd: [
            ["docker network create app", "A user-defined bridge"],
            ["docker run -d --network app --name api web:1", "Join it, get DNS"],
            ["docker network ls", "Drivers and names"],
            ["docker tag web:1 localhost:5000/web:1", "Name an image for a local registry"],
            ["docker push localhost:5000/web:1", "Upload it"]
        ],
        files: [
            ["/etc/docker/daemon.json", "insecure-registries, only for a lab registry"],
            ["/var/lib/docker/", "Images you have pulled or built"]
        ],
        traps: [
            "The default bridge does not do DNS between containers. Create a network.",
            "`host` network mode is not isolation. The container shares the host's ports.",
            "Pushing to `localhost:5000` from another machine does not work. That name is the registry as seen from this host."
        ],
        q: [
            mc("Which Docker network resolves container names?", ["the default bridge", "a user-defined bridge", "none", "a qcow2 backing file"], 1, "The default bridge is the exception. User-defined bridges run an embedded DNS."),
            mc("`host` network mode means?", ["no network namespace of its own", "a NAT network like libvirt", "an IPsec tunnel", "a TAP device"], 0, "`none` has no interfaces. `bridge` is isolated. `host` is the host's stack."),
            fill("Type the image name used to run a private Docker registry.", ["registry"], "You publish port 5000 and push tags that start with the registry host."),
            mc("overlay networks are for what?", ["Swarm, across nodes", "a single container with no network", "LUKS", "DNSSEC"], 0, "A bridge stays on one daemon. Overlay spans a Swarm. macvlan is the MAC-on-the-LAN option.")
        ]
    });

    L({
        id: "352.4",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "352",
        topicName: "Container Virtualization",
        topicWeight: 25,
        title: "Compose, Swarm, Kubernetes",
        weight: 3,
        back: "One `docker run` is a container. Orchestration is how many containers stay running, get scheduled, and keep a stable address.",
        know: [
            "Compose describes several containers in one YAML file and brings them up on one host. `docker compose up` creates the networks and volumes the file names. It is not a cluster.",
            "Swarm is Docker's cluster. A manager schedules. A worker runs tasks. A service has a desired replica count. Overlay networks span the nodes. You still build the image yourself.",
            "Kubernetes schedules pods. A pod is one or more containers that share a network namespace and are the smallest thing you deploy. A Deployment keeps a replica count and rolls out a new image. A Service is a stable address in front of pods.",
            "A ConfigMap is configuration. A Secret is a small credential. Neither one is an image. The control plane decides. A kubelet on each node starts the pods. `kubectl` is the client.",
            "Helm packages Kubernetes manifests as a chart. You install and upgrade a chart instead of applying a pile of YAML by hand.",
            "OpenShift, Rancher, and Mesosphere DC/OS are names to recognize. They sit on or beside this model. You will not configure them on this exam."
        ],
        cmd: [
            ["docker compose up -d", "Start the stack in the Compose file"],
            ["kubectl get pods", "Pods on the current cluster"],
            ["kubectl get svc", "Stable service addresses"]
        ],
        files: [
            ["compose.yaml", "Services, images, ports, volumes"],
            ["Deployment", "Replicas and the pod template"],
            ["Service", "A stable name in front of pods"]
        ],
        traps: [
            "A pod is not a container, and a Service is not a pod. The Service is the address that survives pod replacement.",
            "Compose does not reschedule onto another machine when the host dies. Swarm or Kubernetes does.",
            "Helm is not a runtime. It installs manifests. runc is still what starts the container."
        ],
        q: [
            mc("The smallest deployable object in Kubernetes is?", ["a container", "a pod", "a Service", "a Helm chart"], 1, "A pod wraps one or more containers that share a network. A Deployment owns pods. A Service targets them."),
            mc("Docker Compose is aimed at?", ["several containers on one host", "a live Xen migration", "a LUKS header", "DNSSEC signing"], 0, "Swarm and Kubernetes are the cluster answers. Compose is one daemon."),
            mc("A Kubernetes Service provides what?", ["a stable address in front of pods", "the image layers", "the OCI runtime", "a qcow2 backing file"], 0, "Pods are replaced. The Service name stays. A ConfigMap is configuration, not the address."),
            fill("Type the Kubernetes package tool the objective names next to charts.", ["Helm", "helm"], "A chart is the package. Helm installs it. kubectl applies raw manifests.")
        ]
    });

    L({
        id: "353.1",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "353",
        topicName: "VM Deployment and Provisioning",
        topicWeight: 10,
        title: "Cloud models and OpenStack",
        weight: 2,
        back: "libvirt manages one host. A cloud API manages a pool of hosts, and the exam wants the service names more than a deploy.",
        know: [
            "IaaS is virtual machines, networks, and disks. PaaS is a runtime you push an application to. SaaS is the application itself. Public clouds sell all three.",
            "The pieces a public cloud offers, under varying names: compute instances, block storage, object storage, a private network, and images.",
            "OpenStack: Nova is compute, Neutron is network, Cinder is block storage, Glance is images, Swift is object storage, Keystone is identity. Feature knowledge, not a full install.",
            "Terraform is declarative. A provider talks to one cloud. `terraform plan` shows the diff. `terraform apply` makes it. The state file is what Terraform thinks already exists. Lose the state and it will try to create duplicates.",
            "CloudStack, Eucalyptus, and OpenNebula are the other cloud stacks to recognize."
        ],
        cmd: [
            ["terraform plan", "Show what would change"],
            ["terraform apply", "Make the change and update state"]
        ],
        files: [
            ["terraform.tfstate", "What Terraform believes it already created"]
        ],
        traps: [
            "Glance stores images. Cinder stores block volumes. Swift stores objects. Mixing those three is a common miss.",
            "Nova does not hand out addresses. Neutron does.",
            "`terraform apply` without reading the plan is how you destroy a network you meant to rename."
        ],
        q: [
            mc("Which OpenStack service is compute?", ["Nova", "Neutron", "Cinder", "Keystone"], 0, "Neutron is network. Cinder is block. Glance is images. Keystone is identity. Swift is objects."),
            mc("IaaS means you are renting what?", ["virtual machines, networks, and disks", "only a finished application", "only a TLS certificate", "a GRUB password"], 0, "SaaS is the application. PaaS is the runtime. IaaS is the infrastructure."),
            fill("Type the Terraform command that shows the change without making it.", ["terraform plan", "plan"], "`apply` performs the plan and writes state."),
            mc("CloudStack and OpenNebula are?", ["other cloud stacks to recognize", "qcow2 features", "Snort rule actions", "SELinux modes"], 0, "Eucalyptus is the third name. OpenStack is the one whose project names are scored.")
        ]
    });

    L({
        id: "353.2",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "353",
        topicName: "VM Deployment and Provisioning",
        topicWeight: 10,
        title: "Packer",
        weight: 2,
        back: "Glance and a public cloud both boot an image. Packer is how one template builds that image for more than one target.",
        know: [
            "A template has builders and provisioners. A builder creates a machine on one platform: QEMU, an AMI, LXC, Docker. A provisioner installs software into it: a shell script, Ansible.",
            "`packer validate template.pkr.hcl` checks the file. `packer build` runs the builders. The output is an image, not a running service.",
            "One template, several builders, is the point. You do not maintain a separate golden image by hand for each cloud.",
            "The LXC builder produces a container image. The QEMU builder produces a disk. Post-processors run after the build, for example to compress or to import.",
            "Packer does not boot the fleet. Terraform or the cloud API does that from the image Packer produced."
        ],
        cmd: [
            ["packer validate template.pkr.hcl", "Check the template"],
            ["packer build template.pkr.hcl", "Run the builders"]
        ],
        files: [
            ["template.pkr.hcl", "Builders and provisioners"]
        ],
        traps: [
            "A builder is the platform. A provisioner is what you install. Swapping the names is the usual miss.",
            "Packer build does not leave the machine running for you to log into later. It publishes an image and destroys the build instance.",
            "HCL and JSON templates both exist. The sections that matter are still builders and provisioners."
        ],
        q: [
            mc("In Packer, a builder is what?", ["the platform that produces the image", "the shell script that installs packages", "a Kubernetes Service", "a libvirt network"], 0, "The provisioner installs software. The builder is QEMU, Amazon, LXC, or Docker."),
            fill("Type the packer subcommand that checks a template without building.", ["validate", "packer validate"], "`build` runs it. `validate` only checks."),
            mc("Packer's LXC builder produces what?", ["a container image", "a running Swarm", "a CRL", "an iptables ruleset"], 0, "The QEMU builder produces a disk image. The Docker builder produces an image. None of them keep the build machine.")
        ]
    });

    L({
        id: "353.3",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "353",
        topicName: "VM Deployment and Provisioning",
        topicWeight: 10,
        title: "cloud-init",
        weight: 3,
        back: "Packer baked the image. cloud-init is what makes each clone different on first boot: users, keys, packages, and disk size.",
        know: [
            "cloud-init runs on first boot. user-data is your instructions. meta-data is the instance identity the datasource provides. vendor-data is the image vendor's part.",
            "Cloud-config user-data starts with `#cloud-config`. It can create users, install `ssh_authorized_keys`, install packages, write files, and run commands.",
            "It grows the root filesystem to the disk it actually got, and it can format and mount extra volumes. A cloned image that stays the size of the golden disk is cloud-init not running, or growpart missing.",
            "Datasources include NoCloud, which is how you test with a config drive, plus EC2 and OpenStack. The config drive is a small disk or ISO with user-data and meta-data.",
            "State lives in `/var/lib/cloud/`. `cloud-init status` shows whether it finished. `cloud-init clean` lets it run again. Bake the cloud-init package into the image. Do not bake one customer's user-data into the image."
        ],
        cmd: [
            ["cloud-init status", "Did first boot finish"],
            ["cloud-init clean", "Allow another run"]
        ],
        files: [
            ["/var/lib/cloud/", "Instance state and the user-data that was used"],
            ["user-data", "Starts with #cloud-config"],
            ["meta-data", "instance-id and hostname from the datasource"]
        ],
        traps: [
            "A cloud-config file that does not start with `#cloud-config` is not cloud-config. It may be treated as a script or ignored.",
            "Putting the SSH key in the image means every clone shares it. Put the key in user-data.",
            "`cloud-init clean` on a production instance makes it re-run and can reset users. It is a test tool."
        ],
        q: [
            mc("Cloud-config user-data must start with what?", ["#cloud-config", "a DNSKEY", "FROM scratch", "SELINUX=enforcing"], 0, "Without that first line, cloud-init will not parse it as cloud-config."),
            mc("A config drive is used to?", ["feed user-data and meta-data, including in a lab", "store qcow2 snapshots", "sign a zone", "load audit rules"], 0, "NoCloud plus a config drive is the local test. EC2 and OpenStack are the other datasources."),
            fill("Type the directory that holds cloud-init's per-instance state.", ["/var/lib/cloud/", "/var/lib/cloud"], "`cloud-init status` reads it. `cloud-init clean` resets it."),
            mc("Which problem means cloud-init never grew the disk?", ["the root filesystem is still the size of the golden image", "the guest has no /proc/cpuinfo", "KVM is loaded", "the default libvirt network is NAT"], 0, "growpart and resize run from user-data and the image. A filesystem stuck at the image size means that step did not run.")
        ]
    });

    L({
        id: "353.4",
        cert: "lpic3-305",
        exam: "305-300",
        topic: "353",
        topicName: "VM Deployment and Provisioning",
        topicWeight: 10,
        title: "Vagrant",
        weight: 3,
        back: "cloud-init customizes a cloud instance. Vagrant customizes a local virtual machine from a box plus a Vagrantfile, which is the lab path on this exam.",
        know: [
            "A box is the base image. A Vagrantfile is the recipe: which box, which network, which synced folder, which provisioner. Boxes are published on Vagrant Cloud, which the objective still calls Atlas.",
            "`vagrant init hashicorp/bionic64` writes a Vagrantfile. `vagrant up` downloads the box and boots it. `vagrant ssh` logs in. `vagrant halt` stops. `vagrant destroy` deletes the machine. `vagrant status` shows state.",
            "Networking in the Vagrantfile: `forwarded_port` maps a host port, `private_network` gives an address the host can reach. Synced folders share a directory between host and guest.",
            "Provisioners run after the first boot. The scored ones are file and shell. `vagrant provision` runs them again without destroying the machine.",
            "Multi-machine is several `config.vm.define` blocks in one Vagrantfile. Each has its own box, network, and provisioner.",
            "The default box often has an insecure SSH key so `vagrant ssh` works. Do not use that key, or that box unchanged, as a production image."
        ],
        cmd: [
            ["vagrant init hashicorp/bionic64", "Write a Vagrantfile for a box"],
            ["vagrant up", "Download the box and boot"],
            ["vagrant ssh", "Log in"],
            ["vagrant provision", "Run provisioners again"],
            ["vagrant destroy", "Delete the machine"]
        ],
        files: [
            ["Vagrantfile", "Box, network, synced folders, provisioners"],
            ["Atlas / Vagrant Cloud", "Where boxes are published"]
        ],
        traps: [
            "The box is not the Vagrantfile. Changing the Vagrantfile does not change the box other people download.",
            "`vagrant destroy` deletes the machine. `vagrant halt` only powers it off.",
            "A forwarded port and a private network are different. Forwarded port is one TCP port. Private network is an address."
        ],
        q: [
            mc("A Vagrant box is what?", ["the base image", "the Vagrantfile", "a Kubernetes Service", "a LUKS header"], 0, "The Vagrantfile selects the box and adds network, folders, and provisioners."),
            fill("Type the command that logs into the machine Vagrant booted.", ["vagrant ssh"], "`vagrant up` boots it. `vagrant ssh` is the access path."),
            mc("Which provisioners does this objective score?", ["file and shell", "only Ansible", "only cloud-init", "PulledPork"], 0, "Other provisioners exist. File and shell are the ones named."),
            mc("`vagrant destroy` differs from `vagrant halt` because?", ["destroy deletes the machine", "halt deletes the box from Atlas", "destroy only reboots", "halt runs provisioners"], 0, "`halt` powers off. `destroy` removes the VM. The box file can still be reused by the next `up`.")
        ]
    });
})();
