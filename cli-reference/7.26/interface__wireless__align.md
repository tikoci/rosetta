# align

> RouterOS settings reference for /interface/wireless/align.

-----------

## interface/wireless/align 
**Package:** wireless-rep
**Type:** Settings Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="frame-size" typ="num">Size of the frames used by the monitor. Default: `300`.</ArgTableRow>
<ArgTableRow arg="active-mode" typ="bool">If in active mode, will send out frames for align. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="receive-all" typ="bool">If set to "yes", the monitor will find all available devices. Default: `no`.</ArgTableRow>
<ArgTableRow arg="audio-monitor" typ="macAddr">Which MAC address to use for audio monitoring. Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="filter-mac" typ="macAddr">Filtered out MAC address that will be shown in monitor screen. Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="ssid-all" typ="bool">Whether to show all SSIDs in the monitor or only one configured in wireless settings. Default: `no`.</ArgTableRow>
<ArgTableRow arg="frames-per-second" typ="num">Frame transmit interval. Default: `25`.</ArgTableRow>
<ArgTableRow arg="audio-min" typ="num">Minimum signal strength for beeper. Default: `-100`.</ArgTableRow>
<ArgTableRow arg="audio-max" typ="num">Maximum signal strength for beeper. Default: `-20`.</ArgTableRow>
</ArgTable>
