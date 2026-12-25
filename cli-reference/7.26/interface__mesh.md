# mesh

> HWMP+ mesh interfaces. See HWMP+ mesh.

-----------

## interface/mesh 
**Type:** Directory

HWMP+ mesh interfaces. See [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="R" typ="running">running</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Interface name.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Maximum transmission unit size. Default: `1500`.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">Address Resolution Protocol setting. Default: `enabled`.</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }"></ArgTableRow>
<ArgTableRow arg="auto-mac" typ="bool">If disabled, then the value from **admin-mac** will be used as the MAC address of the mesh interface; else the address of some port will be used if ports are present. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="admin-mac" typ="macAddr">Administratively assigned MAC address, used when the **auto-mac** setting is disabled.</ArgTableRow>
<ArgTableRow arg="mesh-portal" typ="bool">Whether this interface is a portal in the mesh network. Default: `no`.</ArgTableRow>
<ArgTableRow arg="hwmp-default-hoplimit" typ="num">Maximum hop count for generated routing protocol packets; after an HWMP+ packet is forwarded "hoplimit" times, it is dropped. Default: `32`.</ArgTableRow>
<ArgTableRow arg="hwmp-preq-waiting-time" typ="time">How long to wait for a response to the first PREQ message. Note that for subsequent PREQs the waiting time is increased exponentially. Default: `4s`.</ArgTableRow>
<ArgTableRow arg="hwmp-preq-retries" typ="num">How many times to retry a route discovery to a specific MAC address before the address is considered unreachable. Default: `2`.</ArgTableRow>
<ArgTableRow arg="hwmp-preq-destination-only" typ="bool">Whether the only destination can respond to a HWMP+ PREQ message. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="hwmp-preq-reply-and-forward" typ="bool">Whether intermediate nodes should forward the HWMP+ PREQ message after responding to it. Useful only when **hwmp-preq-destination-only** is disabled. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="hwmp-prep-lifetime" typ="time">Lifetime for routes created from received PREP or PREQ messages. Default: `5m`.</ArgTableRow>
<ArgTableRow arg="hwmp-rann-interval" typ="time">How often to send out HWMP+ RANN messages. Default: `10s`.</ArgTableRow>
<ArgTableRow arg="hwmp-rann-propagation-delay" typ="num">How long to wait before propagating a RANN message. Value in seconds. Default: `0.5`.</ArgTableRow>
<ArgTableRow arg="hwmp-rann-lifetime" typ="time">Lifetime for routes created from received RANN messages. Default: `22s`.</ArgTableRow>
<ArgTableRow arg="reoptimize-paths" typ="bool">Whether to send out periodic PREQ messages asking for known MAC addresses. Turning on this setting is useful if the network topology is changing often. Note that if no reply is received to a re-optimization PREQ, the existing path is kept anyway (until it times out). Default: `no`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="mac-address" typ="macAddr"></ArgTableRow>
</ArgTable>
