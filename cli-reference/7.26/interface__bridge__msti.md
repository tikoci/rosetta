# msti

> MST instances of a bridge that runs MSTP. Each instance groups VLAN IDs, so that each VLAN group inside an MSTP region can have its own regional root bridge and its own path. See Spanning Tree Protocol for how MSTP...

-----------

## interface/bridge/msti 
**Type:** Directory

MST instances of a bridge that runs MSTP. Each instance groups VLAN IDs, so that each VLAN group inside an MSTP region can have its own regional root bridge and its own path. See [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol.md#mst-instances) for how MSTP uses them.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">Dynamic entry. RouterOS adds the MSTI0 entry (identifier 0) for each MSTP bridge, with the bridge priority and all VLAN IDs that no other instance maps.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="identifier" typ="num" mandatory="1">MST instance identifier, from 1 to 31. The identifier matters only inside an MSTP region: other regions can map the same identifier to other VLANs.</ArgTableRow>
<ArgTableRow arg="bridge" typ="iface_enum" mandatory="1">Bridge the MST instance belongs to.</ArgTableRow>
<ArgTableRow arg="priority" typ="alt { priority: enum (0x0000 | 0x1000 | 0x2000 | 0x3000 | 0x4000 | 0x5000 | 0x6000 | 0x7000 | 0x8000 | 0x9000 | 0xa000 | 0xb000 | 0xc000 | 0xd000 | 0xe000 | 0xf000) { 0x0000:0x0000, 0x1000:0x1000, 0x2000:0x2000, 0x3000:0x3000, 0x4000:0x4000, 0x5000:0x5000, 0x6000:0x6000, 0x7000:0x7000, 0x8000:0x8000, 0x9000:0x9000, 0xa000:0xa000, 0xb000:0xb000, 0xc000:0xc000, 0xd000:0xd000, 0xe000:0xe000, 0xf000:0xf000 }
, priority: num [0 .. 65535]
 }">MST instance priority, which elects the regional root bridge for the VLAN group of the instance inside an MSTP region. Only values in steps of 4096 (`0x1000`) are accepted: `0x0000`, `0x1000`, `0x2000` ... `0xf000`, or their decimal equivalents. The regional root bridge ID shows the priority with the instance identifier added, for example `0x1002` for priority `0x1000` and identifier 2. Default: 0x8000.</ArgTableRow>
<ArgTableRow arg="vlan-mapping" typ="multi { vlan-range: range [1 .. 4094]
 }" mandatory="1">VLAN IDs of the MST instance. Accepts VLAN ranges and comma-separated values, for example `vlan-mapping=100-115,120`. A VLAN ID can belong to only one instance. VLAN IDs that no instance maps belong to MSTI0. The VLAN mappings, region name and region revision must match on all bridges of an MSTP region.</ArgTableRow>
</ArgTable>
