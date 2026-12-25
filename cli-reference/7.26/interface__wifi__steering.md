# steering

> Steering profiles: how an AP suggests better APs to its clients with 802.11k neighbor reports and 802.11v BSS transition management requests. Assign a profile with steering= on an interface or a configuration...

-----------

## interface/wifi/steering 
**Type:** Directory

Steering profiles: how an AP suggests better APs to its clients with 802.11k neighbor reports and 802.11v BSS transition management requests. Assign a profile with `steering=` on an interface or a configuration profile, or set its parameters inline as `steering.<parameter>`. See [WiFi](./docs/wireless/wifi/) and [Steering clients between access points](./docs/wireless/wifi/configuring-steering/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="neighbor-group" typ="multi { array-id, neighbor-group: string
 }" unset="1">Neighbor group whose other APs this AP lists as roaming candidates in neighbor reports and BSS transition management requests. By default, RouterOS creates a dynamic group for the APs with the same SSID and authentication settings, and lists 5 GHz APs as preferred over 2.4 GHz APs. With EAP no dynamic group is created: define the group yourself.</ArgTableRow>
<ArgTableRow arg="rrm" typ="bool" unset="1">Whether the AP sends 802.11k neighbor reports. A client asks for one to map the APs around it, and can use it to roam at once or later. Default: yes.</ArgTableRow>
<ArgTableRow arg="wnm" typ="bool" unset="1">Whether the AP answers client requests with 802.11v BSS transition management requests that hold the neighbor list. The client decides whether it roams. Default: yes.</ArgTableRow>
<ArgTableRow arg="2g-probe-delay" typ="bool" unset="1">Whether a 2.4 GHz AP in a neighbor group with at least one 5 GHz AP ignores the first 3 probe requests from each client in a 60 s interval that have a signal-to-noise ratio above 35 dB. Default: no.</ArgTableRow>
<ArgTableRow arg="transition-threshold" typ="num" unset="1">Signal (dBm) below which a client becomes a transition candidate after `transition-threshold-time`. The AP sends unsolicited 802.11v BSS transition management requests to transition candidates. A client whose signal rises above the threshold stops being a candidate. Default: -80.</ArgTableRow>
<ArgTableRow arg="transition-threshold-time" typ="time" unset="1">How long a client stays below `transition-threshold` before it becomes a transition candidate. Default: 10s.</ArgTableRow>
<ArgTableRow arg="transition-request-period" typ="time" unset="1">Interval between unsolicited BSS transition management requests to a transition candidate. Default: 30s.</ArgTableRow>
<ArgTableRow arg="transition-request-count" typ="num" unset="1">Number of unsolicited BSS transition management requests to a transition candidate. The first goes out when the client becomes a candidate, the others every `transition-request-period`. `unlimited` sends requests without a limit. Default: 3.</ArgTableRow>
<ArgTableRow arg="transition-time" typ="alt { value: enum (unlimited | immediate) { unlimited:-1, immediate:0 }
, time: time
 }" unset="1">
How long a client can be a transition candidate before the AP disconnects it.
- `unlimited` (default) - Never disconnect, only send the requests.
- `immediate` - Disconnect as soon as the client becomes a candidate. `transition-request-period` and `transition-request-count` then have no effect.
- a time - Disconnect when this time has passed since the client became a candidate.
The client can ignore BSS transition management requests: they are suggestions.
</ArgTableRow>
</ArgTable>
