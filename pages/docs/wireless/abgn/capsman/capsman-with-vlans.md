# Wi-Fi for an office with CAPsMAN (wireless package)

> Build the Wi-Fi of an office with the CAPsMAN of the wireless package: a staff SSID and a guest SSID on every access point, each in its own VLAN with DHCP, guests kept out of the office LAN by the default firewall,...

# Wi-Fi for an office with CAPsMAN (wireless package)

**Package:** `wireless`

This guide builds the Wi-Fi of an office with access points that run the `wireless` package, managed by one router with its CAPsMAN (`/caps-man`):

- `Office` is the staff SSID, in VLAN 10, `192.168.10.0/24`.
- `Office-Guest` is the guest SSID, in VLAN 20, `192.168.20.0/24`. Guests cannot reach the office LAN or the staff VLAN.
- Every access point sends both SSIDs on 5 GHz and 2.4 GHz and connects only to the office router.

For how CAPsMAN works, see [How CAPsMAN works](./docs/wireless/abgn/capsman/ap-controller-capsman/). For access points with the `wifi-qcom` or `wifi-qcom-ac` package, see [Wi-Fi for an office with CAPsMAN](./docs/wireless/wifi/capsman/office-network/) instead.

## Before you begin

- The office router has the default configuration: the LAN bridge `bridge`, the `LAN` interface list and the default firewall. In this guide, the office LAN is `192.168.99.0/24` and the router is `192.168.99.1`. The router needs the `wireless` package for `/caps-man`, also without a Wi-Fi radio; see [Packages](./docs/getting-started/installation-and-upgrade/packages/) to install it.
- The access points run the `wireless` package (`/system/package/print` shows it; access points with the `wifi-qcom` or `wifi-qcom-ac` package use [WiFi CAPsMAN](./docs/wireless/wifi/capsman/office-network/)). They are in CAP mode (`/system/reset-configuration caps-mode=yes`): the access point bridges all its ports in `bridgeLocal`, runs a DHCP client on it, manages all its wireless interfaces with CAPsMAN and uses `bridgeLocal` for local forwarding. Find its address in the router's DHCP leases or in `/ip/neighbor`.
- The switches between the router and the access points pass VLAN 10 and VLAN 20 tagged on the ports to the router and to the access points; the management traffic of the access points and the office PCs stay untagged. See [VLAN example: trunk and access ports](./docs/bridging-and-switching/#vlan-example-trunk-and-access-ports). If the switches cannot carry VLANs, or you are not sure, use manager forwarding, as described later in this guide.

## Create the VLANs on the router

Create the staff and guest VLANs with addresses and DHCP servers. The router is the DNS server of both VLANs:

```ros
/interface/vlan
add name=vlan10-staff vlan-id=10 interface=bridge
add name=vlan20-guest vlan-id=20 interface=bridge
/ip/address
add address=192.168.10.1/24 interface=vlan10-staff
add address=192.168.20.1/24 interface=vlan20-guest
/ip/pool
add name=pool-staff ranges=192.168.10.100-192.168.10.250
add name=pool-guest ranges=192.168.20.100-192.168.20.250
/ip/dhcp-server
add name=dhcp-staff interface=vlan10-staff address-pool=pool-staff
add name=dhcp-guest interface=vlan20-guest address-pool=pool-guest
/ip/dhcp-server/network
add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1
add address=192.168.20.0/24 gateway=192.168.20.1 dns-server=192.168.20.1
/ip/dns
set allow-remote-requests=yes
```

Turn on VLAN filtering, and let the two VLANs through only on the bridge itself and on every port that leads to an access point or to a switch with access points, here `ether2`. Without VLAN filtering, a device on any LAN port that tags its traffic with VLAN 10 gets a staff address. Untagged LAN traffic, including the management of the access points, is not affected. Turn on [Safe Mode](./docs/getting-started/configuration-management/#work-safely-with-safe-mode) first:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=bridge,ether2 vlan-ids=10,20
/interface/bridge
set bridge vlan-filtering=yes
```

## Let the VLANs through the default firewall

Add the staff VLAN to the `LAN` list, let guests use the router's DNS server, and drop traffic from guests to the `LAN` list (the office LAN and the staff VLAN):

```ros
/interface/list/member
add list=LAN interface=vlan10-staff
/ip/firewall/filter
add chain=input action=accept in-interface=vlan20-guest \
    protocol=udp dst-port=53 comment="guests: DNS" \
    place-before=[find comment="defconf: drop all not coming from LAN"]
add chain=input action=accept in-interface=vlan20-guest \
    protocol=tcp dst-port=53 comment="guests: DNS over TCP" \
    place-before=[find comment="defconf: drop all not coming from LAN"]
add chain=forward action=drop in-interface=vlan20-guest \
    out-interface-list=LAN comment="guests: no access to the LAN"
```

## Create the CAPsMAN profiles

On the router, create a channel profile for each band, a security profile for each SSID, a datapath for each VLAN and the configuration profiles:

```ros
/caps-man/channel
add name=ch-5ghz band=5ghz-a/n/ac control-channel-width=20mhz \
    extension-channel=XX skip-dfs-channels=yes
add name=ch-2ghz band=2ghz-b/g/n control-channel-width=20mhz \
    extension-channel=disabled
/caps-man/security
add name=sec-staff authentication-types=wpa2-psk encryption=aes-ccm \
    passphrase="change-this-staff-passphrase"
add name=sec-guest authentication-types=wpa2-psk encryption=aes-ccm \
    passphrase="change-this-guest-passphrase"
/caps-man/datapath
add name=dp-staff local-forwarding=yes vlan-mode=use-tag vlan-id=10 \
    client-to-client-forwarding=yes
add name=dp-guest local-forwarding=yes vlan-mode=use-tag vlan-id=20
/caps-man/configuration
add name=cfg-staff-5g ssid=Office country=latvia channel=ch-5ghz \
    security=sec-staff datapath=dp-staff
add name=cfg-staff-2g ssid=Office country=latvia channel=ch-2ghz \
    security=sec-staff datapath=dp-staff
add name=cfg-guest ssid=Office-Guest security=sec-guest \
    datapath=dp-guest
```

- Set `country` to the country of the access points.
- `extension-channel=XX` lets the 5 GHz radios use 40 MHz and choose the position of the extension channel. `skip-dfs-channels=yes` keeps them off channels that need a radar check; that leaves few 80 MHz channels, so 40 MHz gives the access points more channels to choose from.
- The datapaths use local forwarding: the access points tag the client traffic with VLAN 10 or VLAN 20 and send it to the switch. `client-to-client-forwarding=yes` lets staff devices on the same interface reach each other. It is off by default, so guests on the same interface cannot reach each other; guests on another band or another access point can, through VLAN 20.
- `cfg-guest` has no channel or country: it runs as a second SSID on the radio of the master configuration.

## Provision the access points and turn on CAPsMAN

Add provisioning rules for the 5 GHz radios (802.11ac, then 802.11n) and the 2.4 GHz radios. Each rule creates a master interface (the radio, with the staff SSID) and a slave interface (a second SSID on the same radio, the guests). An 802.11ac radio also supports `an`, so the `ac` rule has to come first. Let CAPsMAN answer only on the LAN bridge, and turn it on:

```ros
/caps-man/provisioning
add action=create-dynamic-enabled hw-supported-modes=ac \
    master-configuration=cfg-staff-5g slave-configurations=cfg-guest \
    name-format=prefix-identity name-prefix=5g
add action=create-dynamic-enabled hw-supported-modes=an \
    master-configuration=cfg-staff-5g slave-configurations=cfg-guest \
    name-format=prefix-identity name-prefix=5g
add action=create-dynamic-enabled hw-supported-modes=gn \
    master-configuration=cfg-staff-2g slave-configurations=cfg-guest \
    name-format=prefix-identity name-prefix=2g
/caps-man/manager/interface
set [find default=yes] forbid=yes
add interface=bridge disabled=no
/caps-man/manager
set enabled=yes
```

An entry in `/caps-man/manager/interface` is created disabled, so the block sets `disabled=no`. Keep a provisioning rule that matches every radio of your access points: a radio that no rule matches gets interfaces without a configuration and can start as an access point without your settings.

## Connect the access points

On each access point, set its identity and connect it to the router's address only:

```ros
/system/identity
set name=ap-reception
/interface/wireless/cap
set caps-man-addresses=192.168.99.1 discovery-interfaces=""
```

On the router, the access point is connected (`Run`), and each radio has a staff and a guest interface:

```ros
/caps-man/remote-cap/print
/caps-man/interface/print
```

```text
Columns: ADDRESS, NAME, STATE, RADIOS
#  ADDRESS             NAME                 STATE  RADIOS
0  192.168.99.8/52356  [48:8F:5A:A4:65:EF]  Run         2

Flags: M - MASTER; D - DYNAMIC; B - BOUND; I - INACTIVE
Columns: NAME, RADIO-MAC, MASTER-INTERFACE
#      NAME                 RADIO-MAC          MASTER-INTERFACE 
0 MDBI 2g-ap-reception-1    48:8F:5A:A4:65:F4  none             
1  DBI 2g-ap-reception-1-1  00:00:00:00:00:00  2g-ap-reception-1
2 MDB  5g-ap-reception-1    48:8F:5A:A4:65:F5  none             
3  DB  5g-ap-reception-1-1  00:00:00:00:00:00  5g-ap-reception-1
```

Without a certificate, CAPsMAN shows the access point by its base MAC address (the first MAC address of the device). `I` (inactive) marks interfaces that do not run yet, for example while the radio starts. In local forwarding, the access point adds its interfaces to `bridgeLocal` as dynamic ports with the VLAN as PVID (port VLAN ID); the wireless settings that the access point shows for them are not the ones CAPsMAN applied, so check the settings on the router.

## Check the clients

```ros
/caps-man/registration-table/print
/ip/dhcp-server/lease/print
```

```text
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, RX-SIGNAL
#  INTERFACE            SSID          MAC-ADDRESS        UPTIME    RX-SIGNAL
0  2g-ap-reception-1-1  Office-Guest  02:00:00:00:20:01  17s540ms  -42      
1  5g-ap-reception-1    Office        02:00:00:00:30:01  14s750ms  -54      

Flags: D - DYNAMIC
Columns: ADDRESS, MAC-ADDRESS, HOST-NAME, SERVER, STATUS, LAST-SEEN
#   ADDRESS         MAC-ADDRESS        HOST-NAME     SERVER      STATUS  LAS
0 D 192.168.10.250  02:00:00:00:30:01  mario-laptop  dhcp-staff  bound   11s
1 D 192.168.20.248  02:00:00:00:20:01  guest-phone   dhcp-guest  bound   10s
```

## Forward the client traffic through the router

If the switches cannot carry VLANs, let the access points send the client traffic to the router (manager forwarding):

```ros
/caps-man/datapath
set dp-staff local-forwarding=no bridge=bridge
set dp-guest local-forwarding=no bridge=bridge
```

The VLAN settings stay as they are. Access points that connect over IP send the traffic to UDP port 5247 of the router, **unencrypted**: anyone with access to the switches between them can read it. The switches see only this traffic, not the VLANs inside it. The router adds the access point interfaces to its bridge with their VLAN, and the clients get the same addresses as before:

```ros
/interface/bridge/port/print where dynamic
/ip/dhcp-server/lease/print
```

```text
Flags: I - INACTIVE; D - DYNAMIC
Columns: INTERFACE, BRIDGE, HORIZON, TRUSTED, TRUSTED-RA, TRUSTED-DHCPV6, 
         TRUSTED-ARP, TRUSTED-IPSG, FAST-LEAVE, BPDU-GUARD, EDGE
#    INTERFACE            BRIDGE  HORI  TR  TR  TR  TR  TR  FA  BP  EDGE
4  D 5g-ap-reception-1    bridge  none  no  no  no  no  no  no  no  yes 
5 ID 5g-ap-reception-1-1  bridge  none  no  no  no  no  no  no  no  yes 
6 ID 2g-ap-reception-1    bridge  none  no  no  no  no  no  no  no  yes 
7  D 2g-ap-reception-1-1  bridge  none  no  no  no  no  no  no  no  yes 

Flags: D - DYNAMIC
Columns: ADDRESS, MAC-ADDRESS, HOST-NAME, SERVER, STATUS, LAST-SEEN
#   ADDRESS         MAC-ADDRESS        HOST-NAME     SERVER      STATUS  LAS
0 D 192.168.10.250  02:00:00:00:30:01  mario-laptop  dhcp-staff  bound   11s
1 D 192.168.20.248  02:00:00:00:20:01  guest-phone   dhcp-guest  bound   10s
```

On the access point, the wireless interfaces are now disabled, and their comment says `CAPsMAN forwarding`; this is expected, because the access point no longer forwards their traffic itself.

## Secure the connections of the access points

On the router, let CAPsMAN create its certificate authority and certificate:

```ros
/caps-man/manager
set ca-certificate=auto certificate=auto
```

On each access point, request a certificate and lock the access point to this CAPsMAN. If the router is reset or replaced, its certificate authority is lost and locked access points refuse the new CAPsMAN; on each of them, set `lock-to-caps-man=no`, remove its certificates and set `certificate=request` again:

```ros
/interface/wireless/cap
set certificate=request lock-to-caps-man=yes
```

CAPsMAN now lists the access point by the name of its certificate:

```ros
/caps-man/remote-cap/print
```

```text
Columns: ADDRESS, NAME, STATE, RADIOS
#  ADDRESS             NAME              STATE  RADIOS
0  192.168.99.8/46934  CAP-488F5AA465EF  Run         2
```

When every access point has a certificate, check that `/caps-man/remote-cap/print` lists only your access points, then require certificates. All access points reconnect, so their clients reconnect too:

```ros
/caps-man/manager
set require-peer-certificate=yes
```

While certificates are required, a new access point cannot get its first certificate. To add one, set `require-peer-certificate=no`, wait until the new access point is in `/caps-man/remote-cap/print` with its `CAP-<MAC>` name, and set it to `yes` again.

## Give one access point only the staff SSID

A rule that matches the identity of one access point, placed before the other rules, gives its 5 GHz radio only the staff SSID. Provisioning that access point again applies it; its clients reconnect:

```ros
/caps-man/provisioning
add action=create-dynamic-enabled identity-regexp="^ap-reception\$" \
    hw-supported-modes=ac master-configuration=cfg-staff-5g \
    name-format=prefix-identity name-prefix=5g place-before=0
/caps-man/remote-cap
provision [find identity=ap-reception]
```

Inside the quotes, `\$` is a literal `$` (the end of the identity). In the same way, a rule for its 2.4 GHz radio can create no guest interface, or `action=none` can leave a radio off.

## Related pages

- [How CAPsMAN works](./docs/wireless/abgn/capsman/ap-controller-capsman/)
- [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) and its [office guide](./docs/wireless/wifi/capsman/office-network/), for `wifi-qcom` and `wifi-qcom-ac` access points.
- [VLAN example: trunk and access ports](./docs/bridging-and-switching/#vlan-example-trunk-and-access-ports)
- CLI reference: [`/caps-man/manager`](./docs/cli-reference/caps-man/manager/) and the other `/caps-man` menus.
