# mdb

> RouterOS directory reference for /interface/bridge/mdb.

-----------

## interface/bridge/mdb 
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">invalid</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="group" typ="address (flags=46m)" mandatory="1">The IPv4, IPv6 or MAC multicast address of the entry. Static entries for the link-local multicast groups 224.0.0.0/24 and ff02::1 cannot be created, because these packets are always flooded on all ports and VLANs.</ArgTableRow>
<ArgTableRow arg="interface" typ="multi { array-id, interface: iface_enum
 }" mandatory="1">The bridge ports to which the multicast group is forwarded.</ArgTableRow>
<ArgTableRow arg="bridge" typ="iface_enum" mandatory="1">The bridge interface to which the MDB entry is assigned.</ArgTableRow>
<ArgTableRow arg="vid" typ="num">The VLAN ID on which the MDB entry is created. This property only applies when `vlan-filtering` is enabled. When the VLAN ID is not specified, the entry works in shared-VLAN mode and applies to all defined VLAN IDs for the particular ports.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="on-interface" typ="multi { array-id, interface: iface_enum
 }">The bridge ports that are subscribed to the multicast group.</ArgTableRow>
</ArgTable>
