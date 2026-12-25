# monitor

> Shows the role and state of a bridge port for one MST instance. See Spanning Tree Protocol.

-----------

## interface/bridge/port/mst-override/monitor 
**Type:** Command

Shows the role and state of a bridge port for one MST instance. See [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol.md#check-the-mstp-status).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="port" typ="iface_enum">Bridge port of the entry.</ArgTableRow>
<ArgTableRow arg="status" typ="enum (inactive | in-bridge | in-bridge | disabled)">
Current port state.

- `in-bridge` - the port is enabled and in the bridge
- `inactive` - the port is disabled or not running
- `disabled` - the port is administratively disabled
</ArgTableRow>

<ArgTableRow arg="identifier" typ="num">MST instance identifier.</ArgTableRow>
<ArgTableRow arg="port-id" typ="composite { priority: num
, number: num
 }">Port identifier used by STP, shown as `priority.number`, for example `0x80.2`: the port priority and the port number.</ArgTableRow>
<ArgTableRow arg="role" typ="enum (disabled-port | root-port | designated-port | alternate-port | backup-port | master-port) { disabled-port:0, root-port:1, designated-port:2, alternate-port:3, backup-port:4, master-port:5 }">
Port role for the MST instance.

- `disabled-port` - the port is disabled or inactive
- `root-port` - the port has the lowest cost path to the regional root bridge of the instance
- `designated-port` - the port faces away from the regional root bridge and forwards traffic to downstream devices
- `alternate-port` - the port faces the regional root bridge but is not forwarding, it is a backup path
- `backup-port` - the port backs up another designated port on the same segment
- `master-port` - on the bridge of a region that connects towards the CIST root bridge, the boundary port that leads out of the region
</ArgTableRow>

<ArgTableRow arg="learning" typ="bool">Whether the port can learn MAC addresses, which depends on the `learn` setting and the current STP state.</ArgTableRow>
<ArgTableRow arg="forwarding" typ="bool">Whether the port is forwarding, that is, not blocked by (R/M)STP.</ArgTableRow>
<ArgTableRow arg="internal-root-path-cost" typ="num">Total internal cost of the path from this port to the regional root bridge of the MST instance.</ArgTableRow>
<ArgTableRow arg="designated-bridge-id" typ="composite { number: num
, address: macAddr
 }">Designated bridge identifier taken from the port priority vector, shown as `priority.MAC address`.</ArgTableRow>
<ArgTableRow arg="designated-cost" typ="num">Designated root path cost taken from the port priority vector.</ArgTableRow>
<ArgTableRow arg="designated-internal-cost" typ="num">Designated internal root path cost taken from the port priority vector, for MSTP.</ArgTableRow>
<ArgTableRow arg="designated-port-id" typ="composite { priority: num
, number: num
 }">Designated port identifier taken from the port priority vector, shown as `priority.number`.</ArgTableRow>
<ArgTableRow arg="designated-remaining-hops" typ="num">Number of hops the BPDU can still traverse before it reaches its destination, for MSTP.</ArgTableRow>
<ArgTableRow arg="tx-rx-bpdu" typ="composite { tx: num
, rx: num
 }">Number of BPDUs sent and received by the port.</ArgTableRow>
<ArgTableRow arg="discard-transitions" typ="num">Number of times the port entered the discarding state.</ArgTableRow>
<ArgTableRow arg="forward-transitions" typ="num">Number of times the port entered the forwarding state.</ArgTableRow>
<ArgTableRow arg="tx-rx-tc" typ="composite { tx: num
, rx: num
 }">Number of topology change messages sent and received by the port.</ArgTableRow>
<ArgTableRow arg="topology-changes" typ="num">Topology change counter for the port.</ArgTableRow>
<ArgTableRow arg="last-topology-change" typ="time">Time elapsed since the last topology change on the port.</ArgTableRow>
</ArgTable>
