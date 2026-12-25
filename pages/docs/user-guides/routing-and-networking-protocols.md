# Routing and Networking Protocols

> Routing in RouterOS: how the router chooses routes, routing filters, policy routing, VRF and L3VPN, unicast, MPLS and multicast protocols, multi-core routing and the changes from RouterOS v6 to v7.

# Routing and Networking Protocols

These pages explain how RouterOS chooses and installs routes, and how to configure the routing protocols.

| Task | Page | Menu |
| :-- | :-- | :-- |
| Understand how the router chooses a route and resolves its gateway | [Routing Decision](./docs/user-guides/routing-and-networking-protocols/routing-decision/) | `/ip/route`, `/routing/route` |
| Accept, reject or change the routes that protocols receive and send | [Route Selection and Filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/) | `/routing/filter/rule` |
| Send traffic through another gateway by source, interface or mark | [Policy Routing](./docs/user-guides/routing-and-networking-protocols/policy-routing/) | `/routing/table`, `/routing/rule` |
| Keep the routes of customers or services apart, and build an L3VPN | [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/) | `/ip/vrf`, `/routing/bgp/vpn` |
| Choose route distinguishers and route targets for VPN services | [Route Distinguisher and Route Target](./docs/user-guides/routing-and-networking-protocols/route-distinguisher-and-route-target/) | `/routing/bgp/vpn` |
| Run BGP, OSPF, RIP, IS-IS, BFD, RPKI or EVPN | [Unicast](./docs/user-guides/routing-and-networking-protocols/unicast/) | `/routing` |
| Switch packets by labels with LDP or RSVP-TE, and build VPLS | [MPLS](./docs/user-guides/routing-and-networking-protocols/mpls/) | `/mpls` |
| Route multicast with PIM-SM or the IGMP proxy | [Multicast](./docs/user-guides/routing-and-networking-protocols/multicast/) | `/routing/pimsm`, `/routing/igmp-proxy` |
| See the routing processes and spread BGP sessions over the CPU cores | [Routing Protocol Multi-core Support](./docs/user-guides/routing-and-networking-protocols/routing-protocol-multi-core-support/) | `/routing/stats/process` |
| Move a routing configuration from RouterOS v6 | [Moving from ROSv6 to ROSv7](./docs/user-guides/routing-and-networking-protocols/moving-from-rosv6-to-rosv7/) | |

<DocCardList />
