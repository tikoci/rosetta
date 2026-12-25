# BGP

> BGP (Border Gateway Protocol) in RouterOS: how the protocol works, how to configure eBGP and iBGP sessions, route reflectors and BGP unnumbered, how the next hop is chosen, route leak prevention with BGP roles, and...

# BGP

RouterOS implements BGP-4 for IPv4 and IPv6, with multiprotocol extensions for the VPN services that run over BGP.
A router runs one or more BGP instances, each with its own AS number and router ID, and a connection for each peer
or group of peers. Routing filters decide which routes are accepted and advertised.

Start with [Understanding BGP](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/understanding-bgp/) for the concepts and [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/) for
the configuration.

To connect a network to two internet providers, see [Connect to two providers with BGP](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/two-providers/).

Related pages: [Route selection and filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/) (routing filters for BGP),
[RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/) (origin and ASPA validation), [EVPN](./docs/user-guides/routing-and-networking-protocols/unicast/evpn/), [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/) (L3VPN) and
[VPLS](./docs/user-guides/routing-and-networking-protocols/mpls/vpls/).

<DocCardList />
