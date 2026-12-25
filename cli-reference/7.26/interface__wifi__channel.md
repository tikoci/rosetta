# channel

> Channel profiles: the band, channel width and frequencies an interface uses. Assign a profile with channel= on an interface or a configuration profile, or set its parameters inline as channel.. See WiFi.

-----------

## interface/wifi/channel 
**Type:** Directory

Channel profiles: the band, channel width and frequencies an interface uses. Assign a profile with `channel=` on an interface or a configuration profile, or set its parameters inline as `channel.<parameter>`. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="frequency" typ="object" unset="1">In AP mode, the frequencies (MHz) the interface chooses the control channel from. In station mode, the frequencies it scans for APs. Takes one or more comma-separated values or ranges written as `start-end:step`, for example `2412`, `2412,2432,2472` or `5180-5240:20,5500-5580:20`. When unset, the interface uses all frequencies that the radio supports and the regulatory domain permits.</ArgTableRow>
<ArgTableRow arg="secondary-frequency" typ="multi { array-id, secondary-frequency: alt { secondary-frequency-disable: enum (disabled)
, secondary-frequency-num: num
 }
 }" unset="1">For 80+80 MHz channels, the permitted center frequencies of the secondary 80 MHz segment. For 320 MHz channels, the permitted 320 MHz channel centers. When unset, channel selection is not limited. With `width=20/40/80+80mhz frequency=5180` the AP combines channel 42 with any other supported 80 MHz channel, and adding `secondary-frequency=5530` allows only channels 42 and 106. With `width=20/40/80/160/320mhz frequency=6115` the AP uses channel 31 or 63, and adding `secondary-frequency=6265` allows only channel 63. Default: disabled.</ArgTableRow>
<ArgTableRow arg="band" typ="enum (60ghz-ad | 5ghz-a | 5ghz-n | 5ghz-ac | 5ghz-ax | 5ghz-be | 2ghz-g | 2ghz-n | 2ghz-ax | 2ghz-be | s1ghz-ah | 6ghz-ax | 6ghz-be)" unset="1">Frequency band and wireless standard, for example `5ghz-ax` for 802.11ax in the 5 GHz band. The radio limits which bands are available (see `bands` in `/interface/wifi/radio`). Default: the newest standard the radio supports.</ArgTableRow>
<ArgTableRow arg="width" typ="enum (20mhz | 20/40mhz | 20/40mhz-Ce | 20/40mhz-eC | 20/40/80mhz | 20/40/80+80mhz | 20/40/80/160mhz | 20/40/80/160/320mhz | 1mhz | 1/2mhz | 1/2/4mhz | 1/2/4/8mhz | 1080mhz | 2160mhz)" unset="1">Channel width. Default: the widest width the radio supports.</ArgTableRow>
<ArgTableRow arg="skip-dfs-channels" typ="enum (disabled | all | 10min-cac)" unset="1">
Whether the interface avoids channels that need a channel availability check (CAC, listening for radar before use).
- `disabled` (default) - Any supported channel, regardless of CAC.
- `all` - Avoid all channels that need CAC.
- `10min-cac` - Avoid channels that need a 10-minute CAC.
</ArgTableRow>
<ArgTableRow arg="deprioritize-unii-3-4" typ="bool" unset="1">Whether channels with a control frequency of 5720 MHz or 5825-5885 MHz get lower priority in automatic channel selection. Some clients do not support these channels. Default: yes in ETSI regulatory domains, no elsewhere.</ArgTableRow>
<ArgTableRow arg="reselect-interval" typ="super { reselect-interval-min: time [1 .. 60*60*24*300]
, [reselect-interval-max] ..time [1 .. 60*60*24*300]
 }" unset="1">Interval at which the interface rechecks channel availability with a background scan and moves to the most suitable channel, based on the number of networks, channel usage and overlap with networks on adjacent channels. A range makes each run start at a random time inside it, so that APs do not all rescan and pick the same channel at once: `01:00..01:30` rescans every 1 hour plus a random time up to 30 minutes. Works with a `frequency` list or with all supported frequencies. Default: disabled.</ArgTableRow>
<ArgTableRow arg="reselect-time" typ="super { reselect-time-min: date
, [reselect-time-max] ..date
 }" unset="1">Time of day at which the interface rechecks channel availability with a background scan and moves to the most suitable channel. A range picks a random time inside it each day, by the system clock: `01:00..01:30` rescans once a night between 01:00 and 01:30. Works with a `frequency` list or with all supported frequencies. Default: disabled.</ArgTableRow>
<ArgTableRow arg="preamble-puncturing" typ="alt { preamble-puncturing: enum (yes | no) { yes:-1, no:0 }
 }" unset="1">Whether the AP punctures (stops using) only the 20 MHz part of an 80 or 160 MHz channel where it detects radar, instead of leaving the whole channel (802.11be only). On 80 MHz channels the AP punctures one 20 MHz sub-channel, on 160 MHz channels one 20 MHz sub-channel or one 40 MHz block. `/interface/wifi/monitor` marks punctured sub-channels with `o`. Default: no.</ArgTableRow>
<ArgTableRow arg="afc" typ="bool" unset="1"></ArgTableRow>
</ArgTable>
