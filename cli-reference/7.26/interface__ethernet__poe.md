# poe

> PoE settings of each PoE port. Each port is controlled independently. Changed settings are exported in the /interface ethernet poe section. See PoE.

-----------

## interface/ethernet/poe 
**Syscap:** (poe or poe-in)
**Type:** Directory

PoE settings of each PoE port. Each port is controlled independently. Changed settings are exported in the `/interface ethernet poe` section. See [PoE](./docs/hardware/poe-out.md).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface.</ArgTableRow>
<ArgTableRow arg="poe-out" typ="enum (off | auto-on | forced-on) { off:0, auto-on:1, forced-on:2 }" syscap="poe">
PoE out mode of the port. Short-circuit and overload protection is always on, whatever the mode:
- `auto-on` (default) - The resistance on the port is checked first, and power is applied only if it is in the range from 3 kΩ to 26.5 kΩ.
- `forced-on` - Resistance detection is disabled, and power is always provided on pair B (alt).
- `off` - All detection and power is turned off for this port; the monitor shows `disabled`.

PSEs that support 802.3bt PoE out have two more states: `forced-on-a` (as `forced-on`, but power on pair A, main) and `forced-on-bt` (as `forced-on`, but power on all 4 pairs; CLI only, not selectable in WinBox/WebFig). Other PSEs refuse them.
</ArgTableRow>
<ArgTableRow arg="poe-voltage" typ="enum (auto | low | high) { auto:0, low:1, high:2 }" syscap="poe">
Switches between the two output voltages of PoE out ports. Takes effect only on PSEs with switchable voltage modes (CRS112-8P-4S-IN, CRS328-24P-4S+RM, netPower 16P, CRS354-48P-4S+2Q+RM); other PSEs do not show it. Values: `auto` (default), `low`, `high`.
</ArgTableRow>
<ArgTableRow arg="poe-priority" typ="num" syscap="poe">Importance of the PoE out port. When the total PoE out limit is reached, the port with the lowest priority is powered off first. 0 is the highest priority and 99 the lowest. When two or more ports have the same priority, the port with the smallest port number has a higher priority. Every 6 seconds, ports that were turned off because of their priority are checked for a possibility to provide PoE out again. Range: `0..99`. Default: `10`.</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-enabled" typ="bool" syscap="poe">Enables the ping watchdog: the port is power-cycled if the host at `power-cycle-ping-address` does not respond to ICMP or MAC-Telnet packets. Default: `no`.</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-address" typ="alt { ip: ipAddr
, ipv6: ip6Addr
, mac: macAddr
 }" syscap="poe">Address of the monitored host (IPv4, IPv6 or MAC). With an IP address, the PSE needs an active route to the PD. With a MAC address, the PSE sends MAC-Telnet ping requests only from this Ethernet interface. With bridge VLAN filtering or other VLAN switching, use the IP address of the PD.</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-timeout" typ="time" syscap="poe">When the host does not respond for longer than this time, PoE out on the port is switched off for 5 seconds. Range: `0s..1h`. Default: `5s`.</ArgTableRow>
<ArgTableRow arg="power-cycle-interval" typ="alt { symbolic-names: enum (none) { none:0 }
, time-interval: time
 }" syscap="poe">Power-cycles the PoE out port periodically (switches the power off for 5 seconds and then on again) at this interval. Not related to the ping watchdog. Default: `none`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="port-type" typ="enum (poe-out | poe-in | poe-in/poe-out) { poe-out:0, poe-in:1, poe-in/poe-out:2 }" syscap="(poe or poe-in)">Whether the port is capable of PoE out, PoE in, or both (`poe-out`, `poe-in`, `poe-in/poe-out`).</ArgTableRow>
</ArgTable>
