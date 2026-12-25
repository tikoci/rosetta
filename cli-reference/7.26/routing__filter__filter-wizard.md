# filter-wizard

> Builds a routing filter rule from parameters and adds it at the end of the chain with the comment added by filter-wizard. The command prints the rule it added, or the error, which is also logged with the route and...

-----------

## routing/filter/filter-wizard 
**Type:** Command

Builds a routing filter rule from parameters and adds it at the end of the chain with the comment `added by filter-wizard`. The command prints the rule it added, or the error, which is also logged with the `route` and `error` topics. A `!` before a value negates the matcher, for example `dst=!192.0.2.0/24` gives `dst != 192.0.2.0/24`. See [Route Selection and Filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="chain" typ="enum">Chain the rule is added to.</ArgTableRow>
<ArgTableRow arg="dst" typ="super { !
, dst: alt { dst-list: enum
, dst: address (flags=46/+)
 }
 }" unset="1">Matches the exact destination prefix: `dst=192.0.2.0/24` gives `dst == 192.0.2.0/24`.</ArgTableRow>
<ArgTableRow arg="dst-len" typ="super { !
, dst-len: range [ .. 128]
 }" unset="1">Destination prefix length or range: `dst-len=24-32` gives `dst-len in 24-32`.</ArgTableRow>
<ArgTableRow arg="gateway" typ="super { !
, dst: alt { dst-list: enum
, dst: address (flags=46/+)
 }
 }" unset="1">Gateway of the route (`gw ==`).</ArgTableRow>
<ArgTableRow arg="match-chain" typ="super { !
, chain: enum
 }" unset="1">Runs the chain as a matcher (`chain <name>`). The matcher is true when that chain accepts the route.</ArgTableRow>
<ArgTableRow arg="routing-table" typ="super { !
, table: enum
 }" unset="1">Name of the routing table of the route (`rtab`).</ArgTableRow>
<ArgTableRow arg="afi" typ="super { !
, afi: ubit (ip, ipv6, l2vpn, vpnv4, vpnv6, l2vpn-cisco)
 }" unset="1">Address family of the route. `ip` gives `afi ipv4`. Several values separated by commas match any of them.</ArgTableRow>
<ArgTableRow arg="protocol" typ="super { !
, protocol: ubit (connected, static, rip, ospf, isis, bgp, vpn, dhcp, fantasy, modem, slaac, bgp-mpls-vpn)
 }" unset="1">Protocol the route comes from, for example `bgp` or `bgp-mpls-vpn`.</ArgTableRow>
<ArgTableRow arg="bgp-atomic-aggregate" typ="bool">Matches routes with the BGP ATOMIC_AGGREGATE attribute.</ArgTableRow>
<ArgTableRow arg="bgp-local-origin" typ="bool">Matches routes this router originates from the BGP `output.network` list (`bgp-network`).</ArgTableRow>
<ArgTableRow arg="suppress-hw-offload" typ="bool" syscap="crs_prestera"></ArgTableRow>
<ArgTableRow arg="use-te-nexthop" typ="bool">Matches the `use-te-nexthop` flag.</ArgTableRow>
<ArgTableRow arg="blackhole" typ="bool">Matches blackhole routes.</ArgTableRow>
<ArgTableRow arg="ospf-type" typ="super { !
, ospf-type: enum (intra | inter | ext1 | ext2 | nssa1 | nssa2) { intra:0, inter:1, ext1:2, ext2:3, nssa1:7, nssa2:8 }
 }" unset="1">Type of the OSPF route: `ext1`, `ext2`, `inter`, `intra`, `nssa1` or `nssa2`.</ArgTableRow>
<ArgTableRow arg="rpki" typ="super { !
, rpki-type: enum (unknown | valid | invalid)
 }" unset="1">RPKI validation state of the prefix: `invalid`, `unknown` or `valid`.</ArgTableRow>
<ArgTableRow arg="bgp-origin" typ="super { !
, bgp-origin: ubit (igp, egp, incomplete)
 }" unset="1">BGP ORIGIN attribute: `igp`, `egp` or `incomplete`.</ArgTableRow>
<ArgTableRow arg="bgp-as-path" typ="string">Regexp that matches the BGP AS path, with the same syntax as the `bgp-as-path` matcher of filter rules.</ArgTableRow>
<ArgTableRow arg="bgp-communities-match" typ="super { !
, match: enum (any | any-list | equal | equal-list | includes | includes-list | subset | subset-list)
 }" unset="1">Community operator used with `bgp-communities`, for example `any`: `bgp-communities-match=any bgp-communities=65002:100` gives `bgp-communities any 65002:100`.</ArgTableRow>
<ArgTableRow arg="bgp-communities" typ="object" unset="1">Communities matched with the operator of `bgp-communities-match`.</ArgTableRow>
<ArgTableRow arg="bgp-communities-list-name" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="bgp-ext-communities-match" typ="super { !
, match: enum (any | any-list | equal | equal-list | includes | includes-list | subset | subset-list)
 }" unset="1">Community operator used with `bgp-ext-communities`.</ArgTableRow>
<ArgTableRow arg="bgp-ext-communities" typ="object" unset="1">Extended communities matched with the operator of `bgp-ext-communities-match`.</ArgTableRow>
<ArgTableRow arg="bgp-ext-communities-list-name" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="bgp-large-communities-match" typ="super { !
, match: enum (any | any-list | equal | equal-list | includes | includes-list | subset | subset-list)
 }" unset="1">Community operator used with `bgp-large-communities`.</ArgTableRow>
<ArgTableRow arg="bgp-large-communities" typ="object" unset="1">Large communities matched with the operator of `bgp-large-communities-match`.</ArgTableRow>
<ArgTableRow arg="bgp-large-communities-list-name" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="distance" typ="super { !
, value: alt { num-list: enum
, range: range [ .. 255]
 }
 }" unset="1">Route distance, a number or a range: `distance=10-20` gives `distance in 10-20`.</ArgTableRow>
<ArgTableRow arg="scope" typ="super { !
, value: alt { num-list: enum
, range: range [ .. 255]
 }
 }" unset="1">Route scope.</ArgTableRow>
<ArgTableRow arg="scope-target" typ="super { !
, value: alt { num-list: enum
, range: range [ .. 255]
 }
 }" unset="1">Target scope of the route.</ArgTableRow>
<ArgTableRow arg="bgp-weight" typ="super { !
, value: alt { num-list: enum
, range: range [ .. 65535]
 }
 }" unset="1">BGP weight.</ArgTableRow>
<ArgTableRow arg="bgp-local-pref" typ="super { !
, value: alt { num-list: enum
, range: range
 }
 }" unset="1">BGP LOCAL_PREF.</ArgTableRow>
<ArgTableRow arg="bgp-med" typ="super { !
, value: alt { num-list: enum
, range: range
 }
 }" unset="1">BGP MED of the route on this router.</ArgTableRow>
<ArgTableRow arg="bgp-out-med" typ="super { !
, value: alt { num-list: enum
, range: range
 }
 }" unset="1">BGP MED sent to the peer.</ArgTableRow>
<ArgTableRow arg="bgp-as-path-length" typ="super { !
, value: alt { num-list: enum
, range: range
 }
 }" unset="1">Length of the AS path (`bgp-path-len`).</ArgTableRow>
<ArgTableRow arg="ospf-metric" typ="super { !
, value: alt { num-list: enum
, range: range
 }
 }" unset="1">OSPF metric of the route.</ArgTableRow>
<ArgTableRow arg="set-distance" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num [1 .. 255]
, value: composite { inc: [ enum ( | add | sub)]
, val: num [1 .. 255]
 }
 }" unset="1">Sets the route distance.</ArgTableRow>
<ArgTableRow arg="set-scope" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num [1 .. 255]
, value: composite { inc: enum ( | add | sub)
, val: num [1 .. 255]
 }
 }">Sets the route scope.</ArgTableRow>
<ArgTableRow arg="set-scope-target" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num [1 .. 255]
, value: composite { inc: enum ( | add | sub)
, val: num [1 .. 255]
 }
 }">Sets the target scope of the route.</ArgTableRow>
<ArgTableRow arg="set-bgp-weight" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num [ .. 65535]
, value: composite { inc: enum ( | add | sub)
, val: num [ .. 65535]
 }
 }">Sets the BGP weight.</ArgTableRow>
<ArgTableRow arg="set-bgp-local-pref" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num
, value: composite { inc: enum ( | add | sub)
, val: num
 }
 }">Sets the BGP LOCAL_PREF.</ArgTableRow>
<ArgTableRow arg="set-bgp-med" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num
, value: composite { inc: enum ( | add | sub)
, val: num
 }
 }">Sets the BGP MED of the route on this router (`set bgp-med`). The router sends it to iBGP peers.</ArgTableRow>
<ArgTableRow arg="set-bgp-out-med" typ="alt { num-props: enum (distance | scope | target-scope | dst-len | bgp-weight | bgp-med | bgp-out-med | bgp-local-pref | bgp-path-len | bgp-path-prepend | bgp-path-peer-prepend | bgp-input-local-as | bgp-input-remote-as | bgp-output-local-as | bgp-output-remote-as | ospf-metric | ospf-tag | ospf-ext-metric | ospf-ext-tag | rip-metric | rip-tag | rip-ext-metric | rip-ext-tag)
, val: num
, value: composite { inc: enum ( | add | sub)
, val: num
 }
 }">Sets the BGP MED sent to eBGP peers (`set bgp-out-med`).</ArgTableRow>
<ArgTableRow arg="set-suppress-hw-offload" typ="bool" syscap="crs_prestera"></ArgTableRow>
<ArgTableRow arg="set-use-te-nexthop" typ="bool">Sets the `use-te-nexthop` flag.</ArgTableRow>
<ArgTableRow arg="set-blackhole" typ="bool">Makes the route a blackhole route.</ArgTableRow>
<ArgTableRow arg="set-gw-check" typ="enum (none | arp | ping | bfd)">set gateway check</ArgTableRow>
<ArgTableRow arg="set-gateway" typ="address (flags=46)">Sets the gateway of the route (`set gw`).</ArgTableRow>
<ArgTableRow arg="set-comment" typ="string">Sets the comment of the route.</ArgTableRow>
<ArgTableRow arg="set-bgp-communities" typ="object">Sets the BGP Communities attribute.</ArgTableRow>
<ArgTableRow arg="set-bgp-communities-list" typ="enum" unset="1">Sets the BGP Communities attribute to the communities of a `community-list`.</ArgTableRow>
<ArgTableRow arg="set-bgp-ext-communities" typ="object">Sets the BGP Extended Communities attribute, for example `rt:65002:10`.</ArgTableRow>
<ArgTableRow arg="set-bgp-large-communities" typ="object"></ArgTableRow>
<ArgTableRow arg="action" typ="enum (accept | reject | jump | return)" unset="1">
What the rule does at the end:
- `accept` - Accept the route.
- `reject` - Reject the route.
- `jump` - Run the chain of `jump-target-chain`.
- `return` - Return to the calling chain.
</ArgTableRow>
<ArgTableRow arg="jump-target-chain" typ="enum" unset="1">Chain that `action=jump` runs.</ArgTableRow>
<ArgTableRow arg="rpki-verify" typ="enum" unset="1">Enable RPKI verification in the current chain from specified RPKI group</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="result" typ="string">The rule the wizard added, or the error.</ArgTableRow>
</ArgTable>
