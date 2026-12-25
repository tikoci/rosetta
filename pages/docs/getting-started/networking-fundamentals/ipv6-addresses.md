# IPv6 Addresses

> IPv6 addressing in RouterOS: why IPv6, address notation and zero compression, prefixes, unicast, link-local, unique local, special-purpose, multicast and anycast addresses, interface identifiers and EUI-64, and how...

# IPv6 Addresses

Internet Protocol version 6 (IPv6) is the newer version of the Internet Protocol (IP). It was expected to replace IPv4 quickly, but the two versions coexist on the internet and will do so for a long time. IPv6 becomes more important as the pool of unallocated IPv4 addresses runs out.

IPv6 has four main benefits over IPv4:

- A much larger address space.
- Stateless and stateful address autoconfiguration.
- IPsec designed into the protocol from the start.
- A simpler header format, which speeds up forwarding.

An IPv6 address is 16 bytes long, compared to 4 bytes in IPv4. The address syntax and types are described in [RFC 4291](https://tools.ietf.org/html/rfc4291).

There are several IPv6 address types, recognized by their prefix:

- Multicast: prefix `ff00::/8`.
- Link-local: prefix `fe80::/10`.
- Unique local: prefix `fc00::/7` ([RFC 4193](https://tools.ietf.org/html/rfc4193)).
- Loopback: the address `::1/128`.
- Unspecified: the address `::/128`.
- Global unicast: all other addresses.

In `/ipv6/address`, RouterOS marks link-local addresses with the `L` flag and the other unicast addresses with the `G` (global) flag. Unique local addresses and the obsolete site-local addresses (`fec0::/10`) also get the `G` flag.

Unlike IPv4, IPv6 automatically creates a **link-local** address on each active interface that supports IPv6.

## Address notation

An IPv6 address has 128 bits. They are written as eight blocks of 16 bits, each block as a 4-digit hexadecimal number, and the blocks are separated by colons. This is called colon-hexadecimal notation.

For example, this address in binary:

```text
0010000000000001 0000010001110000 0001111100001001 0000000100110001
0000000000000000 0000000000000000 0000000000000000 0000000000001001
```

is written in colon-hexadecimal notation as:

```text
2001:0470:1f09:0131:0000:0000:0000:0009
```

The leading zeros of each block can be left out:

```text
2001:470:1f09:131:0:0:0:9
```

IPv6 addresses often contain long sequences of zeros. One contiguous sequence of zero blocks can be replaced by `::`:

```text
2001:470:1f09:131::9
```

:::note
`::` can be used only once in an address. Otherwise it would not be clear how many zero bits each `::` stands for.
:::

An IPv6 prefix is written as **address/prefix-length**. Unlike in IPv4, a dotted-decimal netmask cannot be used. Prefix examples:

```text
2001:470:1f09:131::/64
2001:db8:1234::/48
2607:f580::/32
2000::/3
```

IPv6 has no **broadcast addresses**. Multicast replaces broadcast completely.

### Unicast Addresses

A packet sent to a unicast address is delivered to one interface only. Unicast addresses are:

- Global unicast addresses, which reach destinations anywhere.
- Link-local addresses.
- Unique local addresses (ULA, RFC 4193).
- Site-local addresses (`fec0::/10`), deprecated.
- Special-purpose addresses.
- Compatibility addresses.

A node can get a global unicast address automatically with **stateless address autoconfiguration** (SLAAC), as described in [IPv6 Neighbor Discovery](./docs/getting-started/networking-fundamentals/ipv6-neighbor-discovery/).

### Link-local Address

Every IPv6-enabled interface needs a link-local address. Applications can rely on it even when there is no IPv6 routing, so RouterOS creates one automatically for every active interface. The address uses the `fe80::/64` prefix and the interface identifier, which is calculated from the MAC address with EUI-64 when the interface has one. A router never forwards link-local traffic beyond the link.

Link-local addresses are comparable to the IPv4 auto-configuration range `169.254.0.0/16`. IPv6 Neighbor Discovery also relies on them.

When an interface becomes a bridge port, its own link-local address is removed, and only the link-local address of the bridge remains.

#### Manual Link-local Address

To replace the automatic link-local address of an interface with a fixed address, add a manual `fe80::/64` address with `auto-link-local=no`. With the default `auto-link-local=yes`, the manual address is added in addition to the automatic one.

For example, two routers run an IPv6 routing protocol over link-local addresses on `vlan10`. Give each router a fixed address, such as `fe80::1/64` and `fe80::2/64`, so that the peering configuration stays the same when the hardware is replaced. On the first router:

```ros
/ipv6/address/add address=fe80::1/64 interface=vlan10 auto-link-local=no
```

The `/ipv6/address/print` output then shows the manual address with the `L` flag and no dynamic `DL` entry for `vlan10`.

Update any configuration that refers to the old automatic address. Remove the manual address to restore the automatic one.

To disable automatic link-local addresses on all non-VPN interfaces, set [`disable-link-local-address`](./docs/cli-reference/ipv6/settings/#ipv6-settings) in `/ipv6/settings`. Use this when you assign a manual link-local address to every interface.

### Unique Local Address

Unique local addresses (ULA) are for local use in homes and companies and are not routed on the internet, like the private IPv4 ranges. The reserved range is `fc00::/7`. Addresses in use come from `fd00::/8`, with a randomly chosen 40-bit global ID that makes the prefix unique.

### Special Purpose Address

| Address | Description |
| :-- | :-- |
| **Unspecified address (`::/128`)** | Never assigned to an interface or used as a destination address. It only shows that an address is missing. Equivalent to the IPv4 address `0.0.0.0`. |
| **Loopback address (`::1/128`)** | Identifies the loopback interface, so that a node can send packets to itself. Equivalent to the IPv4 loopback address `127.0.0.1`. |
| **`2002::/16`** | 6to4 addressing, deprecated (RFC 7526). The IPv4 anycast prefix of the 6to4 relays, `192.88.99.0/24`, was also deprecated. |
| **`2001:db8::/32`** | Reserved for documentation. Never seen as a source or destination. |
| **`2001:10::/28`** | ORCHID, a fixed-term experiment that has ended. Not seen as a source or destination. |
| **`2001:2::/48`** | Benchmarking. Not seen as a source or destination. |
| **`2001::/32`** | Teredo. |

#### Compatibility Address

| Address | Description |
| :-- | :-- |
| **IPv4-compatible address** | Deprecated. It was used by dual-stack nodes that communicate with IPv6 over an IPv4 infrastructure: IPv6 traffic to such a destination is encapsulated in an IPv4 header and sent over the IPv4 network. The format is `::w.x.y.z`, where `w.x.y.z` is a public IPv4 address in dotted-decimal notation. |
| **IPv4-mapped address** | Represents an IPv4-only node to an IPv6 node, for internal use only. It is never used as the source or destination address of an IPv6 packet. The format is `::ffff:w.x.y.z`, where `w.x.y.z` is an IPv4 address in dotted-decimal notation. |

### Multicast Address

The main properties of multicast:

- Traffic is sent to a single address but is processed by multiple hosts.
- Group membership is dynamic: hosts can join and leave a group at any time.
- In IPv6, Multicast Listener Discovery (MLD) messages find out which groups have members on a network segment (also called a link or subnet).
- A host can send traffic to a group address without being a member of the group.

Each multicast group is identified by one IPv6 multicast address. All members of the group listen to this address and receive the messages sent to it.

A multicast address has these parts:

- The first 8 bits are always `1111 1111` (`ff` in hexadecimal).
- The flags (bits 9 to 12) show whether the address is predefined (well-known). For a well-known address, all flag bits are 0.
- The scope ID shows the scope of the address, for example scope ID 2 is link-local.
- The group ID identifies the group. Some group IDs are predefined, for example group ID 1 is all nodes. The address `ff02::1` therefore has scope ID 2 and group ID 1: all nodes on the link. This is the IPv6 equivalent of an IPv4 broadcast.

The following table is a partial list of the reserved IPv6 multicast addresses registered with the Internet Assigned Numbers Authority (IANA). For the complete list, see the [IANA registry](https://www.iana.org/assignments/ipv6-multicast-addresses/ipv6-multicast-addresses.xhtml).

| Address | Description |
| :-- | :-- |
| **`ff02::1`** | All nodes on the link. |
| **`ff02::2`** | All routers on the link. |
| **`ff02::5`** | All OSPF routers on the link. |
| **`ff02::6`** | All OSPF designated routers on the link. |
| **`ff02::1:ffxx:xxxx`** | The solicited-node address, used in address resolution to find the link-layer address of a node. The last 24 bits (`xx:xxxx`) are the last 24 bits of the unicast address of the node. |

Multicast addresses can find the nodes on a network. For example, from a Linux host, ping all nodes on the link:

```text
mrz@bumba:/media/aaa/ver$ ping6 ff02::1%eth0
PING ff02::1%eth0(ff02::1) 56 data bytes
64 bytes from fe80::21a:4dff:fe5d:8e56: icmp_seq=1 ttl=64 time=0.037 ms
64 bytes from fe80::20c:42ff:fe0d:2c38: icmp_seq=1 ttl=64 time=4.03 ms (DUP!)
64 bytes from fe80::20c:42ff:fe28:7945: icmp_seq=1 ttl=64 time=5.59 ms (DUP!)
64 bytes from fe80::20c:42ff:fe49:fce5: icmp_seq=1 ttl=64 time=5.60 ms (DUP!)
64 bytes from fe80::20c:42ff:fe21:f1ec: icmp_seq=1 ttl=64 time=5.88 ms (DUP!)
64 bytes from fe80::20c:42ff:fe72:a1b0: icmp_seq=1 ttl=64 time=6.70 ms (DUP!)
```

Ping all routers on the link:

```text
mrz@bumba:/media/aaa/ver$ ping6 ff02::2%eth0
PING ff02::2%eth0(ff02::2) 56 data bytes
64 bytes from fe80::20c:42ff:fe28:7945: icmp_seq=1 ttl=64 time=0.672 ms
64 bytes from fe80::20c:42ff:fe0d:2c38: icmp_seq=1 ttl=64 time=1.44 ms (DUP!)
```

### Anycast Address

The same anycast address is assigned to several nodes that provide the same service, and a packet sent to an anycast address is delivered to one of these nodes.

Anycast addresses have no range of their own: they are taken from the unicast address range.

### Interface Identifier

The last 64 bits of an IPv6 address are the interface identifier, which is unique within the 64-bit prefix of the address. The interface identifier is:

- Calculated with EUI-64.
- Generated randomly, for privacy.
- Configured manually.

### EUI-64

Network adapters traditionally use their 48-bit MAC address as identifier. It consists of a 24-bit manufacturer ID and a 24-bit board ID.

IEEE EUI-64 is a newer standard for network interface addresses. The company ID is still 24 bits long, but the extension ID is 40 bits long, which creates a much larger address space.

To create an EUI-64 interface identifier from a MAC address:

- Insert `FFFE` between the manufacturer ID and the board ID.
- Invert the seventh bit of the first byte.

For example, with the MAC address `00:0C:42:28:79:45`:

![The MAC address 00:0C:42:28:79:45 split into the manufacturer ID 00:0C:42 and the device ID 28:79:45, with FF:FE inserted between them and the seventh bit of the first byte inverted, giving 02:0C:42:FF:FE:28:79:45](img/eui_328256.png)

In colon-hexadecimal notation, the interface identifier is `20c:42ff:fe28:7945`, and the link-local address of the interface is:

```text
fe80::20c:42ff:fe28:7945/64
```

When `eui-64=yes` is set on an address in RouterOS, the router fills the last 64 bits of the address with the interface identifier, so enter these bits as zero:

```ros
/ipv6/address/add address=fc00:3::/64 interface=ether3 eui-64=yes
```

```ros
[admin@MikroTik] > /ipv6/address/print where interface=ether3
Flags: D - DYNAMIC; G - GLOBAL, L - LINK-LOCAL
Columns: ADDRESS, INTERFACE, VRF, ADVERTISE, VALID, PREFERRED
#    ADDRESS                         INTERFACE  VRF   ADV  VALID    PREFERRED
2 DL fe80::8846:1eff:fe21:58a7/64    ether3     main  no
7  G fc00:3::8846:1eff:fe21:58a7/64  ether3     main  yes  forever  forever
```

When the MAC address of the interface changes, the router updates the address to the new interface identifier.

### Configuring IPv6 Address

This example sets up global IPv6 addresses on the link between two routers.

R1:

```ros
/ipv6/address
add address=2001:db8::1/64 interface=ether2 advertise=no
```

R2:

```ros
/ipv6/address
add address=2001:db8::2/64 interface=ether2 advertise=no
```

`advertise=no` keeps the routers from advertising the prefix to hosts on the link.

Check the addresses on R1:

```ros
[admin@R1] > /ipv6/address/print where interface=ether2
Flags: D - DYNAMIC; G - GLOBAL, L - LINK-LOCAL
Columns: ADDRESS, INTERFACE, VRF, ADVERTISE, VALID, PREFERRED
#    ADDRESS                       INTERFACE  VRF   AD  VALID    PREFERRED
0 DL fe80::90e8:17ff:fe7b:46cc/64  ether2     main  no
1  G 2001:db8::1/64                ether2     main  no  forever  forever
```

The new address has the `G` flag: it is a global address. The link-local address was created automatically.

Test the connection:

```ros
[admin@R1] > /ping 2001:db8::2 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 2001:db8::2                                56  64 1ms500us   echo reply
    1 2001:db8::2                                56  64 683us      echo reply
    2 2001:db8::2                                56  64 693us      echo reply
    sent=3 received=3 packet-loss=0% min-rtt=683us avg-rtt=958us
   max-rtt=1ms500us
```

### SLAAC IPv6 Address

The `accept-router-advertisements` setting in [`/ipv6/settings`](./docs/cli-reference/ipv6/settings/) decides whether the router accepts router advertisements. By default, it accepts them only when IPv6 forwarding is disabled. A router that accepts them creates a SLAAC address on the interface that receives an advertisement with a prefix.

In this example, R2 advertises the prefix: its address `2001:db8::2/64` has `advertise=yes`, and its `/ipv6/nd` entry for `ether2` sets `mtu=1400` and `hop-limit=10`. R1 has no static address on the link. R1 forwards IPv6, so it needs `accept-router-advertisements=yes` to accept the advertisements.

On R1, the SLAAC address has the `D` (dynamic) and `G` (global) flags and shows its valid and preferred lifetimes:

```ros
[admin@R1] > /ipv6/address/print detail where dynamic && global && !deprecated
Flags: D - DYNAMIC; G - GLOBAL
0 DG address=2001:db8::90e8:17ff:fe7b:46cc/64 from-pool="" interface=ether2
     actual-interface=ether2 vrf=main eui-64=no advertise=no no-dad=no
     auto-link-local=yes valid=4w1d23h59m44s preferred=6d23h59m44s
```

The router also adds a dynamic default route through the advertising router. The route carries the limits from the advertisement, such as the hop limit and the MTU:

```ros
[admin@R1] > /routing/route/print detail where slaac
Flags: A - ACTIVE; g - SLAAC
Ag afi=ipv6 contribution=active dst-address=::/0 routing-table=main
   gateway=fe80::60d8:bcff:fecd:96a9%ether2
   immediate-gw=fe80::60d8:bcff:fecd:96a9%ether2 distance=1 scope=30
   target-scope=10 vrf-interface=ether2 belongs-to="slaac" mtu=1400 hoplimit=10
   debug.fwp-ptr=0x20282180
```
