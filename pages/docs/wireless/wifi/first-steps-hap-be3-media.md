# First steps with the hAP be³ Media

> First steps with a hAP be³ Media: connect it, log in, what the default configuration does (internet on ether1, the LAN with DHCP, the firewall, one Wi-Fi 7 SSID on three bands joined with Multi-Link Operation and an...

# First steps with the hAP be³ Media

**Package:** `wifi-qcom-be`

The hAP be³ Media is a home router with Wi-Fi 7 on three bands: 2.4 GHz, 5 GHz and 6 GHz. It works out of the box: the default configuration connects it to the internet on `ether1`, serves the other ports and the Wi-Fi as your home network, and protects it with a firewall. This guide shows what the default configuration does, and replaces the default Wi-Fi with your own network name and passphrase in the `/interface/wifi/network` menu.

For the ports, buttons and power options, see the [hAP be³ Media hardware page](./hardware/hap-be-media/).

## Connect and log in

1. Connect the cable from your internet provider to `ether1` and power on the router.
2. Connect your computer to one of the other Ethernet ports, or to the Wi-Fi network `MikroTik-` followed by six characters. The Wi-Fi password is on the sticker of the router.
3. Open WinBox, WebFig (in a web browser) or the MikroTik mobile app, and connect to `192.168.88.1`. Log in as `admin` with the password on the sticker; if the sticker shows no router password, leave it empty. If RouterOS asks for a new password, choose one; you need it for every later login. If `192.168.88.1` does not answer, find the router in WinBox under **Neighbors** and connect to its MAC address.

The commands in this guide are for the terminal: in WinBox, open **New Terminal**.

## What the default configuration does

- `ether1` is the internet port (`WAN` interface list). A DHCP client on it gets an address from your internet provider.
- `ether2` to `ether5` and the Wi-Fi interfaces are in the bridge `bridge`, your home network (`LAN` interface list). The router has the address `192.168.88.1/24` on it, and its DHCP server gives devices addresses from `192.168.88.10` to `192.168.88.254`. The router answers DNS queries, and is also reachable as `router.lan`.
- The firewall lets the home network reach the internet and drops connections from the internet to the router and to the home network. A masquerade rule (source NAT) lets all your devices use the one address of `ether1` on the internet.
- The Wi-Fi has two networks. `MikroTik-…` runs on all three radios, which are joined in one MLD interface, `mld1` (one Wi-Fi interface that combines the three bands): a Wi-Fi 7 device can keep a link on each band (Multi-Link Operation). `MikroTik-…-IoT` runs only on 2.4 GHz, for smart-home devices.

```ros
/interface/wifi/print
```

```text
Flags: M - MASTER; B - BOUND
Columns: NAME, MASTER-INTERFACE, CONFIGURATION.MODE, CONFIGURATION.SSID, 
         CHANNEL.WIDTH
#    NAME      MASTER-INTERFACE  CO  CONFIGURATION.SSID   CHANNEL.WIDTH      
;;; defconf
0  B iot-wifi  wifi1             ap  MikroTik-AE18A6-IoT                     
1  B mld1                            MikroTik-AE18A6                         
2 MB wifi1                       ap  MikroTik-AE18A6      20/40mhz           
;;; DFS channel availability check (1 min)
3 MB wifi2                       ap  MikroTik-AE18A6      20/40/80mhz        
4 MB wifi3                       ap  MikroTik-AE18A6      20/40/80/160/320mhz
```

`wifi1` is the 2.4 GHz radio, `wifi2` the 5 GHz radio and `wifi3` the 6 GHz radio. The 5 GHz radio can start on a channel that needs a radar check first (DFS); it accepts clients when the check ends.

## Check the internet connection

The DHCP client on `ether1` has an address, and the router resolves names:

```ros
/ip/dhcp-client/print proplist=interface,status
:put [:resolve mikrotik.com]
```

```text
Columns: INTERFACE, STATUS
# INTERFACE  STATUS
;;; defconf
0 ether1     bound 

159.148.172.205
```

If the status stays `searching...`, check the cable and whether your provider gives addresses by DHCP; for other connection types, see [PPPoE](./docs/virtual-private-networks/pppoe/).

## Set up your Wi-Fi network

The `/interface/wifi/network` menu sets up Wi-Fi for all radios at once: one entry holds the network name, the security and the bridge, and RouterOS creates the interfaces for every radio. Its `radio` submenu holds the settings of the radios, such as the country.

The default Wi-Fi is configured on each interface instead, and these settings take precedence over the networks. Create your network and the radio settings, then provision the radios (let RouterOS set them up again). Provisioning deletes the default Wi-Fi settings of `wifi1`, `wifi2`, `wifi3`, `mld1` and `iot-wifi`, and gives the radios your network, because the default configuration has no provisioning rules; see [Converting to/from network-managed Wi-Fi](./docs/wireless/wifi/#converting-tofrom-network-managed-wi-fi).

Make this change from a computer on an Ethernet port: provisioning removes the default `MikroTik-…` networks, and a computer connected to them loses the connection. Afterwards, Wi-Fi devices connect to your new network. Smart-home devices that used the default IoT network go offline: add the network for them below, then connect each device to it again, usually in the device's own app. Set `country` in the radio entry to your country before you run the block:

```ros
/interface/wifi/network
add ssid=Home security.authentication-types=wpa2-psk,wpa3-psk \
    security.passphrase="change-this-wifi-passphrase" \
    datapath.bridge=bridge
/interface/wifi/network/radio
add configuration.country=Latvia channel.skip-dfs-channels=10min-cac
/interface/wifi/radio
provision [find]
```

- Use your own network name and a passphrase of at least eight characters. `wpa2-psk,wpa3-psk` lets both older and newer devices connect. The 6 GHz band is for WPA3 devices only, and a Wi-Fi 7 device that uses Multi-Link Operation connects with WPA3.
- Set `country` to the country where the router is, in quotes when the name has a space, for example `"United States"`. It decides the channels and the transmit power the radios may use.
- `skip-dfs-channels=10min-cac` keeps the 5 GHz radio off the channels that need a 10-minute radar check before use.
- `datapath.bridge=bridge` puts the Wi-Fi clients in the home network.

The network runs on all three radios, again joined in an MLD interface. The radios now take their settings from the network; the default `MikroTik-…-IoT` SSID is gone:

```ros
/interface/wifi/print
```

```text
Flags: M - MASTER; D - DYNAMIC, N - NETWORK; B - BOUND
Columns: NAME, CONFIGURATION.SSID
#     NAME   CONFIGURATION.SSID
0  DB mld1   Home              
1 MDB wifi1  Home              
2 MDB wifi2  Home              
3 MDB wifi3  Home              
```

From now on, the radios take their Wi-Fi settings only from the networks: change Wi-Fi in `/interface/wifi/network`, not on the interfaces. To change the name or the passphrase later, change the network entry; the radios follow at once, and the devices join again with the new passphrase:

```ros
/interface/wifi/network/set [find ssid=Home] \
    security.passphrase="new-passphrase"
```

The country works the same way in the radio entry, and all radios change at once:

```ros
/interface/wifi/network/radio/set [find] \
    configuration.country="United States"
```

## Add a network for smart-home devices

A network of their own for smart-home devices keeps their settings simple and their passphrase apart from yours. Add a network for them on the 2.4 GHz radio, without Multi-Link Operation and with WPA2. It is in the same home network (`bridge`) as your other devices:

```ros
/interface/wifi/network
add ssid=Home-IoT labels=2ghz mlo=no \
    security.authentication-types=wpa2-psk \
    security.passphrase="change-this-iot-passphrase" \
    datapath.bridge=bridge
```

`labels=2ghz` limits the network to the 2.4 GHz radio; RouterOS gives each radio a label for its band. The radio runs the new network as a second SSID at once, without provisioning:

```ros
/interface/wifi/print
/interface/wifi/network/print
```

```text
Flags: M - MASTER; D - DYNAMIC, N - NETWORK; B - BOUND
Columns: NAME, MASTER-INTERFACE, CONFIGURATION.SSID
#     NAME            MASTER-INTERFACE  CONFIGURATION.SSID
0  DB mld1                              Home              
1 MDB wifi1                             Home              
2  DB wifi1-virtual1  wifi1             Home-IoT          
3 MDB wifi2                             Home              
4 MDB wifi3                             Home              

Columns: SSID, LABELS
# SSID      LABELS
0 Home            
1 Home-IoT  2ghz  
```

## Check the connected devices

The registration table shows the connected devices, and the DHCP server shows their addresses:

```ros
/interface/wifi/registration-table/print
/ip/dhcp-server/lease/print
```

```text
Flags: A - AUTHORIZED
Columns: INTERFACE, SSID, MAC-ADDRESS, DHCP-ADDRESS, DHCP-HOSTNAME, UPTIME, 
         LAST-ACTIVITY, SIGNAL
#   INTE  SSID  MAC-ADDRESS        DHCP-ADDRESS    DHCP-H  UPTIME  LAS  SIGNAL
0 A mld1  Home  12:B9:D2:57:71:58  192.168.88.254  iPhone  9s      0ms  -64   

Flags: D - DYNAMIC
Columns: ADDRESS, MAC-ADDRESS, HOST-NAME, SERVER, STATUS, LAST-SEEN
#   ADDRESS         MAC-ADDRESS        HOST-NAME  SERVER   STATUS  LAST-SEEN
0 D 192.168.88.254  12:B9:D2:57:71:58  iPhone     defconf  bound   7s       
```

A Wi-Fi 7 device connects to the MLD interface `mld1`. `/interface/wifi/registration-table/print detail` shows the bands and radios it uses. A phone can show another MAC address here than in its own settings: iPhones and other phones use a private address for each network. See [Multi-Link Operation](./docs/wireless/wifi/multi-link-operation/).

## Next steps

- Keep RouterOS up to date: see [Packages](./docs/getting-started/installation-and-upgrade/packages/) and [Upgrading RouterOS](./docs/getting-started/installation-and-upgrade/upgrade/).
- Protect the router: see [Securing your router](./docs/getting-started/securing-your-router/).
- The other Wi-Fi settings: see [WiFi](./docs/wireless/wifi/).
- CLI reference: [`/interface/wifi/network`](./docs/cli-reference/interface/wifi/network/), [`/interface/wifi/network/radio`](./docs/cli-reference/interface/wifi/network/radio/).
