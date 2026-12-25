# advertisers

> Advertiser settings of each Bluetooth device. An enabled advertiser broadcasts advertising packets whose payload is built from the selected ad-structures. The menu has one entry per Bluetooth device. See Bluetooth.

-----------

## iot/bluetooth/advertisers 
**Package:** iot
**Type:** Directory

Advertiser settings of each Bluetooth device. An enabled advertiser broadcasts advertising packets whose payload is built from the selected [`ad-structures`](./docs/cli-reference/iot/bluetooth/advertisers/ad-structures/). The menu has one entry per Bluetooth device. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The advertiser is disabled and the device broadcasts no advertising packets. The advertiser is disabled by default. Enable it with `enable` or `disabled=no`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="min-interval" typ="num">Minimum interval between advertising packets, in milliseconds. It cannot be longer than `max-interval`. Range: 20..10240. Default: 1280ms.</ArgTableRow>
<ArgTableRow arg="max-interval" typ="num">Maximum interval between advertising packets, in milliseconds. The packets are broadcast every `min-interval` to `max-interval` milliseconds. Range: 20..10240. Default: 2560ms.</ArgTableRow>
<ArgTableRow arg="own-address-type" typ="enum (public | random-static | rpa-fallback-to-public | rpa-fallback-to-random)">
Address type used in the AdvA field of the advertising packets.
- `public` - Use the public address of the device, the permanent address registered with the IEEE.
- `random-static` (default) - Use the `random-static-address` set in [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/).
- `rpa-fallback-to-public` - Use a resolvable private address (RPA). Only a receiver that has the Identity Resolving Key (IRK) of the router can resolve it. If the RPA cannot be generated, the public address is used.
- `rpa-fallback-to-random` - Use a resolvable private address (RPA). If the RPA cannot be generated, the random static address is used.
</ArgTableRow>
<ArgTableRow arg="channel-map" typ="ubit (37, 38, 39)">Advertising channels to use: any of `37`, `38` and `39`. At least one channel is required. Default: 37,38,39.</ArgTableRow>
<ArgTableRow arg="phy" typ="enum (1M | 2M | CODED) { 1M:0, 2M:1, CODED:2 }">
Physical layer that the device advertises on.
- `1M` (default) - The standard rate of 1 Mbps, average range.
- `2M` - The highest rate of 2 Mbps, short range.
- `CODED` - The lowest rate of 125 kbps, longer range. A device whose Bluetooth chip does not support it refuses the value with `target phy is not supported`.
</ArgTableRow>
<ArgTableRow arg="legacy" typ="bool">
Advertising type.
- `yes` (default) - Legacy advertising. The payload is limited to 31 bytes and is sent on the primary advertising channels only.
- `no` - Extended advertising. The payload can be up to 191 bytes, and primary and secondary channels are used at the same time. A device whose Bluetooth chip supports only legacy advertising refuses the value with `only legacy payloads supported`.
</ArgTableRow>
<ArgTableRow arg="ad-structures" typ="multi { array-id, structure: enum
 }">Names of the [`ad-structures`](./docs/cli-reference/iot/bluetooth/advertisers/ad-structures/) that make up the payload (AdvData) of the advertising packets, separated by commas. A list whose total size is over the limit of the advertising type is refused. Default: empty.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="device" typ="enum">Bluetooth device from [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/) that the advertiser settings belong to.</ArgTableRow>
<ArgTableRow arg="ad-size" typ="num">Total size of the selected AD structures, in bytes. Each structure takes its data length plus two bytes, for the length and the type.</ArgTableRow>
</ArgTable>
