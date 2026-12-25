# nstreme

> RouterOS directory reference for /interface/wireless/nstreme.

-----------

## interface/wireless/nstreme 
**Package:** wireless-rep
**Type:** Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enable-nstreme" typ="bool">Whether to switch the card into the nstreme mode. Default: `no`.</ArgTableRow>
<ArgTableRow arg="enable-polling" typ="bool">Whether to use polling for clients. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="disable-csma" typ="bool">Disable CSMA/CA when polling is used (better performance). Default: `no`.</ArgTableRow>
<ArgTableRow arg="framer-policy" typ="enum (none | best-fit | exact-size | dynamic-size) { none:0, best-fit:2, exact-size:3, dynamic-size:4 }">
The method for combining frames. A number of frames may be combined into a bigger one to reduce the amount of protocol overhead (and thus increase speed). The card is not waiting for frames, but in case a number of packets are queued for transmitting, they can be combined. There are several methods of framing:
- `none` (default) - Do nothing special, do not combine packets (framing is disabled)
- `best-fit` - Put as many packets as possible in one frame, until the framer-limit limit is met, but do not fragment packets.
- `exact-size` - Put as many packets as possible in one frame, until the framer-limit limit is met, even if fragmentation will be needed (best performance)
- `dynamic-size` - Choose the best frame size dynamically.
</ArgTableRow>
<ArgTableRow arg="framer-limit" typ="num">Maximal frame size. Default: `3200`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of an interface to which the setting will be applied. Read only.</ArgTableRow>
</ArgTable>
