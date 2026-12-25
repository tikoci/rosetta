# frequency-scan

> Measures RF conditions on the channels of an interface: the number of networks, the load, the noise floor and the signal range per channel, to find less crowded frequencies. Takes the interface as the first argument,...

-----------

## interface/wifi/frequency-scan 
**Type:** Command

Measures RF conditions on the channels of an interface: the number of networks, the load, the noise floor and the signal range per channel, to find less crowded frequencies. Takes the interface as the first argument, and `duration` and `freeze-frame-interval` (default 1s) like other monitoring commands. The scan disconnects all clients of the interface, or disconnects a station from its AP. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="R" typ="radar">radar</ArgTableRow>
<ArgTableRow arg="P" typ="primary">The channel is in use as the primary (control) channel of an AP.</ArgTableRow>
<ArgTableRow arg="S" typ="secondary">The channel is in use as a secondary (extension) channel of an AP.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="rounds" typ="num">Number of passes over the scanned frequencies before the command exits.</ArgTableRow>
<ArgTableRow arg="save-file" typ="string">Name of a file to save the output to.</ArgTableRow>
<ArgTableRow arg="frequency" typ="object" unset="1">Frequencies to scan, in the same format as `frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/). Default: all supported frequencies.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="channel" typ="string">Frequency (MHz) of the scanned channel.</ArgTableRow>
<ArgTableRow arg="networks" typ="num">Number of APs found on the channel.</ArgTableRow>
<ArgTableRow arg="load" typ="num">Percentage of time the channel was busy during the scan.</ArgTableRow>
<ArgTableRow arg="nf" typ="num">Noise floor of the channel in dBm.</ArgTableRow>
<ArgTableRow arg="max-signal" typ="num">Strongest signal (dBm) of the APs on the channel.</ArgTableRow>
<ArgTableRow arg="min-signal" typ="num">Weakest signal (dBm) of the APs on the channel.</ArgTableRow>
<ArgTableRow arg="srp-networks" typ="num"></ArgTableRow>
<ArgTableRow arg="srp-load" typ="num"></ArgTableRow>
</ArgTable>
