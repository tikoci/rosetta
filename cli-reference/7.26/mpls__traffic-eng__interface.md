# interface

> Interfaces where RSVP-TE runs, with the bandwidth that tunnels can reserve and the TE metric. OSPF floods both in the TE area. See Traffic engineering.

-----------

## mpls/traffic-eng/interface 
**Conditions:** !smips
**Type:** Directory

Interfaces where RSVP-TE runs, with the bandwidth that tunnels can reserve and the TE metric. OSPF floods both in the TE area. See [Traffic engineering](./docs/user-guides/routing-and-networking-protocols/mpls/traffic-eng/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">Disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Interface the entry applies to.</ArgTableRow>
<ArgTableRow arg="bandwidth" typ="num" unset="1">Bandwidth that TE tunnels can reserve on the interface, in bits per second.</ArgTableRow>
<ArgTableRow arg="k-factor" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="resource-class" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="refresh-time" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="use-udp" typ="bool" unset="1"></ArgTableRow>
<ArgTableRow arg="blockade-k-factor" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="te-metric" typ="num" unset="1">TE metric of the link in the direction of this router, flooded by OSPF and used by CSPF. If not set, the link has TE metric 1, also when its OSPF cost is higher.</ArgTableRow>
<ArgTableRow arg="igp-flood-period" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="up-flood-thresholds" typ="multi { array-id, up-flood-threshold: num [0 .. 100]
 }" unset="1"></ArgTableRow>
<ArgTableRow arg="down-flood-thresholds" typ="multi { array-id, down-flood-threshold: num [0 .. 100]
 }" unset="1"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="remaining-bw" typ="num">Bandwidth that is not reserved by tunnels.</ArgTableRow>
<ArgTableRow arg="remaining-bw-prios" typ="multi { array-id, remaining-bw-prio: num
 }"></ArgTableRow>
<ArgTableRow arg="lih" typ="num"></ArgTableRow>
<ArgTableRow arg="local-address-ip" typ="address (flags=46)"></ArgTableRow>
<ArgTableRow arg="local-address-ip6" typ="address (flags=46)"></ArgTableRow>
</ArgTable>
