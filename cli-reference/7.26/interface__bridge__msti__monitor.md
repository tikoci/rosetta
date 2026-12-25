# monitor

> Shows the state of an MST instance: its regional root bridge and the root port of the instance on this bridge. See Spanning Tree Protocol.

-----------

## interface/bridge/msti/monitor 
**Type:** Command

Shows the state of an MST instance: its regional root bridge and the root port of the instance on this bridge. See [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol.md#check-the-mstp-status).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="enum (disabled | disabled | enabled | enabled)">Shows whether the bridge interface is enabled or disabled.</ArgTableRow>
<ArgTableRow arg="identifier" typ="num">MST instance identifier.</ArgTableRow>
<ArgTableRow arg="current-mac-address" typ="macAddr">The current MAC address of the bridge.</ArgTableRow>
<ArgTableRow arg="bridge-id" typ="composite { prio: num
, mac: macAddr
 }">Bridge ID of this bridge for the instance: the instance priority and the bridge MAC address.</ArgTableRow>
<ArgTableRow arg="root-bridge" typ="bool">Whether this bridge is the regional root bridge of the instance.</ArgTableRow>
<ArgTableRow arg="regional-root-bridge-id" typ="composite { prio: num
, mac: macAddr
 }">Bridge ID of the regional root bridge of the instance: its instance priority with the instance identifier added, and its MAC address.</ArgTableRow>
<ArgTableRow arg="root-path-cost" typ="num"></ArgTableRow>
<ArgTableRow arg="root-port" typ="iface_enum { none:0 }">Port towards the regional root bridge for this instance. `none` on the regional root bridge.</ArgTableRow>
<ArgTableRow arg="port-count" typ="num">The number of bridge ports.</ArgTableRow>
<ArgTableRow arg="designated-port-count" typ="num">The number of designated ports for this instance.</ArgTableRow>
<ArgTableRow arg="topology-changes" typ="num">Topology change counter for the instance.</ArgTableRow>
<ArgTableRow arg="last-topology-change" typ="time">Time since the last topology change of the instance.</ArgTableRow>
</ArgTable>
