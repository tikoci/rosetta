# Configuring a wireless repeater

> Turn a MikroTik Wi-Fi router with its default configuration into a wireless repeater: one radio connects to the main router as a station-bridge, the other radio and a virtual interface broadcast the network again,...

# Configuring a wireless repeater

**Package:** `wifi-qcom`

One access point does not always cover a whole home, and the best way to add another one is an Ethernet cable from the main router. When no cable can be laid, a repeater (also called an extender) helps: it connects to the main router's Wi-Fi as a client (a station), uses that connection as its uplink, and broadcasts a Wi-Fi network of its own at the same time.

5 GHz gives more throughput and less range, 2.4 GHz more range and less throughput. An indoor access point with omnidirectional antennas reaches up to about 100 meters in open space with no interference, and much less inside buildings.

:::info[Throughput]
A repeater sends every packet twice: from the main router to the repeater, and from the repeater to the client. When both hops use the same radio, they share its airtime, so the client gets at most half of the throughput of the uplink. The distance to the main router reduces the throughput further.
:::

If the repeater broadcasts the same network name, security and passphrase as the main router, clients see one network and can move between the two. The client alone decides when to move: some clients move well, others stay with a far access point with a poor signal. The standards that help clients move (802.11r, k and v) need access points managed together, which this setup does not have.

This guide turns a MikroTik router with `wifi-qcom` and its [default configuration](./docs/getting-started/first-time-configuration/) into a repeater for a MikroTik `wifi-qcom` main router.

![Main router with SSIDs router.ssid.2 and router.ssid.5, and a repeater that connects to router.ssid.2 on wifi2 and re-broadcasts router.ssid.5 on wifi1 and router.ssid.2 on a virtual interface](./img/configuring-repeater-01.webp)

## Before you begin

- The main router broadcasts `router.ssid.2` on 2.4 GHz and `router.ssid.5` on 5 GHz, and gives out addresses with its DHCP server.
- The repeater has its default configuration: the ports except `ether1` and the Wi-Fi interfaces are in the bridge `bridge`, which has the address `192.168.88.1/24` and a DHCP server.
- Connect your computer to a LAN port of the repeater and log in with [WinBox](./docs/management-tools/winbox/) to its MAC address from the **Neighbors** tab. The last step removes the address `192.168.88.1` from the repeater, and a MAC connection keeps working when the address changes.

### Which band for the uplink

A dual-band device has two radios: `wifi1` for 5 GHz and `wifi2` for 2.4 GHz on most models (`/interface/wifi/radio/print` shows yours). One radio becomes the station that connects to the main router, the other broadcasts the repeater's own network.

A 2.4 GHz uplink lets you place the repeater farther from the main router, with less throughput. A 5 GHz uplink gives more throughput over a shorter distance. This guide uses 2.4 GHz (`wifi2`) for the uplink and 5 GHz (`wifi1`) for the repeater's network.

### Which station mode

- Between MikroTik devices with `wifi-qcom`, use `station-bridge`. The main router and the repeater then pass the frames of all devices behind the repeater with their own MAC addresses.
- For a main router of another vendor, or a MikroTik device with the legacy `wireless` package, use `station-pseudobridge`. It translates the MAC addresses of the devices behind the repeater to the station's own MAC address, similar to NAT for IP addresses, so the main router sees all of them as one MAC address. This can cause problems in the network; use it only when `station-bridge` is not possible. With `station-pseudobridge` to a legacy MikroTik device, turn off RSTP on the bridge of the legacy device (`/interface/bridge/set [find] protocol-mode=none`). Otherwise, RSTP can block the DHCP client and the traffic through the bridge ports.

For the station modes of the legacy `wireless` package, see [Wireless station modes](./docs/wireless/user-guides/wireless-station-modes/).

## Set up the Wi-Fi

```ros
/interface/wifi
set [ find default-name=wifi2 ] configuration.mode=station-bridge \
    configuration.country=Latvia configuration.ssid=router.ssid.2 \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase of the main router" disabled=no
set [ find default-name=wifi1 ] configuration.mode=ap \
    configuration.country=Latvia configuration.ssid=router.ssid.5 \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase of the main router" disabled=no
```

- `wifi2` connects to the main router's 2.4 GHz network as `station-bridge`. Its SSID, authentication types and passphrase are the main router's. If the main router uses one name on both bands, use that name: `wifi2` is a 2.4 GHz radio, so it connects to the 2.4 GHz side. The main router needs no setting for a `station-bridge` client.
- `wifi1` broadcasts the 5 GHz network. With the main router's name, security and passphrase, clients can move between the two; a different name helps to tell them apart while you test.
- `configuration.country` is the country you are in. It selects the allowed channels and transmit power.

The default configuration already has both Wi-Fi interfaces in the bridge.

### Broadcast on the uplink radio too

`wifi2` is now a station, so the repeater broadcasts only on 5 GHz. To serve 2.4 GHz clients too, add a virtual interface on the station interface:

```ros
/interface/wifi
add name=wifi3 master-interface=wifi2 configuration.mode=ap \
    configuration.ssid=router.ssid.2 \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase of the main router" \
    datapath.bridge=bridge disabled=no
```

The virtual interface uses the channel of the station interface, which follows the main router, and cannot have its own channel. `datapath.bridge=bridge` adds it to the bridge.

## Take the address from the main router

The repeater gets its own address from the main router, and stops giving out addresses itself:

```ros
/ip/dhcp-client
add interface=bridge
/ip/dhcp-server
disable [find interface=bridge]
/ip/address
remove [find address="192.168.88.1/24"]
```

The default configuration's address `192.168.88.1` is removed, because the main router often uses the same address and network. The repeater is now reachable at the address the DHCP client shows, and through its MAC address.

## Check that it works

The station is connected to the main router:

```ros
/interface/wifi/registration-table/print
```

```text
Flags: A - AUTHORIZED
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, LAST-ACTIVITY, SIGNAL, 
         AUTH-TYPE
#   INTER  SSID           MAC-ADDRESS        UPTIME  LAS  SIGNAL  AUTH-TYPE
0 A wifi2  router.ssid.2  02:00:00:00:01:01  15s     0ms  -24     wpa3-psk 
```

The repeater has an address from the main router, which it got through the Wi-Fi uplink:

```ros
/ip/dhcp-client/print where interface=bridge
```

```text
Columns: NAME, INTERFACE, USE-PEER-DNS, ADD-DEFAULT-ROUTE, STATUS, ADDRESS
# NAME     INTERFACE  USE-PEER-DNS  ADD  STATUS  ADDRESS         
3 client4  bridge     yes           yes  bound   192.168.88.96/24
```

Clients of the repeater appear in its registration table on `wifi1` and `wifi3`, and get their addresses from the main router's DHCP server.

See the [/interface/wifi CLI reference](./docs/cli-reference/interface/wifi/) for all parameters.
