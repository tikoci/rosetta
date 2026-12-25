# nstreme-dual

> RouterOS directory reference for /interface/wireless/nstreme-dual.

-----------

## interface/wireless/nstreme-dual 
**Package:** wireless-rep
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
<ArgTableRow arg="R" typ="running"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of an entry.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Default: `1500`.</ArgTableRow>
<ArgTableRow arg="l2mtu" typ="num"></ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">ARP. Default: `enabled`.</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }"></ArgTableRow>
<ArgTableRow arg="disable-running-check" typ="bool">Whether the interface should always be treated as running even if there is no connection to a remote peer. Default: `no`.</ArgTableRow>
<ArgTableRow arg="tx-radio" typ="iface_enum">Name of the interface used for transmitting.</ArgTableRow>
<ArgTableRow arg="rx-radio" typ="iface_enum">Name of the interface used for receiving.</ArgTableRow>
<ArgTableRow arg="remote-mac" typ="macAddr">Which MAC address to connect to (this would be the remote receiver card's MAC address). Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="tx-band" typ="enum (2ghz-b | 2ghz-onlyg | 2ghz-b/g | 5ghz-a | 5ghz-onlyn | 5ghz-a/n | 2ghz-onlyn | 2ghz-b/g/n | 2ghz-g/n)">Operating band of the transmitting radio.</ArgTableRow>
<ArgTableRow arg="tx-channel-width" typ="enum (20mhz | 40mhz | 10mhz | 5mhz)">Default: `20mhz`.</ArgTableRow>
<ArgTableRow arg="tx-frequency" typ="num">TX card operation frequency in Mhz.</ArgTableRow>
<ArgTableRow arg="rx-band" typ="enum (2ghz-b | 2ghz-onlyg | 2ghz-b/g | 5ghz-a | 5ghz-onlyn | 5ghz-a/n | 2ghz-onlyn | 2ghz-b/g/n | 2ghz-g/n)">Operating band of the receiving radio.</ArgTableRow>
<ArgTableRow arg="rx-channel-width" typ="enum (20mhz | 40mhz | 10mhz | 5mhz)">Default: `20mhz`.</ArgTableRow>
<ArgTableRow arg="rx-frequency" typ="num">RX card operation frequency in Mhz.</ArgTableRow>
<ArgTableRow arg="disable-csma" typ="bool">Disable CSMA/CA (better performance). Default: `no`.</ArgTableRow>
<ArgTableRow arg="rates-b" typ="ubit (1Mbps, 2Mbps, 5.5Mbps, 11Mbps)">Rates to be supported in 802.11b standard. Default: `1Mbps,2Mbps,5.5Mbps,11Mbps`.</ArgTableRow>
<ArgTableRow arg="rates-a/g" typ="ubit (6Mbps, 9Mbps, 12Mbps, 18Mbps, 24Mbps, 36Mbps, 48Mbps, 54Mbps)">Rates to be supported in 802.11a or 802.11g standard. Default: `6Mbps,9Mbps,12Mbps,18Mbps,24Mbps,36Mbps,48Mbps,54Mbps`.</ArgTableRow>
<ArgTableRow arg="ht-rates" typ="ubit (1, 2, 3, 4, 5, 6, 7, 8)">Default: `1,2,3,4,5,6,7,8`.</ArgTableRow>
<ArgTableRow arg="ht-guard-interval" typ="enum (long | short | both) { long:1, short:2, both:3 }">Default: `long`.</ArgTableRow>
<ArgTableRow arg="ht-channel-width" typ="enum (20mhz | 40mhz | 2040mhz) { 20mhz:1, 40mhz:2, 2040mhz:3 }">Default: `20mhz`.</ArgTableRow>
<ArgTableRow arg="ht-streams" typ="enum (single | double | both) { single:1, double:2, both:3 }">Default: `single`.</ArgTableRow>
<ArgTableRow arg="framer-policy" typ="enum (none | best-fit | exact-size) { none:0, best-fit:1, exact-size:2 }">
The method of combining frames. A number of frames may be combined into one bigger one to reduce the amount of protocol overhead (and thus increase speed). The card is not waiting for frames, but in case a number of packets are queued for transmitting, they can be combined. There are several methods of framing:
- `none` (default) - Do nothing special, do not combine packets.
- `best-fit` - Put as many packets as possible in one frame, until the framer-limit limit is met, but do not fragment packets.
- `exact-size` - Put as many packets as possible in one frame, until the framer-limit limit is met, even if fragmentation will be needed (best performance)
</ArgTableRow>
<ArgTableRow arg="framer-limit" typ="num">Maximal frame size. Default: `2560`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="mac-address" typ="macAddr"></ArgTableRow>
</ArgTable>
