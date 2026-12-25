# Routing Table Calculation

> Basic understanding of shortest path calculation.

# Routing Table Calculation

The link-state database describes the routers and links that interconnect them and are appropriate for forwarding. It also contains the cost (metric) of each link. This metric is used to calculate the shortest path to the destination network.

Each router can advertise a different cost for its own link direction. This creates asymmetric links where packets to the destination travel over one path, but the response travels a different path. Asymmetric paths complicate troubleshooting.
Change the cost value in the [`/routing/ospf/interface-template`](./docs/cli-reference/routing/ospf/interface-template/) menu, or create a static OSPF interface in the [`/routing/ospf/interface`](./docs/cli-reference/routing/ospf/interface/) menu. For example, to match an ether2 interface and set a cost of 100:

```ros
/routing/ospf/interface-template
add interfaces=ether2 cost=100 area=backbone_v2
```

RouterOS gives every interface a cost of 1, regardless of its speed. The cost of an interface on Cisco routers is inversely proportional to the bandwidth of that interface: a higher bandwidth means a lower cost. To get similar costs on RouterOS, set the cost of each interface with the formula `Cost = 100000000/bw_in_bps`. With this reference of 100 Mbit/s, every link of 100 Mbit/s or faster gets cost 1. For faster networks, use a larger reference, for example `Cost = 10000000000/bw_in_bps` (10 Gbit/s), which gives cost 10 to a 1 Gbit/s link.

An OSPF router uses Dijkstra's Shortest Path First (SPF) algorithm to calculate the shortest path. The algorithm places the router at the root of a tree and calculates the shortest path to each destination based on the cumulative cost required to reach the destination. Each router calculates its own tree even though all routers use the same link-state database.

## SPT calculation

Assume the following network. The network consists of 4 routers. OSPF costs for outgoing interfaces are shown near the line representing the link. To build the shortest-path tree for router R1, make R1 the root and calculate the smallest cost for each destination.

```mermaid
graph LR

    R1[R1]
    R2[R2]
    R3[R3]
    R4[R4]
    N1[192.168.1.0]:::N1
    N2[172.16.1.0]:::N2
    N3[192.168.2.0]:::N3

    %% Connections within 192.168.1.0
    R1 -- "cost:10" --> N1
    N1 --- R2
    N1 --- R3

    R2 -- "cost:10" --> N2
    R4 -- "cost:4" --> N2

    R3 -- "cost:6" --> N3
    N3 --> R4

%% Style the network node
    classDef N1,N2,N3 stroke:#4682b4,stroke-width:3px,rx:50%,ry:30%
```

Multiple shortest paths have been found to the 172.16.1.0 network. This allows load balancing of the traffic to the destination. Such routes are known as [equal-cost multipath (ECMP)](./docs/user-guides/routing-and-networking-protocols/routing-decision/#multipath-ecmp-routes). After the shortest-path tree is built, the router builds the routing table accordingly. Networks are reached according to the cost calculated in the tree.

```mermaid
graph 

    R1[R1]
    R2[R2]
    R3[R3]
    R4[R4]
    N1[192.168.1.0]:::N1
    N2[172.16.1.0]:::N2
    N3[192.168.2.0]:::N3

    %% Connections within 192.168.1.0
    R1 -- "cost:10" --> N1
    R1 -- "cost:10" --> R3
    R1 -- "cost:10" --> R2

    R2 -- "cost:10" --> N2
    R4 -- "cost:4" --> N2

    R3 -- "cost:6" --> N3
    R3 -- "cost:6" --> R4

    R1 -- "Total cost:16" --> N3
    R1 --> R2
    R2 -- "Total cost:20" --> N2

    R1 --> R4
    R4 -- "Total cost:20" --> N2

%% Style all dotted lines red (including the new one)
    linkStyle 7,8,9,10,11 stroke:#ff0000,stroke-width:2px,stroke-dasharray:5,5,color:#ff0000

%% Style the network node
    classDef N1,N2,N3 stroke:#4682b4,stroke-width:3px,rx:50%,ry:30%
```

The routing table calculation looks simple; however, when some of the OSPF extensions are used or OSPF areas are calculated, the routing calculation gets more complicated.

## Forwarding address

An OSPF router can set the **forwarding-address** to something other than itself, indicating an alternate next-hop is possible. In most cases, the forwarding address is set to **0.0.0.0**, which suggests the route is reachable only by using the advertising router.

The forwarding address is set in the LSA if the following conditions are met:

- OSPF must be enabled on the next-hop interface.
- The next-hop address falls into the network provided by OSPF networks.

A router receiving such an LSA can use a forwarding address if OSPF is able to resolve the forwarding address.

Consider the following example setup:
![R1 and R2 on the 10.1.101.0/24 segment with the LAN router at .1, R3 behind them in OSPF. Traffic from R2 to 192.168.0.0/24 goes through R1](img/forwarding-traffic_light.jpg#gh-light-mode-only)
![R1 and R2 on the 10.1.101.0/24 segment with the LAN router at .1, R3 behind them in OSPF. Traffic from R2 to 192.168.0.0/24 goes through R1](img/forwarding-traffic_dark.png#gh-dark-mode-only)

Router **R1** has a static route to the external network _192.168.0.0/24_. OSPF is running between R1, R2, and R3, and the static route is distributed across the OSPF network.

The problem in such a setup is obvious. R2 cannot reach the external network directly. Traffic to the LAN network from **R2** will be forwarded over router **R1**, but the network diagram shows **R2** can directly reach the router connected to the LAN network.

Knowing the forwarding address conditions, you can make router **R1** set the forwarding address. Add the 10.1.101.0/24 network to the OSPF networks in router **R1**'s configuration:

```ros
/routing/ospf/interface-template
add area=backbone_v2 networks=10.1.101.0/24
```

R1 then advertises the external route with `forwarding-address=10.1.101.1` instead of `0.0.0.0`. Check
the LSA on any OSPF router:

```ros
/routing/ospf/lsa/print where type="external"
```

Routers attached to 10.1.101.0/24, such as R2, then send traffic for 192.168.0.0/24 directly to
10.1.101.1 instead of through R1. The route on R2 shows `10.1.101.1` as its gateway. If the gateway of the static route is in a network that OSPF does
not run on, the forwarding address stays `0.0.0.0`.

:::tip
OSPF adjacency between routers in the 10.1.101.0/24 network is not required.
:::
