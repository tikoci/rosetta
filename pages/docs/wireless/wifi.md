# Wi-Fi

> The /interface/wifi menu for Wi-Fi 6 and 7 devices and Wi-Fi 5 devices with the wifi-qcom-ac package: set up an access point, group settings in profiles, use the network menu, limit clients with the access list, scan...

# Wi-Fi

The `/interface/wifi` menu configures the Wi-Fi interfaces of **Wi-Fi 6 and later** (802.11ax/be) devices, **Wi-Fi HaLow** (802.11ah) interfaces, and Wi-Fi 5 (802.11ac) devices that run the `wifi-qcom-ac` driver package.

Which driver package a device needs depends on its wireless chipset and standard.

:::tip[Is this the right section for my device?]
This menu (and this manual) is used by every device running one of these driver packages:

| Package | Devices | Examples |
| :-- | :-- | :-- |
| `wifi-qcom` | Wi-Fi 6 / 6E (Qualcomm) | wAP ax, cAP ax, hAP ax³ |
| `wifi-qcom-be` | Wi-Fi 7 (Qualcomm) | hAP be3 media |
| `wifi-mediatek` | Wi-Fi 6 / 7 (MediaTek) | hAP ax S, hAP be lite |
| `wifi-qcom-ac` | Wi-Fi 5 / 802.11ac (Qualcomm) | see [Wi-Fi 5 (802.11ac)](./docs/wireless/wifi-ac/) |

The standard is usually encoded in the model name: **ax** for Wi-Fi 6, **be** for Wi-Fi 7. For `wifi-qcom-ac` devices, see [Wi-Fi 5 (802.11ac)](./docs/wireless/wifi-ac/) to confirm whether yours should use this menu or the legacy `/interface/wireless` one.

If your device uses the legacy `/interface/wireless` menu instead, see [802.11 a/b/g/n](./docs/wireless/abgn/).
:::

## In this section

Task guides:

- [First steps with the hAP be³ Media](./docs/wireless/wifi/first-steps-hap-be3-media/): the default configuration of a Wi-Fi 7 home router and your own network name.
- [Configuring a standalone access point](./docs/wireless/wifi/configuring-standalone-access-point/): turn a home router into an access point behind your main router.
- [Configuring a repeater](./docs/wireless/wifi/configuring-repeater/): extend the main router's Wi-Fi without a cable.
- [Configuring outdoor CPE-to-AP links](./docs/wireless/wifi/configuring-outdoor-cpe-to-ap-links/): long links between an access point and client devices.
- [Centralized management with WiFi CAPsMAN](./docs/wireless/wifi/capsman/): configure many access points from one router.
- [Steering clients between access points](./docs/wireless/wifi/configuring-steering/), [Per-device passphrases (PPSK)](./docs/wireless/wifi/configuring-ppsk/) and [Enterprise Wi-Fi and MAC authentication](./docs/wireless/wifi/configuring-enterprise-and-mac-authentication/).
- [Multi-Link Operation (MLO)](./docs/wireless/wifi/multi-link-operation/), [Configuring EasyMesh](./docs/wireless/wifi/configuring-easymesh/) and [Configuring MeshPoint](./docs/wireless/wifi/configuring-meshpoint/).
- [Interworking (802.11u / Hotspot 2.0)](./docs/wireless/wifi/interworking-for-wifi6/).

Every parameter is described in the CLI reference of [/interface/wifi](./docs/cli-reference/interface/wifi/) and its sub-menus.

## Set up an access point

A dual-band device has one interface per radio, `wifi1` and `wifi2`, and a Wi-Fi 7 device such as the hAP be³ Media has a third one for 6 GHz. `/interface/wifi/radio/print detail` shows the bands of each radio, see Radios.

To turn on an access point with a WPA2/WPA3 passphrase, set the country, the network name (SSID) and the passphrase on the interface:

```ros
/interface/wifi
set wifi1 disabled=no configuration.country=Latvia \
    configuration.ssid=MikroTik \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="long passphrase for home WiFi"
```

The country selects the regulatory limits: the frequencies and the transmit power the radio may use. Set the country you are in.

`configuration.mode` sets whether an interface is an access point (`ap`) or a station, a Wi-Fi client (`station`, `station-bridge`, `station-pseudobridge`).

The interface first selects a channel. On a 5 GHz channel that needs a check for radar (DFS), the interface is not running (no `R` flag) while the check runs, and its comment says so, for example `DFS channel availability check (1 min)`. When a client connects, it appears in the registration table:

```ros
/interface/wifi/registration-table/print
```

```text
Flags: A - AUTHORIZED
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, LAST-ACTIVITY, SIGNAL, 
         AUTH-TYPE, BAND
#   INTER  SSID      MAC-ADDRESS        UPT  LAS  SIG  AUTH-TYPE  BAND   
0 A wifi1  MikroTik  02:00:00:00:02:00  43s  0ms  -18  wpa3-psk   5ghz-ax
```

Interfaces that a network of the `/interface/wifi/network` menu created are dynamic (flag `D`) and cannot be changed this way. Change the network instead, see Network.

### Reset an interface

`reset` removes the settings of an interface, except its name and comment, so it falls back to the defaults and to the profiles you assign later:

```ros
/interface/wifi/reset wifi1
```

`reset-mac-address` sets the MAC address of the interface back to the address of its radio:

```ros
/interface/wifi/reset-mac-address wifi1
```

## Configuration profiles

The settings of an interface can be set on the interface itself, as above, or grouped in profiles that several interfaces share. Each kind of profile has its own menu:

| Profile | Menu | Settings |
| :-- | :-- | :-- |
| configuration | [/interface/wifi/configuration](./docs/cli-reference/interface/wifi/configuration/) | mode, SSID, country, transmit power, chains, and the other profiles |
| security | [/interface/wifi/security](./docs/cli-reference/interface/wifi/security/) | authentication types, passphrase, EAP, management frame protection, fast roaming (802.11r) |
| channel | [/interface/wifi/channel](./docs/cli-reference/interface/wifi/channel/) | band, frequencies, channel width, DFS |
| datapath | [/interface/wifi/datapath](./docs/cli-reference/interface/wifi/datapath/) | bridge, VLAN ID, client isolation |
| aaa | [/interface/wifi/aaa](./docs/cli-reference/interface/wifi/aaa/) | RADIUS attributes for MAC authentication and accounting |
| steering | [/interface/wifi/steering](./docs/cli-reference/interface/wifi/steering/) | 802.11k neighbor reports and 802.11v BSS transition requests |
| interworking | [/interface/wifi/interworking](./docs/cli-reference/interface/wifi/interworking/) | 802.11u and Hotspot 2.0 information |

A configuration profile can use the other profiles and can also hold their parameters directly, for example `security.passphrase`. So one parameter can get a value in several places. RouterOS uses the first value it finds in this order:

1. A value set on the interface (`configuration.ssid=...` on `/interface/wifi`).
2. A value in a profile assigned to the interface (`security=...` on `/interface/wifi`).
3. A value set in the configuration profile assigned to the interface.
4. A value in a profile assigned to that configuration profile.

A dual-band home access point with one security profile, one configuration profile, and one channel profile per band:

```ros
# Security settings shared by both interfaces
/interface/wifi/security
add name=home-sec authentication-types=wpa2-psk,wpa3-psk \
    passphrase="diceware makes good passwords" wps=disable
# Common settings, with the security profile linked to it
/interface/wifi/configuration
add name=home-conf ssid=MikroTik country=Latvia security=home-sec
# One channel profile per band
/interface/wifi/channel
add name=ch-2ghz frequency=2412,2437,2462 width=20mhz
add name=ch-5ghz frequency=5180,5260,5500 width=20/40/80mhz
# Each interface uses the common configuration and its band's channel
/interface/wifi
set wifi1 channel=ch-5ghz configuration=home-conf disabled=no
set wifi2 channel=ch-2ghz configuration=home-conf disabled=no
```

On the cAP ax of this example, `wifi1` is the 5 GHz radio and `wifi2` the 2.4 GHz radio. Give each interface the channel profile of its own band.

`print detail` shows every value the interface uses, including the ones it inherits from its profiles. The passphrase is not shown:

```ros
/interface/wifi/print detail
```

```text
Flags: M - MASTER; B - BOUND; I - INACTIVE
0  MBI default-name="wifi1" name="wifi1" l2mtu=1560
       mac-address=02:00:00:00:01:00 arp-timeout=auto
       radio-mac=02:00:00:00:01:00 configuration=home-conf
       configuration.ssid="MikroTik" .country=Latvia security.wps=disable
       .authentication-types=wpa2-psk,wpa3-psk channel=ch-5ghz
       channel.frequency=5180,5260,5500 .width=20/40/80mhz
 
1  MB  default-name="wifi2" name="wifi2" l2mtu=1560
       mac-address=02:00:00:00:01:01 arp-timeout=auto
       radio-mac=02:00:00:00:01:01 configuration=home-conf
       configuration.ssid="MikroTik" .country=Latvia security.wps=disable
       .authentication-types=wpa2-psk,wpa3-psk channel=ch-2ghz
       channel.frequency=2412,2437,2462 .width=20mhz
```

`print detail config` shows only the values set on the interface itself:

```ros
/interface/wifi/print detail config
```

```text
Flags: M - MASTER; B - BOUND; I - INACTIVE
0  MBI default-name="wifi1" name="wifi1" l2mtu=1560
       mac-address=02:00:00:00:01:00 arp-timeout=auto
       radio-mac=02:00:00:00:01:00 configuration=home-conf channel=ch-5ghz
 
1  MB  default-name="wifi2" name="wifi2" l2mtu=1560
       mac-address=02:00:00:00:01:01 arp-timeout=auto
       radio-mac=02:00:00:00:01:01 configuration=home-conf channel=ch-2ghz
```

Both forms also work in `/interface/wifi/configuration`.

## Network

The `/interface/wifi/network` menu describes a Wi-Fi network once (its SSID, security and datapath settings), and RouterOS creates the interfaces for it on every radio the network applies to. Settings per radio, such as the country, go to `/interface/wifi/network/radio`.

:::warning
The networks have no effect on a radio whose interface is already configured, as in the default configuration. If `/interface/wifi/print` shows your enabled interfaces without the flag `D`, add your home network here first and then convert the radios, as described in Converting to/from network-managed Wi-Fi. To keep the existing Wi-Fi and only add another network, add a virtual interface instead, see [Add a network for smart home devices](./docs/wireless/wifi/configuring-standalone-access-point/#add-a-network-for-smart-home-devices).
:::

```ros
# One network on all radios, with its interfaces in the bridge
/interface/wifi/network
add ssid=MikroTik security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="long passphrase for home WiFi" \
    datapath.bridge=bridge
# Regulatory country for all radios
/interface/wifi/network/radio
add configuration.country=Latvia
```

On the hAP be³ Media, this gives one interface per radio and an MLD interface that joins them for [Multi-Link Operation](./docs/wireless/wifi/multi-link-operation/). The interfaces are dynamic (flag `D`):

```ros
/interface/wifi/print
```

```text
Flags: M - MASTER; D - DYNAMIC, N - NETWORK; B - BOUND; I - INACTIVE
Columns: NAME, CONFIGURATION.SSID
#      NAME   CONFIGURATION.SSID
0  DB  mld1   MikroTik          
1 MDBI wifi1  MikroTik          
2 MDB  wifi2  MikroTik          
3 MDB  wifi3  MikroTik          
```

A network applies to the radios that match its `labels`. Each radio has a label for its band (`2ghz`, `5ghz`, `6ghz`) and one with its MAC address, and `all` matches every radio. A `-` in front of a label excludes the radios that have it. `extra-labels` in `/interface/wifi/network/radio` adds your own labels to the radios that entry matches. A second network on a radio becomes a virtual interface on it.

For example, add a guest network on all radios except 6 GHz, and a network for smart home devices on 2.4 GHz only. The guests get a bridge of their own with its own addresses:

```ros
/interface/bridge
add name=bridge-guest
/ip/address
add address=192.168.89.1/24 interface=bridge-guest
/ip/pool
add name=guest ranges=192.168.89.10-192.168.89.254
/ip/dhcp-server
add name=guest interface=bridge-guest address-pool=guest
/ip/dhcp-server/network
add address=192.168.89.0/24 gateway=192.168.89.1 dns-server=192.168.89.1
```

The separate bridge alone does not keep the guests out of the local network, because the router forwards traffic between its networks. Before you give the password to guests, add the firewall rules from [Keep a guest network away from the local network](./docs/firewall-and-quality-of-service/firewall/filter/#keep-a-guest-network-away-from-the-local-network). These rules also let the guests use the DNS server of the router, which the default firewall blocks for them.

Then add the two Wi-Fi networks:

```ros
/interface/wifi/network/radio
add labels=2ghz extra-labels=iot
/interface/wifi/network
add ssid=Guest labels=-6ghz \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase for guests" \
    datapath.bridge=bridge-guest
add ssid=Home-IoT labels=iot mlo=no \
    security.authentication-types=wpa2-psk \
    security.passphrase="passphrase for smart home devices" \
    datapath.bridge=bridge
```

The guest network gets a virtual interface on the 2.4 GHz and 5 GHz radios, and the smart home network one on the 2.4 GHz radio:

```ros
/interface/wifi/print
```

```text
Flags: M - MASTER; D - DYNAMIC, N - NETWORK; B - BOUND; I - INACTIVE
Columns: NAME, MASTER-INTERFACE, CONFIGURATION.SSID
#      NAME            MASTER-INTERFACE  CONFIGURATION.SSID
0  DB  mld1                              MikroTik          
1  DB  mld2                              Guest             
2 MDB  wifi1                             MikroTik          
3  DB  wifi1-virtual1  wifi1             Guest             
4  DB  wifi1-virtual2  wifi1             Home-IoT          
;;; DFS channel availability check (10 min)
5 MDB  wifi2                             MikroTik          
6  DBI wifi2-virtual1  wifi2             Guest             
7 MDB  wifi3                             MikroTik          
```

To check the guest network, connect a phone to it. It must open web pages, and it must not reach a device of your local network.

Changes in the network menu apply to its interfaces at once. The interfaces of a network cannot be changed in `/interface/wifi`: `set` on them fails with `can not change dynamic interface`.

### Converting to/from network-managed Wi-Fi

RouterOS decides what to do with a radio in this order:

1. An existing interface configuration in `/interface/wifi` for the radio's MAC address is used.
2. If there is none, a matching rule in `/interface/wifi/provisioning` is followed.
3. If no rule matches, the networks in `/interface/wifi/network` that apply to the radio are used.
4. If no network applies either, RouterOS creates a disabled static interface for the radio.

A network therefore changes only the radios it already manages and the radios that have only the disabled interface of step 4. Adding a network does not create interfaces on a radio that has an enabled interface of its own or one created by a provisioning rule.

To let the networks manage such radios, first add your home network to the network menu. The next step deletes the Wi-Fi settings of the interfaces, so do it from a computer on an Ethernet port. Remove the provisioning rules and provision the radios again:

```ros
/interface/wifi/provisioning/remove [find]
/interface/wifi/radio/provision [find]
```

This replaces the static interfaces of the radios with the interfaces of the networks.

To turn the interfaces of a network into static interfaces that you can change in `/interface/wifi`, use `liberate`. It converts all interfaces of the network on the device, the MLD interface too, and later changes of the network no longer reach them:

```ros
/interface/wifi/liberate wifi1
```

## Open AP with OWE transition mode

Opportunistic wireless encryption (OWE) creates a network that needs no password to connect, but still encrypts the traffic and protects the management frames. It is an improvement on a regular open access point.

A network cannot be encrypted and unencrypted at the same time, so serving both older devices without OWE support and devices with OWE takes two interfaces. This configuration is called OWE transition mode.

```ros
/interface/wifi
add master-interface=wifi1 name=wifi1_owe \
    configuration.ssid=MikroTik_OWE \
    security.authentication-types=owe \
    security.owe-transition-interface=wifi1 configuration.hide-ssid=yes
set wifi1 configuration.country=Latvia configuration.ssid=MikroTik \
    security.authentication-types="" \
    security.owe-transition-interface=wifi1_owe
enable wifi1,wifi1_owe
```

The access point broadcasts two networks: the visible `MikroTik` without encryption, for devices that do not support OWE, and the hidden `MikroTik_OWE` with OWE. Clients do not list the hidden network, but the beacons of `MikroTik` point to it with the OWE transition mode element, so clients that support OWE connect to `MikroTik_OWE`.

If the registration table shows no clients on the open interface for a long time, you can run a single OWE interface instead:

```ros
/interface/wifi
set wifi1 configuration.country=Latvia configuration.ssid=MikroTik_OWE \
    security.authentication-types=owe
```

802.11r (fast roaming) does not work on OWE networks.

## Access list

The access list decides which clients may connect and can change settings for single clients. RouterOS checks each new connection against the rules in list order, and only the first matching rule applies. A client that matches no rule connects with the settings of the interface.

A rule has matchers (MAC address and mask, interface, SSID, signal range, time and days) and actions: accept, reject or ask a RADIUS server, and settings for the client such as its own passphrase, a VLAN ID or client isolation. All parameters are in the [access list CLI reference](./docs/cli-reference/interface/wifi/access-list/).

RouterOS keeps checking accepted connections against the time, days and signal range of their rule, and disconnects a client that falls outside them. When the list changes, connected clients are checked against the new rules.

Take care with rules that reject clients: a client device that an access point rejects repeatedly may start to avoid it.

### MAC address authentication

The `query-radius` action sends a RADIUS Access-Request with the client's MAC address as the user name when the client connects. If the server answers with Access-Accept, the client continues with the authentication the interface uses (passphrase or EAP). For a tested configuration with User Manager, see [Enterprise Wi-Fi and MAC authentication](./docs/wireless/wifi/configuring-enterprise-and-mac-authentication/).

### Accept guests nearby and in office hours

Accept connections to the guest network only from devices with a strong signal, on working days from 7:00 to 19:00, and reject the rest:

```ros
/interface/wifi/access-list
add ssid-regexp="MikroTik Guest" signal-range=-60..0 \
    allow-signal-out-of-range=5m time=7h-19h \
    days=mon,tue,wed,thu,fri action=accept
add ssid-regexp="MikroTik Guest" action=reject
```

`allow-signal-out-of-range=5m` keeps a connected client for five minutes after its signal leaves the range.

### Reject randomized MAC addresses

Phones and laptops often use a random, locally administered MAC address for each network. To accept only devices with their real MAC address, reject addresses with the locally administered bit set:

```ros
/interface/wifi/access-list
add mac-address=02:00:00:00:00:00 mac-address-mask=02:00:00:00:00:00 \
    action=reject
```

### A passphrase for one device

To let a device connect without giving it the passphrase of the network, give it its own passphrase. The device then connects only with this passphrase. Place the rule before any broader rule that would match the device first.

```ros
/interface/wifi/access-list
add mac-address=02:00:00:00:30:01 interface=wifi1 \
    passphrase="passphrase for one device" action=accept
```

For many devices with their own passphrases, use [PPSK](./docs/wireless/wifi/configuring-ppsk/).

### Allow only listed devices

To let only listed devices connect, add an accept rule for each device and a reject rule at the end of the list. If the list already has rules, check them with `print` first: the first matching rule decides.

Take the MAC address of each device from the registration table while the device is connected, before you add the reject rule. Make the change from a wired connection, or list the device you work from first.

```ros
/interface/wifi/access-list
add mac-address=02:00:00:00:30:01 action=accept comment=laptop
add action=reject comment="reject other clients"
```

When the list changes, the connected clients are checked against the new rules, and a client the rules reject is disconnected.

`add` puts a new rule at the end of the list, after the reject rule. To let another device connect later, place its rule before the reject rule:

```ros
/interface/wifi/access-list
add mac-address=02:00:00:00:20:01 action=accept comment=phone \
    place-before=[find comment="reject other clients"]
```

Check that only the listed devices are connected. The registration table shows the comment of the accepting rule for each client, and `MATCH-COUNT` of the reject rule counts the rejected connection attempts:

```ros
/interface/wifi/registration-table/print
```

```text
Flags: A - AUTHORIZED
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, LAST-ACTIVITY, SIGNAL,
         AUTH-TYPE
#   INTER  SSID      MAC-ADDRESS        UPTIME  LAST-AC  SIGNAL  AUTH-TYPE
;;; laptop
0 A wifi1  ACL-Test  02:00:00:00:30:01  1m18s   12s10ms  -35     wpa2-psk
;;; phone
1 A wifi2  ACL-Test  02:00:00:00:20:01  19s     0ms      -23     wpa2-psk
```

```ros
/interface/wifi/access-list/print
```

```text
Columns: MAC-ADDRESS, ACTION, MATCH-COUNT
#  MAC-ADDRESS        ACTION  MATCH-COUNT
;;; laptop
0  02:00:00:00:30:01  accept            1
;;; phone
1  02:00:00:00:20:01  accept            1
;;; reject other clients
2                     reject            3
```

## Registration table

`/interface/wifi/registration-table` lists the connected clients, or the access point a station is connected to, with the interface, SSID, signal, authentication type, band, rates and traffic counters.

![Registration tab with one client on wifi1, SSID hAPax5, VLAN 10 and its rates](./img/wifi-reg-table.png)

### De-authentication

Removing a client from the registration table disconnects it. The client can connect again at once:

```ros
/interface/wifi/registration-table
remove [find mac-address=02:01:02:03:04:05]
```

To keep a client out, add a reject rule to the access list.

## Scan the air

### Frequency scan

`/interface/wifi/frequency-scan` shows how busy each channel is: the number of networks, the load, the noise floor and the signal of the strongest and the weakest access point. Use it to find a less crowded channel.

```ros
/interface/wifi/frequency-scan wifi2 duration=10s
```

![Freq. Usage window for wifi1 with networks, load, noise floor and signal per channel](./img/wifi-scan.png)

The interface stops serving clients during the scan: an access point disconnects its clients.

### Scan

`/interface/wifi/scan` lists the access points the interface can hear, with their SSID, channel, security and signal. In WinBox, the **Connect** button sets up a station connection to the selected access point. The scan takes the same parameters as the frequency scan. On a station, the scan interrupts the connection to its access point.

```ros
/interface/wifi/scan wifi2 duration=10s
```

![Scan window for wifi1 listing two access points with SSID, channel, security and signal](./img/wifi-scan-command.png)

### Sniffer

`/interface/wifi/sniffer` puts the interface into monitor mode and captures all Wi-Fi frames on the channel the interface is configured for. It prints the frames, saves them to a pcap file, or streams them with the TZSP protocol:

```ros
/interface/wifi/sniffer wifi2 duration=30s pcap-file=wifi.pcap
```

![Sniffer window for wifi1 listing captured frames with addresses, size, type and SSID](./img/wifi-sniffer.png)

### Spectral scan

`/interface/wifi/spectral-scan` measures the signal on the frequencies of the interface and plots it in the console. It needs the `spectral` capability in the `hw-caps` of the radio (`/interface/wifi/radio/print detail`). `wifi-qcom` radios have it. The `wifi-qcom-be`, `wifi-qcom-ac` and `wifi-mediatek` drivers do not support the spectral scan.

```ros
/interface/wifi/spectral-scan wifi2 range=2400-2500
```

![Spectral scan output for wifi1 from 5180 to 5805 MHz with magnitude, peak and a text graph per frequency](./img/wifi-spectral-scan.png)

Each line is one bucket of the spectrogram: the frequency, the magnitude in dBm, the peak, and a bar. The bar shows the power with `:` characters and the average peak hold with `.` characters. The parameters, such as `range`, `data` (`avg`, `min` or `max`) and `peak-mode`, are in the [spectral scan CLI reference](./docs/cli-reference/interface/wifi/spectral-scan/). `min` helps to find frequencies with a constant signal on them, and `max` shows the strongest signal of the interval.

With `show-interference=yes`, the scan classifies interference:

- Microwave oven (`MWO`).
- Continuous wave (`CW`).
- WLAN, wideband (`WIFI`).
- Cordless phone 2.4 GHz (`CORDLESS24`).
- Cordless phone 5 GHz (`CORDLESS5`).
- Bluetooth (`BLUETOOTH`).
- Frequency hopping spread spectrum (`FHSS`).

### Spectral history

`/interface/wifi/spectral-history` uses the same data source and plots a spectrogram over time. Power values in different ranges are printed as different coloured characters with the same foreground and background colour, so the output can be copied and pasted from the terminal.

```ros
/interface/wifi/spectral-history wifi2 range=2400-2500
```

![Spectral history output for wifi1 from 5180 to 5800 MHz with colour-coded signal levels per frequency](./img/wifi-spectral-history.png)

It takes `data`, `duration`, `range` (required), `resolution`, `show-interference`, and `interval`, the time between two lines. With `show-interference=yes`, interference is marked with these characters:

- Microwave oven (`O`).
- Continuous wave (`C`).
- WLAN, wideband (`W`).
- Cordless phone 2.4 GHz and 5 GHz (`T`).
- Bluetooth (`BB`).
- Frequency hopping spread spectrum (`F`).

## WPS

An access point accepts WPS push-button authentication for two minutes after this command, when its `security.wps` is `push-button`, the default:

```ros
/interface/wifi/wps-push-button wifi1
```

A station interface gets the network name and the passphrase from an access point in WPS push-button mode with `wps-client`:

```ros
/interface/wifi/wps-client wifi1
```

To turn WPS off on an access point, set `security.wps=disable`.

## Radios

`/interface/wifi/radio/print detail` shows what each radio supports: bands and channel widths, ciphers, chains, the number of interfaces and clients, hardware capabilities (`hw-caps`), and the channels it may use with the current country:

```ros
/interface/wifi/radio/print detail where interface=wifi2
```

```text
Flags: L - LOCAL
1  L radio-mac=02:00:00:00:01:01 tx-chains=0,1 rx-chains=0,1
     bands=2ghz-g:20mhz,2ghz-n:20mhz,20/40mhz,2ghz-ax:20mhz,20/40mhz
     ciphers=tkip,ccmp,gcmp,ccmp-256,gcmp-256,cmac,gmac,cmac-256,gmac-256
     min-antenna-gain=6 countries=all
     2g-channels=2412,2417,2422,2427,2432,2437,2442,2447,2452,2457,2462,2467,
        2472 max-vlans=128 max-interfaces=16 max-station-interfaces=3
     max-peers=512 hw-type="QCA6018"
     hw-caps=sniffer,qos-classifier-dscp,spectral,channel-switch,6,hw-
        protection-mode interface=wifi2 current-country=Latvia
     current-channels=2412/g,2412/n,2412/n/Ce,2412/ax,2412/ax/Ce,2417/g,2417/n,
        2417/n/Ce,2417/ax,2417/ax/Ce,2422/g,2422/n,2422/n/Ce,2422/ax,
        2422/ax/Ce,2427/g,2427/n,2427/n/Ce,2427/ax,2427/ax/Ce,2432/g,2432/n,
        2432/n/Ce,2432/n/eC,2432/ax,2432/ax/Ce,2432/ax/eC,2437/g,2437/n,
        2437/n/Ce,2437/n/eC,2437/ax,2437/ax/Ce,2437/ax/eC,2442/g,2442/n,
        2442/n/Ce,2442/n/eC,2442/ax,2442/ax/Ce,2442/ax/eC,2447/g,2447/n,
        2447/n/Ce,2447/n/eC,2447/ax,2447/ax/Ce,2447/ax/eC,2452/g,2452/n,
        2452/n/Ce,2452/n/eC,2452/ax,2452/ax/Ce,2452/ax/eC,2457/g,2457/n,
        2457/n/eC,2457/ax,2457/ax/eC,2462/g,2462/n,2462/n/eC,2462/ax,
        2462/ax/eC,2467/g,2467/n,2467/n/eC,2467/ax,2467/ax/eC,2472/g,2472/n,
        2472/n/eC,2472/ax,2472/ax/eC current-gopclasses=81,83,84
     current-max-reg-power=20
```

`reg-info` shows the regulatory limits of a country for a radio: the frequency ranges, the maximum power (EIRP, the transmit power plus the antenna gain), the widest channel, and whether the range is indoor-only or needs a radar check (`dfs`):

```ros
/interface/wifi/radio/reg-info country=Latvia 0
```

```text
  ranges: 2402-2482/20dBm/40MHz            
          5170-5250/23dBm/160MHz/indoor    
          5250-5330/23dBm/160MHz/indoor/dfs
          5490-5730/30dBm/160MHz/dfs       
          5735-5875/14dBm/80MHz            
```

The product page shows the widest channel a radio supports, too. Take the number of chains and the maximum data rate, and find them in an MCS (modulation and coding scheme) table, for example [mcsindex.com](https://mcsindex.com/). The hAP ax² has 2 chains and a maximum rate of 1200 Mbit/s on 5 GHz. In the MCS table, 2 spatial streams reach 1201 Mbit/s at 80 MHz, so 80 MHz is the widest channel of this radio.

## WiFi CAPsMAN

CAPsMAN (Controlled Access Point system Manager) configures many access points from one router. See [WiFi CAPsMAN](./docs/wireless/wifi/capsman/).

## WiFi EasyMesh

EasyMesh is a Wi-Fi Alliance standard for networks of several access points, where a controller manages agents, including certified devices of other vendors. See [Configuring EasyMesh](./docs/wireless/wifi/configuring-easymesh/).

## WiFi MeshPoint

MeshPoint is an IEEE 802.11s Layer 2 mesh. It works on `wifi-qcom-be` and `wifi-mediatek`, and does not work on `wifi-qcom` or `wifi-qcom-ac`. See [Configuring MeshPoint](./docs/wireless/wifi/configuring-meshpoint/).

## Replacing 'wireless' package

Some MikroTik Wi-Fi 5 access points, which ship with their interfaces in the `/interface/wireless` menu, can use the `wifi-qcom-ac` package instead of `wireless`. Their interfaces are then configured in `/interface/wifi`.

To do this, uninstall the `wireless` package, then install `wifi-qcom-ac`.

The `wifi-qcom-ac` drivers use more resources: the device has less free RAM with them.

### Compatibility

The `wifi-qcom-ac` package has drivers for IPQ4018/4019 and QCA9984 radios. For the package combinations, see [the package tables of the Wireless section](./docs/wireless/).

As a rule of thumb, the package works on 802.11ac products with an ARM CPU, and does not work on 802.11ac products with a MIPS CPU.

| Compatibility | Devices |
| :-- | :-- |
| Compatible | Audience, Audience LTE kit, Chateau (all variants of D53), hAP ac<sup>2</sup>, hAP ac<sup>3</sup>, cAP ac, cAP XL ac, LDF 5 ac, LHG XL 5 ac, LHG XL 52 ac, NetMetal ac<sup>2</sup>, mANTBox 52 15s, wAP ac (RBwAPG-5HacD2HnD), SXTsq 5 ac |
| Incompatible | RB4011iGS+5HacQ2HnD-IN (no support for the 2.4GHz interface), Cube 60Pro ac (no support for the 60GHz interface), wAP ac (RBwAPG-5HacT2HnD) and **all other devices with a MIPSBE CPU** |

### Benefits

These apply to both `wifi-qcom` and `wifi-qcom-ac`:

- WPA3 authentication and OWE (opportunistic wireless encryption).
- 802.11w management frame protection.
- 802.11r/k/v.
- MU-MIMO and beamforming.
- 400 Mbit/s maximum data rate in the 2.4 GHz band for IPQ4019 interfaces.

### Lost features

These features of the `wireless` package are not available with `wifi-qcom-ac`:

- The Nstreme and Nv2 wireless protocols.
- VLAN settings in the wireless settings. Per-interface VLANs are configured in the bridge.
- Station bridging with `wireless` devices: station-bridge works only between the same kind of drivers, `wifi` to `wifi` and `wireless` to `wireless`.
