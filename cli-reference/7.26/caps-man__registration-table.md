# registration-table

> Clients connected to the CAPs.

-----------

## caps-man/registration-table 
**Package:** wireless-rep
**Type:** Directory

Clients connected to the CAPs.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum">CAP interface of the client.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID the client is connected to.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the client.</ArgTableRow>
<ArgTableRow arg="radio-name" typ="string"></ArgTableRow>
<ArgTableRow arg="tx-rate" typ="string"></ArgTableRow>
<ArgTableRow arg="rx-rate" typ="string"></ArgTableRow>
<ArgTableRow arg="tx-signal" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-signal" typ="num">Signal of the client, as the access point receives it.</ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time since the client connected.</ArgTableRow>
<ArgTableRow arg="packets" typ="composite { tx: num
, rx: num
 }"></ArgTableRow>
<ArgTableRow arg="bytes" typ="composite { tx: num
, rx: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-rate-set" typ="string"></ArgTableRow>
<ArgTableRow arg="eap-identity" typ="string">EAP identity of the client.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">VLAN of the client.</ArgTableRow>
<ArgTableRow arg="last-ip" typ="ipAddr"></ArgTableRow>
</ArgTable>
