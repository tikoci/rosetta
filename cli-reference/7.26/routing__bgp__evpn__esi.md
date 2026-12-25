# esi

> Ethernet segments of the bonding interfaces that have esi set, for EVPN multihoming (read-only). See the EVPN page.

-----------

## routing/bgp/evpn/esi 
**Conditions:** !smips
**Type:** Directory

Ethernet segments of the bonding interfaces that have `esi` set, for EVPN multihoming (read-only). See the [EVPN](./docs/user-guides/routing-and-networking-protocols/unicast/evpn/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="inactive">The Ethernet segment entry is inactive.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="esi" typ="object { esi-value: super { byte0: string
, [byte1] :string
, [byte2] :string
, [byte3] :string
, [byte4] :string
, [byte5] :string
, [byte6] :string
, [byte7] :string
, [byte8] :string
, [byte9] :string
 }
 }">Ethernet segment identifier, from the bond's `esi` property.</ArgTableRow>
<ArgTableRow arg="bond" typ="iface_enum">Bonding interface with this ESI.</ArgTableRow>
<ArgTableRow arg="peers" typ="multi { peer: ip6Addr
 }">VTEP addresses of the other leaves that advertise an Ethernet segment route for the same ESI.</ArgTableRow>
<ArgTableRow arg="bds" typ="multi { array-id, array-id, array-id, bd: super { [vlan] vlan-num
, [vxlan] /iface_enum
, [role] /enum (non-df | df)
 }
 }">
Bridge domains of the segment, each as VLAN ID, VXLAN interface and the designated forwarder role of this leaf, for example `vlan-10/vxlan1010/df`.
- `df` - This leaf is the designated forwarder for the VLAN.
- `non-df` - Another leaf of the segment is the designated forwarder.
</ArgTableRow>
</ArgTable>
