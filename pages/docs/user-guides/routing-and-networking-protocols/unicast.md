# Unicast routing protocols

> Unicast routing protocols in RouterOS: BGP, OSPF, RIP and IS-IS, BFD for fast failure detection, RPKI route origin validation and BGP EVPN with VXLAN.

# Unicast routing protocols

RouterOS supports these unicast routing protocols and related services:

| Task | Page | Menu |
| :-- | :-- | :-- |
| Exchange routes with other networks and providers, and carry VPN routes | [BGP](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/) | `/routing/bgp` |
| Route inside your network with a link-state protocol, IPv4 (OSPFv2) and IPv6 (OSPFv3) | [OSPF](./docs/user-guides/routing-and-networking-protocols/unicast/ospf/) | `/routing/ospf` |
| Route inside a small network with a distance-vector protocol | [RIP](./docs/user-guides/routing-and-networking-protocols/unicast/rip/) | `/routing/rip` |
| Route inside your network with IS-IS | [IS-IS](./docs/user-guides/routing-and-networking-protocols/unicast/is-is/) | `/routing/isis` |
| Detect a failed neighbor or path quickly for BGP, OSPF, RIP and static routes | [BFD](./docs/user-guides/routing-and-networking-protocols/unicast/bfd/) | `/routing/bfd` |
| Reject BGP routes with an invalid origin AS | [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/) | `/routing/rpki` |
| Stretch Layer 2 networks over a routed network with BGP EVPN and VXLAN | [EVPN](./docs/user-guides/routing-and-networking-protocols/unicast/evpn/) | `/routing/bgp/evpn` |

How the router chooses between routes from these protocols is explained in
[Routing Decision](./docs/user-guides/routing-and-networking-protocols/routing-decision/), and how to filter their routes in
[Route Selection and Filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/).

<DocCardList />
