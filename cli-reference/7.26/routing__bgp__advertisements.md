# advertisements

> Routes the router sends to its BGP peers (read-only), one entry per route and session. print shows the prefix, the session and the next hop, and print detail adds the sent attributes. The list does not need...

-----------

## routing/bgp/advertisements 
**Conditions:** !smips
**Type:** Directory

Routes the router sends to its BGP peers (read-only), one entry per route and session. `print` shows the prefix, the session and the next hop, and `print detail` adds the sent attributes. The list does not need `output.keep-sent-attributes`. See [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="peer" typ="enum">Session the route is sent to, for example `toR2-1`.</ArgTableRow>
<ArgTableRow arg="dst" typ="address (flags=46/R)">Destination prefix.</ArgTableRow>
<ArgTableRow arg="afi" typ="enum (ip | ipv6 | l2vpn | l2vpn-cisco | vpnv4 | vpnv6)">Address family of the route.</ArgTableRow>
<ArgTableRow arg="local-pref" typ="num">LOCAL_PREF sent. Only iBGP sessions get it.</ArgTableRow>
<ArgTableRow arg="med" typ="num"></ArgTableRow>
<ArgTableRow arg="nexthop" typ="multi { prefix: address (flags=46)
 }">NEXT_HOP sent to the peer.</ArgTableRow>
<ArgTableRow arg="nlri" typ="multi { prefix: address (flags=46i/SR)
 }"></ArgTableRow>
<ArgTableRow arg="withdrawn" typ="multi { prefix: address (flags=46i/SR)
 }"></ArgTableRow>
<ArgTableRow arg="origin" typ="num">ORIGIN sent: 0 (IGP), 1 (EGP) or 2 (incomplete).</ArgTableRow>
<ArgTableRow arg="as-path" typ="multi { value: string
 }">AS_PATH sent, for example `sequence 65531`.</ArgTableRow>
<ArgTableRow arg="as4-path" typ="multi { value: string
 }"></ArgTableRow>
<ArgTableRow arg="communities" typ="multi { value: string
 }"></ArgTableRow>
<ArgTableRow arg="ext-communities" typ="multi { value: string
 }"></ArgTableRow>
<ArgTableRow arg="large-communities" typ="multi { value: string
 }"></ArgTableRow>
<ArgTableRow arg="atomic-aggregate" typ="bool"></ArgTableRow>
<ArgTableRow arg="aggregator" typ="string"></ArgTableRow>
<ArgTableRow arg="as4-aggregator" typ="string"></ArgTableRow>
<ArgTableRow arg="originator-id" typ="ipAddr">ORIGINATOR_ID sent on reflected routes.</ArgTableRow>
<ArgTableRow arg="cluster-list" typ="multi { value: ipAddr
 }">CLUSTER_LIST sent on reflected routes.</ArgTableRow>
<ArgTableRow arg="igp-metric" typ="num"></ArgTableRow>
<ArgTableRow arg="otc" typ="num">Only to Customer (OTC) attribute sent (RFC 9234): the local AS number when the router added it on this session (towards a customer, a lateral peer or a route server client), otherwise the value the route already had.</ArgTableRow>
</ArgTable>
