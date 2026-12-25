# vlan

> The VLAN table of switch chips that keep it in this menu (QCA8337, Atheros8327, Atheros8316, Atheros8227, Atheros7240). Each entry maps a VLAN ID to the ports that may carry it. The vlan-mode and vlan-header...

-----------

## interface/ethernet/switch/vlan 
**Syscap:** musicswitch
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">Invalid: the entry is not used by the switch chip.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">The entry was created automatically.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="vlan-id" typ="num" mandatory="1">VLAN ID of the VLAN member entry.</ArgTableRow>
<ArgTableRow arg="ports" typ="multi { array-id }" mandatory="1">Member ports of the VLAN.</ArgTableRow>
<ArgTableRow arg="svl" typ="bool">
FDB lookup mode for lookup in UFDB and MFDB.
- `svl` - Shared VLAN Learning, learning/lookup is based on MAC addresses - not on VLAN IDs.
- `ivl` - Independent VLAN Learning, learning/lookup is based on both MAC addresses and VLAN IDs.
</ArgTableRow>
<ArgTableRow arg="learn" typ="bool">Enables or disables source MAC learning for VLAN.</ArgTableRow>
<ArgTableRow arg="flood" typ="bool">Enables or disables forced VLAN flooding per VLAN. If enabled, the result of the destination MAC lookup in the UFDB or MFDB is ignored, and the packet is forced to flood in the VLAN.</ArgTableRow>
<ArgTableRow arg="ingress-mirror" typ="bool">Enables the ingress mirror per VLAN to support the VLAN-based mirror function.</ArgTableRow>
<ArgTableRow arg="qos-group" typ="enum (none) { none:0xffffffff }">Defined QoS group from the QoS group menu.</ArgTableRow>
</ArgTable>

## interface/ethernet/switch/vlan 
**Syscap:** rbswitch and oldswitch
**Type:** Directory

The VLAN table of switch chips that keep it in this menu (QCA8337, Atheros8327, Atheros8316, Atheros8227, Atheros7240). Each entry maps a VLAN ID to the ports that may carry it. The `vlan-mode` and `vlan-header` properties in `/interface/ethernet/switch/port` decide how ports use the table. Other switch chips use bridge VLAN filtering instead. See the VLAN table section of [Switch chip features](./docs/bridging-and-switching/switch-chip-features/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">Disabled: the entry is not used.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">Invalid: the entry is not used by the switch chip.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="switch" typ="enum" mandatory="1">Name of the switch for which the respective VLAN entry is intended.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" mandatory="1">VLAN ID of the VLAN member entry. Range: 0..4095.</ArgTableRow>
<ArgTableRow arg="ports" typ="multi { array-id, port: enum
 }" mandatory="1">Member ports of the VLAN, separated by commas, for example `ports=ether1,ether2`. Add the switch CPU port (for example `switch1-cpu`) to let the VLAN reach the router itself.</ArgTableRow>
<ArgTableRow arg="independent-learning" typ="bool">Whether to use independent VLAN learning (IVL, `yes`) or shared VLAN learning (SVL, `no`). With IVL, the switch learns MAC addresses per VLAN, so the same MAC address can be used in several VLANs. Default: `yes`.</ArgTableRow>
</ArgTable>
