# tunnel

> TE tunnels on the head-end router. VPLS pseudowires to the tunnel's to-address use the tunnel. See Traffic engineering.

-----------

## mpls/traffic-eng/tunnel 
**Conditions:** !smips
**Type:** Directory

TE tunnels on the head-end router. VPLS pseudowires to the tunnel's `to-address` use the tunnel. See [Traffic engineering](./docs/user-guides/routing-and-networking-protocols/mpls/traffic-eng/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
<ArgTableRow arg="I" typ="invalid"></ArgTableRow>
<ArgTableRow arg="F" typ="forwarding">The tunnel forwards traffic.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the tunnel.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="from-address" typ="address (flags=46)" unset="1">Source address of the tunnel, usually the loopback address of the head end.</ArgTableRow>
<ArgTableRow arg="to-address" typ="address (flags=46)" mandatory="1">Address of the tail-end router, usually its loopback address.</ArgTableRow>
<ArgTableRow arg="bandwidth" typ="num" unset="1">Bandwidth the tunnel reserves along its path, in bits per second.</ArgTableRow>
<ArgTableRow arg="primary-path" typ="enum" unset="1">Name of the path from `/mpls/traffic-eng/path` that the tunnel uses first.</ArgTableRow>
<ArgTableRow arg="secondary-paths" typ="multi { array-id, primary-path: enum
 }" unset="1">Other paths from `/mpls/traffic-eng/path` configured for the tunnel besides `primary-path`.</ArgTableRow>
<ArgTableRow arg="primary-retry-interval" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="secondary-standby" typ="bool" unset="1"></ArgTableRow>
<ArgTableRow arg="bandwidth-limit" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="auto-bandwidth-range" typ="composite { min: num [1 .. ]
, max: num [1 .. ]
 }" unset="1"></ArgTableRow>
<ArgTableRow arg="auto-bandwidth-reserve" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="auto-bandwidth-avg-interval" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="auto-bandwidth-update-interval" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="setup-priority" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="holding-priority" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="record-route" typ="bool" unset="1"></ArgTableRow>
<ArgTableRow arg="affinity-include-all" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="affinity-include-any" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="affinity-exclude" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="reoptimize-interval" typ="time" unset="1"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="session" typ="string">RSVP session of the tunnel: destination, tunnel ID and source.</ArgTableRow>
<ArgTableRow arg="forwarding-on" typ="string">Path in use, outgoing interface, next hop and label.</ArgTableRow>
<ArgTableRow arg="primary" typ="string">State of the primary path: the path name, the reserved bandwidth in bytes per second, the signalled explicit route and the recorded route with the label of each hop.</ArgTableRow>
<ArgTableRow arg="primary-pending" typ="string"></ArgTableRow>
<ArgTableRow arg="secondary" typ="string"></ArgTableRow>
<ArgTableRow arg="secondary-pending" typ="string"></ArgTableRow>
</ArgTable>
