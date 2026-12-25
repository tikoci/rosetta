# Route leak prevention

> Prevent route leaks with BGP roles (RFC 9234) in RouterOS: the roles of local.role, role negotiation in the OPEN message, the Only to Customer (OTC) attribute, and examples for a transit provider, a customer, a...

# Route leak prevention

A route leak happens when a BGP speaker advertises routes to a peer that, by the business relationship between
them, should not receive them. For example, a customer that advertises the routes of one transit provider to
another provider can draw the second provider's traffic through its own network.

[RFC 9234](https://datatracker.ietf.org/doc/rfc9234/) *Route Leak Prevention and Detection Using Roles in UPDATE
and OPEN Messages* gives each eBGP session a role that describes the relationship between the two peers. The
peers check each other's role when the session starts, and an attribute in the routes, Only to Customer (OTC),
stops routes from going back up to providers and peers. In RouterOS, the role is the
[`local.role`](./docs/cli-reference/routing/bgp/connection/#local.role) parameter of the connection,
which every connection must have.

## Roles

The `ibgp`, `ibgp-rr` and `ebgp` roles do not take part in RFC 9234: the router does not send the BGP Role
capability on these sessions.

The other five roles are RFC 9234 roles:

| Role | The local router is | Expected remote role |
| :-- | :-- | :-- |
| `ebgp-provider` | A transit provider of the peer. | `ebgp-customer` |
| `ebgp-customer` | A transit customer of the peer. | `ebgp-provider` |
| `ebgp-rs` | A route server. | `ebgp-rs-client` |
| `ebgp-rs-client` | A client of the route server. | `ebgp-rs` |
| `ebgp-peer` | A lateral peer. | `ebgp-peer` |

The relationships:

- Transit provider and customer: the provider sells transit to the customer and sends it its full routing table
  (typically the whole Internet). The customer sends the provider its own prefixes and those of its own
  customers. The provider is upstream, the customer downstream.
- Route server and client: a route server, typically at an Internet exchange point (IXP), passes routes between
  its clients, so they do not need a session with each other. The clients send traffic to each other directly, not
  through the route server.
- Lateral peers: two networks exchange only their own routes and the routes of their customers, often without
  payment (settlement-free peering). Neither sends the other the routes it learned from its providers or other
  peers.

The role is also the input of [ASPA validation](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/#aspa-validation): ASPA checks the AS path of a route
by the local role of the session.

## Role negotiation

With an RFC 9234 role, the router sends the BGP Role capability (capability code 9) in its OPEN message. When the
peer's OPEN message arrives, the router compares the peer's role with the expected remote role in the table:

- When the roles match, the session comes up.
- When they do not match, the router sends a NOTIFICATION message with error code 2 (OPEN Message Error),
  subcode 11 (Role Mismatch), and the session does not come up. The router logs the mismatch and tries again.
- When the peer sends no Role capability (a router without RFC 9234 support, or a RouterOS peer with role
  `ebgp`), the session comes up without the check. RFC 9234 rejects such a session only in its optional strict
  mode, which RouterOS does not provide as a setting.

## Only to Customer attribute

On sessions with negotiated roles, the router applies these OTC rules when it sends routes:

- When it sends a route to a customer, a lateral peer or a route server client, it adds OTC with its own AS
  number (RFC 9234 keeps an OTC value that is already in the route).
- It does not send a route that has OTC to a provider, a lateral peer or a route server.

So a route that went down to a customer or across to a peer does not go back up or across again. A customer that
also has a lateral peer passes neither its provider's routes to the peer nor the peer's routes to the provider,
without an output filter for it. Prefix filters, [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/) and ASPA are still needed.

## Configure the roles

Set `local.role` in [`/routing/bgp/connection`](./docs/cli-reference/routing/bgp/connection/). In this
example R1 (AS 64500) is the transit provider of R2 (AS 64501), and R2 has a lateral peer, R3 (AS 64502). Each
router advertises one prefix.

R1, the provider:

```ros
/ip/address/add address=10.0.12.1/30 interface=ether2
/ip/firewall/address-list/add list=bgp-networks \
    address=198.51.100.0/24
/routing/bgp/instance/add name=bgp1 as=64500 router-id=10.0.12.1
/routing/bgp/connection/add name=to-customer instance=bgp1 \
    remote.address=10.0.12.2 local.role=ebgp-provider \
    output.network=bgp-networks output.network-blackhole=yes
```

R2, the customer of R1 and lateral peer of R3:

```ros
/ip/address/add address=10.0.12.2/30 interface=ether2
/ip/address/add address=10.0.23.1/30 interface=ether3
/ip/firewall/address-list/add list=bgp-networks address=192.0.2.0/24
/routing/bgp/instance/add name=bgp1 as=64501 router-id=10.0.12.2
/routing/bgp/connection/add name=to-provider instance=bgp1 \
    remote.address=10.0.12.1 local.role=ebgp-customer \
    output.network=bgp-networks output.network-blackhole=yes
/routing/bgp/connection/add name=to-peer instance=bgp1 \
    remote.address=10.0.23.2 local.role=ebgp-peer \
    output.network=bgp-networks output.network-blackhole=yes
```

R3, the lateral peer of R2:

```ros
/ip/address/add address=10.0.23.2/30 interface=ether2
/ip/firewall/address-list/add list=bgp-networks \
    address=203.0.113.0/24
/routing/bgp/instance/add name=bgp1 as=64502 router-id=10.0.23.2
/routing/bgp/connection/add name=to-peer instance=bgp1 \
    remote.address=10.0.23.1 local.role=ebgp-peer \
    output.network=bgp-networks output.network-blackhole=yes
```

### Check the roles

In [`/routing/bgp/session`](./docs/cli-reference/routing/bgp/session/), `remote.capabilities` includes
`role` when the peer sent the Role capability, `remote.role` shows the peer's role and `local.role` the local one:

```ros
[admin@MikroTik] > /routing/bgp/session/print
Flags: E - ESTABLISHED
0  E name="to-customer-1" instance=bgp1 remote.address=10.0.12.2 .as=64501
     .id=10.0.12.2 .capabilities=mp,rr,enhe,role,gr,as4 .afi=ip .messages=2
     .bytes=67 .eor="" .role=customer local.role=ebgp-provider
     .address=10.0.12.1 .as=64500 .id=10.0.12.1 .cluster-id=10.0.12.1
     .capabilities=mp,rr,enhe,role,gr,as4 .afi=ip .messages=2 .bytes=75 .eor=""
     output.procid=20 .network=bgp-networks input.procid=20 ebgp hold-time=3m
     keepalive-time=1m uptime=14s210ms last-started=2026-12-02 13:44:31
     prefix-count=0
```

On R2, the route from the provider carries R1's AS number in OTC, and the route from the lateral peer R3's:

```ros
[admin@MikroTik] > /routing/route/print detail where bgp
Flags: A - ACTIVE; b - BGP
Ab afi=ip contribution=active dst-address=198.51.100.0/24 routing-table=main
   gateway=10.0.12.1 immediate-gw=10.0.12.1%ether2 distance=20 scope=40
   target-scope=10 belongs-to="bgp-IP-10.0.12.1" bgp.session=to-provider-1
   .as-path="64500" .origin=igp .otc=64500 debug.fwp-ptr=0x202824E0

Ab afi=ip contribution=active dst-address=203.0.113.0/24 routing-table=main
   gateway=10.0.23.2 immediate-gw=10.0.23.2%ether3 distance=20 scope=40
   target-scope=10 belongs-to="bgp-IP-10.0.23.2" bgp.session=to-peer-1
   .as-path="64502" .origin=igp .otc=64502 debug.fwp-ptr=0x20282480
```

R2 does not pass these routes on. R3 receives only R2's own prefix, not the provider's 198.51.100.0/24:

```ros
[admin@MikroTik] > /ip/route/print where bgp
Flags: D - DYNAMIC; A - ACTIVE; b - BGP
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
    DST-ADDRESS   GATEWAY    ROUTING-TABLE  DISTANCE
DAb 192.0.2.0/24  10.0.23.1  main                 20
```

R1 receives only R2's own prefix, not the peer's 203.0.113.0/24:

```ros
[admin@MikroTik] > /ip/route/print where bgp
Flags: D - DYNAMIC; A - ACTIVE; b - BGP
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
    DST-ADDRESS   GATEWAY    ROUTING-TABLE  DISTANCE
DAb 192.0.2.0/24  10.0.12.2  main                 20
```

### Role mismatch

When R2 is configured as `ebgp-provider` too, the roles do not match:

```ros
/routing/bgp/connection/set to-provider local.role=ebgp-provider
```

The session goes down, and every new attempt fails until the roles match. The `route,bgp,error` log shows the received role code
(0 is provider, 3 customer, as in RFC 9234):

```ros
[admin@MikroTik] > /log/print where topics~"bgp" and topics~"error"
 2026-12-02 13:44:47 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:44:47 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:44:51 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:44:51 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:44:57 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:44:57 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:45:01 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
 2026-12-02 13:45:01 route,bgp,error to-customer-1 {l_addr: 10.0.12.1, r_addr: 10.0.12.2} Starter {openOk: false} remote role (0) mismatch
```

The `input.last-notification` field of the session contains the hex-encoded NOTIFICATION message received from
the peer (error code 2, subcode 11).

### Route server and clients

An IXP route server R1 (AS 65500) with two clients. The `ebgp-rs` role does not change how the route server
handles the AS path and the next hop: by default it adds its own AS number and sends its own address as the next
hop, like any eBGP router. The `rs-clients` template keeps the clients' next hop and leaves the route server's AS
number out of the path, so the clients exchange traffic directly. The clients reach each other's next hop only when
they share one network with each other, the exchange LAN. In this example they are on separate links:

```ros
/ip/address/add address=10.0.12.1/30 interface=ether2
/ip/address/add address=10.0.41.2/30 interface=ether3
/routing/bgp/instance/add name=bgp1 as=65500 router-id=10.0.12.1
/routing/bgp/template/add name=rs-clients nexthop-choice=propagate \
    output.default-prepend=0
/routing/bgp/connection/add name=rs-client1 instance=bgp1 \
    remote.address=10.0.12.2 local.role=ebgp-rs templates=rs-clients
/routing/bgp/connection/add name=rs-client2 instance=bgp1 \
    remote.address=10.0.41.1 local.role=ebgp-rs templates=rs-clients
```

A client (AS 64601):

```ros
/ip/address/add address=10.0.12.2/30 interface=ether2
/routing/bgp/instance/add name=bgp1 as=64601 router-id=10.0.12.2
/routing/bgp/connection/add name=to-rs instance=bgp1 \
    remote.address=10.0.12.1 local.role=ebgp-rs-client
```

The second client is configured the same way with its own address and AS number. The route server sees both
clients with the `route-server-client` role. A route from one client reaches the other with the first client's AS
path and next hop, and with OTC set to the route server's AS number:

```ros
[admin@MikroTik] > /routing/bgp/session/print proplist=name,remote.role,local.role
Flags: E - ESTABLISHED
0  E name="rs-client1-1" remote.role=route-server-client local.role=ebgp-rs

1  E name="rs-client2-1" remote.role=route-server-client local.role=ebgp-rs
```

### iBGP and route reflectors

iBGP sessions use the `ibgp` role, and a route reflector uses `ibgp-rr` on the connection to its clients. These
roles do not negotiate RFC 9234 roles. See [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/) for iBGP and route reflector
examples.
