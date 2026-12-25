# port

> Interfaces that belong to a mesh interface. See HWMP+ mesh.

-----------

## interface/mesh/port 
**Type:** Directory

Interfaces that belong to a mesh interface. See [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Interface name, which is to be included in a mesh.</ArgTableRow>
<ArgTableRow arg="mesh" typ="iface_enum" mandatory="1">Mesh interface this port belongs to.</ArgTableRow>
<ArgTableRow arg="path-cost" typ="num">Path cost to the interface, used by routing protocol to determine the 'best' path. Default: `10`.</ArgTableRow>
<ArgTableRow arg="hello-interval" typ="time">The maximum interval between sending out HWMP+ Hello messages. Used only for Ethernet type ports. Default: `10s`.</ArgTableRow>
<ArgTableRow arg="port-type" typ="enum (auto | WDS | wireless | ethernet) { auto:0, WDS:1, wireless:2, ethernet:3 }">
Port type to use
- `auto` (default) - Port type is determined automatically based on the underlying interface's type.
- `WDS` - A Wireless Distribution System interface. Remote MAC address is learned from wireless connection data.
- `ethernet` - Remote MAC addresses are learned either from HWMP+ Hello messages or from source MAC addresses in received or forwarded traffic.
- `wireless` - Remote MAC addresses are learned from wireless connection data.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="active-port-type" typ="enum (wireless | WDS | ethernet-mesh | ethernet-bridge | ethernet-mixed) { wireless:1, WDS:2, ethernet-mesh:3, ethernet-bridge:4, ethernet-mixed:5 }">Port type and state actually used.</ArgTableRow>
<ArgTableRow arg="dr-address" typ="macAddr"></ArgTableRow>
</ArgTable>
