# Netinstall

> Netinstall installs or reinstalls RouterOS over the network on MikroTik devices and x86 computers: what it erases and keeps, how to choose between the Windows, Linux and RouterOS package versions, and the common...

# Netinstall

Netinstall installs RouterOS over the network. Use it to recover a device that no longer starts or
cannot be reached, to make a clean installation, or to reinstall RouterOS when the system is damaged
or misconfigured. It works with MikroTik devices and with x86 computers.

Netinstall runs on a computer or on another router in the same Layer 2 network as the device. The
device starts from the network (on MikroTik hardware this is called Etherboot mode), gets an IP
address from Netinstall, loads a small installer from it, and Netinstall then formats the device's
system storage and installs the packages you selected.

## Choose a Netinstall version

- [Netinstall for Windows](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-windows/): a program with a graphical interface.
- [Netinstall for Linux](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-linux/): `netinstall-cli`, a command-line program.
- [Netinstall package](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-package/): a RouterOS package that makes a router the Netinstall
  server for other devices. It exists for all architectures except SMIPS.

Download Netinstall and the RouterOS packages from the [MikroTik download page](https://mikrotik.com/download).
The packages must be for the architecture of the device you install, for example `arm64` or x86 (the
x86 package has no architecture suffix in its name).

## What Netinstall erases and keeps

:::danger
Netinstall formats the system storage of the device. This erases all files on the device.
:::

- By default, Netinstall keeps the configuration: it reads the configuration from the device before
  it formats the storage and restores it after the installation. Files on the device (for example
  User Manager or The Dude databases) are not kept. You can
  instead apply the default configuration or start with an empty configuration.
- Netinstall does not remove the RouterOS license key.
- Netinstall does not reset the RouterBOOT settings. For example, the CPU frequency stays as it was.

## Install a device with Netinstall

The workflow is the same for all Netinstall versions.

### Prepare the Netinstall host

Start Netinstall on a computer or MikroTik router connected to the same Layer 2 network segment as
the device. For best results, use a dedicated network interface and a simple switch, or a direct
cable, to avoid IP, DHCP or BOOTP conflicts with other devices.

### Boot the device into Etherboot mode

Etherboot mode is a boot state of MikroTik devices in which the device starts from the network and
waits for Netinstall. An x86 computer uses network boot (PXE) in UEFI mode instead; see
[x86 installation](./docs/getting-started/installation-and-upgrade/install/x86-installation/).

There are two ways to start Etherboot, with the regular RouterBOOT loader or with the backup loader.
If one does not work, try the other.

- **Regular booter:** On the serial console, press and hold <kbd>Control</kbd>+<kbd>E</kbd> while
  the device starts. Alternatively, press the **Reset** button 1–2 seconds after you power on the
  device and hold it until the device enters Etherboot mode (see
  [RouterBOOT](./docs/getting-started/installation-and-upgrade/routerboot/) for the button functions).
- **Backup booter:** Power off the device. Press and hold the **Reset** button, then power on the
  device. Wait for the LED sequence (blinking, then steady, then off), then release the button. The
  device starts in BOOTP mode, ready for Netinstall. Depending on the model, the **USR**, **USER**,
  **System** or **ACT** LED, or the SFP port LED, shows this.

The device can also start Etherboot by itself on every boot for a few seconds, see
[Preboot Etherboot](./docs/hardware/routerboard/#preboot-etherboot).

### Install the device

When the device appears in Netinstall, install RouterOS with the packages, configuration options and
scripts you need. The steps are on the page of each Netinstall version.

## Additional references

- [RouterOS configuration management](./docs/getting-started/configuration-management/)
- [RouterOS packages](./docs/getting-started/installation-and-upgrade/packages/)
- [RouterBOOT](./docs/getting-started/installation-and-upgrade/routerboot/)
- [MikroTik download page](https://mikrotik.com/download)
