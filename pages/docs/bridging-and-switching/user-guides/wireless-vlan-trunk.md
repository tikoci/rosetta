# Wireless VLAN Trunk

> Forward selected VLANs over a wireless point-to-point link with bridge VLAN filtering: bridge and VLAN table setup on both ends, management VLAN access, the wireless link with the WiFi (station-bridge) or the older...

# Wireless VLAN Trunk

A common task is to forward only a certain set of VLANs over a wireless point-to-point (PtP) link. Use bridge VLAN filtering for it, instead of other methods such as bridging VLAN interfaces.

In this example, the link forwards two VLANs and drops all other VLAN IDs. VLAN 10 carries the Internet traffic, and VLAN 99 the management traffic. R1 and R2 are the routers, AP is the access point, and ST is the station:

![Wireless VLAN trunk topology: R1 connects to AP, AP has a wireless link to ST, ST connects to R2; VLAN 10 and VLAN 99 behind each router](./img/wireless-vlan-trunk-01.webp)

## Configuration

The examples use `wifi1` for the wireless interface, as on devices with the WiFi package. Use the name of the interface on the band of the link (on some devices the 5 GHz interface is `wifi2`), or `wlan1` on devices with the older wireless package.

### Create the bridge

Create a bridge on **AP** and **ST**, and add `ether1` and the wireless interface to it:

```ros
/interface/bridge
add name=bridge protocol-mode=none
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=wifi1
```

:::info
You can enable RSTP if you need it, but a PtP link does not usually need it, because the link alone cannot form a loop.
:::

The link carries only tagged traffic, so let the ports accept only tagged frames and enable ingress filtering. The bridge then drops untagged traffic on these ports. Do this on **AP** and **ST**:

```ros
/interface/bridge/port
set [find where interface=ether1 or interface=wifi1] \
    frame-types=admit-only-vlan-tagged ingress-filtering=yes
```

### Set up the bridge VLAN table

VLAN 99 carries the management traffic, so the bridge interface must be a member of it. Otherwise the bridge drops the management traffic, and you cannot reach the device. VLAN 10 is only forwarded to the other end and does not need the bridge interface. Add these entries to the bridge VLAN table on **AP** and **ST**:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=ether1,wifi1 vlan-ids=10
add bridge=bridge tagged=ether1,wifi1,bridge vlan-ids=99
```

A VLAN that is not in the table does not pass the link.

:::info Interface Access Control
You can restrict management access to the device by interface. To block access from one interface, for example `wifi1`, remove that interface from the VLAN 99 entry.
:::

:::warning Handling Wireless & HW-Offloaded VLANs
For devices with hardware-offloaded VLAN filtering and wireless interfaces (for example, RB4011 and LtAP), exercise caution. Packets flowing from hardware-offloaded ports to wireless interfaces may be dropped if CPU access for that VLAN is not explicitly permitted.

To allow CPU access for a specific VLAN:

* **Add the bridge interface** as a member of that VLAN (see the VLAN 99 entry).
* **Alternatively, disable hardware offloading** on the affected bridge ports.
:::

### Add the management VLAN interfaces

All devices (**R1**, **R2**, **AP** and **ST**) need a VLAN interface to be reachable in VLAN 99. On **AP** and **ST**, create the VLAN interface on the bridge interface and assign an IP address to it:

```ros
/interface/vlan
add interface=bridge name=MGMT vlan-id=99
/ip/address
add address=192.168.99.X/24 interface=MGMT
```

On **R1** and **R2**, create it the same way on the interface that connects to AP or ST, depending on your setup:

```ros
/interface/vlan
add interface=ether1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.X/24 interface=MGMT
```

:::info
To forward more VLANs, add their IDs to the bridge VLAN table. `vlan-ids` accepts several VLAN IDs separated by commas, and VLAN ranges.
:::

### Set up the wireless link (WiFi package)

On **AP** (`channel.band=5ghz-ac` is for an 802.11ac radio; an 802.11ax radio uses `5ghz-ax`):

```ros
/interface/wifi
set wifi1 configuration.mode=ap configuration.ssid=ptp_test \
    channel.band=5ghz-ac channel.frequency=5180 \
    channel.width=20/40/80mhz \
    security.authentication-types=wpa2-psk \
    security.passphrase=use_a_long_password_here disabled=no
```

On **ST**, use the `station-bridge` mode, so that the wireless interface can be a bridge port:

```ros
/interface/wifi
set wifi1 configuration.mode=station-bridge \
    configuration.ssid=ptp_test channel.frequency=5180 \
    security.authentication-types=wpa2-psk \
    security.passphrase=use_a_long_password_here disabled=no
```

A WiFi interface in `station-bridge` mode does not work with an AP that runs the older wireless package. For the WiFi settings, see [WiFi](./docs/wireless/wifi.md).

### Set up the wireless link (wireless package)

On **AP**:

```ros
/interface/wireless/security-profiles
add authentication-types=wpa2-psk mode=dynamic-keys name=wlan_sec \
    wpa2-pre-shared-key=use_a_long_password_here
/interface/wireless
set wlan1 band=5ghz-a/n/ac channel-width=20/40/80mhz-Ceee disabled=no \
    mode=bridge scan-list=5180 security-profile=wlan_sec ssid=ptp_test
```

On **ST**:

```ros
/interface/wireless/security-profiles
add authentication-types=wpa2-psk mode=dynamic-keys name=wlan_sec \
    wpa2-pre-shared-key=use_a_long_password_here
/interface/wireless
set wlan1 band=5ghz-a/n/ac channel-width=20/40/80mhz-Ceee disabled=no \
    mode=station-bridge scan-list=5180 security-profile=wlan_sec \
    ssid=ptp_test
```

:::info
Each type of setup has different requirements. PtP links commonly use the NV2 wireless protocol. For more about NV2, see the [NV2](./docs/wireless/abgn/nv2.md) page.
:::

### Enable VLAN filtering

When the link is up, enable bridge VLAN filtering on **AP** and **ST**:

```ros
/interface/bridge
set bridge vlan-filtering=yes
```

:::danger
Double-check the bridge VLAN table before enabling VLAN filtering. A misconfigured bridge VLAN table can lead to the device being inaccessible and a configuration reset might be required.
:::

## Check the link

On **AP**, check that the station is connected. With the WiFi package, the station is listed with the `A` (authorized) flag:

```ros
/interface/wifi/registration-table/print
```

Then ping the management address of **ST** from **AP**. The reply comes over VLAN 99 through the wireless link:

```ros
/ping 192.168.99.X count=3
```

If the ping fails, check that the wireless interface is tagged in the VLAN 99 entry on both ends. In the VLAN table print, `current-tagged` lists only the member ports that are running:

```ros
/interface/bridge/vlan/print
```

For all properties, see the CLI reference: [bridge VLAN table](./docs/cli-reference/interface/bridge/vlan.md), [bridge ports](./docs/cli-reference/interface/bridge/port.md) and [WiFi interfaces](./docs/cli-reference/interface/wifi.md).
