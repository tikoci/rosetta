# CHR: VMware ESXi Installation

> Run MikroTik CHR on VMware ESXi: the supported network adapters (vmxnet3, E1000) and disk controllers, promiscuous mode for VLANs, and jumbo frames with a higher MTU.

# CHR: VMware ESXi Installation

Create the virtual machine as described in [CHR: Installation](./docs/getting-started/installation-and-upgrade/install/chr-installation/), with the VMDK image or the OVA
appliance from the download page, and the network adapters and disk controller from this page.

## Supported network adapters and disk controllers

Network adapters:

- vmxnet3
- E1000

Disk controllers:

- IDE
- VMware Paravirtual SCSI
- LSI Logic SAS
- LSI Logic Parallel

Prefer vmxnet3 to E1000.

## VLANs

To use VLAN interfaces on the CHR, enable promiscuous mode in the port group or the virtual switch
that the virtual machine uses. See the VMware article
[Configuring promiscuous mode on a virtual switch or on specific port group](https://knowledge.broadcom.com/external/article?legacyId=1004099).

## Jumbo frames

ESXi supports MTU values up to 9000 bytes. To use jumbo frames on the CHR, raise the MTU in the
ESXi network configuration first.

Only a virtual network adapter added **after** the MTU change supports jumbo frames. An adapter
added before the change keeps the old MTU: remove it from the virtual machine and add it again.

In this example, `ether1` was added after the MTU change and `ether2` before it:

```text
[admin@chr-vm] > interface ethernet print
Flags: X - disabled, R - running, S - slave
 #    NAME           MTU MAC-ADDRESS       ARP
 0 R  ether1        9000 00:0C:29:35:37:5C enabled
 1 R  ether2        1500 00:0C:29:35:37:66 enabled
```

More hypervisor topics are on [CHR: Troubleshooting](./docs/getting-started/installation-and-upgrade/install/chr-installation/troubleshooting/).
