# Wireless Station Modes

> The station modes of RouterOS wireless interfaces and how each one handles layer 2 addresses: station, station-wds, station-pseudobridge, station-pseudobridge-clone and station-bridge, the 802.11 limits for bridging,...

# Wireless Station Modes

## Overview

A wireless interface in any of the *station* modes searches for a matching access point (AP) and connects to it. The connection between the station and the AP behaves differently in each *station* mode, so choose the mode for the application and the equipment. This page describes the differences between the *station* modes.

The main difference between the *station* modes is how they process and forward layer 2 addresses across the wireless link. This decides whether the wireless link can be part of a bridged layer 2 network.

If the wireless link does not need layer 2 bridging, as in a routed or MPLS switched network, use `mode=station`. It is the most efficient mode.

Which *station* modes are available depends on the `wireless-protocol` of the wireless network and on the installed package ([`wireless` or `wifi-qcom`](./docs/wireless/#which-section-is-for-my-device)). The applicability matrix shows which modes each protocol supports. A station can connect to an AP even if its mode is not supported for the protocol, but such a connection does not bridge layer 2 traffic as expected.

## 802.11 limitations for L2 bridging

Historically 802.11 AP devices were supposed to be able to bridge frames between a wired network segment and wireless, but a station device was not supposed to do L2 bridging.

Consider the following network:

```text
[X]---[AP]-(     )-[STA]---[Y]
```

where X-to-AP and STA-to-Y are ethernet links, but AP-to-STA is connected wirelessly. According to 802.11, the AP can transparently bridge traffic between X and STA, but it is not possible to bridge traffic between the AP and Y, or X and Y.

The 802.11 standard specifies that frames between a station and an AP device must be transmitted in a so-called *3 address* frame format, meaning that the header of the frame contains 3 MAC addresses. The frame transmitted from AP to station has the following addresses:

- Destination address - address of station device, also radio receiver address;
- Radio transmitter address - address of AP;
- Source address - address of originator of particular frame.

A frame transmitted from a station to an AP has the following addresses:

- radio receiver address - address of AP;
- source address - address of station device, also radio transmitter address;
- destination address.

Considering that every frame must include radio transmitter and receiver addresses, it is clear that *3 address* frame format is not suitable for transparent L2 bridging over a station, because a station can not send a frame with a source address different from its address, such as a frame from Y, and at the same time the AP can not format a frame in a way that would include the address of Y.

802.11 includes an additional frame format, so-called *4 address* frame format, intended for "wireless distribution system" (WDS) - a system to interconnect APs wirelessly. In this format an additional address is added, producing a header that contains the following addresses:

- radio receiver address;
- radio transmitter address;
- destination address;
- source address.

This frame format includes all necessary information for transparent L2 bridging over a wireless link. Unluckily 802.11 does not specify how WDS connections should be established and managed, therefore any usage of *4 address* frame format (and WDS) is implementation specific.

Different *station* modes attempt to solve shortcomings of the standard station mode to provide support for L2 bridging.

## Applicability matrix

The matrix shows the *station* modes available for each wireless protocol and package. The 802.11 protocol has two kinds of columns: **802.11** is the availability of the mode in a "pure" 802.11 network (when connecting to an AP of any vendor), and **ROS 802.11** is the availability of the mode when connecting to a RouterOS AP that implements the proprietary extensions the mode needs.

|  | 802.11 | ROS 802.11 `wireless` | nstreme `wireless` | nv2 `wireless` | ROS 802.11 `wifi-qcom` |
| :-- | :-- | :-- | :-- | :-- |  :-- |
| **station** | V | V | V | V | V |
| **station-wds** |  | V | V | V | |
| **station-pseudobridge** | V | V | V |  | V |
| **station-pseudobridge-clone** | V | V | V |  | |
| **station-bridge** |  | V | V | V | V |

The `wifi-qcom` column is for a station and an AP that both use the `wifi` package. A station of the `wireless` package connects to an AP of the `wifi` package (`/interface/wifi`) in `station` and `station-pseudobridge` mode. The `wifi` AP does not accept it in `station-bridge` or `station-wds` mode.

## Mode *station*

This is the standard mode. It does not support layer 2 bridging on the station: a wireless interface in this mode does not work as expected in a bridge. It is the most efficient mode, so use it when the station does not need layer 2 bridging, as in a routed or MPLS switched network. All wireless protocols support this mode.

## Mode *station-wds*

This mode works only with RouterOS APs of the `wireless` package. When the station connects, the AP creates a separate WDS interface for it. This interface can be thought of as a point-to-point connection between the AP and the given station - whatever is sent out the WDS interface is delivered to the station (and only to the particular station) and whatever the station sends to the AP is received from the WDS interface (and not subject to forwarding between AP clients), preserving L2 addresses.

This mode is supported for all wireless protocols except when 802.11 protocol is used in connection to a non-RouterOS device. The mode uses *4 address* frame format when used with 802.11 protocol, for other protocols (such as nstreme or nv2), protocol internal means are used.

This mode is safe to use for L2 bridging and gives most administrative control on the AP by means of a separate WDS interface, for example, a bridge firewall or RSTP for loop detection and avoidance.

A station in station-wds mode cannot connect to a CAP controlled by CAPsMAN.

## Mode *station-pseudobridge*

From the wireless connection point of view, this mode is the same as standard station mode. It has limited support for L2 bridging by means of some services implemented in station:

- MAC address translation for IPv4 packets - the station maintains an IPv4-to-MAC mapping table and replaces the source MAC address with its own address when sending a frame to the AP (to be able to use the *3 address* frame format), and replaces the destination MAC address with the address from the mapping table for frames received from the AP. IPv4-to-MAC mappings are built also for VLAN encapsulated frames.
- Single MAC address translation for the rest of the protocols - the station learns the source MAC address from the first forwarded non-IPv4 frame and uses it as the default for reverse translation - this MAC address is used to replace the destination MAC address for frames received from the AP if IPv4-to-MAC mapping can not be performed (for a non-IPv4 frame or a missing mapping).

This mode is limited to complete L2 bridging of data to a single device connected to the station (by means of single MAC address translation) and some support for IPv4 frame bridging - bridging of non-IP protocols to more than one device will not work. Also MAC address translation limits access to the station device from the AP side to IPv4-based access - the rest of the protocols will be translated by single MAC address translation and will not be received by the station itself.

This mode is available for all protocols except nv2 and ***should be avoided when possible***. The usage of this mode can only be justified if the AP does not support a better mode for L2 bridging (for example, a non-RouterOS AP) or if only one end-user device must be connected to the network by means of a station device.

## Mode *station-pseudobridge-clone*

This mode is the same as *station-pseudobridge* mode, except that it connects to the AP using a "cloned" MAC address - that is either the address configured in the **station-bridge-clone-mac** parameter (if configured) or the source address of the first forwarded frame. This essentially appears on the AP as if an end-user device connected to the station connected to the AP.

## Mode *station-bridge*

This mode works only with RouterOS APs and provides transparent, protocol-independent layer 2 bridging on the station device. A RouterOS AP of the `wireless` package accepts clients in *station-bridge* mode when its `bridge-mode` parameter is enabled. `bridge-mode` is enabled by default. On both ends, put the wireless interface and the Ethernet port in a bridge. In this mode, the AP maintains a forwarding table with information on which MAC addresses are reachable over which station device.

This mode is MikroTik proprietary and cannot be used to connect to other brands of devices.

This mode is safe to use for L2 bridging and is the preferred mode unless there are specific reasons to use *station-wds* mode. A station in station-bridge mode cannot connect to a CAP controlled by CAPsMAN.
