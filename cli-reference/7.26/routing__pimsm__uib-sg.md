# uib-sg

> Source-specific (S,G) entries: the sources that send to a group, and the (S,G) joins of IGMPv3/MLDv2 receivers. Read-only. See the PIM-SM page.

-----------

## routing/pimsm/uib-sg 
**Conditions:** !smips
**Type:** Directory

Source-specific (S,G) entries: the sources that send to a group, and the (S,G) joins of IGMPv3/MLDv2 receivers. Read-only. See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="K" typ="keepalive">keepalive</ArgTableRow>
<ArgTableRow arg="S" typ="spt-bit">The Shortest Path Tree (SPT) bit indicates whether forwarding is taking place on the (S,G) Shortest Path Tree or on the (\*,G) tree. A router can have an (S,G) state and still be forwarding on a (\*,G) state during the interval when the source-specific tree is being constructed. When the SPT bit is false, only the (\*,G) forwarding state is used to forward packets from S to G. When the SPT bit is true, both (\*,G) and (S,G) forwarding states are used.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">Name of the PIM instance the multicast group is created on.</ArgTableRow>
<ArgTableRow arg="group" typ="address (flags=46i)">The multicast group address.</ArgTableRow>
<ArgTableRow arg="source" typ="address (flags=46i)">The source IP address of the multicast group.</ArgTableRow>
<ArgTableRow arg="rpf" typ="address (flags=46i)">The Reverse Path Forwarding (RPF) neighbor towards the source, as `address%interface`: the router that this router sends its (S,G) Join messages to, and the interface that leads to it.</ArgTableRow>
<ArgTableRow arg="register" typ="enum (join | join-pending | prune)">
State of the Register mechanism for the source on the designated router of the sender's network ([RFC 7761](https://www.rfc-editor.org/rfc/rfc7761) section 4.4).
- `join` - The router registers the source with the RP: it sends the data to the RP in Register messages.
- `join-pending` - The Join-Pending state of RFC 7761 section 4.4.
- `prune` - The RP asked the router to stop registering (Register-Stop).
</ArgTableRow>
</ArgTable>
