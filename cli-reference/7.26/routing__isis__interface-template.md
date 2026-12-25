# interface-template

> Interface templates add interfaces to an IS-IS instance and set the link type, levels and per-level timers and metrics. Each matching interface appears in /routing/isis/interface. See IS-IS.

-----------

## routing/isis/interface-template 
**Type:** Directory

Interface templates add interfaces to an IS-IS instance and set the link type, levels and per-level timers and metrics. Each matching interface appears in [`/routing/isis/interface`](./docs/cli-reference/routing/isis/interface/). See [IS-IS](./docs/user-guides/routing-and-networking-protocols/unicast/is-is/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">Instance the interfaces join.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" unset="1">Interfaces the template applies to. Several interfaces are separated by commas, for example `lo,bridge`.</ArgTableRow>
<ArgTableRow arg="levels" typ="ubit (l1, l2)">Levels that run on the interfaces: `l1`, `l2` or `l1,l2`. Required: a template without it is refused with `levels must be configured`. An adjacency forms only at a level both ends run.</ArgTableRow>
<ArgTableRow arg="ptp" typ="switch" unset="1">Point-to-point link: no DIS election and no pseudonode LSP. Both ends need the same link type. Without it, the interface is a broadcast link. Switch: write `ptp` to turn it on and `!ptp` to turn it off.</ArgTableRow>
<ArgTableRow arg="passive" typ="switch" unset="1">Advertise the prefixes of the interfaces without sending Hellos or forming adjacencies. Use it for loopbacks and LANs without IS-IS routers. Switch: write `passive` to turn it on and `!passive` to turn it off.</ArgTableRow>
<ArgTableRow arg="ptp.hello-interval" typ="num" unset="1">Interval between Hellos on a point-to-point link, in seconds. Default: 3.</ArgTableRow>
<ArgTableRow arg="ptp.hello-multiplier" typ="num" unset="1">Hold time announced in the Hellos, as a multiple of the Hello interval. Default: 10 (30 seconds).</ArgTableRow>
<ArgTableRow arg="ptp.hello-3way" typ="switch" unset="1">Use the three-way handshake of RFC 5303 on a point-to-point link. With it on at both ends, `/routing/isis/interface` shows `3way-state=up`. Default: off. Switch: write `ptp.hello-3way` to turn it on and `!ptp.hello-3way` to turn it off.</ArgTableRow>
<ArgTableRow arg="ptp.l1.csnp-interval" typ="num" unset="1">Interval for complete sequence number PDUs (CSNP) at Level 1 on a point-to-point link. When not set, the link sends CSNPs only when the adjacency comes up.</ArgTableRow>
<ArgTableRow arg="ptp.l1.psnp-interval" typ="num" unset="1">Interval for partial sequence number PDUs (PSNP) at Level 1 on a point-to-point link, in seconds. Default: 2.</ArgTableRow>
<ArgTableRow arg="ptp.l1.metric" typ="num" unset="1">Level 1 metric of a point-to-point link. Default: 20.</ArgTableRow>
<ArgTableRow arg="ptp.l2.csnp-interval" typ="num" unset="1">Interval for complete sequence number PDUs (CSNP) at Level 2 on a point-to-point link. When not set, the link sends CSNPs only when the adjacency comes up.</ArgTableRow>
<ArgTableRow arg="ptp.l2.psnp-interval" typ="num" unset="1">Interval for partial sequence number PDUs (PSNP) at Level 2 on a point-to-point link, in seconds. Default: 2.</ArgTableRow>
<ArgTableRow arg="ptp.l2.metric" typ="num" unset="1">Level 2 metric of a point-to-point link. Default: 20.</ArgTableRow>
<ArgTableRow arg="bcast.l1.hello-interval" typ="num" unset="1">Interval between Level 1 Hellos on a broadcast link, in seconds. Default: 3.</ArgTableRow>
<ArgTableRow arg="bcast.l1.hello-interval-dr" typ="num" unset="1">Interval between Level 1 Hellos when this router is the DIS of the link, in seconds. Default: 1.</ArgTableRow>
<ArgTableRow arg="bcast.l1.hello-multiplier" typ="num" unset="1">Level 1 hold time announced in the Hellos, as a multiple of the Hello interval. Default: 10.</ArgTableRow>
<ArgTableRow arg="bcast.l1.priority" typ="num" unset="1">Level 1 DIS priority. The interface with the highest priority on the link becomes the DIS. Default: 64.</ArgTableRow>
<ArgTableRow arg="bcast.l1.csnp-interval" typ="num" unset="1">Interval for complete sequence number PDUs (CSNP), which the Level 1 DIS sends, in seconds. Default: 10.</ArgTableRow>
<ArgTableRow arg="bcast.l1.psnp-interval" typ="num" unset="1">Interval for Level 1 partial sequence number PDUs (PSNP) on a broadcast link, in seconds. Default: 2.</ArgTableRow>
<ArgTableRow arg="bcast.l1.metric" typ="num" unset="1">Level 1 metric of a broadcast link. Default: 20.</ArgTableRow>
<ArgTableRow arg="bcast.l2.hello-interval" typ="num" unset="1">Interval between Level 2 Hellos on a broadcast link, in seconds. Default: 3.</ArgTableRow>
<ArgTableRow arg="bcast.l2.hello-interval-dr" typ="num" unset="1">Interval between Level 2 Hellos when this router is the DIS of the link, in seconds. Default: 1.</ArgTableRow>
<ArgTableRow arg="bcast.l2.hello-multiplier" typ="num" unset="1">Level 2 hold time announced in the Hellos, as a multiple of the Hello interval. Default: 10.</ArgTableRow>
<ArgTableRow arg="bcast.l2.priority" typ="num" unset="1">Level 2 DIS priority. The interface with the highest priority on the link becomes the DIS. Default: 64.</ArgTableRow>
<ArgTableRow arg="bcast.l2.csnp-interval" typ="num" unset="1">Interval for complete sequence number PDUs (CSNP), which the Level 2 DIS sends, in seconds. Default: 10.</ArgTableRow>
<ArgTableRow arg="bcast.l2.psnp-interval" typ="num" unset="1">Interval for Level 2 partial sequence number PDUs (PSNP) on a broadcast link, in seconds. Default: 2.</ArgTableRow>
<ArgTableRow arg="bcast.l2.metric" typ="num" unset="1">Level 2 metric of a broadcast link. Default: 20.</ArgTableRow>
</ArgTable>
