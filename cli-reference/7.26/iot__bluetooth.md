# bluetooth

> Bluetooth devices (chips) of the router, with their addresses, antenna and traffic counters. print stats shows the counters and reset-counters clears them. The scanner, advertiser and whitelist settings of a device...

-----------

## iot/bluetooth 
**Package:** iot
**Type:** Directory

Bluetooth devices (chips) of the router, with their addresses, antenna and traffic counters. `print stats` shows the counters and [`reset-counters`](./docs/cli-reference/iot/bluetooth/reset-counters/) clears them. The scanner, advertiser and whitelist settings of a device are in the [`scanners`](./docs/cli-reference/iot/bluetooth/scanners/), [`advertisers`](./docs/cli-reference/iot/bluetooth/advertisers/) and [`whitelist`](./docs/cli-reference/iot/bluetooth/whitelist/) menus. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="offline">The Bluetooth device is offline.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the Bluetooth device. The other Bluetooth menus refer to the device by this name in their `device` property, and follow a rename. Default: bt1.</ArgTableRow>
<ArgTableRow arg="random-static-address" typ="macAddr">Random static address of the device. The scanner and the advertiser use it when their `own-address-type` is `random-static`. The two most significant bits of the address must be 1, so the first octet is `C0` or higher, and the remaining bits must not be all 0 or all 1. Other values are refused with `invalid random static address`. The address is part of the configuration and stays the same after a reboot.</ArgTableRow>
<ArgTableRow arg="antenna" typ="enum (internal | external) { internal:0, external:1 }">
Antenna that the Bluetooth chip uses.
- `internal` (default) - The built-in antenna.
- `external` - An external antenna.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="public-address" typ="macAddr">Public address of the device, the permanent address registered with the IEEE. It cannot be changed. `00:00:00:00:00:00` means that the device has no public address assigned.</ArgTableRow>
<ArgTableRow arg="rx-bytes" typ="num">Bytes received from the Bluetooth chip.</ArgTableRow>
<ArgTableRow arg="tx-bytes" typ="num">Bytes sent to the Bluetooth chip.</ArgTableRow>
<ArgTableRow arg="rx-errors" typ="num">Receive errors.</ArgTableRow>
<ArgTableRow arg="tx-errors" typ="num">Transmit errors.</ArgTableRow>
<ArgTableRow arg="rx-evt" typ="num">Events received from the Bluetooth chip.</ArgTableRow>
<ArgTableRow arg="tx-cmd" typ="num">Commands sent to the Bluetooth chip.</ArgTableRow>
<ArgTableRow arg="rx-acl" typ="num">Data packets received over Bluetooth connections.</ArgTableRow>
<ArgTableRow arg="tx-acl" typ="num">Data packets sent over Bluetooth connections.</ArgTableRow>
</ArgTable>
