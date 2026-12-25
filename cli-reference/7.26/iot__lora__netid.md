# netid

> Filters for packets by NetID, the network that the device address belongs to. Set the filter in netid of a server.

-----------

## iot/lora/netid 
**Package:** iot
**Type:** Directory

Filters for packets by NetID, the network that the device address belongs to. Set the filter in `netid` of a [server](./docs/cli-reference/iot/lora/servers/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the filter.</ArgTableRow>
<ArgTableRow arg="logging" typ="bool">Whether to log the work of the filter. Default: `no`.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (whitelist | blacklist) { whitelist:1, blacklist:2 }">
What the filter does with matching packets. If both types match, the packet is forwarded.
- `whitelist` (default) - Forward the packets.
- `blacklist` - Drop the packets.
</ArgTableRow>
<ArgTableRow arg="netids" typ="object { range: composite { min: string
, max: string
 }
 }">Range of NetIDs, for example `000013-000013` for one NetID.</ArgTableRow>
</ArgTable>
