# wireless-interface

> How the RouterOS wireless package works: access point and station modes, security profiles with WPA2 and EAP, access and connect lists, virtual access points, WDS, scan, WPS, repeater setup, VLAN tagging and the...

# Wireless Interface

---

## Overview

**Package:** `wireless`

The `/interface/wireless` menu configures the radios of devices that run the `wireless` package: 802.11a/b/g/n devices, and 802.11ac devices that use this package instead of `wifi-qcom-ac`. Besides the 802.11 access point and station, it provides WPA and WPA2 with a pre-shared key or EAP, WEP, the Wireless Distribution System (WDS), Dynamic Frequency Selection (DFS), virtual access points, and the MikroTik protocols Nstreme and [Nv2](./docs/wireless/abgn/nv2/).

A wireless interface works as an access point (modes `ap-bridge`, `bridge` and `wds-slave`) or as a station. The station modes differ in how they carry layer 2 addresses over the link. [Wireless station modes](./docs/wireless/user-guides/wireless-station-modes/) explains which mode to use for a bridged link.

Every setting of the menus on this page is described in the CLI reference: [`/interface/wireless`](./docs/cli-reference/interface/wireless/), [`security-profiles`](./docs/cli-reference/interface/wireless/security-profiles/), [`access-list`](./docs/cli-reference/interface/wireless/access-list/), [`connect-list`](./docs/cli-reference/interface/wireless/connect-list/) and [`registration-table`](./docs/cli-reference/interface/wireless/registration-table/). This page explains how they work together.

### Set up an access point

A security profile holds the encryption and authentication settings, and an interface refers to it by name. This example turns the 5 GHz radio of a dual-band router into a WPA2 access point. Change the passphrase, and set `country` to the country where the device is used:

```ros
/interface/wireless/security-profiles
add name=home mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=change-this-passphrase
/interface/wireless
set wlan2 mode=ap-bridge ssid=Home band=5ghz-a/n/ac \
    channel-width=20/40/80mhz-XXXX frequency=auto \
    skip-dfs-channels=all country=latvia security-profile=home \
    disabled=no
```

The `default` security profile uses no encryption, so always set `security-profile` on an access point. On some boards the WPS server is enabled by default (`wps-mode=push-button`); set `wps-mode=disabled` if you do not use WPS.

For the clients to reach the LAN, `wlan2` must be a port of the LAN bridge (`/interface/bridge/port`). Check that the access point runs and that a client has connected:

```ros
/interface/wireless/monitor wlan2 once
```

```text
                 status: running-ap
                channel: 5180/20-Ceee/ac/P(17dBm)
      wireless-protocol: 802.11
            noise-floor: -107dBm
         overall-tx-ccq: 39%
     registered-clients: 1
  authenticated-clients: 1
       current-distance: 1
            wmm-enabled: yes
    notify-external-fdb: no
```

```ros
/interface/wireless/registration-table/print
```

```text
Columns: INTERFACE, MAC-ADDRESS, AP, SIGNAL-STRENGTH, TX-RATE, UPTIME
#  INTERFACE  MAC-ADDRESS        AP  SIGNAL-STRENGTH  TX-RATE  UPTIME
0  wlan2      02:00:00:00:30:01  no  -53dBm@6Mbps     6Mbps    26s
```

## General interface properties

**Sub-menu:** `/interface/wireless`

The interface settings, with their defaults and value ranges, are in the [`/interface/wireless` CLI reference](./docs/cli-reference/interface/wireless/). `/interface/wireless/print advanced` shows all of them for an interface. The sections below explain the settings that work together.

`reset-configuration` returns all wireless settings of an interface to their defaults and disables the interface. Do not run it on the wireless interface that you use to reach the router:

```ros
/interface/wireless/reset-configuration wlan1
```

### Reset physical interface MAC address

The `reset-mac-address` command sets the MAC address of a physical interface back to its default:

```ros
/interface/wireless/reset-mac-address wlan1
```

### Transmit power representation

802.11n wireless chipsets represent power per chain. 802.11ac wireless chipsets represent the total power. The `tx-power` setting follows the same rule.

| Wireless chipset | Enabled Chains | Power per Chain | Total Power |
| :-- | --: | :-- | :-- |
| 802.11n | 1 | Equal to the selected Tx Power | Equal to the selected Tx Power |
| 802.11n | 2 | Equal to the selected Tx Power | +3dBm |
| 802.11n | 3 | Equal to the selected Tx Power | +5dBm |
| 802.11ac | 1 | Equal to the selected Tx Power | Equal to the selected Tx Power |
| 802.11ac | 2 | -3dBm | Equal to the selected Tx Power |
| 802.11ac | 3 | -5dBm | Equal to the selected Tx Power |
| 802.11ac | 4 | -6dBm | Equal to the selected Tx Power |

### Basic and MCS rate table

Default basic and supported rates, depending on the selected band:

| band | basic rates | basic-HT-mcs | basic-VHT-mcs | VHT-mcs | HT-mcs | supported rates |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| 2.4ghz-b | 1 | - | - | - | - | 1-11 |
| 2.4ghz-onlyg | 6 | - | - | - | - | 1-11,6-54 |
| 2.4ghz-onlyn | 6 | 0-7 | - | - | 0-23 | 1-11,6-54 |
| 2.4ghz-b/g | 1-11 | - | - | - | - | 1-11,6-54 |
| 2.4ghz-b/g/n | 1-11 | none | - | - | 0-23 | 1-11,6-54 |
| 2.4ghz-g/n | 6 | none | - | - | 0-23 | 6-54 |
| 2.4ghz-g-turbo | 6 | - | - | - | - | 6-54 |
| 5ghz-a | 6 | - | - | - | - | 6-54 |
| 5ghz-a/n | 6 | none | - | - | 0-23 | 6-54 |
| 5ghz-onlyn | 6 | 0-7 | - | - | 0-23 | 6-54 |
| 5ghz-a/n/ac | 6 | none | none | 0-9 | 0-23 | 6-54 |
| 5ghz-onlyac | 6 | none | 0-7 | 0-9 | 0-23 | 6-54 |

Settings used when `rate-set=configured`:

| band | used settings |
| :-- | :-- |
| 2.4ghz-b | basic-b, supported-b |
| 2.4ghz-b/g, 2.4ghz-onlyg | basic-b, supported-b, basic-a/g, supported-a/g |
| 2.4ghz-onlyn, 2.4ghz-b/g/n | basic-b, supported-b, basic-a/g, supported-a/g, ht-basic-mcs, ht-supported-mcs |
| 2.4ghz-g/n | basic-a/g,supported-a/g,ht-basic-mcs,ht-supported-mcs |
| 5ghz-a | basic-a/g,supported-a/g |
| 5ghz-a/n, 5ghz-onlyn | basic-a/g,supported-a/g,ht-basic-mcs,ht-supported-mcs |
| 5ghz-a/n/ac, 5ghz-onlyac | basic-a/g,supported-a/g,ht-basic-mcs,ht-supported-mcs,vht-basic-mcs,vht-supported-mcs |

Settings independent from `rate-set`:

1. Allowed MCS depending on the number of chains:
   - 1 chain: 0-7
   - 2 chains: 0-15
   - 3 chains: 0-23
2. If the standard channel width (20 MHz) is not used, the 2.4 GHz bands (except 2.4ghz-b) do not use the b rates (1-11).

### Frame protection support (RTS/CTS)

The 802.11 standard provides means to protect the transmission against other device transmission by using the RTS/CTS protocol. Frame protection helps to fight the "hidden node" problem. There are several types of protection:

- RTS/CTS based protection - a device that wants to send a frame first sends a RequestToSend frame and waits for a ClearToSend frame from the intended destination. By "seeing" an RTS or CTS frame, 802.11 compliant devices know that somebody is about to transmit and therefore do not start a transmission themselves.
- "CTS to self" based protection - a device that wants to send a frame sends a CTS frame "to itself". As in the RTS/CTS protocol, every 802.11 compliant device that receives this frame knows not to transmit. "CTS to self" based protection has less overhead, but it protects only against devices that receive the CTS frame. If there are two "hidden" stations, "CTS to self" does not help them, because they do not receive the CTS sent by the other station. In this case the stations must use RTS/CTS, so that the other station knows not to transmit when it sees the CTS transmitted by the AP.

The `hw-protection-mode` setting of the wireless interface controls the protection mode: `none` for no protection (the default), `rts-cts` for RTS/CTS based protection, or `cts-to-self` for "CTS to self" based protection.

The `hw-protection-threshold` setting controls the frame size at which protection is used.

For example, to enable "CTS to self" based frame protection on the AP for all frames, regardless of their size:

```ros
/interface/wireless/set wlan1 hw-protection-mode=cts-to-self \
    hw-protection-threshold=0
```

To enable RTS/CTS based protection on a client:

```ros
/interface/wireless/set wlan1 hw-protection-mode=rts-cts \
    hw-protection-threshold=0
```

### Nv2

Nv2 is a MikroTik wireless protocol based on TDMA (Time Division Multiple Access). It is described on the [Nv2](./docs/wireless/abgn/nv2/) page.

TDMA is a channel access method for shared medium networks. It allows several users to share the same frequency channel by dividing the signal into different time slots. The users transmit in rapid succession, one after the other, each using its own time slot. This allows multiple stations to share the same transmission medium (for example, a radio frequency channel) while each uses only a part of its capacity.

The most important benefits of Nv2 are:

- Increased speed.
- More client connections in point-to-multipoint networks.
- Lower latency.
- No distance limitations.
- No penalty for long distances.

The Nv2 protocol limit is 511 clients.

:::warning
Nv2 does not support virtual access points. With `wireless-protocol=nv2` on the master interface, its virtual interfaces stay disabled with the comment `virtual interfaces not supported in nv2`.
:::

#### Nv2 troubleshooting

Increase throughput on long distance links with `tdma-period-size`. In every "period", the access point leaves part of the time unused for data transmission (equal to the *round trip time*, the time in which a frame can be sent to the client and received back). This ensures that the client receives the last frame from the access point before it sends its own frames. The longer the distance, the longer the unused part of the period.

For example, the distance between the access point and the client is 30 km. A frame takes 100 µs in one direction, so the round trip time is about 200 µs. The default `tdma-period-size` is 2 ms, which means 10% of the time is unused. With `tdma-period-size=4`, only 5% of the time is unused. For a 60 km link, the round trip time is 400 µs: 20% of the time is unused with the default 2 ms period, and 10% with 4 ms. A bigger `tdma-period-size` increases the latency on the link.

## Access list

**Sub-menu:** `/interface/wireless/access-list`

An access list is used by an access point to restrict allowed connections from other devices, and to control connection parameters.

Access list rules are processed one by one until a matching rule is found. Then the action in the matching rule is executed. If the action specifies that the client should be accepted, the client is accepted, potentially overriding its default connection parameters with ones specified in the access list rule.

A rule matches a client by:

- MAC address of the client.
- The interface the client connects to.
- Time of day and days of the week.
- The range the client's signal must fit in, and how long the signal may stay out of that range.

A rule sets the connection parameters:

- `authentication=no` rejects the client.
- Speed limits towards the client (`ap-tx-limit`) and from the client (`client-tx-limit`, applies to RouterOS clients only).
- A private pre-shared key for this client, when the security profile uses a PSK authentication type.
- The VLAN of the client's traffic (`vlan-mode`, `vlan-id`).

Operation:

- Access list rules are checked sequentially.
- Disabled rules are always ignored.
- Only the first matching rule is applied.
- If there are no matching rules for the remote connection, then the default values from the wireless interface configuration are used.
- If a remote device is matched by a rule that has `authentication=no`, the connection from that remote device is rejected.
- When the access list changes, the access point disconnects its connected clients with the log message `disconnected, access-list changed`. The new rules apply when the clients connect again.

:::warning
If there is no entry in the access list for a client that connects to the AP (the debug log shows `not in local ACL, by default accept`), the access list is ignored for this client during the entire connection, until the access list changes.
:::

For example, if the client's signal during connection is -41 and there is this rule:

```ros
/interface/wireless/access-list
add authentication=yes forwarding=yes interface=wlan2 \
    signal-range=-55..0
```

Then the connection is matched to the rule, but if the signal drops below -55, the client is not disconnected.

If `default-authentication=yes` is set on the wireless interface, clients can join even if there are no matching access list entries. To act on the signal level, make sure that the client matches one of the rules, for example:

```ros
/interface/wireless/access-list
add interface=wlan2 signal-range=-55..0
add authentication=no forwarding=no interface=wlan2 \
    signal-range=-120..-56
```

Then if the signal drops to -56, the client is disconnected.

### Allow only listed devices

A client that matches no access list rule connects with the `default-authentication` setting of the interface, which is `yes` by default. To let only listed devices connect, add a rule for each device and a rule with `authentication=no` at the end of the list. A rule accepts the client unless it sets `authentication=no`.

Take the MAC address of each device from the registration table while the device is connected, before you add the reject rule. Make the change from a wired connection, or list the device you work from first.

```ros
/interface/wireless/access-list
add mac-address=02:00:00:00:30:01 comment=laptop
add authentication=no forwarding=no comment="reject other clients"
```

When the list changes, the connected clients are disconnected and connect again, so the new rules apply to them at once.

`add` puts a new rule at the end of the list, after the reject rule. To let another device connect later, place its rule before the reject rule:

```ros
/interface/wireless/access-list
add mac-address=02:00:00:00:20:01 comment=phone \
    place-before=[find comment="reject other clients"]
```

The rules have no `interface` setting, so they apply to all wireless interfaces of the router, virtual APs included. `forwarding=no` also stops the traffic between clients of the same interface. Phones often use a random MAC address for each network: turn this off on the phone for this network, or the rule does not match it. A MAC address list does not replace encryption.

Check which devices are connected. Each client shows the comment of the rule that accepted it; a listed device that is not connected at the moment is not shown:

```ros
/interface/wireless/registration-table/print
```

```text
Columns: INTERFACE, MAC-ADDRESS, AP, SIGNAL-STRENGTH, TX-RATE, UPTIME
#  INTERFACE  MAC-ADDRESS        AP  SIGNAL-STRENGTH  TX-RATE  UPTIME
;;; laptop
0  wlan2      02:00:00:00:30:01  no  -52dBm@6Mbps     6Mbps    14s
```

The rule settings and their defaults are in the [`access-list` CLI reference](./docs/cli-reference/interface/wireless/access-list/).

## Align

**Sub-menu:** `/interface/wireless/align`

The align tool helps to aim the antennas of two devices that both run it. One device sends frames, and the `monitor` command on the other shows the received signal; `test-audio` tests the beeper. The settings are in the [`align` CLI reference](./docs/cli-reference/interface/wireless/align/).

## Connect list

**Sub-menu:** `/interface/wireless/connect-list`

The connect list assigns priority and security settings to connections with remote access points, and restricts allowed connections. It is an ordered list of rules. Each rule applies to one wireless interface, set in its `interface` property, unlike access list rules, which can apply to all interfaces. A rule can match the MAC address of a remote access point, its SSID, its signal strength and other parameters. The rule settings are in the [`connect-list` CLI reference](./docs/cli-reference/interface/wireless/connect-list/).

Operation:

- Connect list rules are always checked sequentially, starting from the first.
- Disabled rules are always ignored.
- Only the first matching rule is applied.
- If the SSID or an exact wireless protocol is set in the wireless interface configuration, connect list SSIDs or wireless protocols not covered by the interface configuration are ignored.
- If the connect list has no rule that matches a remote access point, the default values from the wireless interface configuration are used.
- If an access point is matched by a rule with `connect=no`, the station does not try to connect to this access point. The debug log shows `not allowed by connect-list`.
- If an access point is matched by a rule with `connect=yes`, the station tries to connect to this access point.
  - In station mode, if several remote access points are matched by rules with `connect=yes`, the station tries the access point that is matched by the rule higher in the list.
  - If no remote access point is matched by a rule with `connect=yes`, the `default-authentication` property of the interface decides whether the station connects to any access point. With `default-authentication=yes`, the station chooses the access point with the best signal and compatible security. With `default-authentication=no`, it does not connect, and the debug log shows `no network that satisfies connect-list, by default do not connect`.
- In access point mode, the connect list is checked before a WDS link with a remote device is established. If an access point is not matched by any rule, `default-authentication` decides whether the WDS link is established.

### Usage

The examples use a station interface named `station-wlan`.

#### Restrict station connections only to specific access points

- Set the `default-authentication` property of the interface to `no`:

```ros
/interface/wireless/set station-wlan default-authentication=no
```

- Create rules that match the allowed access points. These rules have `connect=yes`, and `interface` is the station interface:

```ros
/interface/wireless/connect-list
add interface=station-wlan connect=yes mac-address=02:00:00:00:30:01
add interface=station-wlan connect=yes mac-address=02:00:00:00:30:02
```

#### Disallow connections to specific access points

- Set the `default-authentication` property of the interface to `yes`:

```ros
/interface/wireless/set station-wlan default-authentication=yes
```

- Create rules with `connect=no` that match the access points the station must not connect to, with `interface` set to the station interface:

```ros
/interface/wireless/connect-list
add interface=station-wlan connect=no mac-address=02:00:00:00:30:03
```

#### Select preferred access points

- Create rules that match the preferred access points. These rules have `connect=yes`, and `interface` is the station interface.
- Put the rules that match preferred access points higher in the connect list, in the order of preference.

#### Restrict WDS link establishment

- Place the rules that match allowed access points at the top.
- Add a rule with `connect=no` that matches all access points at the end of the connect list.

## Info

**Sub-menu:** `/interface/wireless/info`

The commands of this menu show what the radio and the regulatory settings allow:

- `hw-info` - frequency ranges, bands and chains that the radio supports.
- `allowed-channels` - the channels the interface may use with its current band, country and `frequency-mode`, with the maximum transmit power of each.
- `scan-list` - the channels in the interface's scan list.
- `country-info` - for a country name: the bands, frequency ranges and maximum transmit power of each range.

```ros
/interface/wireless/info/hw-info wlan2
```

```text
      ranges: 4920-5925/5/a,an20,an40,ac20,ac40,ac80
   tx-chains: 0
              1
   rx-chains: 0
              1
  extra-info: pciinfo:0x0, cid:1, gain:6
```

See the [`info` CLI reference](./docs/cli-reference/interface/wireless/info/) for the commands.

## Manual TX power table

**Sub-menu:** `/interface/wireless/manual-tx-power-table`

The table holds one entry for each wireless interface, with a transmit power for each data rate. The interface uses it with `tx-power-mode=manual-table`. See the [`manual-tx-power-table` CLI reference](./docs/cli-reference/interface/wireless/manual-tx-power-table/).

## Wireless hardware table

:::danger
You must follow the regulatory domain requirements in your country. If you are allowed to use other frequencies, antenna gain and transmit power may decrease depending on the board and the frequency. Devices are calibrated only for regulatory frequencies. Use non-standard frequencies at your own risk. The list only specifies frequencies accepted by the wireless chip. These frequencies might not always work because of the antenna built into the product, the device design, filters and other factors.
:::
The product page shows the supported channel width indirectly. Check the **number of chains** and the **max data rate**, then look them up in a modulation and coding scheme (MCS) table, for example [https://mcsindex.com/](https://mcsindex.com/).

For example, the hAP ac has 3 chains and a max data rate of 1300. In the MCS table, the entry for 3 spatial streams (chains) with this data rate shows that 80 MHz is the maximum supported channel width.

`/interface/wireless/info/hw-info` shows the frequency ranges and bands the radio accepts.

**Integrated wireless interface frequency table:**

| Board name | Wireless interfaces | Frequency range [MHz] | Supported channel widths [MHz] |
| :-- | --: | :-- | :-- |
| 2011UAS-2HnD | 1 | 2312-2732 | 20,40 |
| 751G-2HnD | 1 | 2200-2700 | 20,40 and advanced channel support |
| 751U-2HnD | 1 | 2200-2700 | 20,40 and advanced channel support |
| 911-2Hn | 1 | 2312-2732 | 20,40 |
| 911-5HacD | 1 | 4920-6100 | 20,40,80 |
| 911-5Hn | 1 | 4920-6100 | 5,10,20,40 |
| 911-5HnD | 1 | 4920-6100 | 20,40 |
| 911G-2HPnD | 1 | 2312-2732 | 20,40 |
| 911G-5HPacDr2 /-NB /-QRT | 1 | 4920-6100 | 5,10,20,40,80 |
| 911G-5HPnD /-QRT | 1 | 4920-6100 | 5,10,20,40 |
| 912UAG-2HPnD /-OUT | 1 | 2312-2732 | 20,40 |
| 912UAG-5HPnD /-OUT | 1 | 4920-6100 | 5,10,20,40 |
| 912UAG-6HPnD /-OUT | 1 | 5500-6500 | 20,40 |
| 921GS-5HPacD-15S /-19S | 1 | 4920-6100 | 5<sup>1</sup>,10<sup>1</sup>,20,40,80 |
| 22UGS-5HPacD2HnD | 2 | 4920-5925,2412-2482 | 20,40,80 and 20,40 |
| 921UAGS-5SHPacD-NM | 1 | 4920-6100 | 20,40,80 |
| 921UAGS-5SHPacT-NM | 1 | 4920-6100 | 20,40,80 |
| 922UAGS-5HPacD /-NM | 1 | 4920-6100 | 20,40,80 |
| 922UAGS-5HPacT /-NM | 1 | 4920-6100 | 20,40,80 |
| 941-2nD /-TC | 1 | 2312-2732 | 20,40 |
| 951G-2HnD | 1 | 2312-2732 | 20,40 |
| 951Ui-2HnD | 1 | 2312-2732 | 20,40 |
| 951Ui-2nD | 1 | 2312-2732 | 20,40 |
| 952Ui-5ac2nD /-TC | 2 | 2312-2732,4920-6100 | 20,40 and 20,40,80 |
| 953GS-5HnT /-RP | 1 | 4920-6100 | 5,10,20,40 |
| 962UiGS-5HacT2HnT | 2 | 2312-2732,4920-6100 | 20,40 and 20,40,80 |
| cAP2n | 1 | 2312-2732 | 20,40 |
| cAP2nD | 1 | 2312-2732 | 20,40 |
| cAPL-2nD | 1 | 2312-2732 | 20,40 |
| CRS109-8G-1S-2HnD-IN | 1 | 2312-2732 | 20,40 |
| CRS125-24G-1S-2HnD-IN | 1 | 2312-2732 | 20,40 |
| Disc-5nD | 1 | 4920-6100 | 20,40 |
| DynaDishG-5HacD | 1 | 4920-6100 | 5<sup>1</sup>,10<sup>1</sup>,20,40,80 |
| DynaDishG-6HnD | 1 | 5500-6500 | 20,40 |
| Groove52HPn | 1 | 4920-6100,2312-2732 | 5,10,20,40 and 5,10,20,40 |
| GrooveA-52HPn | 1 | 4920-6100,2312-2732 | 5,10,20,40 and 5,10,20,40 |
| GrooveG-52HPacn | 1 | 4920-6100,2312-2732 | 20,40,80 and 20,40 |
| GrooveGA-52HPacn | 1 | 4920-6100,2312-2732 | 20,40,80 and 20,40 |
| LDF-5nD | 1 | 4920-6100 | 20,40 |
| LHG-5nD | 1 | 4920-6100 | 20,40 |
| mAP2n | 1 | 2312-2732 | 20,40 |
| mAP2nD | 1 | 2312-2732 | 20,40 |
| mAPL-2nD | 1 | 2312-2732 | 20,40 |
| Metal2SHPn | 1 | 2200-2700 | 20,40 and advanced channel support |
| Metal5SHPn | 1 | 4800-6100 | 5,10,20,40 and advanced channel support |
| Metal9HPn | 1 | 902-928 | 5,10,20 |
| MetalG-52SHPacn | 1 | 4920-6100,2312-2732 | 20,40,80 and 20,40 |
| OmniTikG-5HacD | 1 | 4920-6100 | 20,40,80 |
| OmniTikPG-5HacD | 1 | 4920-6100 | 20,40,80 |
| OmniTIKU-5HnD | 1 | 4800-6100 | 5,10,20,40 |
| OmniTIKUPA-5HnD | 1 | 4800-6100 | 5,10,20,40 |
| QRTG-2SHPnD | 1 | 2312-2732 | 20,40 |
| SEXTANTG-5HPnD | 1 | 4920-6100 | 20,40 |
| SXT2nDr2 | 1 | 2312-2732 | 20,40 |
| SXT5HacD2n | 2 | 2312-2732,4920-6100 | 5<sup>1</sup>,10<sup>1</sup>,20,40 and 5<sup>1</sup>,10<sup>1</sup>,20,40,80 |
| SXT5HPnDr2 | 1 | 4920-6100 | 20,40 |
| SXT5nDr2 | 1 | 4920-6100 | 20,40 |
| SXTG-2HnD | 1 | 2200-2700 | 20,40 |
| SXTG-2HnDr2 | 1 | 2300-2700 | 20,40 |
| SXTG-5HPacD | 1 | 4920-6100 | 5<sup>1</sup>,10<sup>1</sup>,20,40,80 |
| SXTG-5HPacD-HG /-SA | 1 | 4920-6100 | 5<sup>1</sup>,10<sup>1</sup>,20,40,80 |
| SXTG-5HPnD-HGr2 /-SAr2 | 1 | 4920-6100 | 20,40 |
| SXTG-6HPnD | 1 | 5500-6500 | 20,40 |
| SXTsq2nD | 1 | 2312-2484 | 20,40 |
| wAP2nD /-BE | 1 | 2312-2732 | 20,40 |
| wAPG-5HacT2HnD /-BE | 2 | 2312-2732,4920-6100 | 20,40 and 20,40,80 |
| R11e-2HnD | 1 | 2312-2732 | 20,40 |
| R11e-2HPnD | 1 | 2312-2732 | 20,40 |
| R11e-5HacD | 1 | 4920-6100 | 20,40,80 |
| R11e-5HacT | 1 | 4920-6100 | 20,40,80 |
| R11e-5HnD | 1 | 4920-6100 | 20,40 |
| R2SHPn | 1 | 2200-2700 | 20,40 and advanced channel support |
| R52H | 1 | 4920-6100,2192-2507 | 20 and 20 |
| R52HnD | 1 | 4800-6100,2200-2700 | 20,40 and 20,40 |
| R52nM | 1 | 4800-6100,2200-2700 | 20,40 and 20,40 and advanced channel support |
| R5SHPn | 1 | 4800-6100 | 20,40 and advanced channel support |

**Notes:**

1. Only in 802.11a/n standard.

## Advanced channels

The Advanced Channels feature extends the wireless interface configuration:

- A scan list that covers multiple bands and channel widths.
- Non-standard channel center frequencies (specified with kHz granularity) on hardware that allows that.
- Non-standard channel widths (specified with kHz granularity) on hardware that allows that.

### Hardware support

Non-standard center frequency and width channels can only be used with interfaces that support them.

Only **Atheros AR92xx** based chips support non-standard center frequencies and widths, with the following ranges:

- Center frequency range: 2200 MHz-2500 MHz with step 0.5 MHz (500 kHz), width range: 2.5 MHz-30 MHz with step 0.5 MHz (500 kHz).
- Center frequency range: 4800 MHz-6100 MHz with step 0.5 MHz (500 kHz), width range: 2.5 MHz-30 MHz with step 0.5 MHz (500 kHz).

AR93xx does not support this feature.

## Configure advanced channels

Advanced Channels are configured in the `/interface/wireless/channels` menu. This menu contains an ordered list of user-defined channels that can be grouped with the `list` property. Channels have the following properties:

- `name` - Name by which this channel can be referred to. If `name` is not specified when adding a channel, it is generated from the channel frequency, width, band and power, for example `5180/20/a(0dBm)`.
- `list` - Name of the list this channel is part of. Lists group channels.
- `frequency` - Channel center frequency in MHz, allowing a fractional MHz part, for example `5181.5`.
- `width` - Channel width in MHz, allowing a fractional MHz part, for example `14.5`.
- `band` - Defines the default set of data rates when using this channel.
- `extension-channel` - Specifies the placement of the 11n extension channel.

## Use advanced channels

Several interface settings accept channel names or list names. An interface accepts a channel that it does not support. In this case the interface does not become operational. Configure only channels that the hardware supports.

### frequency

To use an Advanced Channel for a wireless interface (in the modes that use the interface `frequency` setting), set the channel name in the interface `frequency` setting. For example, to operate with center frequency 5500 MHz and channel width 14 MHz:

```ros
/interface/wireless/channels
add name=MYCHAN frequency=5500 width=14 band=5ghz-onlyn list=MYLIST
/interface/wireless
set wlan1 frequency=MYCHAN
```

### scan-list

The interface `scan-list` is used in the modes that either gather information for a list of channels (like the interactive `scan` command) or select a channel to work on (like any station mode, or AP modes performing DFS). The `scan-list` is a comma-separated list of the following items:

- `default` - the default 802.11 channel list for the country, interface band and channel width.
- Numeric frequency ranges in MHz, for example `5200-5245`, optionally with a step: `5500-5600:20` gives 5500, 5520, 5540, 5560, 5580 and 5600.
- An Advanced Channel, referred to by name.
- An Advanced Channel list, referred to by list name.

For example, to scan 5180 MHz, 5200 MHz and 5220 MHz first with channel width 20 MHz and then with channel width 10 MHz:

```ros
/interface/wireless/channels
add frequency=5180 width=20 band=5ghz-a list=20MHz-list
add frequency=5200 width=20 band=5ghz-a list=20MHz-list
add frequency=5220 width=20 band=5ghz-a list=20MHz-list
add frequency=5180 width=10 band=5ghz-a list=10MHz-list
add frequency=5200 width=10 band=5ghz-a list=10MHz-list
add frequency=5220 width=10 band=5ghz-a list=10MHz-list
/interface/wireless
set wlan1 scan-list=20MHz-list,10MHz-list
```

`/interface/wireless/info/scan-list wlan1` shows the channels the interface scans.

## Nstreme

**Sub-menu:** `/interface/wireless/nstreme`

This menu switches a wireless interface to the Nstreme protocol (`enable-nstreme=yes`) and sets its polling and framing. An interface in Nstreme mode works only with Nstreme clients. The settings are in the [`nstreme` CLI reference](./docs/cli-reference/interface/wireless/nstreme/). The `wireless-protocol` interface setting also selects Nstreme (`nstreme`, `nv2-nstreme`, `nv2-nstreme-802.11`).

:::note
The settings here, except for enabling Nstreme, are relevant only on the access point and are ignored on client devices. The client adapts to the AP settings.
WDS for the Nstreme protocol requires `station-wds` mode on one of the peers. Configurations with WDS between AP modes (`bridge` and `ap-bridge`) do not work.
:::

## Nstreme dual

**Sub-menu:** `/interface/wireless/nstreme-dual`

Two radios in `nstreme-dual-slave` mode can be grouped together to make an Nstreme dual (nstreme2) point-to-point connection: one radio transmits and the other receives. To put wireless interfaces into an Nstreme dual group, set their mode to `nstreme-dual-slave`, then create an Nstreme dual interface with `tx-radio`, `rx-radio`, their frequencies and the `remote-mac` of the receiving radio on the other side. Many settings of the `/interface/wireless` menu are ignored in Nstreme dual, except:

- frequency-mode
- country
- antenna-gain
- tx-power
- tx-power-mode
- antenna-mode

The settings are in the [`nstreme-dual` CLI reference](./docs/cli-reference/interface/wireless/nstreme-dual/).

:::warning
WDS cannot be used on Nstreme dual links.
:::

:::note
The difference between the TX and RX frequencies should be about 200 MHz or more because of possible interference.
:::

:::note
You can use different bands for RX and TX links. For example, transmit in 2ghz-g and receive in the 2ghz-b band.
:::

## Registration table

**Sub-menu:** `/interface/wireless/registration-table`

The registration table shows the connected peers: on an access point, its clients and WDS peers; on a station, the access point it is connected to. `print` shows a summary, and `print stats` shows the counters, signal levels, rates and security of each peer. The fields are described in the [`registration-table` CLI reference](./docs/cli-reference/interface/wireless/registration-table/). The `comment` of an entry comes from the access list rule that accepted the client.

```ros
/interface/wireless/registration-table/print stats
```

```text
0  interface=wlan2 mac-address=02:00:00:00:30:01 ap=no wds=no bridge=no
   rx-rate="6Mbps" tx-rate="6Mbps" packets=6,28 bytes=544,5821 frames=6,23
   frame-bytes=552,6065 hw-frames=6,23 hw-frame-bytes=696,6953
   tx-frames-timed-out=0 uptime=23s last-activity=1s850ms
   signal-strength=-52dBm@6Mbps signal-to-noise=55dB signal-strength-ch0=-56dBm
   signal-strength-ch1=-54dBm strength-at-rates=-52dBm@6Mbps 1s850ms tx-ccq=42%
   p-throughput=5535 distance=1 802.1x-port-enabled=yes
   authentication-type=wpa2-psk encryption=aes-ccm group-encryption=aes-ccm
   management-protection=no wmm-enabled=yes
   tx-rate-set="OFDM:6-54 BW:1x-2x SGI:1x-2x HT:0-15 VHTMCS:SS1=0-9,SS2=0-9"
```

`frames` counts the frames that had to be sent, and `hw-frames` the frames the driver actually sent. The difference is the number of retransmissions; see the [troubleshooting page](./docs/wireless/abgn/wireless-troubleshooting/).

## Security profiles

**Sub-menu:** `/interface/wireless/security-profiles`

Security profiles are configured in the `/interface/wireless/security-profiles` menu, or in the "Security Profiles" tab of the "Wireless" window in WinBox. A wireless interface refers to a profile with its `security-profile` setting, and a connect list rule with its own `security-profile` setting. The profile named `default` exists on every router and uses no encryption.

A profile sets:

- The encryption mode (`mode`): none, WEP with static keys (`static-keys-required`, `static-keys-optional`), or WPA/WPA2 (`dynamic-keys`).
- For WPA and WPA2: the authentication types (`wpa-psk`, `wpa2-psk`, `wpa-eap`, `wpa2-eap`), the unicast and group ciphers, and the pre-shared keys.
- For EAP: the EAP methods, the TLS mode and certificate, and the credentials a station uses.
- RADIUS MAC authentication and accounting, and the format of the MAC address sent to the RADIUS server.
- Management frame protection.

Every setting and its default is in the [`security-profiles` CLI reference](./docs/cli-reference/interface/wireless/security-profiles/). The authentication types do not include WPA3 or fast roaming (802.11r); for those, use the `wifi` package on devices that support it.

:::note
RouterOS also allows overriding the pre-shared key for specific clients, with either the `private-pre-shared-key` property of an access list rule, or the `Mikrotik-Wireless-Psk` attribute in the RADIUS MAC authentication response. This is a RouterOS extension.
:::

### EAP methods

The `eap-methods` setting of the access point lists the allowed EAP methods:

- `eap-tls` - use the built-in EAP-TLS authentication. Both client and server certificates are supported; see `tls-mode` and `tls-certificate`.
- `eap-ttls-mschapv2` - use EAP-TTLS with MS-CHAPv2 authentication.
- `passthrough` - the access point relays the authentication to the RADIUS server.
- `peap` - use Protected EAP authentication.

:::note
The order of the methods in `eap-methods` is important: the access point offers the methods to the station in the same order. Example: the security profile of the access point has `eap-methods=eap-tls,passthrough`. 1) The access point offers the EAP-TLS method to the client. 2) The client refuses. 3) The access point starts relaying the EAP communication to the RADIUS server.
:::
:::note
When the access point uses `passthrough`, it needs no certificate itself. It relays the EAP-TLS exchange between the RADIUS server and the client.
:::
:::note
When `tls-mode` is `verify-certificate` or `dont-verify-certificate`, the remote device has to support one of the *RC4-MD5*, *RC4-SHA* or *DES-CBC3-SHA* TLS cipher suites. With `no-certificates`, the remote device must support the "ADH-DES-CBC3-SHA" cipher suite.
:::

### Management frame protection

***Used for**: Deauthentication attack prevention, MAC address cloning issue.*

RouterOS implements a proprietary management frame protection algorithm based on a shared secret. Management frame protection means that a RouterOS wireless device is able to verify the source of a management frame and confirm that a particular frame is not malicious. This allows RouterOS wireless devices to withstand deauthentication and disassociation attacks.

The `management-protection` setting of the security profile sets the mode:

- `disabled` - management protection is disabled (the default).
- `allowed` - use management protection if the remote party supports it. An AP accepts clients with and without management protection, and a client connects to APs with and without it.
- `required` - establish association only with remote devices that support management protection. An AP accepts only clients that support it, and a client connects only to APs that support it.

The shared secret is the `management-protection-key` setting of the security profile.

When an interface is in AP mode, a key set in the access list (`management-protection-key`) or in a RADIUS attribute overrides the key of the security profile.

![Security Profile default with the Management Protection field highlighted](./img/wireless-interface-01.webp)

### Operation details

#### RADIUS MAC authentication

:::note
The access point uses RADIUS MAC authentication for clients that are not found in the access list, in the same way as the `default-authentication` property of the wireless interface. It controls whether a client may continue with authentication, or is rejected at once.
:::
When `radius-mac-authentication=yes`, the access point queries the RADIUS server with an Access-Request that has the following attributes:

- User-Name - client MAC address, encoded as set in `radius-mac-format`. The default encoding is "XX:XX:XX:XX:XX:XX".
- Nas-Port-Id - `name` of the wireless interface.
- User-Password - with `radius-mac-mode=as-username-and-password`, the same value as User-Name. Otherwise this attribute is empty.
- Calling-Station-Id - client MAC address, encoded as "XX-XX-XX-XX-XX-XX".
- Called-Station-Id - MAC address and SSID of the access point, encoded as "XX-XX-XX-XX-XX-XX:SSID" (MAC address digit pairs separated by minus signs, then a colon, then the SSID).
- Acct-Session-Id - added when `radius-mac-accounting=yes`.

When the access point receives an Access-Accept or Access-Reject response from the RADIUS server, it stores the response and either allows or rejects the client. The access point uses the following attributes from the Access-Accept response:

- Ascend-Data-Rate.
- Ascend-Xmit-Rate.
- Mikrotik-Wireless-Forward - same as the access list `forwarding`.
- Mikrotik-Wireless-Enc-Algo - same as the access list `private-algo`.
- Mikrotik-Wireless-Enc-Key - same as the access list `private-key`.
- Mikrotik-Wireless-Psk - same as the access list `private-pre-shared-key`.
- Mikrotik-Wireless-Mpkey - same as the access list `management-protection-key`.
- Session-Timeout - time after which the client is disconnected.
- Acct-Interim-Interval - overrides the value of `interim-update`.
- Class - if present, the value of this attribute is saved and included in Accounting-Request messages.

**Caching**:

Caching of RADIUS MAC authentication supports clients that need a very quick response from the access point to their association request. Such clients time out before the response from the RADIUS server arrives. With `radius-mac-caching` set to a time, the access point caches the authentication response for that time and can reply at once to a repeated association request from the same client.

#### RADIUS EAP pass-through authentication

With a WPA EAP authentication type, clients that have passed MAC authentication must also pass EAP authentication before they may send data on the wireless network. With the pass-through EAP method, the access point relays the authentication to the RADIUS server, and uses the following attributes in the Access-Request message:

- User-Name - EAP supplicant identity. On a RouterOS station, this is the `supplicant-identity` property of the station's security profile.
- Nas-Port-Id - `name` of the wireless interface.
- Calling-Station-Id - client MAC address, encoded as "XX-XX-XX-XX-XX-XX".
- Called-Station-Id - MAC address and SSID of the access point, encoded as "XX-XX-XX-XX-XX-XX:SSID" (MAC address digit pairs separated by minus signs, then a colon, then the SSID).
- Acct-Session-Id - added when `radius-eap-accounting=yes`.
- Acct-Multi-Session-Id - MAC address of the access point and the client, and a unique 8-byte value that is shared by all accounting sessions of one EAP authentication. Encoded as *AA-AA-AA-AA-AA-AA-CC-CC-CC-CC-CC-CC-XX-XX-XX-XX-XX-XX-XX-XX.* Added when `radius-eap-accounting=yes`.

The access point uses the following attributes from the Access-Accept response:

- Class - if present, the value of this attribute is saved and included in Accounting-Request messages.
- Session-Timeout - time after which the client is disconnected. The access point also remembers the authentication result: if the client reconnects during this time, it is authorized at once, without repeating the EAP authentication.
- Acct-Interim-Interval - overrides the value of `interim-update`.

A step-by-step setup with User Manager as the RADIUS server is in [Enterprise wireless security with User Manager](./docs/wireless/user-guides/enterprise-wireless-security-user/).

#### Statically configured WEP keys

The `mode` values `static-keys-required` and `static-keys-optional` use the static keys `static-key-0` to `static-key-3`, each with its algorithm in `static-algo-0` to `static-algo-3`. Different algorithms require different key lengths:

- *40bit-wep* - 10 hexadecimal digits (40 bits). If the key is longer, only the first 40 bits are used.
- *104bit-wep* - 26 hexadecimal digits (104 bits). If the key is longer, only the first 104 bits are used.
- *tkip* - At least 64 hexadecimal digits (256 bits).
- *aes-ccm* - At least 32 hexadecimal digits (128 bits).

The key must contain an even number of hexadecimal digits.

#### WDS security configuration

WDS links can use all available security features. However, they require careful configuration of security parameters.

You can use one security profile for all clients, and different security profiles for WDS links. The security profile for a WDS link is set in the connect list. The access point always checks the connect list before establishing a WDS link with another access point, and uses the security settings of the matching connect list entry. The WDS link works when each access point has a connect list entry that matches the other device, has `connect=yes` and sets a compatible `security-profile`.

**WDS and WPA/WPA2:**

If an access point uses a security profile with `mode=dynamic-keys`, encryption is used for all WDS links. Since WPA authentication and key exchange is not symmetrical, one of the access points acts as a client for the purpose of establishing a secure connection. This is similar to how the `static-mesh` and `dynamic-mesh` WDS modes work. Some problems, like a single-sided WDS link between two incorrectly configured access points in a non-mesh mode, are not possible when WPA encryption is enabled. However, the non-mesh modes with WPA still have other issues (like constant reconnection attempts in case of a configuration mismatch) that the mesh WDS modes solve.

In general, the WPA properties on both access points of a WPA-protected WDS link have to match. These properties are `authentication-types`, `unicast-ciphers` and `group-ciphers`. In a non-mesh WDS mode, these properties need the same values on both devices. In a mesh WDS mode, each access point has to support the other one as a client.

RADIUS MAC authentication and other RADIUS services can be used with WDS links. However, only one access point interacts with the RADIUS server; the other access point behaves as a client.

The RouterOS implementation of the *eap-tls* EAP method is well suited for WDS link encryption. `tls-mode=no-certificates` requires no additional configuration and provides strong encryption.

**WDS and WEP:**

The `mode`, `static-sta-private-key` and `static-sta-private-algo` parameters in the security profile of the WDS link need the same values on both access points of a WDS link with WEP encryption.

#### Security profile and access point matching in the connect list

A client uses the `security-profile` property of a connect list rule to match only the access points that support the necessary security:

- `mode=static-keys-required` and `mode=static-keys-optional` match only access points with the same `mode` in the interface security profile.
- With `mode=dynamic-keys`, the connect list entry matches if each of `authentication-types`, `unicast-ciphers` and `group-ciphers` contains at least one value that the access point advertises.

## Virtual interfaces

### Virtual AP

A virtual access point is an `add` in the `/interface/wireless` menu with `master-interface` set to the physical interface it uses. It has its own SSID and security profile, and the default mode `ap-bridge`. If the master interface is in a station mode, the virtual AP works only while the master interface is connected.

The virtual AP works only if the master interface is in `ap-bridge`, `bridge`, `station` or `wds-slave` mode. It works only with the 802.11 protocol; Nv2 does not support virtual interfaces.

Virtual APs separate access for different types of users. You can assign different bandwidth limits and passphrases, and tell users which network to connect to. A virtual AP appears to wireless clients as a different SSID and a different device (it has its own MAC address). For example, QuickSet uses a virtual AP for the guest network.

To create a virtual AP, first create its security profile:

```ros
/interface/wireless/security-profiles
add name=guests mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=change-this-guest-passphrase
/interface/wireless
add master-interface=wlan1 name=wlan1-guests ssid=guests \
    security-profile=guests disabled=no
```

[VLANs on wireless](./docs/wireless/abgn/vlans-on-wireless/) puts a virtual AP in its own VLAN.

:::note
You can create up to 127 virtual interfaces per physical interface. It is not recommended to create more than 30, since the performance starts to degrade.
:::

### Virtual clients

It is also possible to create virtual clients and have both an AP and a client on the same physical interface. This makes a repeater setup with only one radio. The configuration is the same as above, but with mode `station`, and the security profile must match the access point it connects to:

```ros
/interface/wireless
add mode=station master-interface=wlan1 name=wlan1-uplink \
    ssid=where-to-connect security-profile=your-profile
```

`setup-repeater` (see Repeater) makes such a setup in one command.

:::note
Virtual interfaces always use the frequency of the master interface. If the master interface selects the frequency automatically, they use the frequency that the master interface selected.
:::

## Sniffer

**Sub-menu:** `/interface/wireless/sniffer`

The wireless sniffer captures frames including the radio header, the 802.11 header and other wireless-related information. It saves them in memory, in a file, or streams them to a server. The settings are in the [`sniffer` CLI reference](./docs/cli-reference/interface/wireless/sniffer/).

:::note
With `multiple-channels=yes`, the sniffer uses the channels of the interface's `scan-list`. Use `/interface/wireless/info/scan-list` to check them.
:::

### Packets

**Sub-menu:** `/interface/wireless/sniffer/packet`

This sub-menu shows the captured packets.

## Scan

The `scan` command shows the access points in the frequency range of the interface's scan list. A scan without `background=yes` stops the interface operation: the wireless link is disconnected during the scan. A background scan runs while the interface operates and does not disconnect the link. The background scan works only with the 802.11 wireless protocol.

The scan continues until you stop it. The `rounds` setting makes it go through the scan list the given number of times, for example in scripts. A scan of one round:

```ros
/interface/wireless/scan wlan1 rounds=1
```

The `save-file` option saves the results to a file for later analysis, for example from a script or the scheduler. Together with `rounds`, this also gets scan results from a remote wireless client: the command disconnects the wireless link, scans the scan list, saves the results to the file, ends the scan and connects the link again. Run it from a script or the scheduler on that client, because the link you use to reach it goes down during the scan:

```ros
/interface/wireless/scan wlan1 rounds=1 save-file=scan1
```

To scan in the background, add `background=yes`:

```ros
/interface/wireless/scan wlan1 background=yes
```

The background scan works in these conditions:

- The wireless interface is enabled.
- An interface in AP mode operates with the 802.11 protocol and is on a fixed channel (channel selection and the initial radar check are over).
- An interface in station mode is connected to an access point with the 802.11 protocol.

The scan also works on virtual wireless interfaces, with these limitations:

- The virtual interface and its master must be on a fixed channel (the master AP is running, or the master station is connected to an AP).
- The scan covers only the channel of the master interface.
- `background=yes|no` makes no difference: on a virtual interface, the scan does not disconnect clients or the AP, so it is always a background scan.

## Snooper

The snooper monitors the frequencies of the scan list and shows which devices use each frequency. It is available in the console and in WinBox.

**Sub-menu:** `/interface/wireless/snooper`

![wlan1 interface window with the Wireless Snooper and Snooper buttons highlighted](./img/wireless-interface-02.webp)

![Wireless Snooper window listing frequencies, networks and stations with signal and traffic share](./img/wireless-interface-03.webp)

### Settings

The snooper settings are `multiple-channels` (default `yes`), `channel-time` (default `200ms`) and `receive-errors` (default `no`).

![Wireless Snooper Settings with Multiple Channels selected and Channel Time 200 ms](./img/wireless-interface-04.webp)

## Spectral scan

See the separate page [Spectral scan](./docs/wireless/abgn/spectral-scan/).

## WDS

**Sub-menu:** `/interface/wireless/wds`

A WDS interface is a point-to-point link from an access point to another access point (or to a station in `station-wds` mode), with its own MAC address handling for transparent bridging. The `wds-mode` setting of the master interface decides how the links are created: only from static entries in this menu (`static`, `static-mesh`), or also dynamically (`dynamic`, `dynamic-mesh`), when the other device connects. A static WDS interface sets `master-interface` and the remote MAC address in `wds-address`. `wds-default-bridge` adds the WDS interfaces to a bridge (or a mesh) when they come up. The settings are in the [`wds` CLI reference](./docs/cli-reference/interface/wireless/wds/), and [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/) has an example.

## WPS

The wireless interface supports both a WPS server and a WPS client.

### WPS server

The WPS server lets wireless clients that support WPS connect to an access point protected with a pre-shared key without entering the key on the client.

The `wps-mode` setting of the wireless interface enables the WPS server:

```ros
/interface/wireless/set wlan1 wps-mode=push-button
```

`wps-mode` has these options:

- `disabled`.
- `push-button` - WPS is activated by pushing a physical button on the board (a few boards have such a button marked on the case or label).
- `push-button-5s` - a further value of the setting; see the [`/interface/wireless` CLI reference](./docs/cli-reference/interface/wireless/).
- `push-button-virtual-only` - WPS is activated by the "WPS Accept" button in the RouterOS wireless interface menu, or the `/interface/wireless/wps-push-button` command.

The physical or virtual button enables WPS on the AP. If no client starts the WPS process within 2 minutes, the AP stops accepting WPS.

The WPS server is enabled by default on a few boards that have a physical WPS button marked, for example hAP lite, hAP, hAP ac lite, hAP ac and mAP lite.

The WPS server works only when the AP interface has a pre-shared key authentication type. Otherwise the log shows `pre-shared key authentication not enabled, disable WPS`. Virtual AP interfaces can use WPS as well.

### WPS client

The WPS client gets the pre-shared key configuration from an access point that has WPS enabled. Push the WPS button on the access point, then run the client:

```ros
/interface/wireless/wps-client wlan1
```

The command shows what it received from the access point:

```text
          status: disconnected, success
            ssid: Home
     mac-address: 02:00:00:00:30:01
      passphrase: change-this-passphrase
  authentication: wpa2-psk
      encryption: aes-ccm
```

Additional settings of the `wps-client` command:

- `create-profile` - creates a security profile with the given name from the received security details, and sets the wireless interface to use it.
- `ssid` - gets WPS information only from an access point with this SSID.
- `mac-address` - gets WPS information only from an access point with this MAC address.

## Repeater

A wireless repeater receives the signal from an access point and repeats it on the same physical interface for local clients. This extends the wireless network. The `setup-repeater` command configures the interface to connect to the access point as a station, creates a virtual AP with the same SSID, creates a bridge and adds both interfaces to it.

If your access point **supports push-button WPS**, push its WPS button and run:

```ros
/interface/wireless/setup-repeater wlan1
```

`setup-repeater` does the following:

- Searches for an access point with WPS active.
- Takes the SSID, the key and the channel from the access point.
- Resets the configuration of the master interface (same as `reset-configuration`).
- Removes all bridge ports that were added for virtual interfaces of this master, so that no dangling bridge ports remain.
- Removes all virtual interfaces of this master.
- Creates a security profile named `<interface>-<ssid>-repeater`. If such a profile already exists, it updates its settings.
- Configures the master interface. The mode is `station-bridge` if the access point supports it, else `station-wds` if the access point supports WDS, else `station-pseudobridge`.
- Creates a virtual AP with the same SSID and security profile as the master.
- If the master interface is not in a bridge, creates a new bridge and adds the master interface to it.
- Adds the virtual AP to the bridge of the master interface.

If your access point **does not support WPS**, give the settings with these parameters:

- `address` - MAC address of the access point (optional).
- `ssid` - SSID of the access point (optional).
- `passphrase` - the key of the access point. With a passphrase, the command only scans for the access point and creates the security profile from the beacon information and this passphrase. Without it, the command uses WPS to get the passphrase.

For example, when the access point accepts neither `station-bridge` nor WDS from this package, as a `wifi` access point does, `setup-repeater wlan2 ssid=Home passphrase=...` sets `wlan2` to `station-pseudobridge`, creates the virtual AP `wlan3`, the security profile `wlan2-Home-repeater` and the bridge `bridge1`.

## Roaming

### Station roaming

Station roaming is available only for the 802.11 wireless protocol and only in station modes, with `station-roaming=enabled`. When a RouterOS wireless client is connected to the AP with the 802.11 protocol, it performs a background scan at intervals. When the background scan finds an AP with a better signal, the client tries to roam to that AP. The intervals between the background scans become shorter when the signal becomes worse, and longer when the signal gets better.

## VLAN tagging

**Sub-menu:** `/interface/wireless`

VLAN tagging separates the traffic of virtual APs on the Ethernet side of an access point that bridges its wireless interfaces with Ethernet, for example the "management" and "guest" networks.

A VLAN is assigned to a wireless interface with `vlan-mode=use-tag` and `vlan-id`. The traffic that comes from the wireless clients gets this tag in the bridge, and only traffic with this tag is sent out over the wireless interface, untagged. Virtual APs need the 802.11 protocol; Nv2 has no virtual APs. `use-service-tag` uses an 802.1ad tag instead of 802.1Q. [VLANs on wireless](./docs/wireless/abgn/vlans-on-wireless/) has a complete example with bridge VLAN filtering.

A RADIUS server can assign users or groups of users to a VLAN when they authenticate to the network, with [RADIUS attributes](./docs/authentication-authorization-accounting/radius/).

### VLAN tag override

An access list rule or a RADIUS attribute can override the VLAN of the interface for one client. With this access list rule, the client `02:00:00:00:30:01` connects to the SSID of `wlan2`, but its traffic is in VLAN 222 instead of the VLAN of `wlan2`:

```ros
/interface/wireless/access-list
add mac-address=02:00:00:00:30:01 interface=wlan2 vlan-mode=use-tag \
    vlan-id=222
```

With bridge VLAN filtering, add `wlan2` as a tagged port of VLAN 222 as well.

This way traffic can be separated between wireless clients even on the same interface, but use it with care: only the broadcast and multicast traffic of the interface VLAN is sent out. If broadcast and multicast are necessary for the other (overridden) VLANs as well, use `multicast-helper=full`: it changes every multicast packet to unicast, and then it is sent only to the clients with a matching VLAN ID.

## WinBox

[WinBox](./docs/management-tools/winbox/) shows the wireless menus in the Wireless window.

:::note
Current Tx Power shows the transmit power used at a specific data rate. It is not supported for Atheros 802.11ac chips (for example QCA98xx).
:::

## Interworking realms

The interworking profiles, including the `realms-raw` setting, are described on the [Interworking Profiles](./docs/wireless/abgn/interworking-profiles/) page.

## Migration notes

The following terminology and packaging changed in older RouterOS releases. This is kept only as a reference for anyone migrating a very old configuration — on current RouterOS none of it requires any action.

- **Superchannel / `frequency-mode`.** The `superchannel` frequency mode was previously called *Custom Frequency Upgrade* and required a special license key. It is now available on all installations without a key.
- **Wireless driver packages.** Older RouterOS versions split wireless features across separate `wireless-rep`, `wireless-cm2`, and `wireless-fp` packages. They are now consolidated into the single `wireless` package, so features that once required one of those packages — virtual clients, background scan, WPS client, RADIUS VLAN assignment, and the `scan-list` step option — are part of the standard `wireless` package.
