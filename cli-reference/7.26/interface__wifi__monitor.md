# monitor

> Shows the current state of Wi-Fi interfaces: the channel, the transmit power, the number of clients on an AP, and the AP that a station is connected to.

-----------

## interface/wifi/monitor 
**Type:** Command

Shows the current state of Wi-Fi interfaces: the channel, the transmit power, the number of clients on an AP, and the AP that a station is connected to.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="string">State of the interface, for example `running` for an AP, `scanning` or `authorized` for a station, or `disabled`.</ArgTableRow>
<ArgTableRow arg="channel" typ="string">Channel in use: the frequency of the control channel, the standard and the position of the extension channels.</ArgTableRow>
<ArgTableRow arg="ap-address" typ="macAddr">In station mode, the BSSID of the AP that the interface is connected to.</ArgTableRow>
<ArgTableRow arg="registered-peers" typ="num">Number of associated clients.</ArgTableRow>
<ArgTableRow arg="authorized-peers" typ="num">Number of clients that passed authentication.</ArgTableRow>
<ArgTableRow arg="tx-power" typ="num">Transmit power in dBm.</ArgTableRow>
<ArgTableRow arg="channel-priorities" typ="multi { array-id, channel: string
 }">Channels that the interface can use. On an AP, the number before each channel is its priority group.</ArgTableRow>
<ArgTableRow arg="afc-status" typ="string"></ArgTableRow>
<ArgTableRow arg="afc-sp-rules" typ="multi { array-id, channel: string
 }"></ArgTableRow>
<ArgTableRow arg="hw-protection-mode" typ="enum (none | rts-cts | cts-to-self)">Frame protection mode in use.</ArgTableRow>
<ArgTableRow arg="mld-link-id" typ="num"></ArgTableRow>
</ArgTable>
