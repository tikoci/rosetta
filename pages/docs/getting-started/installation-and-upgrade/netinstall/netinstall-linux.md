# Netinstall for Linux

> netinstall-cli is the Linux command-line version of Netinstall: prepare the network interface, run it with the RouterOS packages, and use its options for the configuration, scripts, license keys, branding, several...

# Netinstall for Linux

`netinstall-cli` is the Linux version of [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/), a command-line program with almost the
same functions as the Windows version.

`netinstall-cli` needs root privileges: run it as root or with `sudo`.

## Install a device

1. Download Netinstall for Linux and the RouterOS packages for the device's architecture from the
   [MikroTik download page](https://mikrotik.com/download), for example:

   ```bash
   wget https://download.mikrotik.com/routeros/[VERSION]/netinstall-[VERSION].tar.gz
   ```

2. Extract the archive:

   ```bash
   tar -xzf netinstall-[VERSION].tar.gz
   ```

3. Give the network interface that is connected to the device a static IP address (replace `eth0`
   with your interface name):

   ```bash
   sudo ip addr add 192.168.88.2/24 dev eth0
   sudo ip link set eth0 up
   ```

4. Start `netinstall-cli` with the interface and the packages. The `routeros` package must be the
   first package:

   ```bash
   sudo ./netinstall-cli -i eth0 -v -e routeros-[VERSION]-[architecture].npk
   ```

   `-e` starts the device with an empty configuration. To keep the existing configuration, leave
   out `-e` (see the configuration options).

5. Start the device in Etherboot mode (see [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/)).

`netinstall-cli` waits for the device, installs it and exits:

```text
$ sudo ./netinstall-cli -i eth0 -v -e routeros-7.25.2.npk container-7.25.2.npk
Version: 7.25.2(2026-11-20 11:41:11)
Will apply empty config
Waiting for Link-UP on eth0
Using client IP 192.168.88.3
Waiting for RouterBOARD...
Received a BOOTP request from 02:00:00:00:00:01 (x86_64)
Assigned 192.168.88.3 to 02:00:00:00:00:01
Booting device 02:00:00:00:00:01 into setup mode
Formatting device 02:00:00:00:00:01
Sending packages to device 02:00:00:00:00:01
Packages sent to device 02:00:00:00:00:01
Rebooting device 02:00:00:00:00:01
Successfully finished installing device 02:00:00:00:00:01
```

The BOOTP line shows the architecture of the device (here `x86_64`): the packages must be for this
architecture.

## Command-line options

```text
netinstall-cli [-r] [-e] [-b] [-m [-o]] [-f] [-c] [-v] [--reboot] [--shutdown] [-k <keyfile>] [-s <userscript>] [-sm <modescript>] [--mac <mac address>] {-i <interface> | -a <client-ip>} [PACKAGE]+
```

Run `netinstall-cli` without packages to print this syntax and a short help.

### Configuration

| Option | Description |
| :-- | :-- |
| (none) | Keep the existing configuration. `netinstall-cli` reads the configuration from the device before it formats the storage, and restores it after the installation. This matches **Keep old configuration** in the Windows version. Only the configuration is kept: files, including the User Manager and The Dude databases, are not. |
| **-r** | Apply the default configuration after the installation. |
| **-e** | Start with an empty configuration (no default configuration). |
| **-b** | Remove the branding package installed on the device. Without `-b`, the branding package is kept. A branding package installed at the factory cannot be removed. |

`-r` and `-e` cannot be used together.

### Scripts and license key

| Option | Description |
| :-- | :-- |
| **-s \<userscript>** | Install a custom default configuration script. It replaces the default configuration script of RouterOS (see `/system/default-configuration/custom-script/print`). The script stays on the device through RouterOS upgrades and is used after each configuration reset, until the device is reinstalled with another script or without one. |
| **-sm \<modescript>** | A script that runs once, on the first start after the installation, before the custom or default configuration script. Use it to set [device-mode](./docs/system-information-and-utilities/device-mode/), protected RouterBOOT and other settings during deployment. RouterOS removes the script after it has run. If the script changes device-mode, the device reboots immediately after the script. |
| **-k \<keyfile>** | Install a license key from a `.key` file. |

### Several devices

| Option | Description |
| :-- | :-- |
| **-m** | Install several devices. `netinstall-cli` does not exit after an installation and answers every BOOTP request, so a device that starts in Etherboot mode again is installed again. |
| **-o** | With `-m`: install each device only once in this run. `netinstall-cli` remembers the MAC address of each installed device and ignores its later BOOTP requests (**Ignoring XX:XX:XX:XX:XX:XX, already installed once**). |
| **-c** | Allow more than one Netinstall server to run on the same computer. |

Without `-m`, `netinstall-cli` installs one device and exits.

### Network

| Option | Description |
| :-- | :-- |
| **-i \<interface>** | The network interface to use. `netinstall-cli` gives the device the next address after the interface address (for example 192.168.88.3 for 192.168.88.2/24). |
| **-a \<client-ip>** | The IP address to give the device. Without `-i`, `netinstall-cli` selects the interface itself and prints it (**Using interface eth0**). Use `-a` or `-i`. |
| **--mac \<mac address>** | Install only the device with this MAC address. BOOTP requests from other devices are ignored (**Ignoring XX:XX:XX:XX:XX:XX, wrong MAC address**). |

### Other options

| Option | Description |
| :-- | :-- |
| **-f** | Ignore the storage size check. By default, `netinstall-cli` checks the storage of the device. If the packages do not fit, it shows **Ignoring XX:XX:XX:XX:XX:XX, not enough space (override with -f)**. |
| **-v** | Verbose output. |
| **--reboot** | Reboot the device that is in Netinstall mode. |
| **--shutdown** | Shut down the device that is in Netinstall mode. |
| **PACKAGE** | The RouterOS packages (`.npk` files) to install. The `routeros` package must be the first one. |

:::tip
For another installation method, see [Netinstall for Windows](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-windows/) or the
[Netinstall package](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-package/).
:::
