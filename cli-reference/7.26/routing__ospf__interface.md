# interface

> OSPF interfaces. The router creates dynamic entries from the interface templates. Virtual links are added here manually with type=virtual-link, see areas and virtual links.

-----------

## routing/ospf/interface 
**Type:** Directory

OSPF interfaces. The router creates dynamic entries from the [interface templates](./docs/cli-reference/routing/ospf/interface-template/). Virtual links are added here manually with `type=virtual-link`, see [areas and virtual links](./docs/user-guides/routing-and-networking-protocols/unicast/ospf/areas-and-virtual-links/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" unset="1">Interface this OSPF interface runs on.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=4i)" unset="1">Address of the interface, followed by `%` and the interface name.</ArgTableRow>
<ArgTableRow arg="area" typ="enum">The OSPF area this interface belongs to.</ArgTableRow>
<ArgTableRow arg="instance-id" typ="num" unset="1">Default: 0.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (broadcast | nbma | ptp | ptp-unnumbered | ptmp | ptmp-broadcast | virtual-link)">
The OSPF network type on this interface. If no interface configuration exists, the default network type is `ptp` on PtP interfaces and `broadcast` on all other interfaces.
- `broadcast` - Network type suitable for Ethernet and other multicast capable link layers. Elects designated router.
- `nbma` - Non-Broadcast Multiple Access. Protocol packets are sent to each neighbor's unicast address. Requires manual configuration of neighbors with [`/routing/ospf/static-neighbor`](./docs/cli-reference/routing/ospf/static-neighbor/) entries on both ends. Elects designated router.
- `ptp` - Suitable for networks that consist only of two nodes. Does not elect a designated router.
- `ptmp` - Point-to-Multipoint. Protocol packets are sent to each neighbor's unicast address, so neighbors must be configured with [`/routing/ospf/static-neighbor`](./docs/cli-reference/routing/ospf/static-neighbor/) entries on both ends. Does not elect a designated router. Suitable for wireless networks where `broadcast` mode does not work well enough.
- `ptmp-broadcast` - Point-to-Multipoint that finds neighbors with multicast Hello packets. Does not elect a designated router. The interface state shows `ptp`.
- `ptp-unnumbered` - Works the same as `ptp`, except that the remote neighbor does not have an associated IP address to a specific PTP interface. For example, in case IP unnumbered is used on Cisco devices.
- `virtual-link` - Interface for a virtual link. Add it in this menu with `vlink-transit-area` and `vlink-neighbor-id` on both routers. The router needs the backbone area.
</ArgTableRow>
<ArgTableRow arg="auth" typ="enum (simple | md5 | sha1 | sha256 | sha384 | sha512)" unset="1">
Specifies authentication method for OSPF protocol messages.

- `simple` - plain text authentication.
- `md5` - keyed Message Digest 5 authentication.
- `sha*` - HMAC-SHA authentication RFC5709.

If the parameter is unset, then authentication is not used. Both neighbors must use the same authentication type, key and `auth-id`. If only one side uses authentication, the log shows `message has no authentication`.
</ArgTableRow>
<ArgTableRow arg="auth-key" typ="string" unset="1">The authentication key to be used, should match on all the neighbors of the network segment. The print output does not show the key.</ArgTableRow>
<ArgTableRow arg="auth-id" typ="num" unset="1">The key id is used to calculate a message digest (used when MD5 or SHA authentication is enabled). The value must match on all OSPF routers of the network segment. If the `auth-id` differs, no adjacency forms and the log shows `authentication failed from <ip> wrong SA ID`.</ArgTableRow>
<ArgTableRow arg="cost" typ="num">Interface cost expressed as link state metric. The cost applies to traffic leaving this interface only: changing it on one end changes the metric only for routes in that direction. The cost is fixed and is not derived from the link speed. Default: 1.</ArgTableRow>
<ArgTableRow arg="priority" typ="num">Router's priority. Used to determine the designated router (DR) and backup designated router (BDR) on broadcast and NBMA networks. The router with the highest priority value takes precedence. The election is not preemptive: a router with a higher priority that comes up later does not take over from the current DR. Priority value 0 means the router is not eligible to become a designated or backup designated router at all, and the interface state shows `dr-other`. See [neighbour relationship](./docs/user-guides/routing-and-networking-protocols/unicast/ospf/neighbour-relationship/). Default: 128.</ArgTableRow>
<ArgTableRow arg="passive" typ="switch">If enabled, the router sends no Hello packets on the matching interfaces and forms no adjacency there, but still advertises the interface prefix. The interface state shows `passive`.</ArgTableRow>
<ArgTableRow arg="use-bfd" typ="bool" unset="1">Whether to use BFD for the neighbors on this interface. BFD needs a [`/routing/bfd/configuration`](./docs/cli-reference/routing/bfd/configuration/) entry that allows the interface. Without one, the BFD session stays inactive with the comment `BFD forbidden for interface`. If unset, BFD is not used.</ArgTableRow>
<ArgTableRow arg="retransmit-interval" typ="time">Time interval after which the lost link state advertisement will be resent. When a router sends a link state advertisement (LSA) to its neighbor, the LSA is kept until the acknowledgment is received. If the acknowledgment was not received in time (see `transmit-delay`), the router will try to retransmit the LSA. Default: 5s.</ArgTableRow>
<ArgTableRow arg="transmit-delay" typ="time">Link-state transmit delay is the estimated time it takes to transmit a link-state update packet on the interface. Default: 1s.</ArgTableRow>
<ArgTableRow arg="hello-interval" typ="time">The interval between **HELLO** packets that the router sends out on this interface. The smaller this interval is, the faster topological changes will be detected, at the cost of more OSPF protocol traffic. This value must be the same for all the routers on a specific network, otherwise, adjacency between them will not form. Default: 10s.</ArgTableRow>
<ArgTableRow arg="dead-interval" typ="time">Specifies the interval after which a neighbor is declared dead. This interval is advertised in hello packets. This value must be the same for all routers on a specific network, otherwise, adjacency between them will not form. Default: 40s.</ArgTableRow>
<ArgTableRow arg="vlink-transit-area" typ="enum" unset="1">A non-backbone area the two routers have in common over which the virtual link will be established. Virtual links can not be established through stub areas.</ArgTableRow>
<ArgTableRow arg="vlink-neighbor-id" typ="ipAddr" unset="1">Specifies the **router-id** of the neighbor which should be connected over the virtual link.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="enum (down | loopback | ptp | passive | waiting | standby | dr-other | bdr | dr)">Current interface state. Common values: `waiting` (for the dead interval after the interface comes up on a broadcast or NBMA network, before the DR election), `dr`, `bdr`, `dr-other` (broadcast and NBMA networks), `ptp` (point-to-point types, `ptmp-broadcast` and virtual links) and `passive` (`passive` interfaces).</ArgTableRow>
<ArgTableRow arg="dr" typ="ipAddr">The designated router on broadcast and NBMA networks: its interface address for OSPFv2, its Router ID for OSPFv3.</ArgTableRow>
<ArgTableRow arg="bdr" typ="ipAddr">The backup designated router on broadcast and NBMA networks: its interface address for OSPFv2, its Router ID for OSPFv3.</ArgTableRow>
<ArgTableRow arg="vlink-remote-address" typ="address (flags=46)">For a virtual link, the address of the remote end, learned through the transit area.</ArgTableRow>
</ArgTable>
