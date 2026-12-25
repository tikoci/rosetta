# Loop Protect

> Loop protect detects Layer 2 loops by sending loop protect packets and disables an interface that receives a packet sent by the router itself. It works on Ethernet, VLAN, EoIP, VXLAN and MACVLAN interfaces, bridged...

# Loop Protect

Loop protect prevents Layer 2 loops. An interface with loop protect enabled sends loop protect packets, and when an interface with loop protect enabled receives a loop protect packet that the router itself sent, loop protect disables the receiving interface. To detect this, it compares the source MAC address of the received packet with the MAC addresses of the router's interfaces that have loop protect enabled. When the interface is disabled, the router writes a warning to the log and adds a comment to the interface. You can use loop protect on bridged interfaces and on Ethernet interfaces that are set for switching in the switch chip of a RouterBOARD.

Loop protect works on Ethernet, VLAN, EoIP, VXLAN and MACVLAN interfaces, and the `loop-protect` parameter is also available on EoIPv6 and PWR-LINE interfaces. Its packets are broadcast frames with EtherType `0x9003`. On a switch chip that supports ACL rules, loop protect on an Ethernet interface adds a dynamic ACL rule that redirects loop protect packets to the CPU.

Enable loop protect on untrusted access ports, where the connected end devices can create a loop. Examples are unmanaged switches and hosts that bridge their Ethernet and Wi-Fi interfaces. These devices usually do not run STP, so the bridge cannot detect the loop.

:::warning
Loop protect also works on interfaces that are added to a bridge, but on bridges you should use [(R/M)STP](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/) rather than loop protect. (R/M)STP works with most switches, and STP variants provide many more options to fine-tune the network.
:::

## Enable loop protect on access ports

In this example, `ether6` to `ether9` are access ports in offices, where users can connect unmanaged switches. Enable loop protect on them:

```ros
/interface/ethernet
set ether6,ether7,ether8,ether9 loop-protect=on
```

Each port sends a loop protect packet every 5 seconds (`loop-protect-send-interval`). When a loop returns the packet of one port to another port with loop protect enabled, the receiving port is disabled for 5 minutes (`loop-protect-disable-time`). The log shows which port received the packet and which port sent it:

```text
 2026-12-18 09:27:52 interface,warning ether7 received loop protect packet originated from EE:35:3D:79:8E:75 (ether6)
```

The disabled port is no longer running, its `loop-protect-status` is `disabled`, and it has a comment with the time of the event and the same text as the log line. Only an interface with loop protect enabled listens for loop protect packets, so enable it on all ports where a loop can return.

## How it behaves

- `loop-protect=default` works as `off`.
- `loop-protect-status` is `on` when the interface sends and listens for loop protect packets, `off` when loop protect is off, and `disabled` when the interface received a loop protect packet and is disabled.
- When `loop-protect-disable-time` expires, the interface is enabled again. If the loop still exists, the next loop protect packet disables it again. With `loop-protect-disable-time=0`, the interface stays disabled.
- A change to the loop protect settings of an interface resets loop protection on it, which also enables a disabled interface.
- When loop protect disables a VLAN interface, the interface the VLAN runs on stays enabled.

The loop protect settings are described in the CLI reference of each interface menu, for example [`/interface/ethernet`](./docs/cli-reference/interface/ethernet/).
