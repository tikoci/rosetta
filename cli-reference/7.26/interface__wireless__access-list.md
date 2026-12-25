# access-list

> Rules that an access point checks when a client connects: accept or reject it, and set its connection parameters. See Access list.

-----------

## interface/wireless/access-list 
**Package:** wireless-rep
**Type:** Directory

Rules that an access point checks when a client connects: accept or reject it, and set its connection parameters. See [Access list](./docs/wireless/abgn/wireless-interface/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="mac-address" typ="macAddr">Rule matches client with the specified MAC address. Value *00:00:00:00:00:00* matches always. Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum { any:0 }">Wireless interface the rule applies to. `any` matches all wireless interfaces. Default: `any`.</ArgTableRow>
<ArgTableRow arg="signal-range" typ="composite { min: num [-120 .. 120]
, max: num [-120 .. 120]
 }">Rule matches if the signal strength of the client is within the range. Default: `-120..120`.</ArgTableRow>
<ArgTableRow arg="allow-signal-out-of-range" typ="alt { signal-out-of-range-always: enum (always) { always:0 }
, signal-out-of-range-time: time
 }">Permits the client's signal to be out of the range always or for some time interval. Default: `10s`.</ArgTableRow>
<ArgTableRow arg="authentication" typ="bool">
- `no` - Client association will always fail.
- `yes` (default) - Use authentication procedure that is specified in the **security-profile** of the interface.
</ArgTableRow>
<ArgTableRow arg="forwarding" typ="bool">
- `no` - Client cannot send frames to other stations that are connected to the same access point.
- `yes` (default) - Client can send frames to other stations on the same access point.
</ArgTableRow>
<ArgTableRow arg="ap-tx-limit" typ="num">Limit rate of data transmission to this client. Value *0* means no limit. Value is in bits per second. Default: `0`.</ArgTableRow>
<ArgTableRow arg="client-tx-limit" typ="num">Ask client to limit rate of data transmission. Value *0* means no limit. This is a proprietary extension that is supported by RouterOS clients. Value is in bits per second. Default: `0`.</ArgTableRow>
<ArgTableRow arg="private-algo" typ="enum (none | 40bit-wep | 104bit-wep | aes-ccm | tkip) { none:0, 40bit-wep:1, 104bit-wep:2, aes-ccm:3, tkip:4 }">Only for WEP modes. Default: `none`.</ArgTableRow>
<ArgTableRow arg="private-key" typ="string">Only for WEP modes.</ArgTableRow>
<ArgTableRow arg="private-pre-shared-key" typ="string">Used in WPA PSK mode.</ArgTableRow>
<ArgTableRow arg="time" typ="super { start: time [0 .. 86400]
, [end] -time [0 .. 86400]
, [day] ,ubit (sun, mon, tue, wed, thu, fri, sat)
 }">Rule will match only during the specified time. Station will be disconnected after the specified time ends. Both start and end time are expressed as time since midnight, 00:00. Rule will match only during the specified days of the week.</ArgTableRow>
<ArgTableRow arg="management-protection-key" typ="string"></ArgTableRow>
<ArgTableRow arg="vlan-mode" typ="enum (default | no-tag | use-tag | use-service-tag)">VLAN tagging of this client's traffic. With `use-tag`, the client's traffic is tagged with `vlan-id` instead of the VLAN of the interface. Default: `default`.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">VLAN ID for the client's traffic when `vlan-mode` is `use-tag`. Default: `1`.</ArgTableRow>
</ArgTable>
