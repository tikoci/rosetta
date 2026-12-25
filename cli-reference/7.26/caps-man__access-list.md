# access-list

> Rules that decide which clients may connect to the CAPs. CAPsMAN uses the first matching rule; without one, the client is accepted.

-----------

## caps-man/access-list 
**Package:** wireless-rep
**Type:** Directory

Rules that decide which clients may connect to the CAPs. CAPsMAN uses the first matching rule; without one, the client is accepted.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="mac-address" typ="macAddr" unset="1">MAC address of the client.</ArgTableRow>
<ArgTableRow arg="mac-address-mask" typ="macAddr" unset="1">Mask for `mac-address`, for example `FF:FF:FF:00:00:00` to match the first three bytes.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum { any:0 }" unset="1">Interface the client connects to.</ArgTableRow>
<ArgTableRow arg="signal-range" typ="composite { min: num [-120 .. 120]
, max: num [-120 .. 120]
 }" unset="1">Signal range the client has to be in.</ArgTableRow>
<ArgTableRow arg="allow-signal-out-of-range" typ="alt { signal-out-of-range-always: enum (always) { always:0 }
, signal-out-of-range-time: time
 }" unset="1">How long the client signal may be out of `signal-range`.</ArgTableRow>
<ArgTableRow arg="ssid-regexp" typ="string" unset="1">Regular expression for the SSID.</ArgTableRow>
<ArgTableRow arg="time" typ="super { start: time [0 .. 86400]
, [end] -time [0 .. 86400]
, [day] ,ubit (sun, mon, tue, wed, thu, fri, sat)
 }" unset="1">Time of day and days when the rule matches.</ArgTableRow>
<ArgTableRow arg="action" typ="enum (accept | reject | query-radius)" unset="1">What to do with a matching client: `accept`, `reject`, or `query-radius` (ask a RADIUS server).</ArgTableRow>
<ArgTableRow arg="ap-tx-limit" typ="num" unset="1">Speed limit towards the client.</ArgTableRow>
<ArgTableRow arg="client-tx-limit" typ="num" unset="1">Speed limit from the client (RouterOS clients only).</ArgTableRow>
<ArgTableRow arg="private-passphrase" typ="string" unset="1">Passphrase for this client with PSK authentication.</ArgTableRow>
<ArgTableRow arg="radius-accounting" typ="bool" unset="1">Whether RADIUS accounting is used for this client.</ArgTableRow>
<ArgTableRow arg="client-to-client-forwarding" typ="bool" unset="1">Whether traffic from this client to other clients of the same interface is forwarded.</ArgTableRow>
<ArgTableRow arg="vlan-mode" typ="enum (no-tag | use-tag | use-service-tag)" unset="1">VLAN tagging of this client's traffic.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" unset="1">VLAN of this client.</ArgTableRow>
</ArgTable>
