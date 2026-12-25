# User Guides

> User guides offer detailed RouterOS configuration and design guidance. This page links the routing and networking protocol guides and the user guides in the other sections of the manual.

# User Guides

User guides provide deeper RouterOS configuration and design guidance. Most guides now live in the documentation section of their topic.

This folder holds the [Routing and Networking Protocols](./docs/user-guides/routing-and-networking-protocols/) section:

- [Routing decision](./docs/user-guides/routing-and-networking-protocols/routing-decision/): how the router selects a path for a packet with the RIB and FIB tables.
- [Route selection and filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/): routing filters that accept, reject and change the routes of routing protocols.
- [Policy routing](./docs/user-guides/routing-and-networking-protocols/policy-routing/): send traffic to specific gateways with routing tables and rules.
- [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/): separate routing tables for interfaces, VRF-lite and route leaking.
- [Route distinguisher and route target](./docs/user-guides/routing-and-networking-protocols/route-distinguisher-and-route-target/): how VPN routes are made unique and which VRF imports them.
- [Unicast routing protocols](./docs/user-guides/routing-and-networking-protocols/unicast/): BGP, OSPF, RIP, IS-IS, BFD, RPKI and EVPN.
- [MPLS](./docs/user-guides/routing-and-networking-protocols/mpls/): label switching with LDP and RSVP-TE, EXP bit queuing and VPLS.
- [Multicast routing protocols](./docs/user-guides/routing-and-networking-protocols/multicast/): PIM-SM, the IGMP proxy and the Group Management Protocol.
- [Routing protocol multi-core support](./docs/user-guides/routing-and-networking-protocols/routing-protocol-multi-core-support/): the routing processes and BGP session affinity.
- [Moving from ROSv6 to ROSv7](./docs/user-guides/routing-and-networking-protocols/moving-from-rosv6-to-rosv7/): what works differently in RouterOS v7 routing.

User guides in other sections:

- [Bridging and switching case studies](./docs/bridging-and-switching/user-guides/): VLAN switching, IGMP and MLD snooping, spanning tree and loop protection.
- [Firewall and QoS case studies](./docs/firewall-and-quality-of-service/user-guides/): brute-force and DDoS protection, connection rate limiting and other firewall and QoS designs.
- [Wireless case studies](./docs/wireless/user-guides/): designs that apply to both the `/interface/wireless` and `/interface/wifi` menus.
- [LoRa user guides](./docs/internet-of-things/lora/user-guides/): installation and LoRaWAN network server examples for MikroTik LoRa gateways.
