# EoIP

> Ethernet over IP (EoIP) in MikroTik RouterOS is a Layer 2 tunneling protocol that carries full Ethernet frames between two routers inside GRE packets, extending one broadcast domain across any IP network - with...

# EoIP

Ethernet over IP (EoIP) is a MikroTik RouterOS protocol that creates an Ethernet tunnel between two routers over an IP network. It is based on GRE encapsulation (RFC 1701 and RFC 1702) and transports full Ethernet frames across routed IP infrastructure, effectively extending one Layer 2 network between remote sites. EoIP uses its own GRE protocol type, so an EoIP tunnel does not interconnect with generic GRE or Ethernet-over-GRE tunnels. EoIP is a MikroTik protocol without a published specification. Some other systems include their own, unofficial implementation of it, for example the `eoip` interface in OpenBSD; MikroTik does not maintain these implementations and does not guarantee compatibility with them.

The EoIP tunnel interface appears as a virtual Ethernet interface in RouterOS. Added to a bridge, it forwards all Ethernet traffic — broadcasts, multicast and non-IP protocols — as if the endpoints were connected by a physical Ethernet link. RouterOS connects the two endpoints over any IP transport (a direct link or the internet), so EoIP is typically used to bridge LAN segments across a routed network or a wireless link, and to extend a LAN across an encrypted tunnel when combined with IPsec.

EoIP is configured in the [`/interface/eoip`](./docs/cli-reference/interface/eoip/) (over IPv4) and [`/interface/eoipv6`](./docs/cli-reference/interface/eoipv6/) (over IPv6) menus.

## How the tunnel works

Over IPv4, the router puts the whole Ethernet frame — destination and source MAC addresses, EtherType and payload — inside a GRE packet (outer IP protocol 47) and sends it to the remote tunnel endpoint. The receiving router decapsulates it and injects the original frame into its local bridge. The tunnel carries whatever the bridge on the other end sends: broadcasts, ARP, RSTP and other protocol frames travel through the tunnel, so the bridged networks behave like one Ethernet segment.

EoIP over IPv6 (`/interface/eoipv6`) uses a different encapsulation, not GRE: the Ethernet frame follows a 2-byte header that carries the tunnel ID, in an IPv6 packet with next header 97 (EtherIP). The header layout differs from standard EtherIP (RFC 3378), so an EoIPv6 tunnel does not interconnect with standard EtherIP tunnels or with EoIP over GRE carried in IPv6.

The router considers the tunnel **running** (the `R` flag) after the remote end has answered. Keepalive keeps it that way: the router probes the remote end every keepalive interval, and when the peer does not answer for `interval × retries`, the running flag is removed. Keepalive is enabled by default (`10s,10`); the minimum interval is 1 second, and setting it to a disabled value (`0,0`, `off`, `none`) is rejected. It can be turned off by unsetting the `keepalive` property (`/interface/eoip/unset <name> keepalive` for IPv4 tunnels or the same on `/interface/eoipv6`) — with keepalive off, the running flag is not removed when the peer stops answering. For faster failover, shorten the interval: with `keepalive=1s,2` a dead peer is detected within about two seconds.

Each tunnel is identified by `tunnel-id` (any value from 0 to 65535). Both ends must use the same `tunnel-id` for traffic to pass — the router drops tunneled frames and keepalives that carry a different id. With mismatched ids the running flag does not appear, and when the id changes on one end of a running tunnel, the flag is removed after `interval × retries`. With keepalive turned off, the running flag stays up regardless of the ids.

:::tip
EoIP adds 42 bytes to every tunneled frame it sends (8-byte GRE header with key, 14-byte inner Ethernet header, 20-byte outer IP header). With the default `mtu=auto` the router sizes the tunnel accordingly: `actual-mtu` is 1458 on a 1500-byte path for EoIP over IPv4. EoIP over IPv6 adds 56 bytes (2-byte EoIPv6 header, 14-byte inner Ethernet header, 40-byte IPv6 header), so its `actual-mtu` is 1444. In both cases `l2mtu` stays at 65535. With the default `dont-fragment=no`, a frame larger than the path can carry unfragmented is split into IP fragments on the outer packet (with `dont-fragment=inherit` and the DF bit set, the frame is dropped instead). The bridge forwards frames up to `l2mtu` (65535), so oversized frames reach the tunnel and are fragmented on the outer packet — keep the underlying path MTU large enough for the frames you bridge, and avoid relying on fragmentation where jumbo or full-size frames must cross the tunnel.
:::

All EoIP properties are described in the [`/interface/eoip`](./docs/cli-reference/interface/eoip/) and [`/interface/eoipv6`](./docs/cli-reference/interface/eoipv6/) CLI references.

## MAC addresses

Give every tunnel on a bridge its own MAC address — spanning tree and MAC learning assume each bridge port has a distinct one. The tunnel's MAC address is auto-generated as a locally administered address (such as `FE:...`), and RouterOS accepts any value you set instead. Auto-generated addresses are not guaranteed unique across routers, so with several tunnels on a bridged setup, assign each a distinct address of your own:

```ros
/interface/eoip/set eoip-main mac-address=02:00:5E:80:00:01
```

Set the locally administered bit (second bit of the first octet, as in `02:...`) on addresses you assign yourself; the IANA-reserved range **00:00:5E:80:00:00 - 00:00:5E:FF:FF:FF** is set aside for such private unicast addresses. Changing the MAC of a running tunnel briefly drops the running flag until the remote end answers again.

## Encrypting the tunnel

Set `ipsec-secret` on both ends to encrypt the tunnel with a pre-shared key — RouterOS then creates a dynamic IPsec peer and policy for the tunnel automatically.

On `/interface/eoip` (IPv4), IPsec and fast path are mutually exclusive: set `allow-fast-path=no` on the tunnel first, otherwise the router rejects the `ipsec-secret` value. Removing the secret alone does not re-enable fast path — the block lingers until the tunnel is removed (which also removes the dynamic IPsec objects). `/interface/eoipv6` has no `allow-fast-path` property, so IPsec works without that step.

## Example: bridge two sites over a wireless link

This example bridges the LANs of two sites over a wireless point-to-point link, so both sites share one Layer 2 broadcast domain. Wireless stations cannot be bridged directly; without WDS, an EoIP tunnel over the wireless link achieves the same result.

![EoIP tunnel between two routers](./img/eoip-01.webp)

The wireless link between the routers is assumed to be established — only the EoIP and bridging configuration is shown here. The same commands work over any IP link between the routers, wired or over the internet.

Create the EoIP tunnel on the AP router:

```ros
/interface/eoip/add name=eoip-remote remote-address=10.0.0.2 tunnel-id=1
```

The names are arbitrary (`eoip-remote` on the AP, `eoip-main` on the station) — what matters is that both `tunnel-id`s match and each `remote-address` points at the other router.

Verify the tunnel is created — the `R` flag appears once the remote end answers:

```ros
/interface/eoip/print
```

The output on a running tunnel looks like this (match the `R` flag, `mtu=auto` with `actual-mtu=1458` on a 1500-byte path, and the locally administered `FE:...` MAC):

```text
Flags: R - RUNNING
0 R name="eoip-remote" mtu=auto actual-mtu=1458 l2mtu=65535
    mac-address=FE:7D:4A:93:14:56 arp=enabled arp-timeout=auto arp-accept=no
    loop-protect=default loop-protect-status=off loop-protect-send-interval=5s
    loop-protect-disable-time=5m local-address=0.0.0.0 remote-address=10.0.0.2
    tunnel-id=1 keepalive=10s,10 dscp=inherit clamp-tcp-mss=yes
    dont-fragment=no allow-fast-path=yes
```

Create the matching tunnel on the station router — the `tunnel-id` and the `remote-address` must point at the other end:

```ros
/interface/eoip/add name=eoip-main remote-address=10.0.0.1 tunnel-id=1
```

Bridge the local interfaces with the EoIP tunnel. Check which bridge already carries the LAN ports on each router:

```ros
/interface/bridge/port/print
```

On the AP router, add the EoIP interface to the bridge that carries the local LAN — the default RouterOS configuration already has one:

```ros
/interface/bridge/port/add bridge=bridge1 interface=eoip-remote
```

On the station router, add the EoIP tunnel to the same LAN bridge:

```ros
/interface/bridge/port/add bridge=bridge1 interface=eoip-main
```

:::note
On the default RouterOS configuration all LAN ports are already in the default bridge, so the EoIP tunnel only joins that bridge — an interface can belong to only one bridge, so do not create a second bridge for it. If a router instead starts from an empty configuration, create the bridge and add both the LAN port and the EoIP tunnel to it:

```ros
/interface/bridge/add name=bridge1
/interface/bridge/port/add bridge=bridge1 interface=ether2
/interface/bridge/port/add bridge=bridge1 interface=eoip-main
```

Once both sites share one broadcast domain, only one router may act as DHCP server and gateway — the default RouterOS configuration runs a DHCP server on its LAN bridge, so disable it on the second router.
:::

Both sites are now in the same Layer 2 broadcast domain. Verify it by assigning addresses from one subnet to the bridge at each end and pinging across the tunnel — on the AP router:

```ros
/ip/address/add address=10.1.1.10/24 interface=bridge1
```

and on the station router:

```ros
/ip/address/add address=10.1.1.11/24 interface=bridge1
```

From the station router, a ping to the AP router's bridge address crosses the tunnel:

```ros
/ping 10.1.1.10
```

## Example: bridge two sites over IPv6

This example bridges the LANs of two sites that have IPv6-only internet connections, for example when the ISP gives no public IPv4 address. The tunnel runs over IPv6 (`/interface/eoipv6`) and carries the IPv4 LAN `192.168.88.0/24`, so both sites share one Layer 2 network.

Both routers run the default configuration. Each router has a global IPv6 address that the other site can reach: **2001:db8:1::1** at Site1 and **2001:db8:2::1** at Site2. Check the addresses with `/ipv6/address/print` and substitute your own.

Create the tunnel on the Site1 router and add it to the LAN bridge:

```ros
/interface/eoipv6/add name=eoip-site2 local-address=2001:db8:1::1 \
    remote-address=2001:db8:2::1 tunnel-id=10
/interface/bridge/port/add bridge=bridge interface=eoip-site2
```

On the Site2 router, turn off the default DHCP server and move the router to another address of the same subnet first. After the bridge joins the two LANs, the Site1 router is the only DHCP server and gateway:

```ros
/ip/dhcp-server/disable [find interface=bridge]
/ip/address/set [find address="192.168.88.1/24"] address=192.168.88.2/24
```

Then create the matching tunnel on the Site2 router. The `tunnel-id` is the same on both ends and each `remote-address` points at the other router:

```ros
/interface/eoipv6/add name=eoip-site1 local-address=2001:db8:2::1 \
    remote-address=2001:db8:1::1 tunnel-id=10
/interface/bridge/port/add bridge=bridge interface=eoip-site1
```

The default firewall needs no change. Both ends send keepalives, and the firewall accepts the packets of the remote end as replies to the connection that the router itself started.

Check the tunnel on the Site1 router. The `R` flag shows that the remote end answers, and `actual-mtu` is 1444 on a 1500-byte path:

```ros
/interface/eoipv6/print where name=eoip-site2
```

```text
Flags: R - RUNNING
0 R name="eoip-site2" mtu=auto actual-mtu=1444 l2mtu=65535
    mac-address=FE:72:17:C2:ED:9D arp=enabled arp-timeout=auto arp-accept=no
    loop-protect=default loop-protect-status=off loop-protect-send-interval=5s
    loop-protect-disable-time=5m local-address=2001:db8:1::1
    remote-address=2001:db8:2::1 tunnel-id=10 keepalive=10s,10 dscp=inherit
    clamp-tcp-mss=yes dont-fragment=no
```

Then ping the Site2 router's LAN address from the Site1 router. The ping crosses the tunnel:

```ros
/ping 192.168.88.2 count=3
```

```text
  SEQ HOST                                     SIZE TTL TIME       STATUS      
    0 192.168.88.2                               56  64 465us     
    1 192.168.88.2                               56  64 309us     
    2 192.168.88.2                               56  64 389us     
    sent=3 received=3 packet-loss=0% min-rtt=309us avg-rtt=387us 
   max-rtt=465us 
```

If the ISP can change a site's IPv6 address, set `remote-address` to a DNS name with an AAAA record that follows the address. The router resolves the name, shows the address in `current-remote-address`, and follows the record when it changes. `remote-address` of `/interface/eoip` takes a DNS name too.

## Troubleshooting

- **The tunnel has no running flag.** The remote end has not answered: check with `/ping <remote-address>` that the tunnel endpoint is reachable, that the tunnel exists on both routers, and that `local-address` is set correctly. The running flag appears only after the remote end responds. A common cause is mismatched `tunnel-id` values on the two ends, because keepalives with a different id are dropped: check the `tunnel-id` on both routers (`/interface/eoip/print`, valid values 0 to 65535) and make them match. Also check that nothing filters IP protocol 47 (GRE), or IP protocol 97 for EoIPv6, between the endpoints and that the tunnel traffic is not NAT-ed.
- **The running flag is up but nothing passes through.** With keepalive turned off, the running flag stays up even when the `tunnel-id` values do not match, so compare them on both routers.
- **Large traffic stalls or disappears.** If the path between the endpoints cannot carry a full-size frame unfragmented, the tunnel fragments the outer packet, and some paths drop fragments or reorder them. Raise the path MTU where possible (for example jumbo frames on the connecting links) and avoid sizing the tunnel above the path.
- **VLAN tags do not behave on large tagged traffic.** On top of paths with a tight MTU, tagged VLAN frames add another 4 bytes on top of the EoIP overhead, and in some cases the MSS clamp does not apply to tagged traffic, so large TCP connections over the tunnel can stall. Carry tagged traffic only where the path MTU leaves room for the extra bytes, or lower the MSS at the endpoints.
- **Duplicates, flapping or loops on the bridge.** Bridged tunnels share the L2 domain, so every tunnel needs its own MAC address, and when several tunnels are bridged together spanning tree (RSTP) must be able to break the loop — it runs over the tunnel by default, so do not disable it.
