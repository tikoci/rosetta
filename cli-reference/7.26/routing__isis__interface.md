# interface

> Interfaces that IS-IS runs on, created from /routing/isis/interface-template, with the link type, timers and metrics in use. Read-only.

-----------

## routing/isis/interface 
**Type:** Directory

Interfaces that IS-IS runs on, created from [`/routing/isis/interface-template`](./docs/cli-reference/routing/isis/interface-template/), with the link type, timers and metrics in use. Read-only.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">Instance the interface belongs to.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum">The interface.</ArgTableRow>
<ArgTableRow arg="ptp" typ="switch">Shown for a point-to-point link.</ArgTableRow>
<ArgTableRow arg="hello-interval" typ="num" unset="1">Hello interval of a point-to-point link, in seconds.</ArgTableRow>
<ArgTableRow arg="ptp.usage" typ="ubit (l1, l2)" unset="1">Levels that run on a point-to-point link.</ArgTableRow>
<ArgTableRow arg="ptp.3way-state" typ="enum (down | init | up)" unset="1">State of the RFC 5303 three-way handshake, shown when `ptp.hello-3way` is on: `down`, `init` or `up`.</ArgTableRow>
<ArgTableRow arg="l1.psnp-interval" typ="num" unset="1">Level 1 PSNP interval in use, in seconds.</ArgTableRow>
<ArgTableRow arg="l1.csnp-interval" typ="num" unset="1">Level 1 CSNP interval in use on a broadcast link, in seconds.</ArgTableRow>
<ArgTableRow arg="l1.metric" typ="num" unset="1">Level 1 metric in use.</ArgTableRow>
<ArgTableRow arg="l1.hello-interval" typ="num" unset="1">Level 1 Hello interval on a broadcast link, in seconds.</ArgTableRow>
<ArgTableRow arg="l1.hello-dr-interval" typ="num" unset="1">Level 1 Hello interval while this router is the DIS, in seconds.</ArgTableRow>
<ArgTableRow arg="l1.hello-multiplier" typ="num" unset="1">Level 1 Hello multiplier in use.</ArgTableRow>
<ArgTableRow arg="l1.priority" typ="num" unset="1">Level 1 DIS priority in use.</ArgTableRow>
<ArgTableRow arg="l1.passive" typ="switch">Shown when the interface is passive at Level 1.</ArgTableRow>
<ArgTableRow arg="l2.psnp-interval" typ="num" unset="1">Level 2 PSNP interval in use, in seconds.</ArgTableRow>
<ArgTableRow arg="l2.csnp-interval" typ="num" unset="1">Level 2 CSNP interval in use on a broadcast link, in seconds.</ArgTableRow>
<ArgTableRow arg="l2.metric" typ="num" unset="1">Level 2 metric in use.</ArgTableRow>
<ArgTableRow arg="l2.hello-interval" typ="num" unset="1">Level 2 Hello interval on a broadcast link, in seconds.</ArgTableRow>
<ArgTableRow arg="l2.hello-dr-interval" typ="num" unset="1">Level 2 Hello interval while this router is the DIS, in seconds.</ArgTableRow>
<ArgTableRow arg="l2.hello-multiplier" typ="num" unset="1">Level 2 Hello multiplier in use.</ArgTableRow>
<ArgTableRow arg="l2.priority" typ="num" unset="1">Level 2 DIS priority in use.</ArgTableRow>
<ArgTableRow arg="l2.passive" typ="switch">Shown when the interface is passive at Level 2.</ArgTableRow>
</ArgTable>
