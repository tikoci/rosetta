# peer

> ZeroTier's peer is an informative section with a list of nodes that your node knows about. ZeroTier's root servers have the role PLANET. Nodes cannot talk to each other unless they are joined and authorized on the...

-----------

## zerotier/peer 
**Package:** zerotier
**Type:** Directory

ZeroTier's peer is an informative section with a list of nodes that your node knows about. ZeroTier's root servers have the role `PLANET`. Nodes cannot talk to each other unless they are joined and authorized on the same network. See [ZeroTier](./docs/virtual-private-networks/zerotier.md) for an example.

```ros
[admin@MikroTik] > /zerotier/peer/print
Columns: INSTANCE, ZT-ADDRESS, LATENCY, ROLE
# INSTANCE  ZT-ADDRESS  LATENCY  ROLE
0 zt1       778cde7190  138ms    PLANET
1 zt1       cafe04eba9  29ms     PLANET
2 zt1       cafe80ed74  161ms    PLANET
3 zt1       cafefd6717  250ms    PLANET
4 zt1       e47058aa3e  15ms     LEAF
```

In a wider terminal, the list also has the `PATH` column: the path to each peer, with its flags (for example `active,preferred`), the IP address and UDP port of the peer (for example `50.7.73.34/9993`) and the time since a packet was received from and sent to the peer (for example `recvd:4s526ms,sent:9s766ms`).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="B" typ="bonded">Whether the peer is bonded.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">ZeroTier instance name.</ArgTableRow>
<ArgTableRow arg="zt-address" typ="string">ZeroTier address of the peer.</ArgTableRow>
<ArgTableRow arg="bonded" typ="bool">Whether the peer is bonded.</ArgTableRow>
<ArgTableRow arg="latency" typ="time">Latency to the peer.</ArgTableRow>
<ArgTableRow arg="role" typ="string">Role of the peer (PLANET, MOON, or LEAF).</ArgTableRow>
<ArgTableRow arg="path" typ="multi { array-id, path: string
 }">Active path to the peer.</ArgTableRow>
</ArgTable>
