# spectral-scan

> Monitors the spectrum on the frequencies of a Wi-Fi interface and plots it in the console, one line per spectrogram bucket. Takes the interface as the first argument, and duration, interval and freeze-frame-interval....

-----------

## interface/wifi/spectral-scan 
**Type:** Command

Monitors the spectrum on the frequencies of a Wi-Fi interface and plots it in the console, one line per spectrogram bucket. Takes the interface as the first argument, and `duration`, `interval` and `freeze-frame-interval`. It shares its data source and most parameters with `spectral-history`. It needs the `spectral` capability in `hw-caps` of the radio, which wifi-qcom radios have. wifi-qcom-be radios report "spectral not supported", and wifi-qcom-ac and wifi-mediatek radios do not support it either. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="resolution" typ="enum (312khz | 625khz | 1.25mhz | 2.5mhz | 5mhz | 10mhz | 20mhz | 40mhz | 80mhz) { 312khz:312, 625khz:625, 1.25mhz:1250, 2.5mhz:2500, 5mhz:5000, 10mhz:10000, 20mhz:20000, 40mhz:40000, 80mhz:80000 }">Frequency step of the scan.</ArgTableRow>
<ArgTableRow arg="data" typ="enum (min | max | avg) { min:0, max:1, avg:2 }">
Which value the bars show for each interval.
- `avg` (default) - Average, right for most cases.
- `min` - Minimum, to find frequencies with a constant signal on them.
- `max` - Strongest signal of the interval, similar to the peak.
</ArgTableRow>
<ArgTableRow arg="range" typ="composite { start: num [2400000 .. 7000000]
, end: num [2400000 .. 7000000]
 }">Frequency range to scan. Required.</ArgTableRow>
<ArgTableRow arg="peak-mode" typ="enum (disabled | avg | max) { disabled:0, avg:1, max:2 }">
How the peak reflects the strongest signal over `peak-hold-duration`.
- `avg` (default) - Average of the maximum values.
- `max` - Highest value, held until the next update.
- `disabled` - No peak.
</ArgTableRow>
<ArgTableRow arg="peak-hold-duration" typ="num">Peak hold time that `peak-mode` uses. Default: 5 seconds.</ArgTableRow>
<ArgTableRow arg="show-interference" typ="bool">Whether the output shows classified interference.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="freq" typ="num">Frequency of the spectrogram bucket.</ArgTableRow>
<ArgTableRow arg="magn" typ="num">Magnitude of the bucket in dBm.</ArgTableRow>
<ArgTableRow arg="peak" typ="num">Peak value of the bucket.</ArgTableRow>
<ArgTableRow arg="graph" typ="meter">Bar that shows the power with `:` characters and the average peak hold with `.` characters.</ArgTableRow>
<ArgTableRow arg="interference" typ="composite { type: enum (mwo | cw | wifi | cordless24 | cordless5 | bluetooth | fhss |  ) { mwo:0, cw:1, wifi:2, cordless24:3, cordless5:4, bluetooth:5, fhss:6,  :7 }
, rssi: num
 }">
Classified interference type and its signal.
- `mwo` - Microwave oven.
- `cw` - Continuous wave.
- `wifi` - WLAN (wideband).
- `cordless24` - Cordless phone, 2.4 GHz.
- `cordless5` - Cordless phone, 5 GHz.
- `bluetooth` - Bluetooth.
- `fhss` - Frequency hopping spread spectrum.
</ArgTableRow>
</ArgTable>
