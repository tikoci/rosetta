# joineui

> Filters for join requests by Join EUI. Set the filter in joineui of a server.

-----------

## iot/lora/joineui 
**Package:** iot
**Type:** Directory

Filters for join requests by Join EUI. Set the filter in `joineui` of a [server](./docs/cli-reference/iot/lora/servers/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the filter.</ArgTableRow>
<ArgTableRow arg="logging" typ="bool">Whether to log the work of the filter. Default: `no`.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (whitelist | blacklist) { whitelist:1, blacklist:2 }">
What the filter does with matching packets. If both types match, the packet is forwarded.
- `whitelist` (default) - Forward the packets.
- `blacklist` - Drop the packets.
</ArgTableRow>
<ArgTableRow arg="joineuis" typ="object { range: composite { min: string
, max: string
 }
 }">Range of Join EUIs, for example `E0E1E20102030405-E0E1E20102030405` for one Join EUI.</ArgTableRow>
</ArgTable>
