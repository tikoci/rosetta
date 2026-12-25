# swos

> SwOS settings of a dual-boot switch, managed from RouterOS: the address, identity and access settings that SwOS uses after the next boot into SwOS. See Marvell Prestera switch chip features.

-----------

## system/swos 
**Conditions:** !i386, !mmips, !powerpc, !tile, !smips
**Syscap:** swos
**Type:** Settings Directory

SwOS settings of a dual-boot switch, managed from RouterOS: the address, identity and access settings that SwOS uses after the next boot into SwOS. See [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="address-acquisition-mode" typ="enum (dhcp-with-fallback | static | dhcp-only) { dhcp-with-fallback:0, static:1, dhcp-only:2 }">
How SwOS gets its IP address.
- `dhcp-with-fallback` (default) - For the first 10 seconds, try a DHCP client. If the request is unsuccessful, use `static-ip-address`.
- `dhcp-only` - Use only a DHCP client.
- `static` - Use `static-ip-address`.
</ArgTableRow>
<ArgTableRow arg="static-ip-address" typ="ipAddr">IP address of the switch when `address-acquisition-mode` is `dhcp-with-fallback` or `static`. Setting it does not change the address acquisition mode: with the default `dhcp-with-fallback`, the address is used only when no DHCP server answers. Default: `192.168.88.1`.</ArgTableRow>
<ArgTableRow arg="identity" typ="string">Name of the switch, used for MikroTik Neighbor Discovery. Default: `Mikrotik`.</ArgTableRow>
<ArgTableRow arg="allow-from" typ="composite { address: ipAddr
, netmask: [ num [ .. 32]]
 }">IP address or network from which the switch is accessible. Default: `0.0.0.0/0` (any address).</ArgTableRow>
<ArgTableRow arg="allow-from-ports" typ="ubit (p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, p18, p19, p20, p21, p22, p23, p24, p25, p26, p27, p28, p29, p30, p31, p32)">Switch ports from which the switch is accessible. Default: all ports.</ArgTableRow>
<ArgTableRow arg="allow-from-vlan" typ="num">VLAN ID from which the switch is accessible. `0` allows all VLANs. Range: 0..4094. Default: `0`.</ArgTableRow>
</ArgTable>
