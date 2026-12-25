# CHR: Troubleshooting

> Troubleshoot MikroTik CHR virtual machines: IPv6 through a Linux bridge with IGMP snooping, traffic from VLAN, EoIP or bridge interfaces blocked by the hypervisor security settings, VLAN tagging on the hypervisor...

# CHR: Troubleshooting

## IPv6 does not work through a Linux bridge

If the Linux bridge of the host has IGMP snooping enabled and IPv6 traffic does not pass, disable
IGMP snooping on the bridge. IGMP snooping interferes with the MLD packets (multicast) of IPv6 and
keeps them from passing through the bridge. For the bridge `vmbr0`, run on the host:

```bash
echo -n 0 > /sys/class/net/vmbr0/bridge/multicast_snooping
```

## Traffic from a VLAN, EoIP or bridge interface does not leave the host

**Problem:** After you configure a software interface (VLAN, EoIP, bridge and similar) on the CHR,
the router stops passing data to the outside world.

**Solution:** Check the security settings of the virtual switch in your hypervisor or cloud
platform. Make sure that it lets through:

- frames with other MAC addresses than the one of the virtual adapter,
- frames with VLAN tags.

Change the settings as needed: for example, enable MAC address spoofing or allow a range of MAC
addresses. For VLAN interfaces, you can usually set the allowed VLAN IDs or a range of them.

## VLANs on the hypervisor

CHR does not control VLAN tagging outside the virtual machine. It processes only the VLAN tags that
it receives from the virtual network adapter. On some hypervisors, configure the VLANs on the
hypervisor side before you use them in the CHR:

- VMware ESXi: enable promiscuous mode (see [CHR: VMware ESXi Installation](./docs/getting-started/installation-and-upgrade/install/chr-installation/esxi/)).
- Hyper-V: Microsoft documentation,
  [Configure virtual local area networks for Hyper-V](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/deploy/configure-virtual-local-area-networks-for-hyper-v),
  and for a VLAN trunk to the virtual machine,
  [Set-VMNetworkAdapterVlan](https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmnetworkadaptervlan?view=windowsserver2025-ps).

## VMware Tools and guest agents

CHR does not support VMware Tools or any guest agent integration.
Guest-level automation, for example running scripts inside the CHR through VMware Tools, VIX or
the vSphere APIs, is not available. The hypervisor can use only its basic functions on the CHR,
such as power management and resource allocation.
