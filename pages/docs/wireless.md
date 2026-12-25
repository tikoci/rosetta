# Wireless

> Start here for wireless on MikroTik RouterOS: find the section for your device family and driver package (wifi-qcom, wifi-qcom-be, wifi-qcom-ac, wireless, W60G), the guide for your task (access point, repeater,...

# Wireless

This section covers Wi-Fi (802.11) and 60 GHz (W60G) wireless in RouterOS: access points and clients for homes and offices, controllers for many access points, and point-to-point and point-to-multipoint links.

## Which section is for my device?

MikroTik wireless devices fall into families, and each family is configured in its own RouterOS menu:

| Device family | RouterOS menu | Driver package |
| :-- | :-- | :-- |
| [Wi-Fi 6 / 7 (802.11ax/be)](./docs/wireless/wifi/) | `/interface/wifi` | `wifi-qcom`, `wifi-qcom-be`, `wifi-mediatek` |
| [Wi-Fi 5 (802.11ac)](./docs/wireless/wifi-ac/) | `/interface/wifi` *or* `/interface/wireless` | `wifi-qcom-ac` *or* `wireless` |
| [802.11 a/b/g/n](./docs/wireless/abgn/) | `/interface/wireless` | `wireless` |
| [60 GHz (W60G)](./docs/wireless/w60g/) | `/interface/w60g` *or* `/interface/wifi` | `wireless` |

Among Wi-Fi devices, only 802.11ac ARM devices have a choice of driver package; the [Wi-Fi 5 (802.11ac)](./docs/wireless/wifi-ac/) section explains how to choose.

:::tip[Not sure which family your device belongs to?]
The model name usually shows the standard. For example, **wAP ax** and **hAP ax³** are 802.11ax (Wi-Fi 6), **hAP be lite** is 802.11be (Wi-Fi 7), **hAP ac²** and **wAP ac** are 802.11ac (Wi-Fi 5), and a Cube **60Pro** is a 60 GHz (W60G) device.
:::

## Find the guide for your task

| I want to... | `/interface/wifi` devices | `/interface/wireless` devices |
| :-- | :-- | :-- |
| Learn the menu, profiles and tools | [Wi-Fi](./docs/wireless/wifi/) | [Wireless interface](./docs/wireless/abgn/wireless-interface/) |
| Add an access point behind my router | [Standalone access point](./docs/wireless/wifi/configuring-standalone-access-point/) | |
| Extend my Wi-Fi without a cable | [Repeater](./docs/wireless/wifi/configuring-repeater/), [EasyMesh](./docs/wireless/wifi/configuring-easymesh/), [MeshPoint](./docs/wireless/wifi/configuring-meshpoint/) | [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/) |
| Manage many access points | [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) | [CAPsMAN](./docs/wireless/abgn/capsman/) |
| Help clients roam between access points | [Steering](./docs/wireless/wifi/configuring-steering/) | |
| Give devices their own passphrase or VLAN | [PPSK](./docs/wireless/wifi/configuring-ppsk/) | [VLANs on wireless](./docs/wireless/abgn/vlans-on-wireless/) |
| Use 802.1X/EAP or MAC authentication | [Enterprise and MAC authentication](./docs/wireless/wifi/configuring-enterprise-and-mac-authentication/) | [Enterprise wireless security](./docs/wireless/user-guides/enterprise-wireless-security-user/) |
| Build a long outdoor link | [Outdoor CPE to AP links](./docs/wireless/wifi/configuring-outdoor-cpe-to-ap-links/) | [Nv2](./docs/wireless/abgn/nv2/), [station modes](./docs/wireless/user-guides/wireless-station-modes/) |
| Advertise Hotspot 2.0 | [Interworking](./docs/wireless/wifi/interworking-for-wifi6/) | [Interworking profiles](./docs/wireless/abgn/interworking-profiles/) |
| Set up a new hAP be³ Media | [First steps](./docs/wireless/wifi/first-steps-hap-be3-media/), [Multi-link operation](./docs/wireless/wifi/multi-link-operation/) | |
| Fix a wireless problem | [Scan the air](./docs/wireless/wifi/#scan-the-air) | [Wireless troubleshooting](./docs/wireless/abgn/wireless-troubleshooting/), [Spectral scan](./docs/wireless/abgn/spectral-scan/) |
| Build a 60 GHz link | [W60G](./docs/wireless/w60g/) | [W60G](./docs/wireless/w60g/) |

## Choose the driver package

Some MikroTik devices can use one of two wireless driver packages. CAPsMAN is part of the `routeros` package, regardless of the CPU architecture and the driver, so any MikroTik device can run CAPsMAN.

- CAPsMAN runs on any MikroTik device. In most cases, the new and the old CAPsMAN can run at the same time. When both run on an 802.11ax router, its built-in radios cannot be used.
- MIPS devices have no choice: they use the legacy `wireless` driver.
- 802.11ac ARM devices can use `wireless` or `wifi-qcom-ac`.

### 802.11ac ARM devices\*

| Feature | Packages | Notes |
| :-- | :-- | :-- |
| New drivers (WPA3, fast roaming) | `routeros` + `wifi-qcom-ac` | |
| Legacy drivers (Nstreme, Nv2) | `routeros` + `wireless` | |
| New CAPsMAN and own radios | `routeros` + `wifi-qcom-ac` | The built-in radios work with the new drivers. |
| New CAPsMAN, controller only | `routeros` | The built-in radios are not used. |
| Old CAPsMAN | `routeros` + `wireless` | The `wireless` package has both CAPsMANs. The built-in radios work with the legacy drivers. |
| Both CAPsMANs at the same time | `routeros` + `wireless` | The built-in radios work only with the legacy drivers. |

\* `wifi-qcom-ac` devices: Audience, Audience LTE kit, Chateau (all variants of D53), hAP ac², hAP ac³, cAP ac, cAP XL ac, LDF 5 ac, LHG XL 5 ac, LHG XL 52 ac, NetMetal ac², mANTBox 52 15s, wAP ac (RBwAPG-5HacD2HnD), SXTsq 5 ac.

### 802.11ax devices

| Feature | Packages | Notes |
| :-- | :-- | :-- |
| New drivers (WPA3, fast roaming) | `routeros` + `wifi-qcom` | |
| Legacy drivers (Nstreme, Nv2) | - | Not possible. |
| New CAPsMAN and own radios | `routeros` + `wifi-qcom` | The built-in radios work with the new drivers. |
| New CAPsMAN, controller only | `routeros` | The built-in radios are not used. |
| Old CAPsMAN | `routeros` + `wireless` | The `wireless` package has both CAPsMANs. The built-in radios cannot be used. |
| Both CAPsMANs at the same time | `routeros` + `wireless` | The built-in radios cannot be used. |

## Plan a wireless network

### Bands

MikroTik devices have radios in the 2.4 GHz, 5 GHz, 6 GHz and 60 GHz bands; the hAP be³ Media, for example, has a 6 GHz radio.

- **2.4 GHz** is the band almost every client supports, IoT devices included. It goes through obstacles better and reaches farther than 5 GHz, with less throughput. It has only three non-overlapping channels, and almost every access point uses it, so it is often crowded in apartments and shared offices. It is also used for industrial links.
- **5 GHz** is supported by most newer phones and laptops. It has more channels and more throughput, and less range than 2.4 GHz. Its wide frequency range makes it common for industrial links too.
- **60 GHz** has very few phone and laptop clients, and is used for point-to-point links. Over a clear line of sight of up to 1500 meters, it gives a 1 Gbps full-duplex link: the MikroTik *Wireless Wire* gives the speed of a 1 Gbps cable.

A device can be configured for another task than its default configuration: a home access point can become a client or one end of a point-to-point link. Still, a device works best in the role it was designed for.

### Home and office access points

Decide how many clients connect, what area the access points cover and what speed the clients need.

- **Clients:** more clients on an interface mean more latency and less throughput. Plan for 20-50 clients per interface for the best performance; up to 100 clients can still work. Plan fewer clients per access point when they need high throughput or send time-sensitive traffic. More access points with simpler hardware, placed closer together, often work better.
- **Range** depends on the antenna gain, the transmit power of the access point and of the client, interference, obstacles and the placement of the access point. Every device of a connection limits the distance: a phone has a low transmit power to save its battery, so the access point can receive a weak signal from a phone that reports a good signal itself. One access point with phone clients covers a few hundred meters at most; a larger area needs more access points.
  - **Antenna gain**, in dBi, sets how narrow the beam is. A 0 dBi antenna (which cannot be built) radiates as a sphere, an antenna with 1.5-5 dBi radiates in almost all directions, and an antenna above 9 dBi is clearly directional. A higher-gain antenna, pointed right, reaches farther in that direction.
  - **Transmit power**, in dBm or mW, is the strength of the signal that leaves the interface.
  - **Interference** from other devices raises the noise floor: the signal has to be stronger, and the client closer. Access points on the same channel share its airtime, which lowers the throughput and raises the latency.
  - **Obstacles** such as walls, floors, ceilings and metal objects absorb or reflect the signal; glass and wood absorb it too.
  - **Placement:** do not cover the access point with metal objects or place it on metal surfaces.
- **Speed:** for the most speed, use 5 GHz.

### Links between buildings

To connect buildings, client homes or other sites, decide on the distance, whether the link is point-to-point (PtP) or point-to-multipoint (PtMP), and the speed.

- **Distance:** directional antennas need a clear line of sight and exact alignment. Up to 1500 meters, 60 GHz devices give a stable, fast link; 2.4 GHz or 5 GHz devices with a low antenna gain also work, with less speed. For longer links, the antenna gain and the transmit power decide the signal strength, and a stronger signal allows higher data rates. Choose a frequency that other links do not use: in cities, there is interference from 2.4 GHz and 5 GHz links even above the roofs.
- **PtP or PtMP:** a PtMP access point usually has a sector antenna, which covers a wider angle with less gain and less distance. The access point of a PtMP link needs RouterOS license level 4; the clients, and both ends of a PtP link, can have level 3 and a narrower beam.
- **Speed:** for the most speed on short links, use 60 GHz; on longer links, use 5 GHz.

For many access points, use CAPsMAN: [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) for `/interface/wifi` devices, or [CAPsMAN](./docs/wireless/abgn/capsman/) for `/interface/wireless` devices. A CCR device can control hundreds of access points; for thousands, use CHR or an x86 machine.
