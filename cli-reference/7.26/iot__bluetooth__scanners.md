# scanners

> Scanner settings of each Bluetooth device. An enabled scanner receives the advertising reports of nearby devices: the reports are listed in advertisements, and the devices that sent them in peripheral-devices. The...

-----------

## iot/bluetooth/scanners 
**Package:** iot
**Type:** Directory

Scanner settings of each Bluetooth device. An enabled scanner receives the advertising reports of nearby devices: the reports are listed in [`advertisements`](./docs/cli-reference/iot/bluetooth/scanners/advertisements/), and the devices that sent them in [`peripheral-devices`](./docs/cli-reference/iot/bluetooth/peripheral-devices/). The menu has one entry per Bluetooth device. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The scanner is disabled and the device receives no advertising reports. The scanner is disabled by default. Enable it with `enable` or `disabled=no`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="type" typ="enum (passive | active) { passive:0, active:1 }">
Scanning type.
- `passive` (default) - The scanner only listens for advertisements and sends nothing.
- `active` - When the scanner receives a scannable advertisement, it sends a scan request (SCAN_REQ) to get the scan response (SCAN_RSP) of the advertiser.
</ArgTableRow>
<ArgTableRow arg="interval" typ="num">Time after which the scanner starts to scan the next advertising channel, in milliseconds. Range: 3..10240. Default: 100ms.</ArgTableRow>
<ArgTableRow arg="window" typ="num">Time that the scanner spends scanning one advertising channel, in milliseconds. It cannot be longer than `interval`: a longer value is refused with `scan window must be smaller or equal to scan interval`. Range: 3..10240. Default: 50ms.</ArgTableRow>
<ArgTableRow arg="own-address-type" typ="enum (public | random-static | rpa-fallback-to-public | rpa-fallback-to-random) { public:0, random-static:1, rpa-fallback-to-public:2, rpa-fallback-to-random:3 }">
Address type used in scan requests, when `type=active`.
- `public` - Use the public address of the device, the permanent address registered with the IEEE.
- `random-static` (default) - Use the `random-static-address` set in [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/).
- `rpa-fallback-to-public` - Use a resolvable private address (RPA). Only a receiver that has the Identity Resolving Key (IRK) of the router can resolve it. If the RPA cannot be generated, the public address is used.
- `rpa-fallback-to-random` - Use a resolvable private address (RPA). If the RPA cannot be generated, the random static address is used.
</ArgTableRow>
<ArgTableRow arg="filter-policy" typ="enum (default | whitelist) { default:0, whitelist:1 }">
Which advertisements the Bluetooth controller passes to the scanner.
- `default` (default) - The scanner accepts ADV_IND, ADV_NOCONN_IND, ADV_SCAN_IND and SCAN_RSP PDUs from every advertiser, and ADV_DIRECT_IND PDUs whose TargetA is the address of the scanner.
- `whitelist` - The scanner accepts ADV_IND, ADV_NOCONN_IND, ADV_SCAN_IND and SCAN_RSP PDUs only from advertisers whose address matches an enabled entry of the [`whitelist`](./docs/cli-reference/iot/bluetooth/whitelist/), and ADV_DIRECT_IND PDUs whose TargetA is the address of the scanner.
</ArgTableRow>
<ArgTableRow arg="filter-duplicates" typ="enum (off | keep-oldest | keep-newest | keep-unique) { off:0, keep-oldest:1, keep-newest:2, keep-unique:3 }">
Discard duplicate advertisements from the same advertiser. A duplicate is a report from the same advertiser address, except with `keep-unique`, which compares the data.
- `off` (default) - Keep every report.
- `keep-oldest` - Keep the first report of each advertiser address and discard the later ones. This filtering happens at the controller level, which makes it the most efficient method.
- `keep-newest` - Keep the newest report of each advertiser address. Each new report replaces the previous one.
- `keep-unique` - Keep the reports that have a unique payload. When the same data (AdvData) arrives again from the same advertiser, only the first report is kept.
</ArgTableRow>
<ArgTableRow arg="phy" typ="enum (1M | 2M | CODED) { 1M:0, 2M:1, CODED:2 }">
Physical layer that the device scans on.
- `1M` (default) - The standard rate of 1 Mbps, average range.
- `2M` - The highest rate of 2 Mbps, short range.
- `CODED` - The lowest rate of 125 kbps, longer range. A device whose Bluetooth chip does not support it refuses the value with `target phy is not supported`.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="device" typ="enum">Bluetooth device from [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/) that the scanner settings belong to.</ArgTableRow>
</ArgTable>
