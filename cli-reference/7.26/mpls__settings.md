# settings

> Global MPLS settings: the range of dynamically assigned labels, TTL propagation and fast path. See MPLS.

-----------

## mpls/settings 
**Conditions:** !smips
**Type:** Settings Directory

Global MPLS settings: the range of dynamically assigned labels, TTL propagation and fast path. See [MPLS](./docs/user-guides/routing-and-networking-protocols/mpls/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="dynamic-label-range" typ="range">Range of label numbers for dynamic allocation, within 16..1048575. Labels 0 to 15 are reserved for special purposes (RFC 3032). If you configure static labels, change the range so that it does not include them. Default: 16-1048575.</ArgTableRow>
<ArgTableRow arg="propagate-ttl" typ="enum (yes | no)">Whether the router copies the IP TTL to the label when it adds a label. With `no` on the ingress router, the routers inside the MPLS network do not appear in a traceroute that starts there. Default: yes.</ArgTableRow>
<ArgTableRow arg="allow-fast-path" typ="enum (yes | no)">Enable or disable MPLS fast path support. Default: yes.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="mpls-fast-path-packets" typ="num"></ArgTableRow>
<ArgTableRow arg="mpls-fast-path-bytes" typ="num"></ArgTableRow>
</ArgTable>
