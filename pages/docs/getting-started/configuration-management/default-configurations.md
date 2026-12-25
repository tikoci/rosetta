# Default configurations

> Default configuration types of MikroTik devices (CPE router, AP router, bridge, switch, IP only, CAP), what each sets up, and how to read the default configuration script on your device.

# Default configurations

All MikroTik devices come with a default configuration. Each device uses one of these configuration types, depending on the board type:

- CPE Router
- LTE CPE AP router
- AP Router (single or dual-band)
- PTP Bridge, W60G Bridge (AP or CPE)
- WISP Bridge (AP in ap\_bridge mode)
- Switch
- IP Only
- CAP

## Read the default configuration of your device

The default configuration is a script stored on the device. RouterOS runs it after an installation and
after a [configuration reset](./docs/getting-started/configuration-management/routeros-configuration-reset/), unless the reset uses `no-defaults=yes`
or `run-after-reset`. To
see the script, run:

```routeros
/system/default-configuration/print
```

The output shows these fields:

- `script` is the default configuration of the device. Its first lines, marked `#|`, summarise what it
  sets up, for example:

  ```text
  #| Switch mode:
  #|  * all interfaces switched;
  #| LAN Configuration:
  #| Login
  #|     admin user protected by password
  ```

  The commands under `:if ($action = "apply")` create the configuration. The commands under
  `:if ($action = "revert")` remove it again when you choose to remove the default configuration.
- `caps-mode-script` is the CAP configuration, used instead of `script` when the device starts in CAP
  mode (see the CAP section of this page).
- `custom-script` is a custom default configuration script installed with
  [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/) or [TR-069](./docs/management-tools/tr-069/).
  It replaces the script supplied with RouterOS and is empty when none is installed.
  `/system/default-configuration/custom-script/print` shows it on its own.

The sections of this page describe each configuration type. The configuration previews linked from
them are examples, and the script on a device can differ from them in details. The `script` field
that `/system/default-configuration/print` shows is what the device runs, unless a custom script is
installed.

## CPE router

In this type of configuration, the router is set up as a wireless client device. The WAN interface is a **Wireless** interface. The WAN port has a DHCP client configured, is protected by an IP firewall, and MAC discovery and connection are disabled.

List of routers using this type of configuration:

- RB 711,911,912,921,922 - with level3 license
- SXT
- QRT
- SEXTANT
- LHG
- LDF
- DISC
- Groove
- Metal

**CPE Router Mode**

- wireless interface is connected to the provider's network (WAN port);
- WAN port is protected by a firewall and has DHCP client enabled

**wlan1 Configuration**

| Setting | Value |
| :-- | :-- |
| *mode* | station |
| *band* | 2ghz-b/g/n |
| *tx-chains* | 0;1 |
| *rx-chains* | 0;1 |
| *installation* | outdoor |
| *wpa2* | no |
| *ht-extension* | 20/40mhz-XX |

**LAN Configuration:**

| Setting | Value |
| :-- | :-- |
| *IP address* | 192.168.88.1/24 is set on ether1 (LAN port) |
| *DHCP Server* | enabled |
| *DNS* | enabled |

**WAN (gateway) Configuration**

| Setting | Value |
| :-- | :-- |
| *gateway* | wlan1 |
| *ip4 firewall* | enabled |
| *ip6 firewall* | enabled |
| *NAT* | enabled |
| *DHCP Client* | enabled |

**Login**

- admin user is protected by a password

**Configuration preview**:  
[CPE_Router.txt](pathname:///assets/167706794_CPE_Router.txt).

## LTE CPE AP router

This configuration type is applied to routers that have both LTE and wireless interfaces. The LTE interface is the WAN port, protected by a firewall and with MAC discovery and connection disabled. The IP address on the WAN port is acquired automatically. The wireless interface is configured as an access point and bridged with all available Ethernet ports.

List of routers using this type of configuration:

- wAP LTE Kit
- SXT LTE
- LtAP 4G kit
- LtAP LTE kit
- Chateau

**LTE CPE AP Router Mode**

- LTE interface is connected to the provider's network (WAN)
- WAN port is protected by the firewall and has DHCP client enabled

**LAN Configuration**

| Setting | Value |
| :-- | :-- |
| *IP address* | 192.168.188.1/24 is set on the bridge (LAN port) |
| *DHCP Server* | enabled |
| *DNS* | enabled |

**WAN (gateway) Configuration**

| Setting | Value |
| :-- | :-- |
| *gateway* | lte1 |
| *ip4 firewall* | enabled |
| *ip6 firewall* | enabled |
| *NAT* | enabled |

**Login**

- admin user is protected by a password

**Configuration preview** :  
[LTE_CPE_AP_router.txt](pathname:///assets/167706791_LTE_CPE_AP_router.txt).

## AP router

This configuration type is applied to home access point routers to be used without additional configuration (except router passwords and wireless keys).

The first Ethernet interface is configured as a WAN port (protected by a firewall, DHCP client enabled, and MAC connection and discovery disabled). Other Ethernet ports and wireless interfaces are added to the LAN bridge with IP address 192.168.88.1/24 set and a DHCP server configured. In the case of dual-band routers, one wireless interface is configured as a 5 GHz access point and the other as a 2.4 GHz access point.

List of routers using this type of configuration:

- RB 450,751,850,951,953,2011,3011,4011
- hEX, PowerBox
- mAP
- wAP, wAP R (without LTE card)
- hAP
- cAP
- OmniTIK
- CRS series with wireless interface
- L009 series
- Audience
- Knot
- PWR

**AP Router Mode**

- WAN port is protected by a firewall and has DHCP client enabled
- Wireless and Ethernet interfaces (except WAN port/s) are part of the LAN bridge

**LAN Configuration:**

| Setting | Value |
| :-- | :-- |
| *IP address* | 192.168.88.1/24 is set on the bridge (LAN port) |
| *DHCP Server* | enabled |
| *DNS* | enabled |

**wlan1 Configuration**

| Setting | Value |
| :-- | :-- |
| *mode* | ap-bridge |
| *band* | 2ghz-b/g/n |
| *tx-chains* | 0;1 |
| *rx-chains* | 0;1 |
| *installation* | indoor |
| *wpa2* | no |
| *ht-extension* | 20/40mhz-XX |

**WAN (gateway) Configuration**

| Setting | Value |
| :-- | :-- |
| *ip4 firewall* | enabled |
| *ip6 firewall* | enabled |
| *NAT* | enabled |
| *DHCP Client* | enabled |

**Login**

- admin user is protected by a password

**Configuration preview**:  
[RouterMode.txt](pathname:///assets/167706790_RouterMode.txt)

## PTP bridge

Ethernet is bridged with a wireless interface. IP address 192.168.88.1/24 is set on the bridge interface. It has two options, CPE and AP. For CPE, the wireless interface uses "station-bridge" mode, and for AP, it uses "bridge" mode.

List of routers using this type of configuration:

- DynaDish - as CPE

**PTP Bridge Mode**

- Wireless and LAN interfaces are bridged;

**Login**

- admin user is protected by a password

**Configuration preview**:  
[PTP_Bridge.txt](pathname:///assets/167706792_PTP_Bridge.txt)

## W60G bridge

This configuration type is applied to routers that have a 60 GHz point-to-point link.

List of routers using this type of configuration:

- Cube, Cube Pro
- nRAY, Dish
- Wireless Wire kit
- wAP 60G - with level3 license

**W60G Bridge Mode**

- W60G and LAN interfaces are bridged;

**wlan60-1 Configuration**

| Setting | Value |
| :-- | :-- |
| *SSID* | MikroTik |
| *mode* | station-bridge |
| *password* | no |
| *IP address* | 192.168.88.1/24 is set on the bridge |

**Login**

- admin user is protected by a password

**Configuration preview**:  
[W60G_Bridge.txt](pathname:///assets/167706793_W60G_Bridge.txt)

## WISP bridge

The configuration matches PTP Bridge in AP mode, except that wireless mode is set to ap\_bridge for PTMP setups. You can access the router directly by using a MAC address. If the device is connected to a network with an enabled DHCP server, a DHCP client configured on the bridge interface gets an IP address that you can use to access the router.

List of routers using this type of configuration:

- RB 911,912,921,922 - with Level4 license.
- Groove A, RB 711 A
- BaseBox, NetBox
- mANTBox, NetMetal
- wAP 60G AP - with level4 license.
- LtAP
- CME

**WISP Bridge Mode**

- wireless and LAN interfaces are bridged;

**wlan1 Configuration**

| Setting | Value |
| :-- | :-- |
| *mode* | ap-bridge |
| *band* | 2ghz-b/g/n |
| *tx-chains* | 0;1 |
| *rx-chains* | 0;1 |
| *installation* | outdoor |
| *wpa2* | no |
| *ht-extension* | 20/40mhz-XX |

**wlan2 Configuration**

| Setting | Value |
| :-- | :-- |
| *mode* | ap-bridge |
| *band* | 5ghz-a/n/ac |
| *tx-chains* | 0;1 |
| *rx-chains* | 0;1 |
| *installation* | outdoor |
| *wpa2* | no |
| *ht-extension* | 20/40/80mhz-XXXX |

**LAN Configuration:**

| Setting | Value |
| :-- | :-- |
| *DHCP Client* | enabled on bridge (LAN port) |

**Login**

- admin user is protected by a password

**Configuration preview**:  
[WISP_Bridge.txt](pathname:///assets/167706789_WISP_Bridge.txt)

## Switch

This configuration sets up a basic switch. On CRS switches, the script creates a bridge named `bridge` with RSTP, adds
all interfaces to it (except PPP and LTE interfaces), and sets IP address 192.168.88.1/24 on the
bridge. It also disables the FTP and Telnet services. It configures no DHCP server, DHCP client or
firewall.

The switch uses the same address, 192.168.88.1, as the LAN of a router with the AP router
configuration. Before you connect a switch with the default configuration to such a network, change
the address of one of them.

List of routers using this type of configuration:

- FiberBox
- CRS without wireless interface

**Switch Mode**

- All interfaces are bridged.

**Login**

- The `admin` user is protected by the password printed on the device. The script marks this password
  as expired, so RouterOS asks for a new password at the first login.

**Configuration preview**:  
[switch.txt](pathname:///assets/234914118_switch.txt)

## IP only

When no specific configuration is found, IP address 192.168.88.1/24 is set on ether1, or combo1, or sfp1.

List of routers using this type of configuration:

- RB 411,433,435,493,800,M11,M33,1100
- CCR, ROSE Data server

**LAN**

| Setting | Value |
| :-- | :-- |
| *IP on etherx* | 192.168.88.1/24 |

**Login**

- admin user has no password.

**Configuration preview**:  
[ccr.txt](pathname:///assets/234914117_ccr.txt)

## CAP

This configuration type is used when a device needs to operate as an access point controlled by
CAPsMAN: [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) for devices with a WiFi package
(`wifi-qcom`, `wifi-qcom-ac`), [CAPsMAN](./docs/wireless/abgn/capsman/) for devices with the
`wireless` package. The CAP script supports both packages. Devices such as cAP start with the AP router
configuration. They get the CAP configuration only after a reset into CAPs mode.

When the CAP default configuration is loaded, all Ethernet interfaces are added to the bridge
`bridgeLocal`, the wireless interfaces managed by CAPsMAN are bridged with them, and a DHCP client runs
on the bridge. The wireless interfaces are
set to be managed by CAPsMAN, and the CAP looks for CAPsMAN on the bridge. If the device has a default
password printed on it, the `admin` user is protected by that password.

To load the CAP configuration, see [RouterOS configuration reset](./docs/getting-started/configuration-management/routeros-configuration-reset/).
