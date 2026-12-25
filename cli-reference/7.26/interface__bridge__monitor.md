# monitor

> RouterOS command reference for /interface/bridge/monitor.

-----------

## interface/bridge/monitor 
**Type:** Command

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="enum (disabled | disabled | enabled | enabled)">Shows whether the bridge interface is enabled or disabled.</ArgTableRow>
<ArgTableRow arg="current-mac-address" typ="macAddr">The current MAC address of the bridge.</ArgTableRow>
<ArgTableRow arg="bridge-id" typ="composite { prio: num
, mac: macAddr
 }">The local bridge identifier, in the form bridge-priority.bridge-MAC-address. On an MLAG peer, it shows the bridge identifier of the primary MLAG node.</ArgTableRow>
<ArgTableRow arg="root-bridge" typ="bool">Shows whether the bridge is the root bridge of the spanning tree.</ArgTableRow>
<ArgTableRow arg="root-bridge-id" typ="composite { prio: num
, mac: macAddr
 }">The root bridge identifier, in the form bridge-priority.bridge-MAC-address.</ArgTableRow>
<ArgTableRow arg="regional-root-bridge-id" typ="composite { prio: num
, mac: macAddr
 }">The regional root bridge identifier of the CIST inside the MSTP region (MSTI0), in the form bridge-priority.bridge-MAC-address. Only applies when MSTP is enabled.</ArgTableRow>
<ArgTableRow arg="root-path-cost" typ="num">The total cost of the path to the root bridge. With MSTP, the external path cost to the CIST root bridge, which is 0 when the CIST root bridge is in the same region.</ArgTableRow>
<ArgTableRow arg="root-port" typ="iface_enum { none:0 }">The port to which the root bridge is connected.</ArgTableRow>
<ArgTableRow arg="port-count" typ="num">The number of bridge ports.</ArgTableRow>
<ArgTableRow arg="designated-port-count" typ="num">The number of designated bridge ports.</ArgTableRow>
<ArgTableRow arg="topology-changes" typ="num">The topology change counter for the CIST.</ArgTableRow>
<ArgTableRow arg="last-topology-change" typ="time">The time since the last topology change.</ArgTableRow>
<ArgTableRow arg="max-age" typ="num">The Max Age timer currently in use, learned from the root bridge, or the locally configured `max-message-age` when the bridge is the root.</ArgTableRow>
<ArgTableRow arg="hello-time" typ="num">The Hello timer currently in use.</ArgTableRow>
<ArgTableRow arg="forward-delay" typ="num">The Forward Delay timer currently in use, learned from the root bridge, or the locally configured `forward-delay` when the bridge is the root.</ArgTableRow>
<ArgTableRow arg="mst-config-digest" typ="string">The computed hash of the VLAN mappings to MST instance IDs.</ArgTableRow>
<ArgTableRow arg="fast-forward" typ="bool">Shows whether bridge fast forward is active.</ArgTableRow>
<ArgTableRow arg="multicast-router" typ="bool">Shows whether a multicast router is detected on the bridge interface. This value appears only when `igmp-snooping` is enabled.</ArgTableRow>
<ArgTableRow arg="igmp-querier" typ="composite { interface: iface_enum { none:0 }
, ip-address: ipAddr
 }">Shows the bridge port and source IPv4 address of the detected IGMP querier. Only an external IGMP querier is shown, the local bridge IGMP querier (including IGMP proxy and PIM) is not displayed. This value appears only when `igmp-snooping` is enabled.</ArgTableRow>
<ArgTableRow arg="mld-querier" typ="composite { interface: iface_enum { none:0 }
, ipv6-address: ip6Addr
 }">Shows the bridge port and source IPv6 address of the detected MLD querier. Only an external MLD querier is shown, the local bridge MLD querier is not displayed. This value appears only when `igmp-snooping` is enabled and the bridge has an active IPv6 address.</ArgTableRow>
<ArgTableRow arg="declared-vlan-ids" typ="multi { vlan-range: range
 }">The VLAN IDs declared on the bridge interface with the Multiple VLAN Registration Protocol (MVRP).</ArgTableRow>
<ArgTableRow arg="registered-vlan-ids" typ="multi { vlan-range: range
 }">The VLAN IDs registered on the bridge interface with the Multiple VLAN Registration Protocol (MVRP).</ArgTableRow>
<ArgTableRow arg="mlag-state" typ="string">Shows the MLAG connection state: `connected` when ICCP is established, `connecting` while the peers establish or re-establish the connection, or an error such as `peer port not running` when the configured peer port is unavailable.</ArgTableRow>
<ArgTableRow arg="mlag-active-role" typ="enum (primary | secondary)">The peer with the lowest `mlag-priority` acts as the primary device. If the priorities are the same, the peer with the lowest bridge MAC address becomes the primary. Both peers use the bridge identifier of the primary in (R/M)STP BPDUs and the LACP system ID of the primary for dual-connected bonds. The role is shown after a successful MLAG connection.</ArgTableRow>
</ArgTable>
