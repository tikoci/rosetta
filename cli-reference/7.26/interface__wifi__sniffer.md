# sniffer

> Captures 802.11 frames on the channel of a Wi-Fi interface, shows them, saves them to a pcap file or streams them with TZSP. Takes the interface as the first argument and duration to stop after a time. The radio...

-----------

## interface/wifi/sniffer 
**Type:** Command

Captures 802.11 frames on the channel of a Wi-Fi interface, shows them, saves them to a pcap file or streams them with TZSP. Takes the interface as the first argument and `duration` to stop after a time. The radio needs the `sniffer` hardware capability. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="stream-address" typ="address (flags=46v)">Address to stream captured frames to with the TZSP protocol. Default: none (no streaming).</ArgTableRow>
<ArgTableRow arg="stream-rate" typ="num">Limit of the rate (frames per second) of the TZSP stream.</ArgTableRow>
<ArgTableRow arg="stream-port" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="pcap-file" typ="string" unset="1">Name of a file to save captured frames to. Default: none (no file).</ArgTableRow>
<ArgTableRow arg="pcap-size-limit" typ="num" unset="1">Size limit of the capture file in bytes. When the file reaches it, no more frames are added. Default: none.</ArgTableRow>
<ArgTableRow arg="filter" typ="string" unset="1">Filter expression: only matching frames are shown, saved or streamed, similar to libpcap filters. It matches address fields (`addr1`, `addr2`, `addr3`), frame type and subtype with shortcuts such as `beacon` (`type == 0 && subtype == 8`), and the flags `to-ds`, `from-ds`, `retry`, `power` and `protected`. Operators: `==`, `!=`, `&&`, `||` and parentheses for grouping.</ArgTableRow>
<ArgTableRow arg="show-frame" typ="enum (no | yes | radiotap)" unset="1"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="num" typ="num"></ArgTableRow>
<ArgTableRow arg="wlan.addr1" typ="macAddr">First address of the 802.11 header.</ArgTableRow>
<ArgTableRow arg="wlan.addr2" typ="macAddr">Second address of the 802.11 header.</ArgTableRow>
<ArgTableRow arg="wlan.addr3" typ="macAddr">Third address of the 802.11 header.</ArgTableRow>
<ArgTableRow arg="size" typ="num">Size of the frame in bytes.</ArgTableRow>
<ArgTableRow arg="type" typ="string">Type of the 802.11 frame.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID in the frame.</ArgTableRow>
<ArgTableRow arg="raw" typ="string">Raw content of the frame.</ArgTableRow>
</ArgTable>
