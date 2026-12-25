# session

> BGP sessions: read-only state of each session, already established, not yet connected or disconnected. RouterOS creates an entry when the peer answers and names it after the connection, -. When a session goes down,...

-----------

## routing/bgp/session 
**Conditions:** !smips
**Type:** Directory

BGP sessions: read-only state of each session, already established, not yet connected or disconnected. RouterOS creates an entry when the peer answers and names it after the connection, `<connection>-<n>`. When a session goes down, the entry stays without the `E` flag and the routes received on it are removed. Disabling the connection removes the entry. Most values copy the connection parameters in effect for the session. See [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="E" typ="established">The session is established.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Session name: the connection name and a number, for example `toR2-1`.</ArgTableRow>
<ArgTableRow arg="instance" typ="enum">BGP instance of the session.</ArgTableRow>
<ArgTableRow arg="remote.address" typ="address (flags=46iv+:)">Address of the peer. On an unnumbered connection, the peer's IPv6 link-local address with the interface, for example `fe80::4054:43ff:fe1c:5ad9%ether3`.</ArgTableRow>
<ArgTableRow arg="remote.port" typ="num"></ArgTableRow>
<ArgTableRow arg="remote.as" typ="super { as: as
, [sub-as] [ /as]
 }">AS number of the peer, from its OPEN message.</ArgTableRow>
<ArgTableRow arg="remote.id" typ="ipAddr">BGP identifier (router ID) of the peer.</ArgTableRow>
<ArgTableRow arg="remote.refused-cap-opt" typ="bool"></ArgTableRow>
<ArgTableRow arg="remote.capabilities" typ="ubit (mp, rr, orf, enhe, em, sec, ml, role, gr, as4, dyn, ms, ap, err, llgr, fqdn)">Remote peer's advertised/supported capabilities.</ArgTableRow>
<ArgTableRow arg="remote.afi" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6, evpn)">Remote peer's advertised/supported address families.</ArgTableRow>
<ArgTableRow arg="remote.hold-time" typ="alt { special: enum (infinity) { infinity:0 }
, number: time [3 .. 65535]
 }"></ArgTableRow>
<ArgTableRow arg="remote.messages" typ="num">Number of BGP messages received from remote peer.</ArgTableRow>
<ArgTableRow arg="remote.bytes" typ="num">Total number of bytes received from remote peer.</ArgTableRow>
<ArgTableRow arg="remote.gr-restart" typ="bool"></ArgTableRow>
<ArgTableRow arg="remote.gr-time" typ="num"></ArgTableRow>
<ArgTableRow arg="remote.gr-afi" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6)"></ArgTableRow>
<ArgTableRow arg="remote.gr-afi-fwp" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6)"></ArgTableRow>
<ArgTableRow arg="remote.eor" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6, evpn)">List of address families that received end-of-rib from remote peer.</ArgTableRow>
<ArgTableRow arg="remote.role" typ="enum (provider | route-server | route-server-client | customer | peer)">Role received from the remote peer in the BGP Role capability: `provider` (RFC 9234 code 0), `route-server` (1), `route-server-client` (2), `customer` (3) or `peer` (4). Empty when the peer sent no role. See [Route Leak Prevention](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/route-leak-prevention/).</ArgTableRow>
<ArgTableRow arg="local.role" typ="enum (ibgp | ibgp-rr | ebgp | ebgp-provider | ebgp-rs | ebgp-rs-client | ebgp-customer | ebgp-peer)">Locally configured role. See [Route Leak Prevention](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/route-leak-prevention/).</ArgTableRow>
<ArgTableRow arg="local.address" typ="address (flags=46iv:)">Local address of the session.</ArgTableRow>
<ArgTableRow arg="local.port" typ="num"></ArgTableRow>
<ArgTableRow arg="local.as" typ="super { as: as
, [sub-as] [ /as]
 }">Local AS number of the session.</ArgTableRow>
<ArgTableRow arg="local.id" typ="ipAddr">Local BGP identifier (router ID).</ArgTableRow>
<ArgTableRow arg="local.cluster-id" typ="ipAddr">Cluster ID the router uses for route reflection: the instance's `cluster-id`, or the router ID when it is not set.</ArgTableRow>
<ArgTableRow arg="local.capabilities" typ="ubit (mp, rr, enhe, role, gr, as4, ap)">Capabilities the router sent in its OPEN message. `role` is present when the connection has an RFC 9234 role (`ebgp-provider`, `ebgp-customer`, `ebgp-rs`, `ebgp-rs-client`, `ebgp-peer`).</ArgTableRow>
<ArgTableRow arg="local.afi" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6, evpn)">Address families the router announced for the session.</ArgTableRow>
<ArgTableRow arg="local.messages" typ="num">Number of BGP messages sent to the peer.</ArgTableRow>
<ArgTableRow arg="local.bytes" typ="num">Total number of bytes sent to the peer.</ArgTableRow>
<ArgTableRow arg="local.eor" typ="ubit (ip, ipv6, l2vpn, l2vpn-cisco, vpnv4, vpnv6, evpn)"></ArgTableRow>
<ArgTableRow arg="output.affinity" typ="enum (main | alone | remote-as | instance | afi | vrf | input)"></ArgTableRow>
<ArgTableRow arg="output.procid" typ="num"></ArgTableRow>
<ArgTableRow arg="output.filter-select" typ="enum"></ArgTableRow>
<ArgTableRow arg="output.filter-chain" typ="enum"></ArgTableRow>
<ArgTableRow arg="output.network" typ="enum">Address list of the networks the session advertises (`output.network` of the connection).</ArgTableRow>
<ArgTableRow arg="output.add-path" typ="ubit (ip, ipv6)"></ArgTableRow>
<ArgTableRow arg="output.remove-private-as" typ="bool"></ArgTableRow>
<ArgTableRow arg="output.default-originate" typ="enum (never | if-installed | always)"></ArgTableRow>
<ArgTableRow arg="output.default-prepend" typ="num"></ArgTableRow>
<ArgTableRow arg="output.no-client-to-client-reflection" typ="bool"></ArgTableRow>
<ArgTableRow arg="output.no-early-cut" typ="bool"></ArgTableRow>
<ArgTableRow arg="output.keep-sent-attributes" typ="bool">Whether the sent attributes are stored, for `dump-saved-advertisements`.</ArgTableRow>
<ArgTableRow arg="output.last-notification" typ="string">Content of the last NOTIFICATION message sent, in hex, for example `FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF0015030601`: error code 6 (Cease), subcode 1 (maximum number of prefixes reached).</ArgTableRow>
<ArgTableRow arg="input.affinity" typ="enum (main | alone | remote-as | instance | afi | vrf)"></ArgTableRow>
<ArgTableRow arg="input.procid" typ="num">Shows which routing process the session is tied to.</ArgTableRow>
<ArgTableRow arg="input.filter" typ="enum">Input routing filter chain of the session.</ArgTableRow>
<ArgTableRow arg="input.allow-as" typ="num">`input.allow-as` of the connection.</ArgTableRow>
<ArgTableRow arg="input.as-override" typ="bool"></ArgTableRow>
<ArgTableRow arg="input.ignore-as-path-len" typ="bool"></ArgTableRow>
<ArgTableRow arg="input.limit-process-routes" typ="num">Received prefix limit of the session, from `input.limit-process-routes-ipv4` or `input.limit-process-routes-ipv6`.</ArgTableRow>
<ArgTableRow arg="input.add-path" typ="ubit (ip, ipv6)"></ArgTableRow>
<ArgTableRow arg="input.last-notification" typ="string">Content of the last NOTIFICATION message received, in hex, in the same format as `output.last-notification`.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum"></ArgTableRow>
<ArgTableRow arg="ibgp" typ="switch">Indicates if the session is iBGP.</ArgTableRow>
<ArgTableRow arg="ebgp" typ="switch">Indicates if the session is eBGP.</ArgTableRow>
<ArgTableRow arg="limit-exceeded" typ="switch">The peer sent more prefixes than `input.limit-process-routes-ipv4` and/or `input.limit-process-routes-ipv6` allow. The session is down until the flag is cleared with `/routing/bgp/session/clear <session> flag=limit-exceeded`.</ArgTableRow>
<ArgTableRow arg="stopped" typ="switch">The session was stopped with `/routing/bgp/session/stop` and stays down until the flag is cleared with `/routing/bgp/session/clear <session> flag=stopped`.</ArgTableRow>
<ArgTableRow arg="routing-table" typ="enum"></ArgTableRow>
<ArgTableRow arg="nexthop-choice" typ="enum (default | force-self | propagate)"></ArgTableRow>
<ArgTableRow arg="cisco-vpls-nlri-len-fmt" typ="enum (auto-bits | auto-bytes | bits | bytes)"></ArgTableRow>
<ArgTableRow arg="multihop" typ="bool">Whether the session is multihop. iBGP sessions are multihop.</ArgTableRow>
<ArgTableRow arg="hold-time" typ="alt { special: enum (infinity) { infinity:0 }
, number: time [3 .. 65535]
 }">Negotiated hold time: the lower of the two hold times in the OPEN messages.</ArgTableRow>
<ArgTableRow arg="keepalive-time" typ="time">Interval between KEEPALIVE messages: `keepalive-time` of the connection, or a third of the hold time.</ArgTableRow>
<ArgTableRow arg="use-bfd" typ="bool"></ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Uptime of established session.</ArgTableRow>
<ArgTableRow arg="last-started" typ="date">Date and time the session was last established.</ArgTableRow>
<ArgTableRow arg="last-stopped" typ="date">Date and time the session last went down.</ArgTableRow>
<ArgTableRow arg="save-to" typ="string"></ArgTableRow>
<ArgTableRow arg="prefix-count" typ="num">Number of prefixes received from the peer. It is updated periodically, so it can lag behind the routing table shortly after the session starts.</ArgTableRow>
<ArgTableRow arg="keepalive-timer" typ="time"></ArgTableRow>
<ArgTableRow arg="restart-timer" typ="time"></ArgTableRow>
</ArgTable>
