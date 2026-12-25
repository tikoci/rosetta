# VLANs on wireless

> Put two wireless access points of the wireless package into separate VLANs: a router with VLAN interfaces, an access point with a virtual AP, bridge VLAN filtering and vlan-mode=use-tag, two stations, and a check...

# VLANs on wireless

**Package:** `wireless`

VLANs isolate devices into separate layer 2 segments on the same physical medium. On an access point, each virtual AP can have its own VLAN, and a firewall on the router can then restrict which services and networks each VLAN reaches. A common case is a guest network and a work network on one access point.

## Example

In this example, R2 is an access point with two SSIDs, `vlan111` and `vlan222`, each in its own VLAN. R1 routes both VLANs. R3 connects to `vlan111` and R4 to `vlan222`.

![R1 ether1 carries VLAN 111 and VLAN 222 to R2 ether2, and R2 sends VLAN 111 untagged on wlan1 to R3 and VLAN 222 untagged on wlan2 to R4](./img/vlans-on-wireless-01.webp)

R2 uses [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering), which forwards frames by VLAN and adds and removes the VLAN tags in the bridge.

### R1

Add VLAN interfaces on the Ethernet interface, so that it is a VLAN trunk port, and add IP addresses on them:

```ros
/interface/vlan
add interface=ether1 name=vlan111 vlan-id=111
add interface=ether1 name=vlan222 vlan-id=222
/ip/address
add address=192.168.1.1/24 interface=vlan111
add address=192.168.2.1/24 interface=vlan222
```

### R2

Create a security profile for each SSID, set `wlan1` as the access point of VLAN 111, and add the virtual AP `wlan2` for VLAN 222. With `vlan-mode=use-tag`, the traffic of each SSID is tagged in the bridge with the `vlan-id` of its interface:

```ros
/interface/wireless/security-profiles
add name=vlan111 mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=secret111
add name=vlan222 mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=secret222
/interface/wireless
set [ find default-name=wlan1 ] disabled=no mode=ap-bridge \
    security-profile=vlan111 ssid=vlan111 vlan-id=111 vlan-mode=use-tag
add disabled=no master-interface=wlan1 name=wlan2 \
    security-profile=vlan222 ssid=vlan222 vlan-id=222 vlan-mode=use-tag
```

A port can be in one bridge only, and VLAN filtering changes which traffic reaches the router. Make this change from a port that stays outside `bridge1`, or use safe mode. Create a bridge with `vlan-filtering=yes`, add the ports, and add each wireless interface as a tagged port of its VLAN, together with the trunk port `ether2`. The wireless interface tags and untags the frames itself (`vlan-mode=use-tag`), so in the bridge it is a tagged port, while the clients send and receive untagged frames:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=wlan1
add bridge=bridge1 interface=wlan2
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2,wlan1 vlan-ids=111
add bridge=bridge1 tagged=ether2,wlan2 vlan-ids=222
```

:::warning
Some devices have a switch chip that switches packets between Ethernet ports at wire speed. On some devices, bridge VLAN filtering disables [hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading), so the switch chip no longer switches these packets. Wireless interfaces are not affected, as their traffic is never offloaded to the switch chip.
:::

:::tip
This setup also works without VLAN filtering, but VLAN filtering is recommended for security: without it, frames with unknown VLAN IDs can be forwarded in some cases. A bridge without VLAN filtering is faster.
:::

### R3

Create a security profile that matches `vlan111` on R2, connect `wlan1` to it, and add an IP address:

```ros
/interface/wireless/security-profiles
add name=vlan111 mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=secret111
/interface/wireless
set [ find default-name=wlan1 ] disabled=no mode=station \
    security-profile=vlan111 ssid=vlan111
/ip/address
add address=192.168.1.3/24 interface=wlan1
```

### R4

Create a security profile that matches `vlan222` on R2, connect `wlan1` to it, and add an IP address:

```ros
/interface/wireless/security-profiles
add name=vlan222 mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=secret222
/interface/wireless
set [ find default-name=wlan1 ] disabled=no mode=station \
    security-profile=vlan222 ssid=vlan222
/ip/address
add address=192.168.2.4/24 interface=wlan1
```

### Check the setup

On R3, ping the address of R1 in VLAN 111:

```ros
/ping 192.168.1.1 count=3
```

```text
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 192.168.1.1                                56  64 11ms415us
    1 192.168.1.1                                56  64 3ms79us
    2 192.168.1.1                                56  64 2ms821us
    sent=3 received=3 packet-loss=0% min-rtt=2ms821us avg-rtt=5ms771us
   max-rtt=11ms415us
```

On R4, ping `192.168.2.1` in the same way. If a station does not connect, check `/interface/wireless/registration-table/print` on R2 and the security profile of the station.

The `vlan-mode` and `vlan-id` settings are described in the [`/interface/wireless` CLI reference](./docs/cli-reference/interface/wireless/). An access list rule can put a single client into another VLAN; see [VLAN tag override](./docs/wireless/abgn/wireless-interface/#vlan-tag-override).
