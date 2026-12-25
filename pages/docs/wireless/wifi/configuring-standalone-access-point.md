# Configuring standalone access point

> Turn a MikroTik Wi-Fi router with its default configuration into a standalone access point behind your main router: the same network name and passphrase on both bands, an extra SSID for smart home devices, addresses...

# Configuring standalone access point

**Packages:** `wifi-qcom`, `wifi-qcom-be`

A Wi-Fi router, the device most homes have, connects the home network to the internet. It has a WAN port for the internet connection, LAN ports and Wi-Fi for the home devices, a firewall, and a [DHCP server](./docs/network-management/dhcp/server/) that gives the home devices their IP addresses.

An access point (AP) only adds Wi-Fi to an existing network. It is connected with an Ethernet cable to a LAN port of the main router, its Ethernet ports and Wi-Fi interfaces are bridged, and it runs no DHCP server: its Wi-Fi clients get their addresses from the main router, as if they were plugged into the router's switch. In other words, a Wi-Fi router is an access point with more functions.

One access point does not always cover a whole home. 5 GHz gives more throughput and less range, 2.4 GHz more range and less throughput. An indoor access point has omnidirectional antennas that send the signal around it in a "donut" shape. In open space with no interference, it reaches up to about 100 meters, and much less inside buildings: walls, pipes, metal and water absorb, reflect and scatter the signal. Where the signal is weak, add an access point near that spot.

This guide turns a MikroTik Wi-Fi router with its [default configuration](./docs/getting-started/first-time-configuration/) into such an access point. Use it when the main router is from another vendor, a MikroTik Wi-Fi 5 router, or a router without Wi-Fi.

:::note[Roaming between standalone access points]
If the access point uses the same network name, security and passphrase as the main router, clients see one network and can move between the two. The client alone decides when to move. Some clients move well, others stay with a far access point with a poor signal. The standards that help clients move (802.11r, k and v) need access points managed together: for several MikroTik access points with `wifi-qcom`, use [CAPsMAN](./docs/wireless/wifi/capsman/) instead.
:::

## Before you begin

- The device has its default configuration: `ether1` is the internet port (`WAN` list), the other ports and the Wi-Fi interfaces are in the bridge `bridge` (`LAN` list), with the address `192.168.88.1/24` and a DHCP server on it.
- Connect one of the LAN ports (`ether2` and up) of the access point to a LAN port of the main router. `ether1` stays unused.
- Connect your computer to another LAN port of the access point, and log in with [WinBox](./docs/management-tools/winbox/) to its MAC address from the **Neighbors** tab. The last step removes the address `192.168.88.1` from the access point, and a MAC connection keeps working when the address changes.
- Know the network name (SSID) and the passphrase of the main router's Wi-Fi.

If the Wi-Fi interfaces have the flag `D` in `/interface/wifi/print`, the `/interface/wifi/network` menu created them. Set the network name, the passphrase and any extra network in that menu instead of on the interfaces. For the hAP be³ Media, see [First steps with the hAP be³ Media](./docs/wireless/wifi/first-steps-hap-be3-media/).

## Set up the Wi-Fi

Set the same network name, security and passphrase as on the main router on both radios. `/interface/wifi/radio/print` shows which interface is which radio; on most dual-band devices, `wifi1` is 5 GHz and `wifi2` is 2.4 GHz.

```ros
/interface/wifi
set [ find default-name=wifi1 ] configuration.mode=ap \
    configuration.country=Latvia configuration.ssid=Home \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase of the main router" disabled=no
set [ find default-name=wifi2 ] configuration.mode=ap \
    configuration.country=Latvia configuration.ssid=Home \
    security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="passphrase of the main router" disabled=no
```

- `configuration.mode=ap` - the interface is an access point.
- `configuration.country` - the country you are in. It selects the allowed channels and transmit power.
- `configuration.ssid` - the network name the access point broadcasts. Use the main router's name for roaming, or another name to tell the two apart while you test.
- `security.authentication-types` and `security.passphrase` - the security of the network. For roaming, use the main router's authentication types and passphrase.

The default configuration already has both Wi-Fi interfaces in the bridge.

### Add a network for smart home devices

To add another network name, add a virtual interface on one of the radios. A virtual interface uses the channel of its master interface and cannot have its own. A separate network with its own passphrase for smart home devices lets you change the main passphrase later without setting up every such device again. Many of them use only 2.4 GHz and WPA2:

```ros
/interface/wifi
add name=wifi-iot master-interface=wifi2 configuration.mode=ap \
    configuration.ssid=Home-IoT security.authentication-types=wpa2-psk \
    security.passphrase="passphrase for smart home devices" \
    datapath.bridge=bridge disabled=no
```

`datapath.bridge=bridge` adds the new interface to the bridge. This network is part of the home network, not a separate guest network.

## Take the address from the main router

The access point gets its own address from the main router, and stops giving out addresses itself:

```ros
/ip/dhcp-client
add interface=bridge
/ip/dhcp-server
disable [find interface=bridge]
/ip/address
remove [find address="192.168.88.1/24"]
```

The default configuration's address `192.168.88.1` is removed, because the main router often uses the same address and network. The access point is now reachable at the address the DHCP client shows, and through its MAC address. The bridge stays in the `LAN` list, so the default firewall still accepts management from the home network.

## Check that it works

The DHCP client has an address from the main router:

```ros
/ip/dhcp-client/print where interface=bridge
```

```text
Columns: NAME, INTERFACE, USE-PEER-DNS, ADD-DEFAULT-ROUTE, STATUS, ADDRESS
# NAME     INTERFACE  USE-PEER-DNS  ADD  STATUS  ADDRESS          
1 client2  bridge     yes           yes  bound   192.168.88.199/24
```

When a client connects, it appears in the registration table of the access point. In this output, a client is connected to the 2.4 GHz interface:

```ros
/interface/wifi/registration-table/print
```

```text
Flags: A - AUTHORIZED
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, LAST-ACTIVITY, SIGNAL, 
         AUTH-TYPE, BAND
#   INTER  SSID  MAC-ADDRESS        UPTIME  LAS  SIGNAL  AUTH-TYPE  BAND   
0 A wifi1  Home  02:00:00:00:02:01  46s     0ms  -37     wpa3-psk   2ghz-ax
```

The client gets its address from the main router's DHCP server: look for its MAC address in the DHCP leases of the main router.

## Increase the 5 GHz range

The allowed transmit power depends on the country and the frequency range. `reg-info` shows the limits of a country:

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

With the Latvia country profile, `5490-5730` allows the most power, 30 dBm. `5735-5875` allows only 14 dBm and gives less range.

The values are EIRP: the transmit power plus the antenna gain. The higher the antenna gain, the lower RouterOS sets the transmit power, so the EIRP stays within the limit. For built-in antennas, this happens automatically. More allowed EIRP means a stronger signal and a longer range.

The ranges with the most power can be DFS channels (`dfs`): the access point checks for radar before it uses them, and leaves the channel when it detects radar.

To use only the range with the most power:

```ros
/interface/wifi
set [ find default-name=wifi1 ] channel.frequency=5490-5730
```

The country profile `Superchannel` has no software limit on the transmit power. Use it only in controlled environments, or with special permission for your region. You can combine it with a lower `configuration.tx-power` to set a power of your own.

See the [/interface/wifi CLI reference](./docs/cli-reference/interface/wifi/) for all parameters.
