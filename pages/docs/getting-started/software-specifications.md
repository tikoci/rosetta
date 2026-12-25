# Software Specifications

> RouterOS software specifications: supported hardware and requirements, installation and configuration methods, backup, and the main features for firewall, routing, MPLS, VPN, wireless, DHCP, HotSpot, QoS, proxy and...

# Software Specifications

This page lists what RouterOS supports: the hardware it runs on, how to install and configure it, and
its main features by area. Some features depend on the CPU architecture of the router or need an
extra package; see [Feature support based on architecture](./docs/getting-started/software-specifications/feature-support-based-on-architecture/).

## Hardware Support

**MikroTik devices:** RouterOS runs on the MikroTik hardware it comes preinstalled on. Even older,
discontinued MikroTik devices can run the latest RouterOS, but performance can vary. There are a few
exceptions for the oldest product lines: RouterOS has no packages for the MIPS-LE (`mipsle`)
architecture, such as the RB100 series and some RB700 series devices; check the architecture of the
device in question. There is no set limit on software compatibility or upgrades: devices that have
not been manufactured for 20 years can still receive software updates, as long as they have enough
RAM and are not based on a MIPS-LE CPU.

**Third-party devices:** RouterOS can also run on third-party devices that meet these requirements:

- x86 or Ampere-powered ARM CPU.
- At least 64 MB of RAM.
- IDE, SATA, USB or flash storage with at least 64 MB of space.
- Network cards supported by the Linux kernel.

For the requirements of an x86 installation, see [x86 licensing](./docs/getting-started/routeros-licensing/x86/).

:::info
NVMe storage is supported only on the CHR, x86, TILE and MMIPS architectures. Check the brochure or
block diagram of each product for details.
:::

:::info
RouterOS 7 with the default configuration needs at least 32 MB of RAM. For more advanced
configurations, at least 64 MB is recommended.
:::

## Installation

- [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/): full network-based installation from a PXE-
  or EtherBoot-enabled network card.
- [CHR](./docs/getting-started/installation-and-upgrade/install/chr-installation/): RouterOS for virtual machines and cloud
  instances.
- [x86 installation](./docs/getting-started/installation-and-upgrade/install/x86-installation/): installation from an
  image written to a CD or USB drive.

## Configuration

- MAC-based access for the initial configuration.
- [WinBox](./docs/management-tools/winbox/): GUI configuration tool for Windows, macOS and Linux.
- [WebFig](./docs/management-tools/webfig/): web-based configuration interface.
- [MikroTik mobile app](./docs/management-tools/mikrotik-mobile-app/): configuration tool for Android
  and iOS.
- Command-line interface with integrated scripting, available through a local terminal, the serial
  console, Telnet and SSH.
- API: build your own configuration and monitoring applications.

## Backup/Restore

- Binary configuration [backup](./docs/getting-started/configuration-management/backup/): save and load.
- [Configuration export and import](./docs/getting-started/configuration-management/#export-the-configuration) in
  human-readable text format.

## Firewall

- Stateful filtering.
- Source and destination NAT.
- NAT helpers (FTP, TFTP, IRC, H.323, SIP, PPTP, RTSP).
- Internal connection, routing and packet marks.
- Filtering by IP address and address range, port and port range, IP protocol, DSCP and many more.
- Address lists.
- Custom Layer7 matcher.
- IPv6 support.
- PCC (per connection classifier), used in load balancing configurations.
- RAW filtering to bypass connection tracking.

## Routing

- Static routing.
- Virtual Routing and Forwarding (VRF).
- Policy-based routing.
- Interface routing.
- ECMP routing.
- IPv4 dynamic routing protocols: RIP, OSPFv2, BGP-4, IS-IS.
- IPv6 dynamic routing protocols: RIPng, OSPFv3, BGP.
- Bidirectional Forwarding Detection (BFD).

## MPLS

- Static label bindings for IPv4.
- Label Distribution Protocol (LDP) for IPv4.
- RSVP Traffic Engineering tunnels.
- VPLS with MP-BGP based autodiscovery and signaling.
- MP-BGP based MPLS IP VPN.

## VPN

- [IPsec](./docs/virtual-private-networks/ipsec/): tunnel and transport mode, certificate or PSK, AH and
  ESP security protocols.
- IKEv2 support.
- AES-NI hardware acceleration for IPsec.
- Point-to-point tunnels: [OpenVPN](./docs/virtual-private-networks/openvpn/),
  [PPTP](./docs/virtual-private-networks/pptp/), [PPPoE](./docs/virtual-private-networks/pppoe/),
  [L2TP](./docs/virtual-private-networks/l2tp/), [SSTP](./docs/virtual-private-networks/sstp/).
- Advanced PPP features (MLPPP, BCP). BCP is supported on SSTP, PPP, PPTP, L2TP and PPPoE.
- Simple tunnels ([IPIP](./docs/virtual-private-networks/ipip/),
  [EoIP](./docs/virtual-private-networks/eoip/)) with IPv4 and IPv6 support.
- [6to4](./docs/virtual-private-networks/6to4/) tunnels (IPv6 over an IPv4 network).
- VLAN: IEEE 802.1Q virtual LAN and Q-in-Q support.
- MPLS-based VPNs.
- [WireGuard](./docs/virtual-private-networks/wireguard/).
- [ZeroTier](./docs/virtual-private-networks/zerotier/) (ARM and ARM64 devices).

## Wireless

The supported Wi-Fi standards and drivers depend on the device; see [Wireless](./docs/wireless/).

- IEEE 802.11a/b/g wireless client and access point.
- IEEE 802.11n support.
- IEEE 802.11ac, 802.11ax and 802.11be devices with the WiFi driver packages.
- Nstreme and Nstreme2 proprietary protocols.
- NV2 protocol.
- Wireless Distribution System (WDS).
- Virtual AP.
- WEP, WPA, WPA2 and WPA3.
- Access control list.
- Wireless client roaming.
- WMM.
- HWMP+ wireless mesh protocol.
- MME wireless routing protocol.

## DHCP

- DHCP server per interface.
- DHCP client and relay.
- Static and dynamic DHCP leases.
- RADIUS support.
- Custom DHCP options.
- DHCPv6 Prefix Delegation (DHCPv6-PD).
- DHCPv6 client.

## Hotspot

- Plug-and-play access to the network.
- Authentication of local network clients.
- User accounting.
- RADIUS support for authentication and accounting.

## QoS

- Hierarchical Token Bucket (HTB) QoS system with CIR, MIR, burst and priority support.
- Simple queues for basic QoS.
- Dynamic client rate equalization (PCQ).

## Proxy

- HTTP caching proxy server.
- Transparent HTTP proxy.
- SOCKS protocol support.
- DNS static entries.
- Caching on a separate drive.
- Parent proxy support.
- Access control list.
- Caching list.

## Tools

- Ping, traceroute.
- Bandwidth test, ping flood.
- Packet sniffer, torch.
- Telnet, SSH.
- E-mail and SMS sending tools.
- Automated script execution tools.
- CALEA (extra package).
- File fetch tool.
- Advanced traffic generator.
- Wake on LAN (WoL) sending.

## Other features

- SMB file sharing.
- OpenFlow support (extra package).
- Bridging: spanning tree protocols (STP, RSTP), bridge firewall and MAC NAT.
- Dynamic DNS update tool.
- NTP client and server, and synchronization with GPS.
- VRRP v2 and v3 support.
- SNMP.
- M3P: MikroTik Packet Packer Protocol for wireless links and Ethernet.
- Neighbor discovery with MNDP (MikroTik Neighbor Discovery Protocol), CDP (Cisco Discovery Protocol)
  and LLDP.
- RADIUS authentication and accounting.
- TFTP server.
- Asynchronous serial PPP dial-in and dial-out, dial on demand.

## Kernel version

RouterOS v7 uses Linux kernel 5.6.3.

## Supported Encryptions

RouterOS 7 is used for the management of network (telecommunication) devices.

- RouterOS 7 includes encryption features (components) for the security of data passed through
  telecommunication channels and device control channels.
- All encryption features (components) are an integral part of RouterOS 7 and cannot be changed by the
  end user.
- RouterOS 7 is intended for installation by end users without significant support from the vendor.
- RouterOS 7 uses the following security protocols:

| Supported security protocol | Encryption algorithm | Maximum key length |
| :-- | :-- | :-- |
| IPsec | DES | 56 bit |
|  | 3DES | 168 bit |
|  | AES (CBC, CTR, GCM) | 128, 192, 256 bit |
|  | ChaCha20-Poly1305 | 256 bit |
|  | Blowfish | 448 bit |
|  | Twofish | 256 bit |
|  | Camellia | 128, 192, 256 bit |
| PPTP (with MPPE) | RC4 | 128 bit |
| L2TP (with MPPE) | RC4 | 128 bit |
| SNMP | DES | 56 bit |
|  | AES | 128, 256 bit |
| SSH | 3DES | 168 bit |
|  | AES (CBC, CTR, GCM) | 128, 192, 256 bit |
| SSTP | AES | 256 bit |
| OpenVPN | Blowfish | 128 bit |
|  | AES (CBC, GCM) | 128, 192, 256 bit |
| Used in WinBox connection (nameless) | AES | 128 bit |
| WEP | RC4 | 104 bit |
| WPA-TKIP | RC4 | 128 bit |
| WPA2-TKIP | RC4 | 128 bit |
| WPA-AES | AES | 128 bit |
| WPA2-AES | AES | 128, 256 bit |
| WPA3 | AES | 128, 256 bit |
| HTTPS | NULL, RC4, DES, DES40, 3DES, AES | 128, 192, 256 bit |

## Related topics

<DocCardList />
