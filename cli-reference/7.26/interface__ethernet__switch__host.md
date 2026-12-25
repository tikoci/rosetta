# host

> Static entries of the switch chip host table (MAC address to port mapping), with actions for matching frames. The menu exists on switch chips with their own host table, not on Marvell Prestera switch chips, which use...

-----------

## interface/ethernet/switch/host 
**Syscap:** rbswitch and oldswitch
**Type:** Directory

Static entries of the switch chip host table (MAC address to port mapping), with actions for matching frames. The menu exists on switch chips with their own host table, not on Marvell Prestera switch chips, which use the bridge host table (`/interface/bridge/host`). See the host table section of [Switch chip features](./docs/bridging-and-switching/switch-chip-features/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="D" typ="dynamic">Dynamic: an entry learned by the switch chip, or a static entry of the bridge host table.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">Invalid: the entry is not used by the switch chip.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="switch" typ="enum" mandatory="1">Name of the switch to which the MAC address is going to be assigned.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">Host's MAC address.</ArgTableRow>
<ArgTableRow arg="ports" typ="multi { array-id, port: alt { port: enum
, trunk: iface_enum
 }
 }" mandatory="1">Name of the interface. A static MAC address can be mapped to more than one port, including the switch CPU port.</ArgTableRow>
<ArgTableRow arg="copy-to-cpu" typ="bool">Whether to send a frame copy to the switch CPU port from a frame with a matching MAC destination address. Default: `no`.</ArgTableRow>
<ArgTableRow arg="redirect-to-cpu" typ="bool">Whether to redirect a frame to the switch CPU port from a frame with a matching MAC destination address. Default: `no`.</ArgTableRow>
<ArgTableRow arg="drop" typ="bool">Whether to drop a frame with a matching MAC source address received on a certain port. Default: `no`.</ArgTableRow>
<ArgTableRow arg="mirror" typ="bool">Whether to send a frame copy to the `mirror-target` port from a frame with a matching MAC destination address. Default: `no`.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">VLAN ID for the statically added MAC address entry. Range: 0..4095.</ArgTableRow>
<ArgTableRow arg="share-vlan-learned" typ="bool">Whether the static host MAC address lookup is used with shared VLAN learning (SVL) or independent VLAN learning (IVL). SVL is used for VLAN entries that do not support IVL or have IVL disabled (`independent-learning=no` in `/interface/ethernet/switch/vlan`). Default: `no`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="timeout" typ="time">Time left until a dynamic entry is removed from the host table. Dynamic entries time out about 5 minutes after the switch last received a frame from that MAC address.</ArgTableRow>
</ArgTable>
