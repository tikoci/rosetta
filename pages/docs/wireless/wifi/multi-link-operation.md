# Multi-Link Operation (MLO)

> Multi-Link Operation (MLO) in RouterOS: how a Wi-Fi 7 client uses the 2.4, 5 and 6 GHz radios of an access point at the same time through one MLD interface, which radios support it, how to set it up with...

# Multi-Link Operation (MLO)

**Package:** `wifi-qcom-be`

With Multi-Link Operation (MLO), a Wi-Fi 7 client connects to an access point once and keeps a link on several of its radios, for example 2.4 GHz, 5 GHz and 6 GHz. How the client uses the links, one at a time or several together, depends on the client.

In RouterOS, the radios of one access point are joined in an MLD (multi-link device) interface. The interfaces of the radios are its links. A Wi-Fi 7 client connects to the MLD interface; a client without MLO connects to one of the radios as usual. For bridging, firewall and the registration table, the MLD interface is the interface of the client.

## Which radios support MLO

A radio supports MLO when its `hw-caps` include `mlo`. Radios with the same `ml-group` can be joined in one MLD interface. On a hAP be³ Media, all three radios support MLO and are in one group:

```ros
/interface/wifi/radio/print proplist=radio-mac,ml-group,interface \
    where hw-caps~"mlo"
```

```text
Flags: L - LOCAL
Columns: RADIO-MAC, ML-GROUP, INTERFACE
#   RADIO-MAC          ML-GROUP           INTERFACE
0 L D0:EA:11:AE:18:A6  D0:EA:11:AE:18:A6  wifi1    
1 L D0:EA:11:AE:18:A7  D0:EA:11:AE:18:A6  wifi2    
2 L D0:EA:11:AE:18:A8  D0:EA:11:AE:18:A6  wifi3    
```

## Set up MLO with the network menu

A network in `/interface/wifi/network` uses MLO by default (`mlo=yes`): RouterOS joins the interfaces of the network on all matching radios of one `ml-group` in an MLD interface. This is the network of [First steps with the hAP be³ Media](./docs/wireless/wifi/first-steps-hap-be3-media/):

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

A Wi-Fi 7 client connects to the MLD interface and uses all three bands. The registration table shows the bands, the link interfaces and the MAC address of the client on each link:

```ros
/interface/wifi/registration-table/print detail
```

```text
Flags: A - AUTHORIZED
0  A interface=mld1 ssid="Home" mac-address=12:B9:D2:57:71:58
     dhcp-address=192.168.88.254 dhcp-hostname="iPhone" uptime=9s
     last-activity=0ms signal=-64 auth-type=wpa3-psk-gd mfp=yes
     band=6ghz-be,2ghz-be,5ghz-be mld-interfaces=wifi3,wifi1,wifi2
     mld-link-addresses=BE:52:0E:A6:61:BD,7E:42:DC:9C:B8:9F,AE:01:1F:B7:20:32
```

The client connected with `wpa3-psk-gd`, the WPA3 method of Wi-Fi 7, although the network lists only `wpa2-psk` and `wpa3-psk`. Multi-Link Operation needs WPA3: on a network with only `wpa2-psk`, RouterOS still creates the MLD interface, but the client connects to one radio, without MLO.

With `mlo=no`, the radios run the network as separate interfaces, and a Wi-Fi 7 client connects to one of them. Changing `mlo` disconnects the clients of the network. The router in this output also has the IoT network of the first-steps guide:

```ros
/interface/wifi/network/set [find ssid=Home] mlo=no
/interface/wifi/print
/interface/wifi/registration-table/print detail
```

```text
Flags: M - MASTER; D - DYNAMIC, N - NETWORK; B - BOUND
Columns: NAME, MASTER-INTERFACE, CONFIGURATION.SSID
#     NAME            MASTER-INTERFACE  CONFIGURATION.SSID
0 MDB wifi1                             Home              
1  DB wifi1-virtual1  wifi1             Home-IoT          
2 MDB wifi2                             Home              
3 MDB wifi3                             Home              

Flags: A - AUTHORIZED
0  A interface=wifi3 ssid="Home" mac-address=12:B9:D2:57:71:58
     dhcp-address=192.168.88.254 dhcp-hostname="iPhone" uptime=12s
     last-activity=0ms signal=-47 auth-type=wpa3-psk-gd mfp=yes band=6ghz-be
```

To turn MLO on again, set `mlo=yes` on the network. Keep MLO off on a network for devices that do not support WPA3, such as the IoT network in the first-steps guide (`mlo=no`, `wpa2-psk`).

## MLD without the network menu

Without the network menu, an MLD interface is an interface with `mld-name` (a unique name for the MLD), and each radio interface joins it with `mld-interface`. The default configuration of the hAP be³ Media is set up this way: `mld1` with `mld-name=mld-<MAC>`, and `wifi1`, `wifi2` and `wifi3` with `mld-interface=mld1` and the same SSID and security. The MLD interface, not the radio interfaces, is the bridge port of the clients.

## MLO with CAPsMAN

With CAPsMAN, `multi-link-mode` in the provisioning rule decides which interfaces of a Wi-Fi 7 CAP become MLD links:

- `auto` or `all`: the master and the slave interfaces. CAPsMAN creates one MLD interface for each configuration, for example `mld-cap-wifi1` for the master SSID and `mld-cap-wifi1-virtual1` for a slave SSID.
- `master`: only the master interfaces.
- `disabled` (the default): no MLD interfaces.

On the CAP, `mld-datapath` in `/interface/wifi/cap` adds the MLD interfaces to a bridge; CAP mode sets it to `capdp`. MLD interfaces stay on the CAP: their traffic is processed on the CAP also when the configuration sets `traffic-processing` to CAPsMAN. For an example, see [WiFi CAPsMAN](./docs/wireless/wifi/capsman/).

## Check a client

`/interface/wifi/registration-table/print detail` shows for each client:

- `interface`: the MLD interface for an MLO client, otherwise the radio interface;
- `band`: one band for each link, for example `6ghz-be,2ghz-be,5ghz-be`;
- `mld-interfaces`: the radio interfaces of the links;
- `mld-link-addresses`: the MAC address of the client on each link; `mac-address` is the address of the client on the MLD.

`/interface/wifi/registration-table/print stats` adds the counters for each link (`signal-per-link`, `tx-rate-per-link`, `rx-rate-per-link`, `tx-bytes-per-link` and others), which show whether the client uses a link.

## Related pages

- [First steps with the hAP be³ Media](./docs/wireless/wifi/first-steps-hap-be3-media/)
- [WiFi](./docs/wireless/wifi/): the Network section and the MLD properties of `/interface/wifi`.
- [WiFi CAPsMAN](./docs/wireless/wifi/capsman/)
