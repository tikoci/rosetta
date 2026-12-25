# CHR: Hyper-V Installation

> Run MikroTik CHR on Microsoft Hyper-V: use a Generation 1 virtual machine with the VHDX image on an IDE controller, the supported network adapters (synthetic and legacy) and disk controllers, and VLAN configuration.

# CHR: Hyper-V Installation

Create the virtual machine as described in [CHR: Installation](./docs/getting-started/installation-and-upgrade/install/chr-installation/), with the VHDX image from the
download page. Only Generation 1 virtual machines are supported.

## Supported network adapters and disk controllers

Network adapters:

- Network adapter (synthetic)
- Legacy network adapter

Disk controllers:

- IDE
- SCSI

Attach the system disk image to an IDE controller. Hyper-V SCSI controllers are supported only for
additional disks.

## Virtual networks

- Microsoft: [Create and configure a virtual switch with Hyper-V](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/create-a-virtual-switch-for-hyper-v-virtual-machines),
  and for older hosts
  [Configuring Virtual Networks](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-R2-and-2008/cc816585(v=ws.10))
  (Windows Server 2008 R2).
- For VLANs on the CHR, see [CHR: Troubleshooting](./docs/getting-started/installation-and-upgrade/install/chr-installation/troubleshooting/).
