# port

> RouterOS directory reference for /system/ptp/port.

-----------

## system/ptp/port 
**Conditions:** !smips
**Syscap:** ptp
**Type:** Directory
PTP ports: the interfaces that join a [`/system/ptp`](./docs/cli-reference/system/ptp/) profile instance.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="inactive">inactive; the `about` property says why (for example `no ports added`, `ports are not running`)</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ptp" typ="enum" mandatory="1">The [`/system/ptp`](./docs/cli-reference/system/ptp/) profile instance this port joins</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Interface used for PTP (the hardware must support PTP timestamping — see the supported device list in the [guide](./docs/system-information-and-utilities/precision-time-protocol/))</ArgTableRow>
<ArgTableRow arg="role" typ="enum (bmca | master | slave)">Port role selection: `bmca` (best master clock algorithm decides between master and slave), or a fixed `master` or `slave`, default `bmca`. See [static port roles](./docs/system-information-and-utilities/precision-time-protocol/#static-port-roles)</ArgTableRow>
<ArgTableRow arg="announce-interval" typ="num">Log2 interval between announce messages in seconds. Range -6 to 1 (-6: 1/64 s, 0: 1 s, 1: 2 s), or `default` (the value the profile defines). The range is the same for every profile</ArgTableRow>
<ArgTableRow arg="sync-interval" typ="num">Log2 interval between sync messages in seconds. Range -6 to 1 (-6: 1/64 s, 0: 1 s, 1: 2 s), or `default` (the value the profile defines). The range is the same for every profile</ArgTableRow>
<ArgTableRow arg="delay-interval" typ="num">Log2 interval between delay request messages in seconds (E2E mode). Range -6 to 1 (-6: 1/64 s, 0: 1 s, 1: 2 s), or `default` (the value the profile defines). The range is the same for every profile</ArgTableRow>
<ArgTableRow arg="pdelay-interval" typ="num">Log2 interval between peer delay messages in seconds (P2P mode). Range -6 to 1 (-6: 1/64 s, 0: 1 s, 1: 2 s), or `default` (the value the profile defines). The range is the same for every profile</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">VLAN ID under which the port participates in PTP when the interface carries tagged PTP traffic. Range 1-4094. Use `unset` to stop tagging. In a VLAN-aware bridge setup with IGMP snooping, set `vlan-id` so RouterOS creates the PTP MDB entries in the correct VLAN</ArgTableRow>
</ArgTable>
