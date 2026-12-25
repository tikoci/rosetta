# Bluetooth

> Bluetooth Low Energy in RouterOS: scan for nearby devices and tags, read decoded MikroTik, iBeacon and Eddystone payloads, limit the scanner with a whitelist, filter duplicate reports, advertise from the router and...

# Bluetooth

Bluetooth is a short-range wireless technology that allows broadcasting data over specific Bluetooth channels. A router with a Bluetooth Low Energy chip, such as the [KNOT](https://mikrotik.com/product/knot), uses it in three ways:

- The scanner receives the advertising packets that nearby devices broadcast, for example [Bluetooth tags](./docs/internet-of-things/bluetooth/mikrotik-beacon-manager/). This is the main application of the Bluetooth interface in RouterOS.
- The advertiser broadcasts advertising packets from the router.
- A connection reads and writes the characteristics of one device.

A typical setup is a KNOT that listens to the tags in a warehouse or a cold room, reads their temperature, battery level and movement triggers, and forwards the data to a server. The pages of this section show such setups with MQTT, HTTPS, email and cloud platforms, and describe the tags and their payload formats:

<DocCardList />

## Prerequisites

- A device with a built-in Bluetooth chip, like the [KNOT](https://mikrotik.com/product/knot) or the [KNOT Embedded LTE](https://mikrotik.com/product/knot_embedded_lte4), needs the `iot` package.
- On a device of the ARM or ARM64 architecture that has a USB port, the `iot-bt-extra` package enables Bluetooth with a USB Bluetooth adapter. The adapter must support LE 4.0 or newer. Not all Bluetooth adapters were tested, and no list of supported adapters is available.

Both are extra packages. See [Packages](./docs/getting-started/installation-and-upgrade/packages/) for how to install them.

## Find the devices around the router

The scanner is disabled by default. Enable it for the Bluetooth device, `bt1` on a KNOT:

```ros
/iot/bluetooth/scanners/enable bt1
```

Check the scanner. An entry without the `X` flag is enabled:

```ros
[admin@MikroTik] > /iot/bluetooth/scanners/print detail
0  device=bt1 type=passive interval=100ms window=50ms
   own-address-type=random-static filter-policy=default filter-duplicates=off
   phy=1M
```

With these default settings the scanner listens passively and accepts the advertisements of every device in range. Each device that the scanner hears gets an entry in the `peripheral-devices` list. Where many phones and other Bluetooth devices are in range, the list is long. To list only the devices that send the MikroTik tag payload, use `/iot/bluetooth/peripheral-devices/print where beacon-types~"mikrotik"`. To see everything the router knows about one device, print its entry by its address:

```ros
[admin@MikroTik] > /iot/bluetooth/peripheral-devices/print detail \
    where address=DC:2C:6E:0F:C0:3D
0  address-type=public address=DC:2C:6E:0F:C0:3D name="DC:2C:6E:0F:C0:3D"
   persist=no mtik-key="" rssi=-45
   last-data="0201060303AAFE1116AAFE20000B9417E1001277A815A4637F"
   last-seen=2026-12-07 12:57:35
   beacon-types=mikrotik,ibeacon,eddystone-uid,eddystone-tlm mtik-version=1
   mtik-encrypted=no mtik-acc-x=0g mtik-acc-y=0g mtik-acc-z=0g
   mtik-temperature=23.937C mtik-battery=94% mtik-uptime=36309485s
   mtik-flags="" ibeacon-uuid="88888888-8888-3333-3333-333333333333"
   ibeacon-major=65535 ibeacon-minor=8 ibeacon-rssi-at-1m=-68dBm
   eddy-rssi-at-1m=-27dBm eddy-namespace="22222222222222222228"
   eddy-instance="000000000003" eddy-version=0 eddy-battery-voltage=2.964V
   eddy-temperature=23.878C eddy-packet-count=1210280 eddy-uptime=36309491.1s
```

RouterOS decodes MikroTik, iBeacon, Eddystone-UID and Eddystone-TLM payloads and shows their values in the entry:

- `beacon-types` lists the payload types that the device sends.
- The `mtik-` values come from the MikroTik payload: acceleration, temperature, battery level, uptime and the triggers that caused the advertisement. The [MikroTik tag advertisement formats](./docs/internet-of-things/bluetooth/mikrotik-beacon-manager/mikrotik-tag-advertisement-formats/) page describes this payload.
- The `ibeacon-` and `eddy-` values come from the iBeacon and Eddystone payloads.
- `last-data` is the last received payload in hex format, and `rssi` and `last-seen` show how strong and how recent it was.

A device that sends none of the payload types that RouterOS decodes has an entry with an empty `beacon-types`.

### Name a tag and keep it in the list

RouterOS removes a device from the list when no advertisement has arrived from it for more than a minute. To recognise your own tag and to keep its entry when the tag is out of range, give the entry a name and set `persist=yes`:

```ros
/iot/bluetooth/peripheral-devices/set \
    [find address=DC:2C:6E:0F:C0:3D] name=cold-room persist=yes
```

```ros
[admin@MikroTik] > /iot/bluetooth/peripheral-devices/print \
    where name=cold-room
Columns: NAME, ADDRESS, RSSI
#  NAME       ADDRESS            RSSI
0  cold-room  DC:2C:6E:0F:C0:3D  -45
```

When a persistent device stops advertising, its entry keeps the name, `rssi`, `last-data` and `last-seen`, and the decoded values are cleared until the next advertisement arrives. A persistent entry and its name are kept over a reboot. The `peripheral-devices` list is not part of the configuration export.

A script reads the decoded values with `get`. The temperature is returned in thousandths of a degree Celsius:

```ros
[admin@MikroTik] > :put [/iot/bluetooth/peripheral-devices/get \
    [find name=cold-room] mtik-temperature]
23937
```

## Receive only your own tags

With the default filter policy the scanner reports every advertiser in range. To receive only the devices that you choose, add their addresses to the whitelist and switch the scanner to the whitelist policy. A whitelist entry needs the Bluetooth device, the address type and the address:

```ros
/iot/bluetooth/whitelist/add device=bt1 address-type=public \
    address=DC:2C:6E:0F:C0:3D comment=cold-room
/iot/bluetooth/scanners/set bt1 filter-policy=whitelist
```

```ros
[admin@MikroTik] > /iot/bluetooth/whitelist/print
Columns: DEVICE, ADDRESS-TYPE, ADDRESS
# DEVICE  ADDRESS-TYPE  ADDRESS
;;; cold-room
0 bt1     public        DC:2C:6E:0F:C0:3D
```

The scanner then accepts advertisements only from the addresses that match an enabled whitelist entry. The advertising reports and the `peripheral-devices` list contain only these devices, and the other devices leave the `peripheral-devices` list when their entries time out. The address type must match too: an entry with `address-type=random` does not match a tag that uses a public address. Use `address-type=any` to match both types.

To whitelist a group of addresses, use an asterisk in place of the last octets. This entry matches all addresses that begin with `DC:2C:6E`:

```ros
/iot/bluetooth/whitelist/add device=bt1 address-type=any \
    address=DC:2C:6E:*:*:* comment="MikroTik tags"
```

```ros
[admin@MikroTik] > /iot/bluetooth/whitelist/print
Columns: DEVICE, ADDRESS-TYPE, ADDRESS
# DEVICE  ADDRESS-TYPE  ADDRESS
;;; cold-room
0 bt1     public        DC:2C:6E:0F:C0:3D
;;; MikroTik tags
1 bt1     any           DC:2C:6E:*:*:*
```

A wildcard asterisk cannot be used in-between specific octets: `AA:*:*:BB:*:*` is an invalid entry. Valid entries are:

- `AA:BB:CC:DD:*:*`
- `AA:BB:CC:DD:EE:*`
- `AA:*:*:*:*:*`

## Read the advertising reports

The scanner stores each received advertising packet as an advertising report. Print the reports in a compact table:

```ros
[admin@MikroTik] > /iot/bluetooth/scanners/advertisements/print \
    proplist=time,address,rssi,length
Columns: TIME, ADDRESS, RSSI, LENGTH
#  TIME                 ADDRESS            RSSI    LENGTH
;;; cold-room
0  2026-12-07 12:57:59  DC:2C:6E:0F:C0:3D  -41dBm      25
;;; cold-room
1  2026-12-07 12:58:05  DC:2C:6E:0F:C0:3D  -42dBm      30
;;; cold-room
2  2026-12-07 12:58:05  DC:2C:6E:0F:C0:3D  -42dBm      31
;;; cold-room
3  2026-12-07 12:58:09  DC:2C:6E:0F:C0:3D  -42dBm      25
;;; cold-room
4  2026-12-07 12:58:19  DC:2C:6E:0F:C0:3D  -52dBm      25
;;; cold-room
5  2026-12-07 12:58:29  DC:2C:6E:0F:C0:3D  -46dBm      25
```

The `;;;` line of each report is the comment of the whitelist entry that matches the advertiser. The same text is in the `filter-comment` property of the report.

The list is limited to 1024 entries. When the list is full, each new report overwrites the oldest one. To empty the list, run `/iot/bluetooth/scanners/advertisements/clear`.

Every property of a report can be used as a filter. For example, print the reports of one address, or the reports with a signal stronger than -40 dBm:

```ros
/iot/bluetooth/scanners/advertisements/print \
    where address=DC:2C:6E:0F:C0:3D
/iot/bluetooth/scanners/advertisements/print where rssi > -40
```

`print detail` shows all properties of a report, with the payload in the `data` property. The [CLI reference of the reports](./docs/cli-reference/iot/bluetooth/scanners/advertisements/) describes each property.

## Reduce duplicate reports

A tag that advertises every few seconds fills the report list with reports from the same address. The `filter-duplicates` setting of the scanner decides which of them are kept. A duplicate advertising report is an advertising report sent from the same device address. The data (the AdvData part of the payload) can differ, and it is not considered when duplicates are determined, except with `keep-unique`. For example, when the Bluetooth interface receives 10 payloads, one after another, from the same tag:

- With `keep-oldest`, the list shows only the first payload received from that tag, and the 9 payloads that follow are filtered out.
- With `keep-newest`, the list shows only the last payload received from that tag, because each payload replaces the previous one.
- With `keep-unique`, the list shows every payload whose data differs from the payloads already received from that tag. Identical copies are discarded.
- With `off`, the default, the list shows all 10 payloads.

To keep one current report for each tag, use `keep-newest`:

```ros
/iot/bluetooth/scanners/set bt1 filter-duplicates=keep-newest
```

```ros
[admin@MikroTik] > /iot/bluetooth/scanners/advertisements/print detail
0  ;;; cold-room
   device=bt1 pdu-type=adv-noconn-ind time=2026-12-07 12:59:49
   epoch=1796648389676ms address-type=public address=DC:2C:6E:0F:C0:3D
   rssi=-52dBm length=25
   data="02010615ff4f09010099b9000000000000e117790a2a02405e" phy=1M
   phy-secondary=NONE legacy=yes filter-comment="cold-room"
```

## Decode a payload

The `decode-ad` command decodes a MikroTik, iBeacon, Eddystone-UID or Eddystone-TLM payload that you give it in hex format, for example the `data` of an advertising report. It prints the values of the payload type that it finds:

```ros
[admin@MikroTik] > /iot/bluetooth/decode-ad \
    data=02010615ff4f090100f147000000000000f0176b042a02405e
         type: mikrotik
      version: 1
    encrypted: no
        acc-x: 0g
        acc-y: 0g
        acc-z: 0g
  temperature: 23.937C
       uptime: 36308075s
        flags:
      battery: 94%
```

```ros
[admin@MikroTik] > /iot/bluetooth/decode-ad \
    data=0201061aff4c00021588888888888833333333333333333333ffff0008bc
        type: ibeacon
        uuid: 88888888-8888-3333-3333-333333333333
       major: 65535
       minor: 8
  rssi-at-1m: -68dBm
```

The same values are shown for each device in the `peripheral-devices` list.

A tag can encrypt its MikroTik payload. For an encrypted payload, `decode-ad` shows `encrypted: yes` and zero values. Give the key of the tag, 32 hexadecimal characters, in the `key` argument to decode the values. A `peripheral-devices` entry has the `mtik-key` property for the key of that tag.

## Advertise from the router

The advertiser sets up the Bluetooth chip to broadcast advertising packets. The payload of the packets is built from AD structures. Four types are supported: Shortened Local Name, Complete Local Name, Service Data and Manufacturer Specific Data.

Create an AD structure with the name that the router advertises:

```ros
/iot/bluetooth/advertisers/ad-structures/add name=beacon-name \
    type=short-local-name data=KNOT
```

```ros
[admin@MikroTik] > /iot/bluetooth/advertisers/ad-structures/print
Columns: NAME, TYPE, DATA
#  NAME         TYPE              DATA
0  beacon-name  short-local-name  KNOT
```

Select the structure in the advertiser and enable the advertiser, which is disabled by default:

```ros
/iot/bluetooth/advertisers/set bt1 ad-structures=beacon-name \
    disabled=no
```

```ros
[admin@MikroTik] > /iot/bluetooth/advertisers/print detail
0  device=bt1 min-interval=1280ms max-interval=2560ms
   own-address-type=random-static channel-map=37,38,39 phy=1M legacy=yes
   ad-size=6 ad-structures=beacon-name
```

Advertising packets are broadcast every `min-interval` to `max-interval` milliseconds. `ad-size` shows the size of the payload in bytes.

With the Shortened Local Name type and `data=KNOT`, the AdvData part of the payload looks like this in hexadecimal format:

```text
05 08 4B 4E 4F 54
```

The first octet (`05`) shows the number of bytes to follow (5 bytes), and the second octet (`08`) shows the type (Shortened Local Name). The remaining octets are the data: `4B` is K, `4E` is N, `4F` is O and `54` is T in ASCII.

The same applies to the Complete Local Name type. Only the second octet in the AdvData payload differs and is set to `09`. For the Manufacturer Specific Data type, configure the `data` field in hexadecimal format, starting with the two bytes of the company ID. The second octet for this type is set to `FF`.

Several structures can be selected in `ad-structures`, separated by commas. With legacy advertising (`legacy=yes`, the default), the payload is limited to 31 bytes, and a list of structures that is longer is refused. The [advertiser CLI reference](./docs/cli-reference/iot/bluetooth/advertisers/) describes extended advertising and the other settings.

## Connect to a device

Only the `central` role is supported. The `peripheral device` role, `pairing` and `encryption` options are not supported.

The `/iot/bluetooth/connections` menu has these commands and lists:

- `connect` - Connect to a device that is in the `connectable` state.
- `disconnect` - Disconnect from the device.
- `characteristics` - View all supported characteristics of the device.
- `read` - Read characteristics values.
- `write` - Write characteristics values.
- `subscribe` - Subscribe to a characteristic value.
- `unsubscribe` - Unsubscribe from a characteristic value.
- `async-data` - View subscribed data.

To connect to a Bluetooth device that is in the `connectable` state, use the command (where `pdev` is the device address):

```ros
/iot/bluetooth/connections/connect pdev=DC:2C:6E:0F:C0:3D
```

The device must be in the `peripheral-devices` list, so the scanner has to be enabled and has to receive the device first. `pdev` also accepts the name of the `peripheral-devices` entry. If the connection cannot be established, the command ends with `failure: Connection failed`.

:::info
To connect to TG-BT5-IN/OUT tags, make sure to put them into the `connectable` state by applying a magnet to the magnetic switch.
:::

To view an already established connection:

```ros
/iot/bluetooth/connections/print
```

To view device characteristics:

```ros
/iot/bluetooth/connections/characteristics/print
Columns: PDEV, NAME, UUID
 #  PDEV               NAME                              UUID                            
 0  DC:2C:6E:0F:C0:3D  Service Changed                   2a05                            
 1  DC:2C:6E:0F:C0:3D  Database Hash                     2b2a                            
 2  DC:2C:6E:0F:C0:3D  Client Supported Features         2b29                            
 3  DC:2C:6E:0F:C0:3D  Device Name                       2a00                            
 4  DC:2C:6E:0F:C0:3D  Appearance                        2a01                            
...
...
...
```

To read a specific characteristic, specify the `pdev` address and the `uuid`:

```ros
/iot/bluetooth/connections/read pdev=DC:2C:6E:0F:C0:3D uuid=2a00
```

## Technical details

### Bluetooth device and its addresses

The `/iot/bluetooth` menu lists the Bluetooth chips of the router and sets the name, the antenna and the random static address of each:

```ros
[admin@MikroTik] > /iot/bluetooth/print
Columns: NAME, PUBLIC-ADDRESS, RANDOM-STATIC-ADDRESS, ANTENNA
# NAME  PUBLIC-ADDRESS     RANDOM-STATIC-ADDRESS  ANTENNA
0 bt1   00:00:00:00:00:00  FF:76:87:3A:B8:CC      internal
```

The public address is the IEEE registered, permanent address. This address cannot be changed. In this output, the device does not have a public address assigned (all octets are set to 0).

The random static address is a user-configurable address. Its two most significant bits must be 1, so the first octet is `C0` or higher. The address is stored in the configuration and stays the same after a reboot.

The scanner and the advertiser each have an `own-address-type` setting that selects which address the chip uses: the public address, the random static address, or a resolvable private address (RPA) that only a receiver with the Identity Resolving Key (IRK) of the router can resolve. The scanner uses its address in scan requests, when `type=active`. The advertiser uses its address in the AdvA field of the advertising packets.

### Chip counters

`print stats` shows the traffic counters of the Bluetooth chip:

```ros
[admin@MikroTik] > /iot/bluetooth/print stats
Columns: NAME, RX-BYTES, TX-BYTES, RX-ERRORS, TX-ERRORS, RX-EVT, TX-CMD,
         RX-ACL, TX-ACL
# NAME  RX-BYTES  TX-BYTES  RX-ERRORS  T  RX-EVT  TX-CMD  RX-ACL  TX-ACL
0 bt1    1791271      3919          0  0   36807     799       0       0
```

To set the counters to zero, run `/iot/bluetooth/reset-counters bt1`.

### Scan interval and window

The scanner `interval` is the time after which the scanner starts scanning the next advertising channel. The `window` is the time that the scanner spends scanning a single advertising channel. The window cannot be longer than the interval.

For example, if the scanner interval is set to 20 ms, the device begins scanning the next channel in line only after 20 ms. If the scanner window is set to 10 ms, the device scans each channel only during that 10 ms window. It scans channel 37 for 10 ms (the window time) and begins scanning the next channel after 10 more ms (the 20 ms interval minus the 10 ms window). It takes 10 ms to scan channel 38, and after 10 more ms, the device begins scanning channel 39.

A passive scanner only listens. An active scanner (`type=active`) also sends a scan request (SCAN_REQ) when it receives a scannable advertisement, to acquire the scan response (SCAN_RSP) of the advertiser.

### Physical layer and advertising type

The `phy` setting of the scanner and of the advertiser selects the physical layer:

- `CODED` - The lowest rate of 125 kbps, longer range.
- `1M` - The standard rate of 1 Mbps, average range.
- `2M` - The highest rate of 2 Mbps, short range.

`CODED` is supported by the [KNOT Embedded LTE4 (EC25)](https://mikrotik.com/product/knot_embedded_lte4) and the L14G KNOT Gateways: [LR8](https://mikrotik.com/product/knot_gateway_lr8) and [HL9](https://mikrotik.com/product/knot_gateway_hl). A device whose chip does not support the selected physical layer refuses the setting with `target phy is not supported`.

The advertiser sends legacy or extended advertising, selected with `legacy`. Legacy advertising uses only the primary Bluetooth channels to advertise the payload. Extended advertising uses primary and secondary channels at the same time. The scanner captures both extended and legacy advertising at the same time. The `legacy`, `phy` and `phy-secondary` properties of an advertising report show how the packet was sent.

### Advertising channels and packets

Bluetooth Low Energy uses 40 unique bands (channels), and each band has a 2 MHz separation. Channels 37, 38, and 39 are used for primary advertising, and 0-36 are used for data transmission.

During the advertising process, the BLE advertising packet is broadcast. This packet contains the Preamble, Access Address, PDU and CRC fields.

The Preamble and Access Address fields help the receiver detect frames. The CRC field is used to check errors. The PDU consists of the PDU Header and the PDU Payload. The PDU defines the packet itself.

The PDU Header contains information about the PDU type. Based on the type, the payload fields differ.

For example, when the PDU type is ADV_NOCONN_IND, the PDU Payload consists of the AdvA field (the address of the advertiser) and the AdvData field (the data). One octet is one byte, 8 bits:

| Name | Length |
| :-- | :-- |
| Preamble | 1 octet |
| Access Address | 4 octets |
| PDU | PDU Header (2 octets) and PDU Payload: AdvA (6 octets) and AdvData (0 to 31 octets) |
| CRC | 3 octets |

The PDU types include:

- ADV_IND - The payload consists of AdvA (6 octets) and AdvData (0 to 31 octets). It is used for connectable, scannable undirected advertising.
- ADV_NOCONN_IND - The payload consists of AdvA (6 octets) and AdvData (0 to 31 octets). It is used for non-connectable, non-scannable undirected advertising.
- ADV_SCAN_IND - The payload consists of AdvA (6 octets) and AdvData (0 to 31 octets). It is used for scannable, undirected advertising.
- SCAN_REQ - The payload consists of ScanA (6 octets), the address of the scanner, and AdvA (6 octets), the address of the advertiser. It is used to request a SCAN_RSP response.
- SCAN_RSP - The payload consists of AdvA (6 octets) and ScanRspData (0 to 31 octets). ScanRspData can contain any data from the host of the advertiser. It is used to respond to a SCAN_REQ request.
- ADV_DIRECT_IND - The payload consists of AdvA (6 octets) and TargetA (6 octets), the address of the device that the PDU is addressed to. It is used for connectable, directed advertising.

The filter policy of the scanner works on these PDU types at the controller level. With either policy the scanner accepts ADV_DIRECT_IND PDUs whose TargetA is the Bluetooth address of the scanner. The ADV_IND, ADV_NOCONN_IND, ADV_SCAN_IND and SCAN_RSP PDUs are accepted from every advertiser with the `default` policy, and only from whitelisted advertisers with the `whitelist` policy.

The packet structure is described in the [Bluetooth Core Specification](https://www.bluetooth.com/specifications/specs/core-specification/).

All settings and commands are described in the CLI reference: [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/), [scanners](./docs/cli-reference/iot/bluetooth/scanners/), [advertisements](./docs/cli-reference/iot/bluetooth/scanners/advertisements/), [whitelist](./docs/cli-reference/iot/bluetooth/whitelist/), [peripheral-devices](./docs/cli-reference/iot/bluetooth/peripheral-devices/), [decode-ad](./docs/cli-reference/iot/bluetooth/decode-ad/), [advertisers](./docs/cli-reference/iot/bluetooth/advertisers/), [ad-structures](./docs/cli-reference/iot/bluetooth/advertisers/ad-structures/) and [connections](./docs/cli-reference/iot/bluetooth/connections/).
