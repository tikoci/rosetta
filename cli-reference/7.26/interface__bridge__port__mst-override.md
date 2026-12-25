# mst-override

> Port priority and path cost of bridge ports per MST instance, which select the path of each VLAN group inside an MSTP region. You can add an entry only when the bridge runs MSTP. See Spanning Tree Protocol.

-----------

## interface/bridge/port/mst-override 
**Type:** Directory

Port priority and path cost of bridge ports per MST instance, which select the path of each VLAN group inside an MSTP region. You can add an entry only when the bridge runs MSTP. See [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol.md#mst-override).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">Dynamic entry. RouterOS adds an entry for each bridge port and MST instance. A configured entry for the same port and instance replaces it.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Bridge port the entry applies to.</ArgTableRow>
<ArgTableRow arg="identifier" typ="num" mandatory="1">MST instance identifier, as in `/interface/bridge/msti`.</ArgTableRow>
<ArgTableRow arg="priority" typ="enum (0x00 | 0x10 | 0x20 | 0x30 | 0x40 | 0x50 | 0x60 | 0x70 | 0x80 | 0x90 | 0xa0 | 0xb0 | 0xc0 | 0xd0 | 0xe0 | 0xf0) { 0x00:0x00, 0x10:0x10, 0x20:0x20, 0x30:0x30, 0x40:0x40, 0x50:0x50, 0x60:0x60, 0x70:0x70, 0x80:0x80, 0x90:0x90, 0xa0:0xa0, 0xb0:0xb0, 0xc0:0xc0, 0xd0:0xd0, 0xe0:0xe0, 0xf0:0xf0 }">Port priority for the MST instance, in steps of 16 (`0x10`). Set it on ports of the regional root bridge, which face away from it: downstream bridges prefer the port with the lower priority. Default: 0x80.</ArgTableRow>
<ArgTableRow arg="internal-path-cost" typ="num">Path cost of the port for the MST instance. Set it on ports that face towards the regional root bridge: a lower path cost is preferred. Without a value, the port uses its automatic path cost from the interface speed and the bridge `port-cost-mode`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="debug-info" typ="string"></ArgTableRow>
</ArgTable>
