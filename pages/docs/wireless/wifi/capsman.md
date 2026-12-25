# WiFi CAPsMAN

> WiFi CAPsMAN manages the access points (CAPs) of the wifi-qcom and wifi-qcom-ac packages from one router: how a CAP finds CAPsMAN and which ports it uses, how provisioning rules give each radio its configuration,...

# WiFi CAPsMAN

**Package:** `wifi-qcom`, `wifi-qcom-ac`

CAPsMAN (Controlled Access Point system Manager) manages many access points from one router. The access points are CAPs (controlled access points): they connect to CAPsMAN, get their Wi-Fi settings from it, and serve the clients. The settings are kept on the CAPsMAN router only, so a change there reaches all access points.

This page covers CAPsMAN in the WiFi menu, for access points with the `wifi-qcom` and `wifi-qcom-ac` packages. Access points with the older `wireless` package use a different CAPsMAN: see [CAPsMAN for the wireless package](./docs/wireless/abgn/capsman/). A WiFi CAP connects only to WiFi CAPsMAN, and a `wireless` CAP only to the CAPsMAN of the `wireless` package.

To set up a network step by step, start with [Wi-Fi for an office with CAPsMAN](./docs/wireless/wifi/capsman/office-network/).

## What runs where

| | CAPsMAN router | CAP (access point) |
| :-- | :-- | :-- |
| Service | `/interface/wifi/capsman` with `enabled=yes` | `/interface/wifi/cap` with `enabled=yes` |
| Wi-Fi settings | Configuration, channel, security and datapath profiles; provisioning rules | Each radio has `configuration.manager=capsman` and gets its settings from CAPsMAN; the CAP keeps its bridge, its datapath and, for `wifi-qcom-ac`, its VLAN settings |
| Wi-Fi interfaces | One interface for each radio and SSID of every CAP, in `/interface/wifi` | Its own radios, set by CAPsMAN |
| Client traffic | Only when the CAPs send it to CAPsMAN | Forwarded by the CAP itself, unless sent to CAPsMAN |

The CAPsMAN router does not need a Wi-Fi radio of its own. The CAP settings for `wifi-qcom` access points also apply to access points with the `wifi-mediatek` package. To put a CAP's radios under CAPsMAN, set `configuration.manager` on the CAP itself, in `/interface/wifi`; do not send it from CAPsMAN in a provisioning rule or a configuration profile. The CAP mode of an access point (`/system/reset-configuration caps-mode=yes`) sets it on all radios.

### Set up a CAP by hand

On an access point that is not in CAP mode, start without its default configuration, which has its own LAN, addresses and firewall (`/system/reset-configuration no-defaults=yes`), and create a bridge `bridgeLocal` with its Ethernet ports. Then create the datapath for the bridge, hand the radios to CAPsMAN, and turn on the CAP service. Here the bridge is `bridgeLocal` and CAPsMAN is at `192.168.99.1`:

```ros
/interface/wifi/datapath
add name=capdp bridge=bridgeLocal
/interface/wifi
set [find default-name=wifi1] configuration.manager=capsman \
    datapath=capdp
set [find default-name=wifi2] configuration.manager=capsman \
    datapath=capdp
/interface/wifi/cap
set enabled=yes caps-man-addresses=192.168.99.1 \
    discovery-interfaces="" slaves-datapath=capdp
```

## How a CAP finds CAPsMAN

A CAP finds CAPsMAN in one of these ways:

- **Address:** `caps-man-addresses` in `/interface/wifi/cap` lists the IP addresses or host names of CAPsMAN.
- **Layer 2 discovery:** the CAP looks for CAPsMAN on the interfaces in `discovery-interfaces`. CAPsMAN answers on the interfaces in its `interfaces` setting. The CAP connects to any CAPsMAN it finds: in a LAN with more than one CAPsMAN, a CAP can connect to the wrong one. Set `caps-man-addresses` and `discovery-interfaces=""` to connect to one CAPsMAN only.
- **DHCP option 138:** the CAPsMAN address from the DHCP server, as a hexadecimal IPv4 address (each of the four numbers as two hexadecimal digits: `192.168.88.1` is `0xC0A85801`). It is not needed when the CAPs have `caps-man-addresses`. For CAPsMAN at `192.168.99.1`, create the option with `/ip/dhcp-server/option/add name=capsman code=138 value=0xC0A86301` and add it to the DHCP network of the CAPs with `dhcp-option=capsman`.
- **DNS:** the CAP resolves `_capsman._tcp.<domain>`, where `<domain>` comes from DHCP option 15, or `_capsman._tcp.lan` by default. An A record with the CAPsMAN address is enough, for example a static entry in `/ip/dns/static` on the router that is the DNS server of the CAPs.
- **Neighbors:** a CAP also connects to a CAPsMAN in its neighbor list (`/ip/neighbor`), even with `discovery-interfaces=none`: when it has no `caps-man-addresses`, and when it cannot reach the CAPsMAN in `caps-man-addresses`. Certificates with `lock-to-caps-man` keep a CAP away from other CAPsMAN.

The CAP opens a TCP connection to port 5246 of CAPsMAN for control. When client traffic is processed on CAPsMAN, the CAP also sends UDP to port 5248. With the default firewall, CAPs in the LAN are accepted. For CAPs behind another router interface, accept these ports in the input chain of the CAPsMAN router.

`/interface/wifi/capsman/remote-cap/print` lists the connected CAPs, with their address, identity, model, version and state.

## Provisioning

Provisioning gives each radio of a CAP its Wi-Fi interfaces. When a CAP connects, CAPsMAN handles each of its radios in this order:

1. If `/interface/wifi` already has a static interface for the radio's MAC address, CAPsMAN uses it.
2. Otherwise, CAPsMAN goes through the rules in `/interface/wifi/provisioning` in order and uses the first rule that matches the radio.
3. If no rule matches, a network in `/interface/wifi/network` whose `labels` match the radio provisions it. See [Network](./docs/wireless/wifi/#network).
4. If nothing matches, CAPsMAN creates a disabled static interface for the radio, named `cap-wifi1`, `cap-wifi2` and so on.

CAPsMAN tells radios apart by their MAC address, so it cannot manage two radios with the same MAC address. A matching rule with `action=none` leaves the radio unprovisioned.

A rule matches radios by `radio-mac`, `supported-bands`, `supported-hw-caps`, `identity-regexp`, `common-name-regexp` or `address-ranges`. With several bands in `supported-bands`, a radio has to support all of them. A radio supports more bands than its newest standard: an `ax` radio also supports the `ac` and `n` bands of its frequency, so put the rules for `ax` radios before the rules for older radios. `/interface/wifi/radio/print detail` shows the `bands` of each radio.

The rule's `action` decides what happens:

- `create-dynamic-enabled`: CAPsMAN creates enabled dynamic interfaces. They cannot be edited by hand or referenced in other menus, because they are created again when the CAP reconnects.
- `create-enabled`, `create-disabled`: CAPsMAN creates static interfaces, enabled or disabled. They stay in `/interface/wifi` and keep their settings.
- `use-network-config`: the radio takes its settings from `/interface/wifi/network`.
- `none`: the radio stays unprovisioned.

The rule creates a master interface with `master-configuration`, and a slave interface (another SSID on the same radio) for each entry in `slave-configurations`. `name-format` names the master interface: `%I` is the CAP's identity, `%C` the common name of its certificate, `%R` or `%r` the radio MAC address. A slave interface gets the master's name with a number added, for example `ap-meeting-5g2`. Without `name-format`, the interfaces are called `cap-wifi1`, `cap-wifi1-virtual1` and so on.

### Changes and provisioning again

A change to a configuration, channel, security or datapath profile reaches all CAP interfaces that use it, without provisioning. A radio on a DFS channel repeats the radar check after a change, and its clients reconnect.

A new or changed provisioning rule does not change radios that are already provisioned. To apply it, provision the CAP again:

```ros
/interface/wifi/capsman/remote-cap/provision [find identity=ap-meeting]
```

`/interface/wifi/radio/provision` provisions single radios. Provisioning deletes the interfaces of the radio and creates them again: the clients reconnect, and the interfaces can get new names and internal IDs, which breaks references to them, for example in bridge ports. A disabled static interface from step 4 is also replaced, once a rule matches.

### Local radios of the CAPsMAN router

CAPsMAN does not manage the radios of its own router through `configuration.manager=capsman`. Set the configuration profile on those interfaces by hand; the result is the same as for a CAP. They can also be provisioned in `/interface/wifi/radio`. To configure them by hand again after that, disable the matching provisioning rules and provision them again; this returns the local interfaces to an unconfigured state.

## Where client traffic is forwarded

`traffic-processing` in the datapath decides where the client traffic leaves the Wi-Fi interface:

- `on-cap` (the default): the CAP forwards the traffic itself. The CAP adds its interfaces to its own bridge: the master interfaces with the datapath of each radio, the slave interfaces with `slaves-datapath` in `/interface/wifi/cap`. CAP mode sets both to the datapath `capdp`, which uses the bridge `bridgeLocal`. With `vlan-id` in the datapath from CAPsMAN, a `wifi-qcom` CAP sends the client traffic tagged with that VLAN, without VLAN settings on the CAP; the tagged traffic reaches every port of the CAP's bridge.
- `on-capsman-secure`: the CAP sends all client traffic to CAPsMAN, encrypted. CAPsMAN adds the CAP interfaces as dynamic ports to the bridge in `datapath.bridge`, with `vlan-id` as their PVID. The switches between the CAPs and CAPsMAN then do not need to carry VLANs.
- `on-capsman`: the same, unencrypted.

With traffic processing on CAPsMAN, the CAPsMAN router carries the client traffic of all its CAPs, which adds to its load.

The comment of each interface in `/interface/wifi/print` shows the mode, for example `traffic processing on CAPsMAN (no encryption)`.

Access points with the `wifi-qcom-ac` package do not take `vlan-id` from CAPsMAN (`vlan-id configured, but interface does not support assigning vlans`) and cannot send client traffic to CAPsMAN (`data channel not supported`). Put their interfaces in VLANs on their own bridge, as in [the office guide](./docs/wireless/wifi/capsman/office-network/). Multi-Link Operation (MLO) does not support traffic processing on CAPsMAN.

## Certificates

CAPsMAN can use certificates to make sure that only known CAPs connect, and that CAPs connect only to known CAPsMAN:

- `ca-certificate=auto certificate=auto` in `/interface/wifi/capsman` makes CAPsMAN create its certificate authority `WiFi-CAPsMAN-CA-<MAC>` and its certificate `WiFi-CAPsMAN-<MAC>`.
- `certificate=request` in `/interface/wifi/cap` makes a CAP request a certificate, `CAP-<MAC>`, from that authority. `/interface/wifi/capsman/remote-cap/print detail` shows it as the CAP's `common-name`.
- `lock-to-caps-man=yes` on a CAP locks it to the certificate of the CAPsMAN it connected to; `locked-caps-man-common-name` shows that certificate.
- `require-peer-certificate=yes` on CAPsMAN refuses CAPs without a certificate (`ssl: empty certificate chain received`). While it is on, a new CAP cannot request its first certificate. Turn it on after all CAPs have their certificates. Changing it reconnects all CAPs.

If CAPsMAN loses its certificate authority (for example after a reset), the CAPs are refused with `ssl: unknown CA certificate` until each of them removes its certificates and requests a new one. The steps are in [the office guide](./docs/wireless/wifi/capsman/office-network/).

## Upgrade the CAPs

CAPsMAN can upgrade the RouterOS of the CAPs to its own version when they connect. `upgrade-policy` in `/interface/wifi/capsman` decides when:

- `none`: CAPsMAN does not upgrade the CAPs.
- `suggest-same-version`: CAPsMAN offers the upgrade; if it fails, the CAP is still provisioned.
- `require-same-version`: CAPsMAN offers the upgrade; if it fails, the CAP is not provisioned (manual provisioning still works).

CAPsMAN takes the packages from the folder in `package-path`, for example `/upgrade` in the router's files: put the `routeros` package and the Wi-Fi package (for example `wifi-qcom`) of the CAPsMAN version, for the architecture of the CAPs, there. With `suggest-same-version`, a CAP on another version installs them, reboots and connects again, so its clients are offline for a few minutes; turn the upgrade on outside office hours. Changing the CAPsMAN settings reconnects all CAPs. With an empty `package-path`, CAPsMAN uses its own packages and can upgrade only CAPs with the same architecture. `/interface/wifi/capsman/remote-cap/upgrade` starts the upgrade of the selected CAPs.

## Monitor the network

On the CAPsMAN router:

- `/interface/wifi/capsman/remote-cap/print`: the connected CAPs and their state.
- `/interface/wifi/radio/print`: the radios of all CAPs, with their MAC address and interface. Local radios of the CAPsMAN router are flagged `L`.
- `/interface/wifi/print`: the interfaces; the comment shows the CAP, the traffic processing mode, and problems such as a running DFS check.
- `/interface/wifi/registration-table/print`: the clients, with the interface (and so the CAP and the SSID) and their DHCP address.

`/interface/wifi/capsman/remote-cap/set-identity` changes the identity of a CAP from CAPsMAN. The interface names keep the old identity until the CAP is provisioned again.

## Example: Multi-Link Operation

Wi-Fi 7 CAPs can join the interfaces of several bands in one MLD interface (Multi-Link Operation, MLO). All interfaces of an MLD use the same SSID. This example provisions all radios and makes both the master and the slave interfaces MLO:

```ros
/interface/wifi/configuration
add country=Latvia mode=ap name=cfg-main \
    security.authentication-types=wpa3-psk \
    security.passphrase=HaveAg00dDay ssid=main
add country=Latvia mode=ap name=cfg-iot \
    security.authentication-types=wpa3-psk \
    security.passphrase=HaveAg00dDay ssid=IoT
/interface/wifi/provisioning
add action=create-dynamic-enabled master-configuration=cfg-main \
    multi-link-mode=auto slave-configurations=cfg-iot
/interface/wifi/capsman
set ca-certificate=auto enabled=yes
```

- With `multi-link-mode=master`, only the master interfaces are MLO, and the slave interfaces are ordinary interfaces.
- MLO does not support `wpa2-psk`: use only `wpa3-psk` in the configuration.
- With VLANs, match the Wi-Fi 7 bands in the provisioning rules (for example `supported-bands=5ghz-be,2ghz-be`), or leave out `supported-bands` and keep one rule for all bands.
- On the CAP, `mld-datapath` in `/interface/wifi/cap` has to point at a datapath that adds the MLD interfaces to the right bridge, for example `mld-datapath=capdp`. CAP mode sets it.

## Example: OWE transition mode

Opportunistic Wireless Encryption (OWE) encrypts the traffic of an open network. In transition mode, older clients use an open SSID and OWE clients a hidden OWE SSID on the same radio. See [Open AP with OWE transition mode](./docs/wireless/wifi/#open-ap-with-owe-transition-mode):

```ros
/interface/wifi/configuration
add country=Latvia hide-ssid=yes name=OWE \
    security.authentication-types=owe \
    security.owe-transition-interface=auto ssid=MikroTik_OWE
add country=Latvia name=open security.owe-transition-interface=auto \
    ssid=Mikrotik_open
/interface/wifi/provisioning
add action=create-dynamic-enabled master-configuration=open \
    slave-configurations=OWE
/interface/wifi/capsman
set ca-certificate=auto enabled=yes
```

## Notes for some access points

- On hAP ax² and hAP ax³ CAPs, enable RSTP on the bridge of the CAP.

## In this section

- [Wi-Fi for an office with CAPsMAN](./docs/wireless/wifi/capsman/office-network/): staff and guest SSIDs in VLANs, a per-access-point exception, `wifi-qcom-ac` access points, traffic processing on CAPsMAN, certificates.
- [Steering clients between access points](./docs/wireless/wifi/configuring-steering/)
- [Per-device passphrases and VLANs on one SSID](./docs/wireless/wifi/configuring-ppsk/)
- [Enterprise Wi-Fi and MAC authentication with User Manager](./docs/wireless/wifi/configuring-enterprise-and-mac-authentication/)
- CLI reference: [`/interface/wifi/capsman`](./docs/cli-reference/interface/wifi/capsman/), [`/interface/wifi/capsman/remote-cap`](./docs/cli-reference/interface/wifi/capsman/remote-cap/), [`/interface/wifi/provisioning`](./docs/cli-reference/interface/wifi/provisioning/), [`/interface/wifi/cap`](./docs/cli-reference/interface/wifi/cap/), [`/interface/wifi/datapath`](./docs/cli-reference/interface/wifi/datapath/).
