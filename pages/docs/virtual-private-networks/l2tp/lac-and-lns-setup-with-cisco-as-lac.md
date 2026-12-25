# LAC and LNS setup with Cisco as LAC

> Set up a MikroTik RouterOS router as the L2TP Network Server (LNS) of a Virtual Private Dial-up Network, with a Cisco router as the L2TP Access Concentrator (LAC): the client's PPPoE configuration, the Cisco LAC...

# LAC and LNS setup with Cisco as LAC

A LAC/LNS setup, also known as a Virtual Private Dial-up Network (VPDN), connects remote dial-up users to a private network over a long distance.

A dial-up client connects with PPPoE to an L2TP Access Concentrator (LAC). The LAC decides that the session goes through an IP network to the L2TP Network Server (LNS), opens an L2TP tunnel to it and forwards the PPP frames to the LNS. The LNS authenticates the client and establishes the session:

![Diagram of a client, LAC, LNS, RADIUS server and LAN linked by PPPoE, L2TP and an end-to-end PPP session](./img/lac-and-lns-setup-with-cisco-as-lac-01.svg)

RouterOS cannot be used in the LAC role. Its PPPoE server and PPP profile settings offer no option to forward a session to an LNS. For this reason, this page sets up a basic network with RouterOS as the LNS and a Cisco router as the LAC.

## Configuration

The example shows only the basics of a VPDN setup. The LAC forwards to the LNS the clients whose user name contains the domain `mt.lv`.

### Client

The client in this example is a RouterOS router with a PPPoE client on `ether1`:

```ros
/interface/pppoe-client/add interface=ether1 user=good_worker@mt.lv \
    password=strongpass disabled=no
```

### LAC

The client is connected to the GigabitEthernet1 port of the Cisco router. The address of the LNS is 10.155.101.231, the address of the LAC is 10.155.101.216:

```text
aaa new-model
!
aaa authentication ppp default local
!
vpdn enable
vpdn aaa attribute nas-ip-address vpdn-nas
vpdn search-order domain dnis
!
vpdn-group LAC
 request-dialin
  protocol l2tp
  domain mt.lv
 initiate-to ip 10.155.101.231
 source-ip 10.155.101.216
 local name LAC
 l2tp tunnel password 0 tunnelpass
!
bba-group pppoe MAIN-BBA
 virtual-template 1
!
interface GigabitEthernet1
 pppoe enable group MAIN-BBA
!
interface Virtual-Template1
 description pppoe MAIN-BBA
 no ip address
 no peer default ip address
 ppp mtu adaptive
 ppp authentication chap
!
```

To keep the example simple, this configuration does not authenticate the client locally or with RADIUS, does not check the domain name and does not control layer 2 access. For these features, see the Cisco configuration guides.

### LNS

On the LNS, turn on the L2TP server and set the secret of the L2TP tunnel for the address of the LAC. It is the `l2tp tunnel password` of the LAC configuration:

```ros
/interface/l2tp-server/server
set enabled=yes
/ppp/l2tp-secret
add address=10.155.101.216/32 secret=tunnelpass
```

An L2TP client from 10.155.101.216 that does not use this secret cannot connect.

Then set up the authentication of the users. This example uses local authentication: an address pool, the `default` PPP profile with the addresses, and a PPP secret for the user:

```ros
/ip/pool
add name=pool0 ranges=192.168.99.2-192.168.99.99
/ppp/profile
set default local-address=192.168.99.1 remote-address=pool0
/ppp/secret
add name=good_worker@mt.lv password=strongpass
```

To authenticate the users with RADIUS instead, see [PPP AAA](./docs/authentication-authorization-accounting/ppp-aaa/).

## Test the LNS without the LAC

Before you connect the LAC, you can test the LNS configuration with a RouterOS L2TP client in place of the LAC. Run these commands on a RouterOS router with the address of the LAC, 10.155.101.216. The client uses the tunnel secret for the address of the LNS and the user name and password of the dial-up client:

```ros
/ppp/l2tp-secret/add address=10.155.101.231/32 secret=tunnelpass
/interface/l2tp-client/add connect-to=10.155.101.231 \
    user=good_worker@mt.lv password=strongpass disabled=no
```

## Status check

On the LNS, the connected clients are listed as L2TP server interfaces and as active PPP connections. The outputs come from the test with the RouterOS L2TP client:

```ros
[admin@MikroTik] > /interface/l2tp-server/print
Flags: D - DYNAMIC; R - RUNNING
Columns: NAME, USER, MTU, CLIENT-ADDRESS, UPTIME
#    NAME                      USER                MTU  CLIENT-ADDRESS  UPTIME
0 DR <l2tp-good_worker@mt.lv>  good_worker@mt.lv  1450  10.155.101.216  17s

[admin@MikroTik] > /ppp/active/print
Columns: NAME, SERVICE, CALLER-ID, ADDRESS, UPTIME
# NAME               SERVICE  CALLER-ID       ADDRESS        UPTIME
0 good_worker@mt.lv  l2tp     10.155.101.216  192.168.99.99  17s
```

`CLIENT-ADDRESS` and `CALLER-ID` show the address the L2TP tunnel comes from, and `ADDRESS` the address the user got from the pool.

The same commands for a session through the Cisco LAC, in the older print format (the LNS was a CHR named `CHR_v6_bgp`):

```text
[admin@CHR_v6_bgp] /interface/l2tp-server> print
Flags: X - disabled, D - dynamic, R - running
# NAME USER MTU CLIENT-ADDRESS UPTIME ENCODING
0 DR <l2tp-... good_worker@mt.lv 1450 10.155.101.216 6h13m49s

[admin@CHR_v6_bgp] /ppp/active> print
Flags: R - radius
# NAME SERVICE CALLER-ID ADDRESS UPTIME ENCODING
0 good_worker@mt.lv l2tp 10.155.101.216 192.168.99.2 6h15m57s
```

On the LAC, `show vpdn` lists the active client sessions and the L2TP tunnel between the LAC and the LNS:

```text
csrLAC#show vpdn

L2TP Tunnel and Session Information Total tunnels 1 sessions 1

LocTunID RemTunID Remote Name State Remote Address Sessn L2TP Class/
Count VPDN Group
26090 11 CHR_v6_bgp est 10.155.101.231 1 LAC

LocID RemID TunID Username, Intf/ State Last Chg Uniq ID
Vcid, Circuit
18521 16 26090 good_worker@mt.lv, Gi1 est 06:17:07 571
```

## Session establishment

The client sessions are authenticated and established over the LAC in these steps:

![Sequence diagram of PPPoE call, LCP, CHAP, L2TP setup and IPCP between the LAC and LNS](./img/lac-and-lns-setup-with-cisco-as-lac-02.svg)

1. The client starts a PPPoE call.
2. The LAC and the client begin the LCP negotiation.
3. When CHAP is negotiated, the LAC sends a CHAP challenge.
4. The client sends the CHAP response.
5. The LAC checks, from the received domain name, whether the session goes to the LNS. The check can be done locally or with a RADIUS server. The LAC can also authenticate the client here, before it forwards the session.
6. The LAC brings up an L2TP tunnel.
7. The LNS checks whether the LAC may open a tunnel and runs the authentication. The tunnel is up and ready to forward VPDN sessions.
8. The LAC forwards the LCP options it negotiated with the client, the user name and the password to the LNS.
9. The LNS authenticates the client locally or with RADIUS and sends a CHAP Success or CHAP Failure message.
10. The IP Control Protocol (IPCP) phase runs, and the addresses and routes are installed. The session is now established.

## Related pages

- [L2TP](./docs/virtual-private-networks/l2tp/)
- [PPP AAA](./docs/authentication-authorization-accounting/ppp-aaa/)
- CLI reference: [`/interface/l2tp-server`](./docs/cli-reference/interface/l2tp-server/), [`/ppp/l2tp-secret`](./docs/cli-reference/ppp/l2tp-secret/), [`/ppp/active`](./docs/cli-reference/ppp/active/)
