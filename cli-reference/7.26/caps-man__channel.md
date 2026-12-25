# channel

> Channel profiles for CAP radios.

-----------

## caps-man/channel 
**Package:** wireless-rep
**Type:** Directory

Channel profiles for CAP radios.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="frequency" typ="multi { array-id, frequency: num
 }" unset="1">Frequency of the control channel in MHz. When empty, CAPsMAN chooses the least occupied frequency.</ArgTableRow>
<ArgTableRow arg="secondary-frequency" typ="multi { array-id, secondary-frequency: alt { secondary-frequency-disable: enum (disabled)
, secondary-frequency-num: num
 }
 }" unset="1">Second frequency for 80+80 MHz; `disabled` turns 80+80 MHz off.</ArgTableRow>
<ArgTableRow arg="control-channel-width" typ="enum (5mhz | 10mhz | 20mhz | 40mhz-turbo) { 5mhz:5000, 10mhz:10000, 20mhz:20000, 40mhz-turbo:40000 }" unset="1">Width of the control channel, for example `20mhz`.</ArgTableRow>
<ArgTableRow arg="band" typ="enum (2ghz-b | 2ghz-onlyg | 2ghz-b/g | 5ghz-a | 5ghz-onlyn | 5ghz-a/n | 2ghz-onlyn | 2ghz-b/g/n | 2ghz-g/n | 5ghz-a/n/ac | 5ghz-n/ac | 5ghz-onlyac)" unset="1">Band and mode, for example `5ghz-a/n/ac` or `2ghz-b/g/n`.</ArgTableRow>
<ArgTableRow arg="extension-channel" typ="enum (disabled | Ce | eC | Ceee | eCee | eeCe | eeeC | XX | XXXX | Ceeeeeee | eCeeeeee | eeCeeeee | eeeCeeee | eeeeCeee | eeeeeCee | eeeeeeCe | eeeeeeeC | XXXXXXXX)" unset="1">Position of the extension channels, for example `Ce` (above the control channel), `eC` (below), `XXXX` for automatic 80 MHz, or `disabled`.</ArgTableRow>
<ArgTableRow arg="tx-power" typ="num" unset="1">Transmit power of the whole interface in dBm, up to the limit of the country and the radio. By default the maximum allowed.</ArgTableRow>
<ArgTableRow arg="save-selected" typ="bool" unset="1">Whether the radio keeps the selected channel after the CAP reconnects.</ArgTableRow>
<ArgTableRow arg="reselect-interval" typ="super { reselect-interval-min: time [1 .. 60*60*24*300]
, [reselect-interval-max] ..time [1 .. 60*60*24*300]
 }" unset="1">Interval after which CAPsMAN chooses the least occupied frequency again, for example `30m..60m` for a random interval. Works only when `frequency` is empty.</ArgTableRow>
<ArgTableRow arg="skip-dfs-channels" typ="bool" unset="1">Whether automatic frequency selection skips DFS channels. Default: no.</ArgTableRow>
</ArgTable>
