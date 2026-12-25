# fdb

> Forwarding database of a mesh interface: where each MAC address is reachable. See HWMP+ mesh.

-----------

## interface/mesh/fdb 
**Type:** Directory

Forwarding database of a mesh interface: where each MAC address is reachable. See [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="active">active</ArgTableRow>
<ArgTableRow arg="R" typ="root">root</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="mesh" typ="iface_enum">The mesh interface this FDB entry belongs to.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (local | outsider | direct | mesh | neighbor | larval | unknown) { local:1, outsider:2, direct:3, mesh:4, neighbor:5, larval:6, unknown:7 }">
Type of this FDB entry
- `local` - MAC address belongs to the local router itself.
- `outsider` - MAC address belongs to a device external to the mesh network.
- `direct` - MAC address belongs to a wireless client on an interface that is in the mesh network.
- `mesh` - MAC address belongs to a device reachable over the mesh network; it can be either internal or external to the mesh network.
- `neighbor` - MAC address belongs to a mesh router that is a direct neighbor to this router.
- `larval` - MAC address belongs to an unknown device that is reachable over the mesh network.
- `unknown` - MAC address belongs to an unknown device.
</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address corresponding to this FDB entry.</ArgTableRow>
<ArgTableRow arg="on-interface" typ="iface_enum">Mesh port used for traffic forwarding, kind of a next-hop value.</ArgTableRow>
<ArgTableRow arg="lifetime" typ="time">Time remaining to live if this entry is not used for traffic forwarding.</ArgTableRow>
<ArgTableRow arg="age" typ="time">Age of this FDB entry.</ArgTableRow>
<ArgTableRow arg="metric" typ="num">A metric value used by the routing protocol to determine the 'best' path.</ArgTableRow>
<ArgTableRow arg="seq-number" typ="num">Sequence number used in the routing protocol to avoid loops.</ArgTableRow>
</ArgTable>
