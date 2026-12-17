/**
 * LPIC-1 exam 102-500 (version 5.0). Original exam drills.
 * Objective order matches the learning book in docs.
 */
(function () {
    var B = (window.LPIC_BANK = window.LPIC_BANK || []);
    function L(o) { B.push(o); }
    function mc(p, c, a, w) { return ["mc", p, c, a, w]; }
    function fill(p, a, w) { return ["fill", p, a, w]; }

    L({
        id: "105.1a",
        obj: "105.1",
        part: [1, 3],
        cert: "lpic1",
        exam: "102-500",
        topic: "105",
        topicName: "Shells and Shell Scripting",
        topicWeight: 8,
        title: "Which startup files run",
        weight: 4,
        back: "103.1b set variables in one shell. This objective is which files do that for you at login, and which shells skip them.",
        know: [
            "A login shell is how you enter the system: a console login, `su -`, or ssh in the usual login way. An interactive shell has a prompt. A script is non-interactive.",
            "Bash login reads `/etc/profile`, then the first file it finds among `~/.bash_profile`, `~/.bash_login`, and `~/.profile`. `/etc/profile` usually sources `/etc/profile.d/*.sh`.",
            "Interactive non-login bash reads `/etc/bash.bashrc` (Debian) or `/etc/bashrc` (Red Hat), then `~/.bashrc`. It does not read `/etc/profile` again.",
            "A typical `~/.bash_profile` sources `~/.bashrc`, so a login shell still gets the interactive settings.",
            "A non-interactive bash reads `$BASH_ENV` if it is set, and otherwise skips the rc files. Aliases are off in non-interactive shells unless you turn `expand_aliases` on.",
            "`su` without `-` keeps the current environment and does not run the target user's login files. `su -` or `su -l` does."
        ],
        cmd: [
            ["su - maria", "Login shell as maria"],
            ["bash -l", "Start a login bash"],
            ["echo $0", "A leading hyphen means a login shell"]
        ],
        files: [
            ["/etc/profile", "Login shell, all users, first"],
            ["/etc/profile.d/", "Snippets sourced by /etc/profile"],
            ["~/.bash_profile", "Per-user login file bash prefers"],
            ["~/.profile", "Login file used if the bash-specific ones are absent"],
            ["~/.bashrc", "Interactive non-login bash"],
            ["/etc/bash.bashrc", "Debian system bashrc"]
        ],
        traps: [
            "Putting an alias only in `~/.bashrc` and then expecting a non-interactive script to see it will fail.",
            "`su` and `su -` are different exams questions. The dash is the login shell.",
            "Bash does not read all three of `.bash_profile`, `.bash_login`, and `.profile`. It stops at the first one that exists."
        ],
        q: [
            mc("Which file does a bash login shell read first?", ["~/.bashrc", "/etc/profile", "~/.profile", "/etc/bash.bashrc"], 1, "System login file first, then one per-user login file."),
            mc("`su maria` versus `su - maria`. What does the dash change?", ["It runs maria's login startup files", "It gives maria the root password", "It starts a non-interactive shell", "It skips /etc/profile on purpose"], 0, "Without the dash, you keep your environment. With the dash, it is a login shell."),
            fill("Type the per-user file bash reads for an interactive shell that is not a login shell.", ["~/.bashrc", ".bashrc"], "Login files are `.bash_profile` and `.profile`. The interactive rc file is `.bashrc`."),
            mc("A backup script run from cron does not see an alias defined in `~/.bashrc`. Why?", ["cron uses tcsh", "Non-interactive shells do not expand aliases or read .bashrc by default", "Aliases only work for root", ".bashrc is only for ssh"], 1, "Cron runs a non-interactive shell. Aliases are an interactive feature.")
        ]
    });

    L({
        id: "105.1b",
        obj: "105.1",
        part: [2, 3],
        cert: "lpic1",
        exam: "102-500",
        topic: "105",
        topicName: "Shells and Shell Scripting",
        topicWeight: 8,
        title: "Variables in the shell environment",
        weight: 4,
        back: "Export from 103.1b is the mechanism. 105.1a is where the assignment is stored so the next shell still has it.",
        know: [
            "A shell variable exists in this shell. An environment variable is exported and copied into child processes. `export NAME=value` does both.",
            "Put login-wide variables in `~/.bash_profile` or `/etc/profile`. Put interactive settings in `~/.bashrc`. If `.bash_profile` sources `.bashrc`, do not export the same PATH in both without knowing the order.",
            "`PATH` is the command search list. A trailing `:`, or an empty element, inserts the current directory. That is a security problem.",
            "`env NAME=value command` sets the variable for one process. `unset NAME` removes it. `set` shows shell variables. `env` shows the environment.",
            "Quote expansions. A quoted `$PATH` is one argument. An unquoted `$PATH` can split."
        ],
        cmd: [
            ["export EDITOR=vi", "Visible to child processes"],
            ["env", "Environment only"],
            ["set", "Shell variables too"],
            ["unset EDITOR", "Remove it"],
            ["PATH=$PATH:/opt/bin", "Shell-only until you export"]
        ],
        files: [
            ["~/.bash_profile", "Exported variables for login"],
            ["~/.bashrc", "Interactive settings. Export only what child processes need"],
            ["/etc/environment", "PAM may load simple KEY=value lines. Not a shell script"]
        ],
        traps: [
            "`/etc/environment` is not executed by bash as a script. It does not expand `$PATH` the way a profile does.",
            "A variable set in `.bashrc` without `export` is visible at the prompt and invisible to the programs you start.",
            "An empty slot in `PATH` means the current directory. Do not put `.` first on a shared account."
        ],
        q: [
            mc("You set `EDITOR=vi` in `~/.bashrc` and `crontab -e` still opens another editor. What is missing?", ["export, so the child process inherits EDITOR", "A hard link", "chmod 4755 on bashrc", "The variable must be named $EDITOR=vi"], 0, "The editor is a child process. It only sees exported variables. Also check that the shell that cron uses is not a different path. For a prompt you started, export is the fix."),
            mc("Which file is the wrong place for a line that needs `$PATH` expanded by bash?", ["/etc/profile", "~/.bash_profile", "/etc/environment", "~/.bashrc"], 2, "`/etc/environment` is KEY=value data, not a bash script."),
            fill("Type the command that prints only exported variables.", ["env", "printenv"], "`set` includes variables that were not exported."),
            mc("What does a leading empty element in PATH do?", ["Disables PATH", "Searches the current directory", "Searches only /sbin", "Clears the environment"], 1, "An empty component is `.`. Putting it first lets a local `ls` override `/bin/ls`.")
        ]
    });

    L({
        id: "105.1c",
        obj: "105.1",
        part: [3, 3],
        cert: "lpic1",
        exam: "102-500",
        topic: "105",
        topicName: "Shells and Shell Scripting",
        topicWeight: 8,
        title: "Aliases and functions",
        weight: 4,
        back: "Aliases belong in the interactive startup file from 105.1a. They are not a substitute for a script, and they are not exported like the variables in 105.1b.",
        know: [
            "`alias ll='ls -l'` defines one. `alias` lists them. `unalias ll` removes one. `unalias -a` removes all.",
            "Aliases are not inherited by scripts. Define them in `~/.bashrc`. A login shell only sees them if it sources bashrc.",
            "A function is a name that runs a compound command: `greet() { echo hello; }`. Use `unset -f greet` to remove it. `export -f greet` copies a function into a child bash.",
            "An alias is expanded only as the first word of a simple command. A function can take arguments as `$1`, `$2`.",
            "If both exist, the alias wins unless you bypass it with a backslash, `command ls`, or the full path."
        ],
        cmd: [
            ["alias ll='ls -l'", "Define an alias"],
            ["unalias ll", "Remove one alias"],
            ["type ll", "Shows that the name is an alias"],
            ["export -f fname", "Export a function to child bash"]
        ],
        files: [
            ["~/.bashrc", "Where aliases and functions for interactive use belong"],
            ["~/.bash_aliases", "Often sourced from .bashrc on Debian"]
        ],
        traps: [
            "An alias in `.bash_profile` that never sources `.bashrc` is missing from terminal windows, which are interactive non-login shells.",
            "`export` does not export aliases. `export -f` is for functions.",
            "Putting a space around `=` in `alias ll = ls` is a syntax error. There is no space around `=`."
        ],
        q: [
            mc("A new terminal does not have the alias you put only in `~/.bash_profile`. Why?", ["Aliases cannot live in home", "That terminal is an interactive non-login shell and reads .bashrc, not .bash_profile", "alias requires root", "The alias was exported and then dropped"], 1, "Source `.bashrc` from the profile, or define the alias in `.bashrc`."),
            fill("Type the command that lists aliases.", ["alias"], "`type name` describes one name. Bare `alias` lists them."),
            mc("How do you pass a bash function to a child bash?", ["export NAME", "export -f name", "alias -x name", "It happens automatically"], 1, "Variables use `export`. Functions use `export -f`. Aliases are not exported."),
            mc("Both an alias and a function are named `ll`. Which runs when you type `ll`?", ["the function", "the alias", "whichever was defined last", "neither, it is an error"], 1, "Alias expansion happens first on the command word.")
        ]
    });

    L({
        id: "105.2a",
        obj: "105.2",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "105",
        topicName: "Shells and Shell Scripting",
        topicWeight: 8,
        title: "Script structure and tests",
        weight: 4,
        back: "The shell environment from 105.1 is what a script inherits. The script file itself needs a shebang, execute permission from 104.5, and tests that return status codes like the processes in 103.5.",
        know: [
            "First line `#!/bin/bash` is the shebang. The kernel runs that interpreter. `chmod +x script` makes it executable. `./script` runs it. `bash script` runs it without the execute bit.",
            "Positional parameters: `$1` first argument, `$#` count, `$@` each argument separately, `$*` one string. `$?` is the previous exit status. `$$` is this shell's pid. `shift` drops `$1`.",
            "`if cmd; then ...; elif cmd; then ...; else ...; fi`. The `if` tests the exit status, zero meaning true.",
            "`[ -f file ]` is the test command. `-f` regular file, `-d` directory, `-x` executable, `-z` empty string, `-n` non-empty, `=` string equal, `-eq` numeric equal.",
            "Arithmetic is `$((1+2))`. Do not use `$` on the names inside: `$((count+1))`."
        ],
        cmd: [
            ["#!/bin/bash", "Shebang, line 1"],
            ["chmod +x script", "Allow ./script"],
            ["[ -f /etc/passwd ]", "True if that regular file exists"],
            ["echo $?", "Exit status of the last command"]
        ],
        files: [
            ["/bin/bash", "Interpreter named by the shebang"],
            ["./script", "Runs a script in the current directory. PATH does not include . "]
        ],
        traps: [
            "`[ $a = $b ]` breaks when a variable is empty or contains spaces. Quote both sides.",
            "`=` inside `[ ]` is string compare. `-eq` is integer compare. They are not interchangeable for `01` and `1`.",
            "A script without a shebang may be run by `/bin/sh`, which is not bash on every distribution. Debian's `sh` is dash."
        ],
        q: [
            mc("What does `#!/bin/bash` on line 1 do?", ["It is a comment bash ignores, with no other effect", "It tells the kernel which interpreter should run the file", "It exports all variables", "It is required for aliases"], 1, "The kernel reads the shebang. Bash treats an ordinary `#` line as a comment only after it has already started."),
            fill("Type the special parameter that holds the exit status of the previous command.", ["$?"], "`$#` is the argument count. `$$` is the pid."),
            mc("Which test is true when `/tmp/out` is a directory?", ["[ -f /tmp/out ]", "[ -d /tmp/out ]", "[ -z /tmp/out ]", "[ -eq /tmp/out ]"], 1, "`-d` directory, `-f` regular file, `-z` empty string, `-eq` numeric compare."),
            mc("Why quote `\"$1\"` in `[ \"$1\" = root ]`?", ["Quotes turn off the shebang", "An empty or spaced value would break the test command", "Quotes export the variable", "[ ] cannot compare root"], 1, "Unquoted empty `$1` becomes `[ = root ]`, which is a syntax error.")
        ]
    });

    L({
        id: "105.2b",
        obj: "105.2",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "105",
        topicName: "Shells and Shell Scripting",
        topicWeight: 8,
        title: "Loops and extended tests",
        weight: 4,
        back: "`[ ]` from 105.2a is the POSIX test. `[[ ]]` is bash. Loops are how a script repeats that test.",
        know: [
            "`[[ ]]` is a bash keyword. It does not split variables and it supports `&&`, `||`, and pattern match `==`. Prefer it in bash scripts. Do not use it under `#!/bin/sh` if `sh` is dash.",
            "`for name in word1 word2; do ...; done`. `for f in *.log` uses the same globs as 103.3a.",
            "`while cmd; do ...; done` runs while cmd returns zero. `until cmd; do ...; done` runs while cmd returns non-zero.",
            "`case $1 in start) ...;; stop) ...;; *) ...;; esac`. Two semicolons end a branch.",
            "`break` leaves a loop. `continue` skips to the next iteration. `exit 1` leaves the whole script with status 1."
        ],
        cmd: [
            ["for f in *.log; do echo \"$f\"; done", "One iteration per match"],
            ["while read line; do echo \"$line\"; done < file", "Read a file line by line"],
            ["[[ -n $name && -d $name ]]", "Bash extended test"],
            ["case $1 in start) ;; esac", "Branch on a string"]
        ],
        files: [
            ["/bin/sh", "If this is dash, [[ ]] is a syntax error"]
        ],
        traps: [
            "`[[ ]]` in a script whose shebang is `/bin/sh` fails on Debian, because `sh` is dash.",
            "`case` patterns are globs, not the regular expressions from 103.7. `*` is 'anything', the shell kind.",
            "`while read line` without `done < file` reads the terminal, not the file you meant."
        ],
        q: [
            mc("A script with `#!/bin/sh` uses `[[ -f $1 ]]` and fails on Debian. Why?", ["[[ ]] is a bash keyword and Debian sh is dash", "The file test requires root", "-f was removed", "sh cannot read $1"], 0, "Use `[ -f \"$1\" ]` in a POSIX sh script, or change the shebang to bash."),
            mc("In a `case` statement, what ends one pattern's commands?", [";", ";;", "esac on every line", "done"], 1, "`;;` ends the branch. `esac` ends the whole case. `done` ends for and while."),
            fill("Type the bash keyword that starts an extended test. One word, no arguments.", ["[["], "The closing half is `]]`. The POSIX test command is `[`."),
            mc("`until grep -q ready status; do sleep 1; done` loops while what is true?", ["grep finds the word", "grep does not find the word", "sleep fails", "the file is executable"], 1, "`until` continues while the command fails. `while` would continue while grep succeeds.")
        ]
    });

    L({
        id: "106.1",
        cert: "lpic1",
        exam: "102-500",
        topic: "106",
        topicName: "User Interfaces and Desktops",
        topicWeight: 4,
        title: "X11 and Wayland",
        weight: 2,
        back: "`graphical.target` from 101.3 starts the display. This objective is the display server that target brings up.",
        know: [
            "X is a client-server protocol. The X server talks to the screen, keyboard, and mouse. Applications are clients. `DISPLAY=:0` is the local first server.",
            "Configuration snippets live in `/etc/X11/xorg.conf.d/`. A full `/etc/X11/xorg.conf` is optional on current systems. The server is `Xorg`.",
            "`startx` starts X from the console. A display manager starts it at boot.",
            "Wayland replaces X. The compositor is the display server. X clients can still run through XWayland.",
            "`xhost +` allows every host to connect to your X server. That is the insecure answer. Access is normally through the cookie in `~/.Xauthority`."
        ],
        cmd: [
            ["echo $DISPLAY", "Which X display this client uses"],
            ["startx", "Start X from a text console"],
            ["xhost", "Show the access list. xhost + opens it to everyone"],
            ["xdpyinfo", "What the X server reports"]
        ],
        files: [
            ["/etc/X11/xorg.conf.d/", "Xorg drop-in configuration"],
            ["~/.Xauthority", "Magic cookie for local X clients"],
            ["/tmp/.X11-unix/", "Local display sockets"]
        ],
        traps: [
            "`xhost +` is not the right way to fix a local permission error. It opens the display.",
            "The X server is not the desktop. GNOME and KDE are clients, or a Wayland compositor, taught in 106.2.",
            "`DISPLAY=:0.0` is display 0, screen 0. A wrong value makes clients open on the wrong seat or fail."
        ],
        q: [
            mc("In X, which program owns the screen and the keyboard?", ["the terminal emulator", "the X server", "bash", "the window's client, always"], 1, "Clients ask the server to draw. The server has the hardware."),
            fill("Type the variable that selects the X display a client connects to.", ["DISPLAY"], "The usual local value is `:0`."),
            mc("What is wrong with `xhost +` as a fix?", ["It stops X", "It lets other hosts use your display", "It switches the machine to Wayland", "It deletes .Xauthority only for root"], 1, "The cookie in `.Xauthority` is the normal control. `xhost +` disables host restriction."),
            mc("What is Wayland relative to X?", ["A window manager theme", "A display protocol that replaces the X server", "A font directory", "The name of DISPLAY on remote hosts"], 1, "The compositor serves the display. XWayland runs leftover X clients.")
        ]
    });

    L({
        id: "106.2",
        cert: "lpic1",
        exam: "102-500",
        topic: "106",
        topicName: "User Interfaces and Desktops",
        topicWeight: 4,
        title: "Graphical desktops",
        weight: 1,
        back: "106.1 is the display server. A desktop environment is the session that runs on top of it: panels, file manager, and settings.",
        know: [
            "A desktop environment is a set of clients: GNOME, KDE Plasma, Xfce. A window manager only places windows. The environment includes the window manager.",
            "A display manager shows the graphical login: gdm (GNOME), sddm (Plasma), lightdm. It starts before you log in and then starts the session.",
            "Remote graphical access the objective expects you to recognize: X forwarding, VNC, Spice, RDP. They are not the same as SSH's text session.",
            "Wayland desktops still show up as GNOME or KDE. The protocol underneath can change without changing the environment's name.",
            "Switching environment is a package install plus choosing the session at the display manager. It is not a kernel change."
        ],
        cmd: [
            ["systemctl get-default", "graphical.target is what starts a display manager"],
            ["echo $XDG_CURRENT_DESKTOP", "Which session is running"]
        ],
        files: [
            ["/usr/share/xsessions/", "X session files the display manager lists"],
            ["/etc/gdm/", "GNOME display manager configuration, when gdm is installed"]
        ],
        traps: [
            "Installing GNOME does not by itself turn on `graphical.target`. The display manager has to be enabled.",
            "The window manager is not the whole desktop. The exam uses both words.",
            "X forwarding displays a single app. VNC and RDP display a desktop."
        ],
        q: [
            mc("Which component paints the login screen before a user session exists?", ["the window manager only", "the display manager", "bash", "cron"], 1, "gdm, sddm, and lightdm are display managers. They start the session after authentication."),
            mc("X forwarding over SSH is best described as what?", ["A full remote desktop of the login screen", "A way to show one X client on another machine", "A replacement for Wayland", "A printer share"], 1, "VNC and RDP carry a desktop. X forwarding carries client windows."),
            mc("KDE Plasma and Xfce are examples of what?", ["display servers", "desktop environments", "bootloaders", "package managers"], 1, "The display server is Xorg or a Wayland compositor. The environment is the session built on it.")
        ]
    });

    L({
        id: "106.3",
        cert: "lpic1",
        exam: "102-500",
        topic: "106",
        topicName: "User Interfaces and Desktops",
        topicWeight: 4,
        title: "Accessibility",
        weight: 1,
        back: "The desktop from 106.2 is where these settings live. The exam wants the names of the features, not a tour of one settings app.",
        know: [
            "Sticky keys: a modifier such as Shift stays on after one press, so a chord is not required.",
            "Slow keys: ignore brief accidental keypresses. Bounce keys: ignore repeated hits of the same key. Mouse keys: the keypad moves the pointer.",
            "Visual: high contrast themes, larger fonts, a screen magnifier, and a screen reader. Orca is the screen reader used with GNOME.",
            "On-screen keyboards replace a physical keyboard. Braille output is a separate device served by the desktop's assistive stack.",
            "These are desktop settings. They are not kernel boot parameters and they are not `setfont` on the console, though the console has its own font and keymap tools."
        ],
        cmd: [
            ["orca", "GNOME screen reader"],
            ["setxkbmap", "X keyboard layout, including options some assistive features use"]
        ],
        files: [
            ["/etc/xdg", "Default desktop configuration directories"],
            ["~/.config", "Per-user desktop settings"]
        ],
        traps: [
            "Sticky keys are not slow keys. Sticky holds a modifier. Slow ignores a short press.",
            "Mouse keys move the pointer from the keyboard. They do not speed up the mouse.",
            "A screen reader is audio. A magnifier is visual. The exam separates them."
        ],
        q: [
            mc("Which feature lets Shift stay active after a single press?", ["slow keys", "sticky keys", "bounce keys", "mouse keys"], 1, "Sticky keys are for modifier chords. Slow keys delay acceptance. Bounce keys suppress repeats."),
            mc("What does a screen reader do?", ["Enlarges pixels", "Speaks the interface", "Moves the pointer from the numeric keypad", "Holds the Ctrl key"], 1, "Orca is the GNOME example. A magnifier is the tool that enlarges pixels."),
            mc("Mouse keys are for someone who needs to do what?", ["Type without holding two keys", "Move the pointer with the keyboard", "Ignore fast repeated letters", "Hear the screen"], 1, "The keypad becomes the pointer. Sticky keys are the chord feature.")
        ]
    });

    L({
        id: "107.1a",
        obj: "107.1",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "107",
        topicName: "Administrative Tasks",
        topicWeight: 12,
        title: "Accounts and passwords",
        weight: 5,
        back: "Ownership from 104.5 uses these accounts. `useradd` creates the uid that `chown` will name.",
        know: [
            "`useradd` creates an account. `-m` makes the home directory from `/etc/skel`. `-s` sets the shell. `-G` adds extra groups. `userdel -r` removes the home directory too. `usermod` changes an existing account.",
            "`groupadd`, `groupmod`, `groupdel`. `usermod -aG group user` appends a supplementary group. Without `-a`, `-G` replaces the supplementary list.",
            "`/etc/login.defs` holds defaults: password aging numbers, uid range, whether `useradd` creates a home. `/etc/skel` is copied into a new home.",
            "`passwd user` sets a password. `passwd -l` locks. `passwd -u` unlocks. `chage -l user` shows aging. `chage -E` sets an account expiration date. `chage -M` sets the maximum password age.",
            "Locking a password is not the same as `userdel`. The uid still owns files."
        ],
        cmd: [
            ["useradd -m -s /bin/bash maria", "Create a user and a home"],
            ["userdel -r maria", "Delete the user and the home"],
            ["usermod -aG sudo maria", "Append a supplementary group"],
            ["passwd -l maria", "Lock the password"],
            ["chage -l maria", "Show aging"],
            ["groupadd developers", "Create a group"]
        ],
        files: [
            ["/etc/login.defs", "Defaults for new accounts and aging"],
            ["/etc/skel", "Template copied into a new home"],
            ["/etc/default/useradd", "useradd defaults such as the shell"]
        ],
        traps: [
            "`usermod -G sudo maria` without `-a` removes her other supplementary groups.",
            "`userdel` without `-r` leaves the home directory behind, often owned by a now-unused uid.",
            "`passwd -l` locks the password field. An SSH key can still log in unless you also block the account."
        ],
        q: [
            mc("Which `usermod` adds `sudo` and keeps the user's other supplementary groups?", ["usermod -G sudo maria", "usermod -aG sudo maria", "groupdel sudo", "passwd -aG sudo maria"], 1, "`-a` appends. `-G` alone replaces the list."),
            fill("Type the directory whose contents are copied into a new user's home.", ["/etc/skel"], "`/etc/login.defs` holds numbers and policy, not the template files."),
            mc("`chage -M 90 maria` changes what?", ["Her uid", "The maximum number of days her password is valid", "Her login shell", "The group sticky bit"], 1, "`chage` is password and account aging. `-l` lists it. `-E` expires the account itself."),
            mc("`passwd -l` has been used. Which statement is true?", ["The home directory is deleted", "The password is locked. SSH keys may still work", "The uid is freed", "The user is removed from /etc/group"], 1, "Locking is a password-field change. Deleting the account is `userdel`.")
        ]
    });

    L({
        id: "107.1b",
        obj: "107.1",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "107",
        topicName: "Administrative Tasks",
        topicWeight: 12,
        title: "passwd, shadow, and group files",
        weight: 5,
        back: "`useradd` from 107.1a writes these files. `cut -d: -f1` from 103.2 is how you read them. Permissions from 104.5 explain why shadow is not world-readable.",
        know: [
            "`/etc/passwd` fields: name, password placeholder, uid, gid, comment, home, shell. The password field is `x` when the real hash is in shadow.",
            "`/etc/shadow` fields: name, hash, last change, minimum age, maximum age, warn days, inactive days, expire date, reserved. The hash is the second field. `!` or `*` or `!!` means no usable password.",
            "`/etc/group` fields: name, password placeholder, gid, member list. Supplementary members are listed here. The primary group is the gid in passwd and is not always repeated in the member list.",
            "`/etc/gshadow` holds the group password and administrators. Normal work does not put passwords on groups.",
            "`getent passwd maria` reads the account through NSS, so it still works when accounts come from LDAP later. `vipw` and `vigr` lock the files while you edit them."
        ],
        cmd: [
            ["getent passwd maria", "Look up an account"],
            ["getent group sudo", "Look up a group and its members"],
            ["vipw", "Edit passwd safely"],
            ["id maria", "uid, primary gid, supplementary groups"]
        ],
        files: [
            ["/etc/passwd", "Account record, world-readable, password field x"],
            ["/etc/shadow", "Password hashes and aging, root-readable"],
            ["/etc/group", "Groups and supplementary members"],
            ["/etc/gshadow", "Group passwords and admins"]
        ],
        traps: [
            "The login shell is the last field of passwd, not of shadow.",
            "A user can have a primary group and not appear in that group's member field. Check the gid, then `id`.",
            "Editing passwd by hand can collide with `useradd`. `vipw` takes the lock."
        ],
        q: [
            mc("Where is the password hash stored when `/etc/passwd` shows `x`?", ["/etc/group", "/etc/shadow", "/etc/skel", "/etc/login.defs"], 1, "Shadow holds the hash and the aging day counts. passwd stays readable."),
            mc("Which field of `/etc/passwd` is the login shell?", ["2", "3", "6", "7"], 3, "1 name, 2 password, 3 uid, 4 gid, 5 comment, 6 home, 7 shell."),
            fill("Type the command that prints uid, gid, and groups for maria, using the account database.", ["id maria"], "`getent passwd maria` prints the passwd line. `id` prints the ids."),
            mc("maria's primary group is `staff`, but her name is not in the member field of `/etc/group`. Is she in the group?", ["No. The member field is the only list", "Yes. The primary gid in passwd is enough", "Only if gshadow repeats her name", "Only after a reboot"], 1, "Supplementary groups are the member field. The primary group comes from the gid column.")
        ]
    });

    L({
        id: "107.2a",
        obj: "107.2",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "107",
        topicName: "Administrative Tasks",
        topicWeight: 12,
        title: "cron",
        weight: 4,
        back: "A cron job is a non-interactive shell, so it misses the aliases from 105.1c and often has a short `PATH` from 105.1b.",
        know: [
            "Five fields, then the command: minute, hour, day of month, month, day of week. `*` any, `*/15` every 15, `1-5` a range, `1,15` a list.",
            "Day of week: 0 or 7 is Sunday. Ranges are inclusive.",
            "`crontab -e` edits your crontab. That file has no user field. `/etc/crontab` and `/etc/cron.d/*` have a user field before the command.",
            "`/etc/cron.hourly`, `daily`, `weekly`, `monthly` hold scripts. anacron runs the daily, weekly, and monthly jobs when a machine was powered off at the exact cron minute. Config: `/etc/anacrontab`.",
            "If `/etc/cron.allow` exists, only listed users may use crontab, and `cron.deny` is ignored. If only `cron.deny` exists, listed users are refused.",
            "systemd timers are the other scheduler: a `.timer` unit starts a `.service`. `systemctl list-timers` shows them."
        ],
        cmd: [
            ["crontab -e", "Edit your crontab"],
            ["crontab -l", "Show it"],
            ["crontab -r", "Remove it"],
            ["systemctl list-timers", "systemd timers"]
        ],
        files: [
            ["/etc/crontab", "System crontab, includes a user field"],
            ["/etc/cron.d/", "Extra system cron files, also with a user field"],
            ["/etc/cron.allow", "If present, the only users who may use crontab"],
            ["/etc/cron.deny", "Used only when cron.allow is absent"],
            ["/etc/anacrontab", "Jobs that catch up after downtime"],
            ["/var/spool/cron/crontabs", "Where user crontabs are stored on Debian"]
        ],
        traps: [
            "A user crontab line with a username field runs the username as the command.",
            "`cron.allow` beats `cron.deny` completely when the allow file exists.",
            "Both day-of-month and day-of-week restricted (not `*`) means either one matching is enough on classic cron. That surprise is tested."
        ],
        q: [
            mc("A line in a user crontab starts `0 2 * * 1`. When does it run?", ["Every day at 02:00", "Mondays at 02:00", "The first of the month at 02:00", "Every minute during hour 2"], 1, "Minute 0, hour 2, any day of month, any month, weekday 1. Weekday 0 or 7 is Sunday. 1 is Monday."),
            mc("`/etc/cron.allow` contains only `maria`. `cron.deny` contains `maria`. Who may use crontab?", ["nobody", "only maria", "everyone except maria", "only root"], 1, "When the allow file exists, it is the whole policy. The deny file is not consulted."),
            fill("Type the command a user runs to edit their own crontab.", ["crontab -e"], "`-l` lists. `-r` deletes. The system file `/etc/crontab` is edited with a text editor, not this command."),
            mc("Why does anacron exist next to cron?", ["It has second resolution", "It runs periodic jobs that were missed because the machine was off", "It replaces systemd targets", "It only runs as a normal user"], 1, "Cron will not go back and run 03:00 if the machine was off. anacron catches daily, weekly, and monthly work.")
        ]
    });

    L({
        id: "107.2b",
        obj: "107.2",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "107",
        topicName: "Administrative Tasks",
        topicWeight: 12,
        title: "at and batch",
        weight: 4,
        back: "cron from 107.2a repeats. `at` runs once. Access files work like `cron.allow` and `cron.deny`.",
        know: [
            "`at 22:00` reads commands from stdin, or `at -f script teatime`. Times include `now + 2 hours`, `noon`, `midnight`.",
            "`atq` lists your jobs. `atrm 3` deletes job 3. Root sees everyone's queue.",
            "`batch` runs the job when the load average drops below a threshold, instead of at a clock time.",
            "`/etc/at.allow` if present is the only list of users who may use `at`. Otherwise `/etc/at.deny` is the block list. Same rule as cron.",
            "`systemd-run --on-active=30s cmd` is a one-shot timer. It is the systemd form of a single delayed job."
        ],
        cmd: [
            ["at 22:00", "Schedule stdin for 22:00"],
            ["atq", "List pending at jobs"],
            ["atrm 3", "Delete at job 3"],
            ["batch", "Run when the system is idle enough"],
            ["systemd-run --on-active=5min cmd", "One-shot systemd timer"]
        ],
        files: [
            ["/etc/at.allow", "If present, only these users may use at"],
            ["/etc/at.deny", "Block list, used when at.allow is absent"],
            ["/var/spool/cron/atjobs", "Queued at jobs on many systems"]
        ],
        traps: [
            "`at` does not repeat. If the question says every night, the answer is cron.",
            "`atrm` takes the job number from `atq`, not a pid.",
            "The allow file, when it exists, overrides the deny file. Same trap as cron."
        ],
        q: [
            mc("You need a command to run once at 22:00, not every day. Which tool?", ["cron", "anacron", "at", "crontab -e with no fields"], 2, "`at` is a single queue entry. cron repeats. anacron catches missed periodic jobs."),
            fill("Type the command that lists jobs you have queued with at.", ["atq"], "`atrm` deletes one. `crontab -l` is the repeating table."),
            mc("`/etc/at.allow` exists and is empty. Who may use `at`?", ["everyone", "nobody, because an existing allow file is the whole list", "only users absent from at.deny", "only users with a login shell"], 1, "An empty allow file allows nobody. The deny file is not the policy while the allow file exists."),
            mc("What does `batch` decide that `at 22:00` does not?", ["Which user owns the job", "When the load is low enough to start", "Which shell reads .bashrc", "The journal priority"], 1, "`batch` waits for load. `at` waits for a time.")
        ]
    });

    L({
        id: "107.3",
        cert: "lpic1",
        exam: "102-500",
        topic: "107",
        topicName: "Administrative Tasks",
        topicWeight: 12,
        title: "Locale and time zone",
        weight: 3,
        back: "`date` output and file names from earlier objectives change with `LANG` and the time zone. Cron still runs in a thin environment, so it may not see your locale.",
        know: [
            "`LANG` is the default locale. `LC_ALL` overrides every `LC_*` category, including `LANG`. `LC_TIME`, `LC_NUMERIC`, `LC_MESSAGES`, and `LC_COLLATE` are the categories exams name.",
            "`locale` shows the result. `locale -a` lists generated locales. Locales are generated from `/etc/locale.gen` by `locale-gen` on Debian.",
            "`TZ` selects a zone for one process, for example `TZ=UTC date`. The system zone is the symlink `/etc/localtime` pointing into `/usr/share/zoneinfo`.",
            "`timedatectl set-timezone Europe/Paris` sets the zone on systemd. `tzselect` helps you find a zone name. It does not always write the system zone by itself.",
            "`iconv -f ISO-8859-1 -t UTF-8 in > out` converts a file. `LC_ALL=C` forces byte-wise sort order, which makes scripts stable."
        ],
        cmd: [
            ["locale", "Active locale categories"],
            ["locale -a", "Available locales"],
            ["localectl status", "System locale and keymap"],
            ["timedatectl set-timezone UTC", "System time zone"],
            ["TZ=UTC date", "One command in UTC"],
            ["iconv -f ISO-8859-1 -t UTF-8 old > new", "Convert encoding"]
        ],
        files: [
            ["/etc/locale.gen", "Locales to generate"],
            ["/etc/default/locale", "Debian default LANG"],
            ["/etc/localtime", "Symlink to the active zoneinfo file"],
            ["/usr/share/zoneinfo", "Zone definitions"]
        ],
        traps: [
            "`LC_ALL` beats `LANG` and the other `LC_*` variables. Setting `LANG` does not override an existing `LC_ALL`.",
            "`/etc/localtime` should be a symlink into zoneinfo, not a copy you then forget to update.",
            "`tzselect` prints a zone name. On many systems it does not change `/etc/localtime` for you."
        ],
        q: [
            mc("Which variable overrides `LANG` and every `LC_*` category?", ["TZ", "LC_ALL", "LC_MESSAGES", "LANGUAGE only"], 1, "`LC_ALL` is the force switch. `LANG` is only the default."),
            fill("Type the path of the symlink that selects the system time zone.", ["/etc/localtime"], "The files it points at live under `/usr/share/zoneinfo`."),
            mc("`LC_ALL=C sort` is used in scripts because it does what?", ["Sorts by the user's translated dictionary", "Uses a byte-order sort that does not depend on a locale", "Sets the time zone to C", "Converts the file to UTF-8"], 1, "Locale `C` is the POSIX byte locale. Translated sort order can move punctuation and case around."),
            mc("You set `LANG=fr_FR.UTF-8` and messages stay in English. `locale` shows `LC_ALL=C`. Why?", ["French is not a UTF-8 locale", "LC_ALL overrides LANG", "iconv must run first", "The time zone is UTC"], 1, "Unset `LC_ALL` or set it to the locale you actually want.")
        ]
    });

    L({
        id: "108.1a",
        obj: "108.1",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "Clock and time zone",
        weight: 3,
        back: "107.3 set the zone. This objective sets the clock the zone is applied to, and keeps the hardware clock in agreement.",
        know: [
            "The hardware clock (RTC) keeps time while the machine is off. The system clock is what Linux uses while it runs.",
            "`date` shows and sets the system clock. `hwclock` reads and writes the RTC. `hwclock --systohc` saves the system clock into the RTC. `hwclock --hctosys` does the opposite.",
            "`timedatectl` shows both, whether NTP is on, and whether the RTC is in UTC. `timedatectl set-time '2026-10-27 12:00:00'` sets the system clock.",
            "Store the RTC in UTC on any machine that dual-boots carefully or travels. Local time in the RTC is a Windows compatibility setting and it breaks DST changes.",
            "`/etc/adjtime` records whether the RTC is UTC or local, and drift information."
        ],
        cmd: [
            ["date", "System clock"],
            ["hwclock --show", "Hardware clock"],
            ["hwclock --systohc", "System clock copied to the RTC"],
            ["timedatectl", "Both clocks, NTP, and RTC mode"],
            ["timedatectl set-time '2026-10-27 12:00:00'", "Set the system clock"]
        ],
        files: [
            ["/etc/adjtime", "RTC in UTC or local, plus drift"],
            ["/etc/localtime", "Zone, from 107.3, applied to the system clock"]
        ],
        traps: [
            "`date` does not by itself update the hardware clock. That is `hwclock --systohc` or timedatectl's handling.",
            "Setting the RTC to local time and also applying a time zone double-shifts the clock across DST.",
            "`timedatectl set-time` while NTP is on will not stick. Turn NTP off first, or the next sync overwrites you."
        ],
        q: [
            mc("Which command copies the system clock onto the hardware clock?", ["date -s", "hwclock --systohc", "hwclock --hctosys", "tzselect"], 1, "`--hctosys` copies the other direction. `date` only changes the system clock."),
            mc("Why keep the hardware clock in UTC?", ["ext4 requires it", "So the time zone and DST are applied once, by the system clock", "So cron uses local time in the RTC", "BIOS cannot store UTC"], 1, "The zone lives in `/etc/localtime`. A local-time RTC plus a zone applies the offset twice when something else also expects UTC."),
            fill("Type the command that shows the system clock, the RTC, and whether NTP is enabled.", ["timedatectl"], "`date` is only the system clock. `hwclock --show` is only the RTC."),
            mc("NTP is enabled and you set the clock with `timedatectl set-time`. What happens next?", ["The hardware clock is erased", "The next NTP sync replaces your manual time", "The time zone file is deleted", "cron stops"], 1, "Turn NTP off before a manual set if you need the value to remain.")
        ]
    });

    L({
        id: "108.1b",
        obj: "108.1",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "NTP and chrony",
        weight: 3,
        back: "108.1a set the clock once. NTP keeps it true. Wrong time breaks logs, cron, and later TLS certificates.",
        know: [
            "`timedatectl set-ntp true` enables the distro's NTP client. On current systems that client is often `systemd-timesyncd` or `chronyd`.",
            "chrony: `chronyc tracking` shows offset, `chronyc sources` shows servers. Config is `/etc/chrony.conf` or `/etc/chrony/chrony.conf`.",
            "Classic ntpd: `/etc/ntp.conf`, `ntpq -p` lists peers. `pool.ntp.org` is the pool name you put in the config.",
            "`ntpdate` steps the clock once and exits. It is the old one-shot. Do not run it at the same time as a daemon that is already disciplining the clock.",
            "A large step can confuse programs. chrony and ntpd slew small errors and step large ones, depending on config."
        ],
        cmd: [
            ["timedatectl set-ntp true", "Enable network time"],
            ["chronyc sources", "Servers chrony is using"],
            ["chronyc tracking", "Current offset"],
            ["ntpq -p", "Peers, when ntpd is the daemon"],
            ["ntpdate pool.ntp.org", "One-shot set. Do not combine with a running daemon"]
        ],
        files: [
            ["/etc/chrony.conf", "chrony servers and options"],
            ["/etc/ntp.conf", "ntpd configuration"],
            ["/etc/systemd/timesyncd.conf", "systemd-timesyncd servers"]
        ],
        traps: [
            "Two NTP clients at once fight. timesyncd, chronyd, and ntpd should not all be enabled.",
            "`ntpdate` is not the daemon. It does not keep the clock afterwards.",
            "`ntpq -p` talks to ntpd. It does not describe chrony. chrony uses `chronyc`."
        ],
        q: [
            mc("Which command shows the servers chrony is using?", ["ntpq -p", "chronyc sources", "hwclock --show", "date -u"], 1, "`ntpq` is the ntpd client. chrony has its own tool."),
            fill("Type the timedatectl command that turns network time on.", ["timedatectl set-ntp true"], "Status is plain `timedatectl`. The set command is `set-ntp`."),
            mc("What is wrong with running `ntpdate` every minute from cron while chronyd is enabled?", ["ntpdate cannot read the network", "Two disciplines step on each other", "chronyd ignores UTC", "cron cannot run as root"], 1, "One client owns the clock. A one-shot step fights the daemon."),
            mc("`pool.ntp.org` in a config file is what?", ["A hardware clock device", "A DNS name that resolves to a set of NTP servers", "The path of adjtime", "A systemd target"], 1, "The pool hands out server addresses. You still need a running client.")
        ]
    });

    L({
        id: "108.2a",
        obj: "108.2",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "syslog",
        weight: 4,
        back: "Filters from 103.2 and `tail -f` read these files. The clock from 108.1 is the timestamp on every line.",
        know: [
            "A syslog message has a facility and a priority. Facilities include `auth`, `authpriv`, `cron`, `daemon`, `kern`, `mail`, `user`, `local0` through `local7`.",
            "Priorities, most to least severe: `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`. A selector `mail.err` is that facility at that priority. `mail.*` is every priority. `*.err` is every facility at err.",
            "rsyslog config is `/etc/rsyslog.conf` and `/etc/rsyslog.d/*.conf`. A rule is a selector, then a file, a user, or `@host` for a remote server.",
            "Debian often logs to `/var/log/syslog`. Red Hat often uses `/var/log/messages`. Auth is `/var/log/auth.log` or `/var/log/secure`.",
            "`logger -p local0.notice 'hello'` writes a message. That is how you test a rule."
        ],
        cmd: [
            ["logger -p auth.warning 'test'", "Inject a syslog message"],
            ["tail -f /var/log/syslog", "Watch the Debian general log"]
        ],
        files: [
            ["/etc/rsyslog.conf", "Main rules"],
            ["/etc/rsyslog.d/", "Drop-in rules"],
            ["/var/log/syslog", "Debian general log"],
            ["/var/log/messages", "Red Hat general log"],
            ["/var/log/auth.log", "Debian authentication log"],
            ["/var/log/secure", "Red Hat authentication log"]
        ],
        traps: [
            "`*.err` does not mean every message. It means priority err. Whether lower severities are included depends on the rsyslog rule style. Know the selector words.",
            "`kern` messages can bypass userspace and also appear via `dmesg`. They are still a syslog facility.",
            "A remote rule uses `@host` or `@@host`. Writing only the hostname with no at-sign is a file name."
        ],
        q: [
            mc("Which selector matches every facility at priority err?", ["err.*", "*.err", "auth.err", "*.*", "mail.*"], 1, "Facility is the left side. Priority is the right side. `*.err` is all facilities, priority err."),
            fill("Type the command that sends the text backup-ok to facility local0 at priority info.", ["logger -p local0.info backup-ok"], "`logger -p facility.priority message` is the test tool."),
            mc("On Debian, the mixed system log is usually which file?", ["/var/log/messages", "/var/log/syslog", "/var/log/kern.log only", "/etc/rsyslog.conf"], 1, "Red Hat uses `/var/log/messages`. Debian uses `/var/log/syslog`. The config file is not the log."),
            mc("What does `@loghost` at the end of an rsyslog rule mean?", ["A file named @loghost", "Forward the message to that host", "A facility named loghost", "Drop the message"], 1, "One `@` is UDP forwarding in classic syntax. `@@` is TCP. A plain path is a file.")
        ]
    });

    L({
        id: "108.2b",
        obj: "108.2",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "systemd-journald",
        weight: 4,
        back: "syslog from 108.2a is text files. journald stores the same events in a binary journal. `journalctl -k` was the kernel log in 101.2.",
        know: [
            "`journalctl` reads the journal. `-f` follows. `-b` is this boot. `-b -1` is the previous boot. `-u ssh` is one unit. `-p err` is priority err and more severe. `-k` is kernel.",
            "Default storage is often volatile, under `/run/log/journal`, and disappears at reboot. Create `/var/log/journal` or set `Storage=persistent` in `/etc/systemd/journald.conf` to keep it.",
            "`journalctl SYSLOG_FACILITY=4` and field matches are how you filter. `_PID=` and `_UID=` are indexed fields.",
            "rsyslog can read from the journal, and journald can forward to syslog. You may see the same event in both places. That is not two failures.",
            "`journalctl --disk-usage` and `SystemMaxUse=` in `journald.conf` bound the size."
        ],
        cmd: [
            ["journalctl -b", "This boot"],
            ["journalctl -u ssh -f", "Follow one unit"],
            ["journalctl -p err -b", "Errors since boot"],
            ["journalctl -k", "Kernel messages"],
            ["journalctl --disk-usage", "How much the journal occupies"]
        ],
        files: [
            ["/etc/systemd/journald.conf", "Storage, limits, forwarding"],
            ["/var/log/journal", "Persistent journal directory"],
            ["/run/log/journal", "Volatile journal"]
        ],
        traps: [
            "No `/var/log/journal` often means the previous boot is gone. `-b -1` then fails.",
            "`journalctl` without arguments is every message you are allowed to see, not only errors.",
            "The journal is not a text file. `grep` on `/var/log/journal` is the wrong tool. Use `journalctl`."
        ],
        q: [
            mc("Which command shows ssh messages from this boot only?", ["journalctl -u ssh -b", "tail -f /run/log/journal", "logger -u ssh", "dmesg -u ssh"], 0, "`-u` selects the unit. `-b` selects the boot. The journal directory is not a text log."),
            mc("The journal disappears at every reboot. What is missing?", ["rsyslog", "Persistent storage, usually /var/log/journal or Storage=persistent", "A crontab", "NTP"], 1, "Volatile storage lives in `/run` and is cleared. Persistent storage is under `/var/log/journal`."),
            fill("Type the journalctl option that follows new lines, the way tail -f does.", ["-f"], "`-b` is the boot. `-p` is priority. `-f` follows."),
            mc("`journalctl -p err` includes which messages?", ["Only the single priority named err", "err and more severe priorities", "Every priority except err", "Only the kernel"], 1, "A priority filter in journalctl keeps that level and the ones more severe. Kernel-only is `-k`.")
        ]
    });

    L({
        id: "108.3",
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "Mail transfer basics",
        weight: 3,
        back: "cron from 107.2 mails command output to the user. That mail only leaves the machine if an MTA is running. syslog facility `mail` from 108.2a is where it logs.",
        know: [
            "An MTA moves mail between systems. Postfix, Exim, and Sendmail are the names. A null client only relays outbound mail to a smarthost. It does not accept mail from the internet.",
            "The local delivery command users type is `mail`. An MUA is the client a person uses. The MTA is the server.",
            "`/etc/aliases` maps names to other names, pipes, or files. After editing it, run `newaliases`. Root's alias is how cron output reaches a real inbox.",
            "SMTP is port 25. Submission from clients is often 587. The exam at this weight wants the role of the MTA, aliases, and the `mail` command, not a full Postfix build. That build is LPIC-2.",
            "Mail stuck on the machine is a queue problem. `mailq` shows it."
        ],
        cmd: [
            ["mail root", "Compose a local message"],
            ["newaliases", "Rebuild the alias database"],
            ["mailq", "Show the queue"],
            ["echo test | mail -s hi root", "Send one line"]
        ],
        files: [
            ["/etc/aliases", "Local address rewriting"],
            ["/etc/postfix/main.cf", "Postfix settings, when Postfix is the MTA"],
            ["/var/log/mail.log", "Debian mail log"]
        ],
        traps: [
            "Editing `/etc/aliases` does nothing until `newaliases`.",
            "The `mail` command is not an MTA. If nothing listens on port 25, `mail` has nowhere to hand the message.",
            "A null client must not be an open relay. Relaying for the world is the security failure."
        ],
        q: [
            mc("You changed `/etc/aliases`. Local mail to `root` still uses the old destination. What did you skip?", ["newaliases", "locale-gen", "swapon", "updatedb"], 0, "The alias text file is compiled into the database `newaliases` writes."),
            mc("Which program is an MTA?", ["Thunderbird", "the mail command by itself", "Postfix", "Orca"], 2, "Postfix, Exim, and Sendmail transfer mail. Thunderbird is an MUA. `mail` submits a message."),
            fill("Type the file that maps the local name root to another address.", ["/etc/aliases"], "Then run `newaliases`."),
            mc("What is a null client?", ["An MTA that stores mail for every domain", "An MTA that only relays this host's outbound mail to another server", "A mailbox with no password", "A DNS record"], 1, "It does not receive mail for the organization. It sends the machine's own mail onward.")
        ]
    });

    L({
        id: "108.4",
        cert: "lpic1",
        exam: "102-500",
        topic: "108",
        topicName: "Essential System Services",
        topicWeight: 12,
        title: "CUPS printing",
        weight: 2,
        back: "A print queue is another spool under `/var`, the same idea as the mail queue in 108.3. Jobs are files waiting for a service.",
        know: [
            "CUPS is `cupsd`. The web UI is `http://localhost:631`. Config is `/etc/cups/cupsd.conf` and printers in `/etc/cups/printers.conf`.",
            "`lpadmin -p name -E -v device -m driver` creates a queue. `-E` enables it. `lpadmin -x name` deletes it.",
            "Submit with `lp` or `lpr`. `lpstat -p` lists printers. `lpstat -o` or `lpq` lists jobs. `cancel JOB` removes a job.",
            "`cupsdisable` and `cupsenable` stop and start a queue. `cupsreject` refuses new jobs. `cupsaccept` takes them again.",
            "Classes are groups of printers. A filter converts the job into the printer's language. A PPD describes a printer's options."
        ],
        cmd: [
            ["lpstat -p", "Printer state"],
            ["lpq", "Queue"],
            ["lp -d printer file", "Print"],
            ["cancel 12", "Remove job 12"],
            ["lpadmin -p lab -E -v ipp://printer/ipp -m everywhere", "Add a queue"],
            ["cupsdisable lab", "Stop a queue"]
        ],
        files: [
            ["/etc/cups/cupsd.conf", "Server settings and access"],
            ["/etc/cups/printers.conf", "Queues"],
            ["/var/spool/cups", "Job spool"]
        ],
        traps: [
            "`cupsreject` still finishes jobs already queued. `cupsdisable` stops the printer. They are not the same switch.",
            "Deleting a printer is `lpadmin -x`, not `cancel`. `cancel` deletes jobs.",
            "The web UI on port 631 is local administration, not a document to print."
        ],
        q: [
            mc("Which command removes a queued job, not the printer?", ["lpadmin -x", "cancel", "cupsreject", "userdel"], 1, "`lpadmin -x` deletes the queue. `cancel` deletes a job."),
            mc("`cupsdisable` versus `cupsreject`. What does reject do?", ["Deletes the printer", "Refuses new jobs", "Purges the spool immediately", "Changes the PPD"], 1, "Disable stops printing. Reject blocks new submissions. Enable and accept undo them."),
            fill("Type the CUPS configuration file that holds server and access settings.", ["/etc/cups/cupsd.conf"], "Queue definitions are `printers.conf`."),
            mc("What is a PPD?", ["A print job id", "A description of a printer's options and driver", "The spool directory", "A syslog facility"], 1, "CUPS uses the PPD when you pick a model. The spool is `/var/spool/cups`.")
        ]
    });

    L({
        id: "109.1a",
        obj: "109.1",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "IPv4 addresses",
        weight: 4,
        back: "Nothing in the earlier objectives reaches another machine until it has an address. Package downloads in 102.4 already depended on this.",
        know: [
            "An IPv4 address is 32 bits, written as four decimals. The prefix length, `/24`, says how many bits are the network. `/24` is netmask `255.255.255.0`.",
            "A host needs an address, a prefix, and a default gateway to leave its subnet. The gateway is on the same subnet as the host.",
            "Private ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. They are not routed on the public internet.",
            "The network address is all host bits zero. The broadcast is all host bits one. Neither is assigned to a host. For `192.168.1.0/24`, broadcast is `192.168.1.255`.",
            "ARP maps an IPv4 address to a MAC address on the local link. It does not cross a router."
        ],
        cmd: [
            ["ip addr", "Addresses on each interface"],
            ["ip route", "Routing table, including the default gateway"]
        ],
        files: [
            ["/etc/hosts", "Static name to address, before DNS in many setups"],
            ["/proc/net/arp", "Kernel ARP table"]
        ],
        traps: [
            "`/16` is not `255.255.255.0`. `/16` is `255.255.0.0`. `/24` is the 255.255.255.0 mask.",
            "`172.16.0.0/12` runs through `172.31.255.255`, not only `172.16.0.0/16`.",
            "The gateway address has to sit inside the host's own subnet. A gateway on another network is unreachable."
        ],
        q: [
            mc("Which netmask is the same as `/24`?", ["255.0.0.0", "255.255.0.0", "255.255.255.0", "255.255.255.255"], 2, "`/8`, `/16`, and `/24` are one, two, and three bytes of network."),
            mc("Which address is private?", ["8.8.8.8", "172.31.5.5", "1.1.1.1", "192.0.2.1"], 1, "`172.16.0.0/12` includes 172.16 through 172.31. `192.0.2.0/24` is documentation space, not the private `192.168.0.0/16`."),
            fill("Type the broadcast address of 192.168.1.0/24.", ["192.168.1.255"], "Host bits all ones. The network address is 192.168.1.0."),
            mc("What does ARP resolve?", ["A name to an IP via DNS", "An IPv4 address to a MAC on the local link", "A route to the default gateway across the internet", "A port number to a process"], 1, "ARP stays on the subnet. DNS is 109.4. Ports come with TCP and UDP.")
        ]
    });

    L({
        id: "109.1b",
        obj: "109.1",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "TCP, UDP, ICMP, IPv6",
        weight: 4,
        back: "109.1a was the IPv4 address on the packet. TCP and UDP add ports. ICMP is how `ping` works. IPv6 is the other address family.",
        know: [
            "TCP is connection-oriented and reliable. UDP is datagrams, no handshake, no retransmission by the protocol. DNS queries are often UDP. SSH and HTTP are TCP.",
            "A socket is an address plus a port. Servers listen. Clients use an ephemeral source port. Well-known ports: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 631 IPP.",
            "ICMP carries `ping` (echo request and echo reply) and errors such as unreachable. It is not TCP or UDP and it has no ports.",
            "IPv6 addresses are 128 bits, hex groups separated by colons. One run of zeros can collapse to `::`. Link-local addresses start with `fe80:` and are used on the link, including as a gateway.",
            "`ping` is IPv4 on many systems. `ping6` or `ping -6` is IPv6. A link-local ping must name the interface: `ping -6 fe80::1%eth0`."
        ],
        cmd: [
            ["ping -c 3 192.168.1.1", "Three ICMP echoes"],
            ["ping -6 -c 2 fe80::1%eth0", "IPv6 link-local, with the interface"],
            ["ss -lnt", "Listening TCP sockets"]
        ],
        files: [
            ["/etc/services", "Port number to service name"],
            ["/proc/net/tcp", "Kernel TCP table"]
        ],
        traps: [
            "Blocking ICMP breaks path MTU discovery, not only ping. Do not treat ICMP as optional noise.",
            "`::` can appear only once in an IPv6 address. It stands for a run of zero groups.",
            "UDP port 53 and TCP port 53 are both DNS. Zone transfers use TCP. Ordinary lookups use UDP."
        ],
        q: [
            mc("Which protocol does `ping` use?", ["TCP", "UDP", "ICMP", "ARP"], 2, "Echo request and echo reply are ICMP. ARP is MAC lookup. TCP and UDP have ports."),
            mc("SSH listens on which well-known port?", ["21", "22", "25", "53"], 1, "22 SSH, 25 SMTP, 53 DNS, 80 HTTP."),
            fill("Type the IPv6 prefix, including the colon, that starts a link-local address.", ["fe80:"], "Link-local is `fe80::/10`. A ping to one must include the interface."),
            mc("Why would DNS use TCP port 53?", ["Ordinary small queries always use TCP", "A zone transfer or a response that does not fit in UDP", "ICMP is down", "TCP 53 is SMTP"], 1, "Lookups are UDP unless they are too large or they are a transfer. SMTP is TCP 25.")
        ]
    });

    L({
        id: "109.2a",
        obj: "109.2",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "Interface names and static config",
        weight: 4,
        back: "The address from 109.1a has to be configured on a named interface, and it has to come back after reboot. That persistence is this objective.",
        know: [
            "Predictable names look like `enp0s3` or `wlp2s0`, not always `eth0`. `ip link` lists them. The old name `eth0` appears only if the policy was disabled.",
            "Debian ifupdown: `/etc/network/interfaces`. A stanza has `auto eth0`, `iface eth0 inet static`, then `address`, `netmask`, and `gateway`. `dhcp` replaces the static lines.",
            "Red Hat ifcfg: `/etc/sysconfig/network-scripts/ifcfg-eth0` with `BOOTPROTO=static`, `IPADDR`, `PREFIX`, `GATEWAY`. Newer systems use keyfiles instead. The exam still names this directory.",
            "`/etc/hostname` is the system name. `/etc/hosts` maps names to addresses, including `127.0.0.1 localhost`.",
            "`ip addr add 192.168.1.10/24 dev eth0` and `ip link set eth0 up` change the running system only. They are gone at reboot unless a config file repeats them."
        ],
        cmd: [
            ["ip link", "Interface names and state"],
            ["ip addr add 192.168.1.10/24 dev eth0", "Temporary address"],
            ["ip link set eth0 up", "Bring the interface up"],
            ["hostnamectl set-hostname server1", "Persistent hostname on systemd"]
        ],
        files: [
            ["/etc/network/interfaces", "Debian persistent interfaces"],
            ["/etc/sysconfig/network-scripts/ifcfg-eth0", "Red Hat interface file"],
            ["/etc/hostname", "Host name"],
            ["/etc/hosts", "Static name resolution"]
        ],
        traps: [
            "A working `ip addr add` that was never written to interfaces or ifcfg disappears at the next boot.",
            "`/etc/hosts` is not DNS. It is consulted according to `nsswitch.conf`, taught in 109.4.",
            "The gateway in the Debian stanza is `gateway`, not `default`."
        ],
        q: [
            mc("An address added with `ip addr add` is missing after reboot. Why?", ["ip addr add is not persistent", "The prefix was /24", "hostname is wrong", "ARP deleted it"], 0, "Persistence is `/etc/network/interfaces` or the ifcfg file, or NetworkManager in the next lesson."),
            fill("Type the Debian file that holds iface stanzas.", ["/etc/network/interfaces"], "Red Hat's classic file is under `/etc/sysconfig/network-scripts/`."),
            mc("Which file is the system hostname on a current Linux machine?", ["/etc/hosts", "/etc/hostname", "/etc/resolv.conf", "/etc/nsswitch.conf"], 1, "`/etc/hosts` maps names. `/etc/hostname` is the machine's own name."),
            mc("Predictable interface names exist so that what stops happening?", ["DHCP", "eth0 and eth1 swapping when hardware is detected in a different order", "IPv6", "The default route"], 1, "`enp0s3` is tied to the bus address. Classic `eth0` followed detection order.")
        ]
    });

    L({
        id: "109.2b",
        obj: "109.2",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "NetworkManager and networkd",
        weight: 4,
        back: "109.2a edited text files. Desktops usually let NetworkManager own those interfaces. If both write the same device, they fight.",
        know: [
            "NetworkManager stores connections and activates them. `nmcli device status` shows devices. `nmcli connection show` lists profiles. `nmcli connection up NAME` activates one.",
            "A NetworkManager profile can be DHCP or static. Static needs address, prefix, and gateway, the same facts as 109.1a.",
            "systemd-networkd uses `*.network` files, often in `/etc/systemd/network/`. A `[Match]` section names the interface. A `[Network]` section sets `DHCP=yes` or `Address=` and `Gateway=`.",
            "Do not enable networkd and NetworkManager on the same interface. One manager.",
            "`networkctl status` shows what networkd did. It is not an nmcli replacement."
        ],
        cmd: [
            ["nmcli device status", "Devices NetworkManager sees"],
            ["nmcli connection up 'Wired connection 1'", "Activate a profile"],
            ["nmcli connection modify NAME ipv4.method manual", "Start of a static change"],
            ["networkctl status", "networkd view"]
        ],
        files: [
            ["/etc/NetworkManager/system-connections/", "Saved NetworkManager profiles"],
            ["/etc/systemd/network/", "networkd .network files"],
            ["/etc/netplan/", "Ubuntu files that render either NetworkManager or networkd config"]
        ],
        traps: [
            "Editing `/etc/network/interfaces` while NetworkManager manages the device does nothing, or it breaks the boot, depending on the distro.",
            "`nmcli connection up` uses the profile name, which may not equal the interface name.",
            "Netplan is a generator. The file under `/etc/netplan` is not itself the running config until you apply it."
        ],
        q: [
            mc("Which command activates a NetworkManager profile named Office?", ["ip link set Office up", "nmcli connection up Office", "networkctl up Office", "ifup Office always"], 1, "`nmcli` talks to NetworkManager. `networkctl` is networkd. `ifup` is ifupdown."),
            mc("A `.network` file with `DHCP=yes` under `/etc/systemd/network/` is read by what?", ["NetworkManager only", "systemd-networkd", "rsyslog", "chronyd"], 1, "That directory is networkd. NetworkManager profiles live under its own directory."),
            fill("Type the directory where you put systemd-networkd .network files you write yourself.", ["/etc/systemd/network"], "Vendor files may also appear under `/usr/lib/systemd/network`."),
            mc("Both NetworkManager and networkd are enabled and the address flaps. What is the fix?", ["Add a second default gateway", "Let one manager own the interface", "Disable ARP", "Set the hostname to localhost"], 1, "Two managers applying address and routes will overwrite each other.")
        ]
    });

    L({
        id: "109.3a",
        obj: "109.3",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "Routes and the ip command",
        weight: 4,
        back: "109.1a said the gateway must be on-link. `ip route` is how you prove it. 109.2 configured the address this route depends on.",
        know: [
            "`ip addr show` lists addresses. `ip route` lists routes. `default via 192.168.1.1 dev eth0` is the gateway.",
            "A connected route is created from the address and prefix. `192.168.1.10/24` produces `192.168.1.0/24 dev eth0`. Packets to that network do not use the default gateway.",
            "Wrong prefix: the host thinks remote machines are local, or thinks local machines are remote. Both fail, for different reasons.",
            "`ip route add default via 192.168.1.1` is temporary. Persistent gateway lines belong in the interface config from 109.2.",
            "`ip neigh` shows ARP and NDP neighbors. A FAILED neighbor means the host did not get a MAC for that IP."
        ],
        cmd: [
            ["ip addr show", "Addresses"],
            ["ip route", "Routes"],
            ["ip route add default via 192.168.1.1", "Temporary default route"],
            ["ip neigh", "Neighbor cache"]
        ],
        files: [
            ["/proc/net/route", "Kernel IPv4 routes, in hex"],
            ["/etc/iproute2/rt_tables", "Named routing tables"]
        ],
        traps: [
            "Two default routes without a policy make the path ambiguous. The exam expects one default via the real gateway.",
            "You cannot `ip route add default via` an address that is not on a connected network. The gateway has to be reachable first.",
            "`ip addr` showing the address UP does not mean the default route exists. Check `ip route`."
        ],
        q: [
            mc("The host can ping its gateway and cannot ping 8.8.8.8. `ip addr` looks right. What do you read next?", ["ip route, for a default route", "/etc/hostname", "the CUPS queue", "crontab"], 0, "On-link works. Leaving the subnet needs a default route."),
            fill("Type the ip subcommand that prints the routing table.", ["ip route", "ip route show"], "`ip addr` is addresses. `ip link` is interfaces."),
            mc("A host is `10.0.0.5/8` and its gateway is configured as `192.168.0.1`. What is wrong?", ["The prefix is too long", "The gateway is not on the host's network", "/8 is illegal", "ARP requires /24"], 1, "The gateway must be inside `10.0.0.0/8` for this address. `192.168.0.1` is not."),
            mc("`ip neigh` shows FAILED for the gateway. What failed?", ["DNS", "Resolution of the gateway's IP to a MAC", "The journal", "CUPS"], 1, "Neighbor discovery or ARP did not get a MAC. The route can still be present.")
        ]
    });

    L({
        id: "109.3b",
        obj: "109.3",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "ping, traceroute, ss",
        weight: 4,
        back: "ICMP from 109.1b is `ping`. The route from 109.3a is what `traceroute` walks. `ss` shows the listening sockets whose ports you learned.",
        know: [
            "`ping -c 4 host` sends four echoes. Failure can be a route, a filter, or a dead host. Success proves ICMP came back, not that every TCP port is open.",
            "`traceroute host` shows each hop. `tracepath host` also reports MTU. `traceroute -n` skips DNS and is faster when name resolution is the thing that is broken.",
            "`ss -lnt` lists listening TCP ports as numbers. `ss -lntu` adds UDP. `ss -antp` shows processes. `netstat` is the older tool with similar flags.",
            "`ip -s link` shows errors and drops. A climbing error count is a cable, duplex, or driver problem, not a DNS problem.",
            "Name resolution is the next objective. If `ping 8.8.8.8` works and `ping example.com` does not, stop looking at routes."
        ],
        cmd: [
            ["ping -c 4 192.168.1.1", "Test reachability"],
            ["traceroute -n 8.8.8.8", "Hops, without DNS"],
            ["tracepath 8.8.8.8", "Hops and MTU"],
            ["ss -lnt", "Listening TCP ports"],
            ["ss -antp", "Connections with process names"],
            ["ip -s link show eth0", "Interface error counters"]
        ],
        files: [
            ["/etc/services", "Names ss can print instead of numbers"],
            ["/proc/net/dev", "Interface byte and error counters"]
        ],
        traps: [
            "`ping` working does not mean SSH is allowed. Check `ss` on the server and the firewall.",
            "`traceroute` without `-n` hangs on a DNS timeout and looks like a routing loop.",
            "`ss -l` without `-n` prints service names. Port 22 may appear as `ssh`. Use `-n` when you want the number."
        ],
        q: [
            mc("`ping 8.8.8.8` works. `ping example.com` hangs. Where is the fault?", ["The default route", "Name resolution", "The Ethernet cable", "The subnet mask"], 1, "The numeric address proved the route. The name is DNS or `/etc/hosts`, objective 109.4."),
            fill("Type the ss command that lists listening TCP ports as numbers.", ["ss -lnt"], "`-l` listening, `-n` numeric, `-t` TCP. `-u` would add UDP if you used `-lntu`."),
            mc("Why run `traceroute -n` while DNS is broken?", ["It uses UDP 53", "It does not need to resolve hop names", "It repairs the default route", "It disables ICMP"], 1, "Without `-n`, every hop waits on a reverse lookup."),
            mc("`ping` succeeds and SSH still times out. What have you not proved?", ["That the host answers ICMP", "That TCP port 22 is open", "That an address is configured", "That the cable passes some packets"], 1, "ICMP and TCP are filtered separately. Look at `ss` on the server and at the firewall.")
        ]
    });

    L({
        id: "109.4",
        cert: "lpic1",
        exam: "102-500",
        topic: "109",
        topicName: "Networking Fundamentals",
        topicWeight: 14,
        title: "Client DNS",
        weight: 2,
        back: "109.3b split the problem: numbers work, names do not. This is the client side only. Serving DNS is LPIC-2.",
        know: [
            "Order is set by the `hosts:` line in `/etc/nsswitch.conf`. The usual line is `files dns`, so `/etc/hosts` wins over DNS.",
            "`/etc/resolv.conf` lists `nameserver` addresses and an optional `search` domain. It does not list hostnames. Those belong in `/etc/hosts` or in DNS.",
            "systemd-resolved may replace `/etc/resolv.conf` with a stub such as `127.0.0.53`. The real servers are then in `/run/systemd/resolve/resolv.conf` or `resolvectl status`.",
            "`getent hosts name` obeys nsswitch. `dig name` and `host name` ask DNS directly and skip `/etc/hosts`. If they disagree, nsswitch or the hosts file is why.",
            "`dig +short name` is the address only. `dig -x 192.168.1.10` is a reverse lookup."
        ],
        cmd: [
            ["getent hosts example.com", "Resolve the way applications do"],
            ["dig example.com", "Ask DNS directly"],
            ["host example.com", "Short DNS lookup"],
            ["resolvectl status", "systemd-resolved servers"]
        ],
        files: [
            ["/etc/nsswitch.conf", "hosts: line sets files versus dns"],
            ["/etc/resolv.conf", "Resolver nameserver list"],
            ["/etc/hosts", "Static names, consulted when files is in the hosts line"]
        ],
        traps: [
            "`dig` ignoring `/etc/hosts` is normal. Do not use `dig` to test the hosts file.",
            "Putting a nameserver hostname in `resolv.conf` instead of an IP address does not work. The resolver needs an address.",
            "A stub `127.0.0.53` is not a mistake by itself. Editing it by hand gets overwritten if resolved owns the file."
        ],
        q: [
            mc("`dig server` returns the right address. `getent hosts server` returns a different one. What is `getent` using?", ["/etc/hosts, because nsswitch lists files before dns", "the ARP cache", "only the search domain", "CUPS"], 0, "`dig` skips nsswitch. `getent` follows the `hosts:` line."),
            fill("Type the file that lists nameserver IP addresses for the resolver.", ["/etc/resolv.conf"], "Hostnames you define yourself go in `/etc/hosts`."),
            mc("Why must a `nameserver` line contain an IP address?", ["DNS is UDP only and UDP has no names", "The resolver cannot look up the resolver's own name before it knows a server", "nsswitch forbids names", "IPv6 has no DNS"], 1, "There is no DNS yet at the moment you need the nameserver address."),
            mc("`/etc/resolv.conf` points at `127.0.0.53`. What does that usually mean?", ["DNS is broken", "systemd-resolved is the local stub", "The hosts file is empty", "IPv6 is disabled"], 1, "Check `resolvectl status` for the upstream servers. Do not assume the stub address is the company's DNS server.")
        ]
    });

    L({
        id: "110.1",
        cert: "lpic1",
        exam: "102-500",
        topic: "110",
        topicName: "Security",
        topicWeight: 10,
        title: "Account security tasks",
        weight: 3,
        back: "Setuid and sticky bits from 104.5, aging from 107.1, and open ports from `ss` in 109.3b are the checks. `sudo` is the new piece.",
        know: [
            "`find / -perm -4000 -type f` lists setuid binaries. `find / -perm -2000 -type f` lists setgid. Unexpected setuid binaries are the audit.",
            "`chage -l user` and `passwd -S user` show lock and aging. `/etc/login.defs` sets the defaults. `chage -M`, `-m`, `-W`, `-I`, and `-E` change them.",
            "`ulimit -a` shows shell limits. Persistent limits are `/etc/security/limits.conf`: domain, type (soft or hard), item (`nproc`, `nofile`, `cpu`), value.",
            "`who` and `w` show logged-in users. `last` reads `/var/log/wtmp`. `lastb` reads failed logins in `/var/log/btmp`.",
            "`sudo -l` lists what you may run. `visudo` edits `/etc/sudoers` and checks syntax. A `NOPASSWD` tag and `ALL=(ALL) ALL` are the lines to recognize."
        ],
        cmd: [
            ["find / -perm -4000 -type f", "Setuid files"],
            ["chage -l maria", "Aging"],
            ["ulimit -a", "Current shell limits"],
            ["w", "Who is logged in, and their activity"],
            ["last", "Previous logins"],
            ["sudo -l", "Allowed sudo commands"],
            ["visudo", "Edit sudoers safely"]
        ],
        files: [
            ["/etc/sudoers", "Privilege rules. Edit with visudo"],
            ["/etc/sudoers.d/", "Drop-in sudo rules"],
            ["/etc/security/limits.conf", "ulimit defaults"],
            ["/var/log/wtmp", "Login records for last"],
            ["/var/log/btmp", "Failed logins for lastb"]
        ],
        traps: [
            "A syntax error in `/etc/sudoers` can lock out sudo. That is why `visudo` exists. It will not install a broken file.",
            "`ulimit` in a shell is not persistent and is not inherited by systemd services.",
            "`find -perm -4000` means all of those bits are set. `-perm /4000` means any of them. The setuid audit uses the form that requires the setuid bit."
        ],
        q: [
            mc("Which command lists setuid programs?", ["find / -perm -4000 -type f", "find / -perm 644 -type f", "chmod 4000 /", "umask 4000"], 0, "`-perm -4000` requires the setuid bit. Mode 644 is an ordinary file."),
            fill("Type the command that edits /etc/sudoers and refuses to save a syntax error.", ["visudo"], "Opening the file in vi skips the check."),
            mc("`ulimit -n 64` was set in an interactive shell. A systemd service still opens more files. Why?", ["ulimit is kernel-wide", "The shell limit is not the service's limit. Services use limits.conf or the unit file", "nproc and nofile are the same item", "sudo clears every limit"], 1, "Put `nofile` in `limits.conf` or `LimitNOFILE=` in the unit."),
            mc("`lastb` reads which log?", ["/var/log/wtmp", "/var/log/btmp", "/var/log/syslog only", "/etc/shadow"], 1, "`last` uses wtmp. `lastb` uses btmp, the failed attempts.")
        ]
    });

    L({
        id: "110.2",
        cert: "lpic1",
        exam: "102-500",
        topic: "110",
        topicName: "Security",
        topicWeight: 10,
        title: "Host security",
        weight: 3,
        back: "Shadow passwords from 107.1b, services from systemd in 101.3, and listening ports from 109.3b. This objective is turning the unused ones off and filtering who can connect.",
        know: [
            "Shadow passwords mean the hash is not in the world-readable passwd file. If the second field of passwd is not `x`, the hash is exposed.",
            "A super-server (`inetd` or `xinetd`) listens on many ports and starts a daemon per connection. On current systems, systemd sockets do that job. Disable what you do not need: `systemctl disable --now service`.",
            "`ss -lntu` is the inventory. A port you cannot explain is a service to stop.",
            "TCP wrappers: `/etc/hosts.allow` is checked first, then `/etc/hosts.deny`. They apply only to services built with libwrap. They are not a firewall.",
            "A typical deny-all is `ALL: ALL` in `hosts.deny`, then specific allows in `hosts.allow`. The allow file wins because it is read first."
        ],
        cmd: [
            ["ss -lntu", "Every listening TCP and UDP port"],
            ["systemctl disable --now vsftpd", "Stop a service and keep it off at boot"],
            ["systemctl list-unit-files --state=enabled", "What is set to start"]
        ],
        files: [
            ["/etc/hosts.allow", "TCP wrappers allow rules, read first"],
            ["/etc/hosts.deny", "TCP wrappers deny rules"],
            ["/etc/xinetd.d/", "Per-service super-server configs, if xinetd is installed"],
            ["/etc/shadow", "Hashes. Must not be world-readable"]
        ],
        traps: [
            "TCP wrappers do not filter programs that ignore libwrap. SSH on many builds is not using them. A firewall is the control that always sees the packets.",
            "`systemctl stop` does not survive reboot. `disable` is what stops the next boot. Use both.",
            "`hosts.allow` is first. A match there never reaches `hosts.deny`."
        ],
        q: [
            mc("`/etc/hosts.allow` says `sshd: 10.0.0.5`. `/etc/hosts.deny` says `sshd: ALL`. Can 10.0.0.5 connect, if sshd uses TCP wrappers?", ["No, deny is always last and wins", "Yes, because allow is consulted first and matches", "Only if the password is locked", "Only over IPv6"], 1, "First match in hosts.allow permits it. The deny line is not reached."),
            fill("Type the systemctl command that stops vsftpd now and does not start it on the next boot.", ["systemctl disable --now vsftpd"], "`stop` alone leaves the unit enabled."),
            mc("The second field of a user's passwd entry is a long hash, not `x`. What is exposed?", ["The login shell", "The password hash, to anyone who can read passwd", "The sudoers file", "The ARP table"], 1, "That is the failure shadow passwords exist to prevent."),
            mc("TCP wrappers are not a substitute for what?", ["a firewall, because many daemons never consult hosts.allow", "chmod", "the hostname", "locale-gen"], 0, "libwrap is optional inside each daemon. Packet filters do not depend on that.")
        ]
    });

    L({
        id: "110.3a",
        obj: "110.3",
        part: [1, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "110",
        topicName: "Security",
        topicWeight: 10,
        title: "OpenSSH client",
        weight: 4,
        back: "Port 22 from 109.1b, and the host firewall thinking from 110.2. This lesson is the client: keys, host keys, and tunnels.",
        know: [
            "`ssh user@host` connects. The client stores the server's host key in `~/.ssh/known_hosts`. A changed key is a warning, not something to accept blindly.",
            "Your key pair: private key `~/.ssh/id_ed25519` or `id_rsa`, public key beside it with `.pub`. The public key is copied into the server's `~/.ssh/authorized_keys`.",
            "`ssh-keygen -t ed25519` creates a pair. `ssh-copy-id user@host` installs the public key. Private key mode must not be group-readable. `ssh` refuses a loose private key.",
            "Local forward: `ssh -L 8080:localhost:80 user@host` opens local port 8080 and connects it to port 80 on the server. Remote forward: `ssh -R 9090:localhost:80 user@host` opens 9090 on the server and connects it back to your port 80.",
            "`ssh -X` forwards X11, which ties back to `DISPLAY` from 106.1. The server must allow `X11Forwarding`."
        ],
        cmd: [
            ["ssh-keygen -t ed25519", "Create a key pair"],
            ["ssh-copy-id maria@server", "Append the public key to authorized_keys"],
            ["ssh -L 8080:localhost:80 maria@server", "Local port forward"],
            ["ssh -R 9090:localhost:80 maria@server", "Remote port forward"],
            ["ssh-keygen -R server", "Remove a host key from known_hosts"]
        ],
        files: [
            ["~/.ssh/known_hosts", "Server host keys you have accepted"],
            ["~/.ssh/authorized_keys", "Public keys allowed to log in as this user"],
            ["~/.ssh/id_ed25519", "Private key. Keep it secret"],
            ["~/.ssh/config", "Client host aliases and options"]
        ],
        traps: [
            "`-L` and `-R` are opposite directions. Local means the listening port is on your machine.",
            "Copying the private key to another host is the failure. You copy the `.pub` file.",
            "Accepting a changed host key hides a real host-key mismatch, which is the sign of a different machine."
        ],
        q: [
            mc("`ssh -L 8080:localhost:80 maria@server` listens where?", ["On the server, port 8080", "On your machine, port 8080, forwarded to port 80 on the server", "On port 22 only", "On the X display"], 1, "`-L` is local listening. `-R` listens on the server."),
            fill("Type the file on the server that lists public keys allowed to log in as that user.", ["~/.ssh/authorized_keys", ".ssh/authorized_keys"], "The private key stays on the client. `known_hosts` stores server host keys, not your login keys."),
            mc("ssh refuses a private key and mentions permissions. What is too open?", ["authorized_keys on the server is mode 644", "The private key is readable by group or other", "known_hosts is empty", "The public key is mode 600"], 1, "The private key should be readable only by the owner, mode 600. A public key can be world-readable."),
            mc("The server's host key changed after a reinstall. Which file has the old key your client is comparing?", ["~/.ssh/authorized_keys", "~/.ssh/known_hosts", "~/.ssh/id_ed25519.pub", "/etc/shadow"], 1, "`ssh-keygen -R host` removes the old line after you have confirmed the new key is legitimate.")
        ]
    });

    L({
        id: "110.3b",
        obj: "110.3",
        part: [2, 2],
        cert: "lpic1",
        exam: "102-500",
        topic: "110",
        topicName: "Security",
        topicWeight: 10,
        title: "GnuPG",
        weight: 4,
        back: "SSH keys from 110.3a authenticate a login. GnuPG encrypts and signs files. Both are key pairs. They are not the same keyring.",
        know: [
            "`gpg --gen-key` creates a key pair in `~/.gnupg`. The private key stays there. You export the public key with `gpg --export -a name` and give that file to other people.",
            "`gpg --encrypt --recipient name file` writes `file.gpg`. Only the recipient's private key decrypts it. `gpg --decrypt file.gpg` writes the plaintext.",
            "`gpg --sign file` makes a signature. `gpg --verify file.sig` checks it. `gpg --detach-sign` stores the signature beside the file. `-a` or `--armor` makes ASCII instead of binary.",
            "A revoked key is announced with a revocation certificate, generated ahead of time with `gpg --gen-revoke`. Revocation says do not trust this key anymore. It does not decrypt old files by itself.",
            "`gpg --import key.asc` loads someone else's public key. You still decide whether to trust it. Import is not trust."
        ],
        cmd: [
            ["gpg --gen-key", "Create a key pair"],
            ["gpg --export -a maria", "ASCII public key"],
            ["gpg --import maria.asc", "Load a public key"],
            ["gpg -e -r maria secret.txt", "Encrypt to maria"],
            ["gpg -d secret.txt.gpg", "Decrypt"],
            ["gpg --sign file", "Sign"],
            ["gpg --verify file.sig", "Check a signature"],
            ["gpg --gen-revoke maria", "Make a revocation certificate"]
        ],
        files: [
            ["~/.gnupg", "Keyrings and trust database"],
            ["pubring and private keys inside ~/.gnupg", "Public keys you imported, and your own secret keys"]
        ],
        traps: [
            "Encrypting without `-r` a recipient, or encrypting only to yourself by accident, means the other person cannot read it.",
            "You sign with your private key. You encrypt to someone else's public key. Swapping those is the classic miss.",
            "`--armor` does not encrypt. It only changes the encoding to text."
        ],
        q: [
            mc("You want maria to be the only person who can read `plan.txt`. Which command?", ["gpg --sign plan.txt", "gpg --encrypt --recipient maria plan.txt", "gpg --export maria", "gpg --verify plan.txt"], 1, "Encrypt to her public key. Signing proves you wrote it, and it does not hide the contents."),
            mc("A signature is checked with which key?", ["The signer's public key", "The signer's private key", "The recipient's private key", "The SSH host key"], 0, "You signed with your private key. Everyone else verifies with your public key."),
            fill("Type the gpg option that produces ASCII output instead of binary.", ["--armor", "-a"], "It wraps the same data. It is not encryption."),
            mc("What does a revocation certificate do?", ["Decrypts every file the key ever encrypted", "Tells others to stop trusting that key", "Rotates the SSH host key", "Empties /etc/shadow"], 1, "Generate it before you need it, and store it offline. It does not recover plaintext.")
        ]
    });
})();
