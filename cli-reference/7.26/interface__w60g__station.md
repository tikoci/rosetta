# station

> Interfaces of the stations that connect to this device in the bridge or ap-bridge mode. RouterOS adds an interface when a station connects for the first time and keeps it after the station disconnects.

-----------

## interface/w60g/station 
**Syscap:** 60ghz
**Package:** wireless-rep
**Type:** Directory

Interfaces of the stations that connect to this device in the `bridge` or `ap-bridge` mode. RouterOS adds an interface when a station connects for the first time and keeps it after the station disconnects.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The interface is disabled.</ArgTableRow>
<ArgTableRow arg="R" typ="running">The station is connected.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface, `wlan60-station-1` for the first station.</ArgTableRow>
<ArgTableRow arg="parent" typ="iface_enum">The 60 GHz interface to which the station connects.</ArgTableRow>
<ArgTableRow arg="remote-address" typ="macAddr">MAC address of the 60 GHz interface of the station.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Layer 3 maximum transmission unit. Default: 1500.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the interface.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">
Address Resolution Protocol mode.
- `enabled` (default) - The interface uses ARP.
- `disabled` - The interface does not use ARP.
- `local-proxy-arp` - The router performs proxy ARP on the interface and sends replies to the same interface.
- `proxy-arp` - The router performs proxy ARP on the interface and sends replies to other interfaces.
- `reply-only` - The interface replies only to requests from IP and MAC address pairs that are static entries in the [ARP table](./docs/cli-reference/ip/arp.md). No dynamic entries are stored, so a static entry must exist for the communication to work.
</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }">How long an ARP entry is kept after the last packet from its IP address. `auto` uses the `arp-timeout` value of `/ip/settings`. Default: auto.</ArgTableRow>
<ArgTableRow arg="put-in-bridge" typ="iface_enum { none:0, parent:0xffffffff }">
Bridge to which this interface is added.
- `parent` (default) - Use the `put-stations-in-bridge` setting of the parent interface.
- `none` - Do not add the interface to a bridge.
- a bridge name - Add the interface to this bridge.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="default-name" typ="string"></ArgTableRow>
<ArgTableRow arg="beamforming-event" typ="num"></ArgTableRow>
</ArgTable>
