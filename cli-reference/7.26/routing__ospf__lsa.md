# lsa

> RouterOS directory reference for /routing/ospf/lsa.

-----------

## routing/ospf/lsa 
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="S" typ="self-originated">Whether the LSA originated from the router itself.</ArgTableRow>
<ArgTableRow arg="F" typ="flushing">flushing</ArgTableRow>
<ArgTableRow arg="W" typ="wraparound">wraparound</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">The OSPF instance this LSA belongs to.</ArgTableRow>
<ArgTableRow arg="area" typ="enum">The area this LSA belongs to.</ArgTableRow>
<ArgTableRow arg="link" typ="address (flags=4i)">For OSPFv3 link LSAs, the interface the LSA belongs to.</ArgTableRow>
<ArgTableRow arg="link-instance-id" typ="num"></ArgTableRow>
<ArgTableRow arg="type" typ="string">
The LSA type.
- `router` - Router LSA (type 1).
- `network` - Network LSA (type 2).
- `inter-area-prefix` - Inter-area prefix (summary) LSA (type 3).
- `inter-area-router` - Inter-area router (ASBR summary) LSA (type 4).
- `external` - AS-external LSA (type 5).
- `nssa` - NSSA external LSA (type 7).
- `opaque-area` - Area-scope opaque LSA, for example the MPLS traffic engineering router address (see `mpls-te-address`).
- `intra-area-prefix` - OSPFv3 intra-area prefix LSA.
- `link` - OSPFv3 link LSA.
</ArgTableRow>
<ArgTableRow arg="originator" typ="ipAddr">An originator of the LSA record.</ArgTableRow>
<ArgTableRow arg="id" typ="ipAddr">LSA record ID</ArgTableRow>
<ArgTableRow arg="sequence" typ="num">Sequence number of this LSA instance. It starts at `0x80000001`, and the originator increments it each time it originates a new version of the LSA. Shown in hexadecimal.</ArgTableRow>
<ArgTableRow arg="age" typ="num">How long ago (in seconds) the last update occurred.</ArgTableRow>
<ArgTableRow arg="checksum" typ="num">Checksum of the LSA, shown in hexadecimal.</ArgTableRow>
<ArgTableRow arg="body" typ="string">The decoded content of the LSA.</ArgTableRow>
</ArgTable>
