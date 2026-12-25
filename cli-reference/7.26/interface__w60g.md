# w60g

> Settings of the 60 GHz (802.11ad and 802.11ay) interfaces. For link examples, see W60G.

-----------

## interface/w60g 
**Syscap:** 60ghz
**Package:** wireless-rep
**Type:** Directory

Settings of the 60 GHz (802.11ad and 802.11ay) interfaces. For link examples, see [W60G](./docs/wireless/w60g/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The interface is disabled.</ArgTableRow>
<ArgTableRow arg="R" typ="running">The interface is running. In the `bridge` and `ap-bridge` modes this flag stays off, and the `wlan60-station` interfaces carry the running state.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface. Default: wlan60-1.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Layer 3 maximum transmission unit (`32..8192`). Default: 1500.</ArgTableRow>
<ArgTableRow arg="l2mtu" typ="num">Layer 2 maximum transmission unit, up to 7882. Default: 1600.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the radio interface.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">
Address Resolution Protocol mode.
- `enabled` (default) - The interface uses ARP.
- `disabled` - The interface does not use ARP.
- `local-proxy-arp` - The router performs proxy ARP on the interface and sends replies to the same interface.
- `proxy-arp` - The router performs proxy ARP on the interface and sends replies to other interfaces.
- `reply-only` - The interface replies only to requests from IP and MAC address pairs that are static entries in the [ARP table](./docs/cli-reference/ip/arp.md). No dynamic entries are stored, so a static entry must exist for the communication to work.
</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }">How long an ARP entry is kept after the last packet from its IP address. `auto` uses the `arp-timeout` value of `/ip/settings`. Default: auto.</ArgTableRow>
<ArgTableRow arg="region" typ="enum (no-region-set | usa | canada | asia | eu | japan | australia | china) { no-region-set:0, usa:1, canada:2, asia:3, eu:4, japan:5, australia:6, china:7 }">Limits the frequencies to those of the selected region. A frequency outside the region is refused. `default-scan-list` shows the frequencies that the region allows. The value after a reset depends on the device, for example `eu` on Cube 60Pro ac.</ArgTableRow>
<ArgTableRow arg="mode" typ="enum (ap-bridge | station-bridge | sniff | bridge)">
Operation mode.
- `bridge` - The access point side of a point-to-point link. Accepts one station.
- `ap-bridge` - Access point for several stations. More than one connected station needs a level 4 license.
- `station-bridge` - Station that connects to a `bridge` or `ap-bridge` device.
- `sniff` - Captures nearby 802.11ad frames for the packet sniffer. The interface does not form a link in this mode.
</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">Name of the wireless network (up to 32 characters). Both sides of a link need the same value. The default is the system identity.</ArgTableRow>
<ArgTableRow arg="frequency" typ="enum (auto | 58320 | 60480 | 62640 | 64800 | 66000 | 66960) { auto:0, 58320:58320, 60480:60480, 62640:62640, 64800:64800, 66000:66000, 66960:66960 }">Frequency of the access point in MHz. Used only in the `bridge` and `ap-bridge` modes. Default: auto.</ArgTableRow>
<ArgTableRow arg="scan-list" typ="multi { array-id, frequency: enum (58320 | 60480 | 62640 | 64800 | 66000 | 66960) { 58320:58320, 60480:60480, 62640:62640, 64800:64800, 66000:66000, 66960:66960 }
 }">Frequencies in MHz on which a station looks for an access point. When it is not set, the station uses `default-scan-list`.</ArgTableRow>
<ArgTableRow arg="password" typ="string">Password for the AES encryption of the link. Both sides of a link need the same value. Empty by default; Wireless Wire kits come with a random password that matches on both units.</ArgTableRow>
<ArgTableRow arg="tx-sector" typ="num">Locks the antenna to one radiation pattern (`0..63`) and turns off beamforming. Default: auto.</ArgTableRow>
<ArgTableRow arg="put-stations-in-bridge" typ="iface_enum { none:0 }">Bridge to which the interfaces of connected stations are added as dynamic ports. Used in the `bridge` and `ap-bridge` modes. Default: none.</ArgTableRow>
<ArgTableRow arg="isolate-stations" typ="bool">Blocks traffic between the stations of the access point. Dynamic bridge ports of the stations get `horizon=1`. Default: yes.</ArgTableRow>
<ArgTableRow arg="mdmg-fix" typ="bool">Experimental setting for wAP 60Gx3 devices. It can make point-to-multipoint links more stable in some cases. Default: no.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="default-name" typ="string"></ArgTableRow>
<ArgTableRow arg="default-scan-list" typ="multi { array-id, frequency: enum (58320 | 60480 | 62640 | 64800 | 66000 | 66960 | 69120) { 58320:58320, 60480:60480, 62640:62640, 64800:64800, 66000:66000, 66960:66960, 69120:69120 }
 }">Frequencies in MHz that the `region` setting allows. Stations use this list when `scan-list` is not set.</ArgTableRow>
<ArgTableRow arg="beamforming-event" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-io-msdu" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-sw-msdu" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-fw-msdu" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-ppdu" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-ppdu-from-q" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-mpdu-new" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-mpdu-total" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-mpdu-retry" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-ppdu" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-mpdu-crc-err" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-mpdu-crc-ok" typ="num"></ArgTableRow>
</ArgTable>
