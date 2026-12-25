# Multicast Routing Protocols

> Multicast in RouterOS: route multicast with PIM-SM, forward it from one upstream interface with the IGMP proxy, and join groups for tests with the Group Management Protocol.

# Multicast Routing Protocols

RouterOS forwards IP multicast between networks in two ways, and it can act as a multicast receiver for tests:

| Task | Page | Menu |
| :-- | :-- | :-- |
| Route multicast between networks and routers, IPv4 and IPv6 | [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) | `/routing/pimsm` |
| Forward IPv4 multicast from one upstream interface (for example IPTV from the WAN) to the LAN | [IGMP Proxy](./docs/user-guides/routing-and-networking-protocols/multicast/igmp-proxy/) | `/routing/igmp-proxy` |
| Make an interface join multicast groups (IGMP and MLD), to test routing or snooping | [Group Management Protocol](./docs/user-guides/routing-and-networking-protocols/multicast/group-management-protocol/) | `/routing/gmp` |

Inside one Layer 2 network, multicast needs no routing. To limit it to the bridge ports with receivers, see
[IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/).

<DocCardList />
