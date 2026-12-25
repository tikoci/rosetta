# cable-test

> Detects broken and short-circuited cable pairs and the distance to the problem. Only on some devices, see Detect cable problems.

-----------

## interface/ethernet/cable-test 
**Type:** Command

Detects broken and short-circuited cable pairs and the distance to the problem. Only on some devices, see [Detect cable problems](./docs/wired-connections/ethernet.md#detect-cable-problems).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface.</ArgTableRow>
<ArgTableRow arg="status" typ="enum (unknown | link-ok | no-link | initializing | auto-init-failed)">Link status of the interface, for example `link-ok` or `no-link`.</ArgTableRow>
<ArgTableRow arg="cable-pairs" typ="multi { array-id, array-id, mac-mask: composite { status: enum (normal | shorted | open | unknown | line-driver | mismatch)
, cable-length: enum (?) { ?:0xffffffff }
 }
 }">State of each cable pair and the distance to the problem in meters, for example `open:4`. When the other end is unplugged, the distance is the cable length.</ArgTableRow>
</ArgTable>
