# advertisements

> Advertising reports that the scanner has received. The list holds 1024 reports: when it is full, each new report replaces the oldest one. Every property can be used to filter the list with print where. clear empties...

-----------

## iot/bluetooth/scanners/advertisements 
**Package:** iot
**Type:** Directory

Advertising reports that the scanner has received. The list holds 1024 reports: when it is full, each new report replaces the oldest one. Every property can be used to filter the list with `print where`. [`clear`](./docs/cli-reference/iot/bluetooth/scanners/advertisements/clear/) empties the list. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="device" typ="enum">Bluetooth device that received the report.</ArgTableRow>
<ArgTableRow arg="pdu-type" typ="enum (adv-ind | adv-direct-ind | adv-scan-ind | adv-noconn-ind | scan-rsp | unknown) { adv-ind:0, adv-direct-ind:1, adv-scan-ind:2, adv-noconn-ind:3, scan-rsp:4, unknown:5 }">PDU type of the advertisement: `adv-ind`, `adv-direct-ind`, `adv-scan-ind`, `adv-noconn-ind`, `scan-rsp` or `unknown`.</ArgTableRow>
<ArgTableRow arg="time" typ="date">Date and time when the report was received.</ArgTableRow>
<ArgTableRow arg="epoch" typ="num">Time when the report was received, in milliseconds since the Unix epoch.</ArgTableRow>
<ArgTableRow arg="address-type" typ="enum (public | random) { public:0, random:1 }">Address type of the advertiser: `public` or `random`.</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr">Advertiser Bluetooth address.</ArgTableRow>
<ArgTableRow arg="rssi" typ="num">Signal strength of the received advertisement, in dBm. In a `where` filter, compare with the plain number, for example `where rssi > -40`.</ArgTableRow>
<ArgTableRow arg="length" typ="num">Advertisement data length, in bytes.</ArgTableRow>
<ArgTableRow arg="data" typ="string">Advertisement data (the AdvData part of the payload) in hex format.</ArgTableRow>
<ArgTableRow arg="phy" typ="enum (1M | 2M | CODED-S8 | CODED-S2 | NONE) { 1M:0, 2M:1, CODED-S8:2, CODED-S2:3, NONE:4 }">Advertisement primary PHY</ArgTableRow>
<ArgTableRow arg="phy-secondary" typ="enum (1M | 2M | CODED-S8 | CODED-S2 | NONE) { 1M:0, 2M:1, CODED-S8:2, CODED-S2:3, NONE:4 }">Advertisement secondary PHY</ArgTableRow>
<ArgTableRow arg="legacy" typ="bool">Advertisement legacy compatibility</ArgTableRow>
<ArgTableRow arg="filter-comment" typ="string">Comment of the [`whitelist`](./docs/cli-reference/iot/bluetooth/whitelist/) entry that matches the advertiser address, with either filter policy. Empty when no entry matches.</ArgTableRow>
</ArgTable>
