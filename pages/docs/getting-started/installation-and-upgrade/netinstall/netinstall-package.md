# Netinstall package

> The netinstall package makes a RouterOS router the Netinstall server for other devices: install it, add a Netinstall interface with the packages, version and configuration options, watch the devices and the package...

# Netinstall package

The `netinstall` package is an extra RouterOS package that makes a router a
[Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/) server: the router reinstalls RouterOS on other devices in the same Layer 2
network. The package exists for all architectures except SMIPS.

Unlike the Windows and Linux versions, the netinstall package downloads the packages it installs
from the MikroTik download server, so the router needs Internet access.

## Prerequisites

- The `netinstall` package is installed on the router (see [Packages](./docs/getting-started/installation-and-upgrade/packages/)).
- The router has Internet access and working DNS, to download the packages.
- The device to install is connected to an interface of the router, directly or through a switch.

## Install a device

1. Give the interface that faces the device an IP address, and add a Netinstall entry for that
   interface. Set `ip-range` to free addresses in the same subnet: Netinstall gives the device an
   address from this range. Without `ip-range`, the device gets a link-local address
   (169.254.0.0/16).

   ```ros
   /ip/address/add address=192.168.99.1/24 interface=ether2
   /tool/netinstall/add interface=ether2 \
       ip-range=192.168.99.10-192.168.99.20 install-once=yes
   ```

2. Start the device in Etherboot mode (see [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/)).
3. Netinstall downloads the packages it needs for the device's architecture into its cache, installs
   them and reboots the device.

Without `version`, Netinstall installs the latest RouterOS version of the update channel selected on
the Netinstall router (`/system/package/update`). Netinstall always installs the `routeros`
package; add other packages with `extra-packages`.

Watch the progress in the device list:

```text
[admin@MikroTik] > /tool/netinstall/devices/print
Flags: N - NETINSTALL
Columns: MAC-ADDRESS, INTERFACE, STATE, LAST-STATE-UPDATE, VERSION, ARCH
#   MAC-ADDRESS        INTERFACE  STATE                  LA  VERSION  ARCH
0 N 02:00:00:00:00:AA  ether2     done, won't reinstall  5s  7.25.2   i386
```

With `install-once=yes`, the state of an installed device is `done, won't reinstall`, and Netinstall
ignores its later BOOTP requests. With `install-once=no` (the default), a device that starts in
Etherboot mode again is installed again.

## Netinstall entries

Each entry in `/tool/netinstall` names the interface on which Netinstall answers Etherboot requests.
`/tool/netinstall/print` shows the options that are set. This entry applies the default
configuration instead of keeping the old one:

```text
[admin@MikroTik] > /tool/netinstall/print
0  interface=ether2 extra-packages="" branding-and-custom-packages=""
   keep-old-configuration=no apply-default-configuration=yes install-once=yes
   remove-branding=no auto-reboot=reboot ip-range=192.168.99.10-192.168.99.20
```

| Parameter | Description |
| :-- | :-- |
| **allow-etherboot** (yes / no; Default: **yes**) | Answer the BOOTP requests of devices in Etherboot mode on this interface. With `no`, Netinstall ignores them. |
| **allow-flashfig** (yes / no; Default: **yes**) | Enable the [FlashFig](./docs/management-tools/flashfig/) function on this interface. |
| **apply-default-configuration** (yes / no; Default: **no**) | Apply the default configuration script after the installation. See `/system/default-configuration/script/print`. |
| **auto-reboot** (none / reboot / shutdown; Default: **reboot**) | What the device does after a successful installation. |
| **branding-and-custom-packages** (file) | Files on the Netinstall router, such as a branding package, to install on the device. |
| **extra-packages** | The extra packages to install with the `routeros` package, for example `container,wifi-qcom`. |
| **install-once** (yes / no; Default: **no**) | Install each device only once. Netinstall remembers the MAC addresses of installed devices and ignores their later BOOTP requests. |
| **interface** | The interface of the Netinstall router on which to answer. |
| **ip-range** | The range of IP addresses that Netinstall gives to devices, for example `192.168.99.10-192.168.99.20`. Without it, devices get link-local addresses. |
| **keep-old-configuration** (yes / no; Default: **yes**) | Read the configuration of the device before the installation and restore it afterwards. This does not keep user files, containers or similar data. |
| **mac-address** | Install only the device with this MAC address and ignore all other BOOTP requests. |
| **mode-file** (file) | A script that runs once, on the first start after the installation, before the custom or default configuration script. Use it to set device-mode, protected RouterBOOT and other settings during deployment. RouterOS removes the script after it has run. If the script changes device-mode, the device reboots immediately after the script. |
| **remove-branding** (yes / no; Default: **no**) | Remove the branding package installed on the device. A branding package installed at the factory cannot be removed. |
| **script-file** (file) | A custom default configuration script to install on the device. It replaces the default configuration script of RouterOS (see `/system/default-configuration/custom-script/print`). The script stays on the device through RouterOS upgrades and is used after each configuration reset, until the device is reinstalled with another script or without one. |
| **version** | The RouterOS version to install. Without it, Netinstall installs the latest version of the update channel selected on the Netinstall router. |
| **wait** (yes / no; Default: **no**) | Keep the device in Etherboot mode and wait for the `install` command in the device list before installing it. |

`place-before`, `comment`, `disabled` and `copy-from` work as in other RouterOS lists.

## Devices

`/tool/netinstall/devices` lists the devices that sent a BOOTP request, with their state, the
version and the extra packages to install, the architecture and the model.

- `clear` empties the list.
- `install` installs the selected devices (`numbers`). With `auto-reboot`, `extra-packages` or
  `version`, these values override the values of the Netinstall entry. Without `version`, the
  version of the entry is used, or the latest version of the update channel.

With `wait=yes` on the Netinstall entry, a device stops in the state `waiting for user` after it has
started the installer. Start the installation from the device list:

```ros
/tool/netinstall/devices/install numbers=0
```

## Cache

Netinstall keeps the packages and the network boot images it downloads in a cache, by default the
`NetinstallCache/` directory. On devices with a `flash` directory, the cache is in RAM; on devices
without it, the cache is on the device's storage. Make sure that the Netinstall router has enough
free RAM or storage for the packages of all architectures you install, or set another directory, for
example on an external disk:

```ros
/tool/netinstall/settings/set cache-directory=usb1/NetinstallCache/
```

`/tool/netinstall/cache` lists the cached files with their download URL and status. Netinstall fills
the cache when it needs a file. To download in advance, add the files for an architecture
(`arch` is required; without `version`, the latest version of the update channel):

```ros
/tool/netinstall/cache/add arch=arm64 packages=container
```

```text
[admin@MikroTik] > /tool/netinstall/cache/print
Columns: PATH
#  PATH
0  NetinstallCache/container-7.25.2-arm64.npk
1  NetinstallCache/linux.arm64
2  NetinstallCache/linux.arm64-uefi
3  NetinstallCache/linux.x86_64
```

To delete a cached file, remove it from `/tool/netinstall/cache`. A file deleted only in `/file` is
downloaded again while it is listed in the cache.

On Cloud Hosted Router (which has no `flash` directory), the cache list is empty after a reboot,
but the downloaded files stay in the cache directory. Delete them in `/file` if you need the space.

## Remote recovery with Preboot Etherboot

A router with the netinstall package can serve as a recovery server for other devices with
[Preboot Etherboot](./docs/hardware/routerboard/#preboot-etherboot). On the device, set
`preboot-etherboot-server` to the IP address of the Netinstall router. When the device has a
problem, enable a Netinstall entry on the server and reboot the device to reinstall RouterOS
remotely. Configure an `ip-range` on the Netinstall server for these Etherboot requests.

:::danger
Disable the Netinstall entry, or limit it with `mac-address` and `install-once`, when the recovery is
done. Otherwise the device is reinstalled on every reboot.
:::

## FlashFig with the netinstall package

The netinstall package includes the [FlashFig](./docs/management-tools/flashfig/) function,
which makes configuring many devices simpler. A common setup uses a PoE switch with bridged ports:

- Connect the Netinstall router (for example its `ether2`) to a port of the PoE switch.
- Connect the target device to another port of the same switch.

:::warning
If the switch is a bridge on a RouterOS device, set the bridge `protocol-mode=none` or set the bridge
ports to `edge=yes`.
:::

A device configured with FlashFig has the `F` flag in the device list:

```text
[admin@MikroTik] /tool/netinstall/devices/print
Flags: F - FLASHFIG
Columns: MAC-ADDRESS, INTERFACE, STATE, LAST-STATE-UPDATE, MODEL, AUTO-REBOOT
#   MAC-ADDRESS        INTERFACE  STATE                  LAST-STATE-UPDATE  MODEL   AUTO-REBOOT
0 F 01:23:45:67:89:BB  ether2     done, won't reinstall  21s                952-hb  reboot
```

:::tip
For another installation method, see [Netinstall for Windows](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-windows/) or
[Netinstall for Linux](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-linux/).
:::
