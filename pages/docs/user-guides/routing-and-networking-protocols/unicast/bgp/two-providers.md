# Connect to two providers with BGP

> Connect a network with its own AS number and IPv4 prefix to two internet providers with BGP: filters that keep the router from passing traffic between the providers, a main and a backup link, and what happens when a...

# Connect to two providers with BGP

A network that has its own AS number and its own IP prefix can connect to two internet providers and stay reachable at the same addresses when one of them fails. This page sets up provider A as the main link and provider B as the backup.

If the providers give you their addresses, you do not need BGP: see [Failover](./docs/high-availability-solutions/load-balancing/failover-wan-backup/).

In the example, the network has AS 64500 and the prefix 192.0.2.0/24:

```mermaid
graph LR
    lan["Network192.0.2.0/24"] --- r["RouterAS 64500"]
    r ---|"ether110.0.12.0/30"| a["Provider AAS 64501, 10.0.12.1"]
    r ---|"ether210.0.14.0/30"| b["Provider BAS 64502, 10.0.14.1"]
    a --- net["Internet203.0.113.0/24"]
    b --- net
```

## Why the filters are necessary

A BGP router advertises the routes of one eBGP peer to the other. With two providers and no filters, the router tells provider B that it can reach the networks of provider A. In a test without filters, provider B then sent its traffic for provider A through the router of the customer.

The output filters on this page prevent this: they let out only your own prefix. The role `ebgp-customer` is a second protection, which works only when the provider also uses roles, see [Route Leak Prevention](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/route-leak-prevention/). The session also comes up when the provider does not use them, so keep the output filters in every case.

## Configure the router

Before you start, ask both providers to accept your prefix from your AS number. Many providers check it against a routing registry or [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/), and a backup link that does not accept the prefix fails only when you need it.

With the default configuration, `ether2` is a port of the LAN bridge. Take it out and add it to the `WAN` list, so that the firewall also protects this link:

```ros
/interface/bridge/port/remove [find interface=ether2]
/interface/list/member/add list=WAN interface=ether2
```

Then add the addresses, the filters and the BGP connections:

```ros
/ip/address
add address=10.0.12.2/30 interface=ether1
add address=10.0.14.2/30 interface=ether2
/ip/firewall/address-list
add list=bgp-networks address=192.0.2.0/24
/routing/filter/rule
add chain=isp-in rule="if (dst in 192.0.2.0/24) { reject }"
add chain=isp-in rule="if (dst-len > 24) { reject }"
add chain=isp-a-in rule="jump isp-in"
add chain=isp-a-in rule="set bgp-local-pref 200; accept"
add chain=isp-b-in rule="jump isp-in"
add chain=isp-b-in rule="set bgp-local-pref 100; accept"
add chain=isp-a-out rule="if (dst == 192.0.2.0/24) { accept }"
add chain=isp-b-out \
    rule="if (dst == 192.0.2.0/24) { set bgp-path-prepend 3; accept }"
/routing/bgp/instance
add name=bgp1 as=64500 router-id=192.0.2.1
/routing/bgp/connection
add name=isp-a instance=bgp1 remote.address=10.0.12.1 remote.as=64501 \
    local.role=ebgp-customer input.filter=isp-a-in \
    output.filter-chain=isp-a-out output.network=bgp-networks \
    output.network-blackhole=yes
add name=isp-b instance=bgp1 remote.address=10.0.14.1 remote.as=64502 \
    local.role=ebgp-customer input.filter=isp-b-in \
    output.filter-chain=isp-b-out output.network=bgp-networks \
    output.network-blackhole=yes
```

- The chain `isp-in` holds the rules for both providers. It rejects your own prefix, which must not come from outside, and prefixes longer than /24.
- `bgp-local-pref` decides which link the outgoing traffic uses. The routes with the higher value win, so the router uses provider A when both send a route.
- `bgp-path-prepend 3` makes provider B less attractive for the incoming traffic: provider B receives a path that has your AS number three times. Other networks see a longer path and prefer provider A. This is only a hint, and each network decides for itself.
- The output chains accept only 192.0.2.0/24. A route that no rule accepts is rejected.
- `output.network-blackhole=yes` adds a blackhole route for the prefix, so BGP can advertise it. The more specific routes in your network are still used.

### Adapt the default firewall

The default configuration replaces the source address of all traffic to the internet, and drops new connections from the internet. For a public prefix, exclude the prefix from source NAT, and accept the services that must be reachable. In this example, 192.0.2.10 is a web server:

```ros
/ip/firewall/nat
add chain=srcnat action=accept src-address=192.0.2.0/24 \
    out-interface-list=WAN \
    place-before=[find comment="defconf: masquerade"]
/ip/firewall/filter
add chain=forward action=accept in-interface-list=WAN \
    dst-address=192.0.2.10 protocol=tcp dst-port=80 \
    place-before=[find comment~"drop all from WAN"]
```

Accept also TCP port 179 from the providers, see [Allow routing protocols](./docs/firewall-and-quality-of-service/firewall/filter/#allow-routing-protocols).

## Check the configuration

Both sessions must have the flag `E` (established):

```ros
/routing/bgp/session/print
```

If a session is missing or has no flag, see [Check and troubleshoot sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/#check-and-troubleshoot-sessions).

Then check what you advertise. The list must have only your prefix, one line for each provider:

```ros
[admin@MikroTik] > /routing/bgp/advertisements/print
Columns: DST, PEER, AFI, NEXTHOP
DST           PEER     AFI  NEXTHOP  
192.0.2.0/24  isp-a-1  ip   10.0.12.2
192.0.2.0/24  isp-b-1  ip   10.0.14.2
```

Both providers send routes, and the routes of provider A are active (flag `A`):

```ros
[admin@MikroTik] > /routing/route/print where bgp
Flags: A - ACTIVE; b - BGP
Columns: DST-ADDRESS, GATEWAY, AFI, ROUTING-TABLE, DISTANCE, SCOPE, 
         TARGET-SCOPE, IMMEDIATE-GW
   DST-ADDRESS      GATEWAY    AFI  ROUT  DISTANCE  SCOPE  TA  IMMEDIATE-GW    
Ab 198.51.100.0/24  10.0.12.1  ip   main        20     40  10  10.0.12.1%ether1
 b 198.51.100.0/24  10.0.14.1  ip   main        20     40  10  10.0.14.1%ether2
Ab 203.0.113.0/24   10.0.12.1  ip   main        20     40  10  10.0.12.1%ether1
 b 203.0.113.0/24   10.0.14.1  ip   main        20     40  10  10.0.14.1%ether2
```

## When a link fails

When `ether1` goes down, the router removes the routes of provider A and uses provider B:

```ros
[admin@MikroTik] > /ip/route/print where bgp
Flags: D - DYNAMIC; A - ACTIVE; b - BGP
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
    DST-ADDRESS      GATEWAY    ROUTING-TABLE  DISTANCE
DAb 198.51.100.0/24  10.0.14.1  main                 20
DAb 203.0.113.0/24   10.0.14.1  main                 20
```

The incoming traffic depends on provider A. If its port stays up, for example because there is a switch between the routers, provider A keeps the route until the hold time of the session ends. The default is 3 minutes, and until then the traffic from the internet is lost.

A shorter hold time makes this faster. The peers use the lower of their two values. The change restarts the session, so change the backup link first:

```ros
/routing/bgp/connection/set isp-b hold-time=30s
```

Wait until the session of `isp-b` has the flag `E` again and its uptime is more than a minute, then change the main link:

```ros
/routing/bgp/connection/set isp-a hold-time=30s
```

In a test with this value, the network was reachable again through provider B after about 20 seconds. BFD detects a failure faster. Agree on it with the provider first, because with `use-bfd=yes` the BGP session starts only when BFD works, see [Use BFD with BGP](./docs/user-guides/routing-and-networking-protocols/unicast/bfd/#use-bfd-with-bgp).

Test the failover before you need it: disable `ether1` at a quiet time, and check from outside that your addresses answer.

## Read more

- [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/)
- [Route selection and filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/)
- [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/)
