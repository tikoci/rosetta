# Spectral scan

> The spectral scan of the wireless package: the spectral-scan and spectral-history console commands, their options, the interference types they classify, the radios that support them, and the graphical spectral scan...

# Spectral scan

**Package:** `wireless`

The spectral scan measures the signal power on all frequencies the wireless card supports and plots it in the console. The exact frequency span depends on the card. For example, the R52nM card allows the ranges 4790-6085 MHz and 2182-2549 MHz.

A wireless card takes 4 µs long spectral snapshots of a 20 MHz wide channel. One snapshot is one spectral sample. The scan moves in 10 MHz steps, so every frequency is covered by two 20 MHz wide samples.

:::warning
The spectral scan does not work on Atheros 802.11ac chips (for example QCA98xx and IPQ4018/IPQ4019). On such a device, the commands fail with `failure: this device can not do spectral scan`. See [https://mikrotik.com/products](https://mikrotik.com/products) for the wireless chip of a device.
:::

## Console

### Spectral history

![Spectral history output with colour-coded signal levels per frequency from 2183 to 2541 MHz](./img/spectral-scan-01.webp)

```ros
/interface/wireless/spectral-history wlan1
```

The `spectral-history` command plots a spectrogram. It prints the legend and the frequency ruler every 24 lines. Each number in the ruler is the value at the position of its leftmost character. Power values in different ranges are printed as different characters, each with the same foreground and background colour, so the terminal output can be copied and pasted.

Options:

- `value` - the value plotted in the output. `interference` shows the detected interference sources (see `classify-samples`) instead of power readings, and cannot be made audible.
- `interval` - how often a spectrogram line is printed.
- `duration` - stops the command after this time. Without it, the command runs until you stop it.
- `buckets` - how many values each spectrogram line shows. The number of terminal columns limits it. Use fewer buckets with `audible`.
- `average-samples` - how many 4 µs spectral snapshots are taken at each frequency to calculate the average and maximum energy. Default: `10`.
- `classify-samples` - how many spectral snapshots taken at each frequency go to the interference classification. More samples give more chance to spot some types of interference. Default: `50`.
- `range`:
  - `2.4ghz` - the whole 2.4 GHz band.
  - `5ghz` - the whole 5 GHz band.
  - `current-channel` - only the current channel (20 or 40 MHz wide).
  - a frequency range.
- `audible=yes` - plays each line as it is printed, with a short silence between lines. Each line plays from left to right, and higher values sound at higher frequencies.

### Spectral scan

![Terminal with spectral-scan output for wlan2, a dBm value and a text graph per frequency](./img/spectral-scan-02.webp)

```ros
/interface/wireless/spectral-scan wlan1
```

The `spectral-scan` command monitors the spectral data continuously. It uses the same data as `spectral-history` and has many of the same options.

Each line shows one spectrogram bucket: the frequency, the average power, and a bar. The bar shows the average power with `:` characters and the average peak hold with `.` characters. A single `:` apart from the bar shows the maximum.

`show-interference=yes` adds a column with the detected interference sources. The classified interference types are:

- Bluetooth-headset
- Bluetooth-stereo
- cordless-phone
- microwave-oven
- CWA
- video-bridge
- wifi

## The Dude

[The Dude](./docs/management-tools/dude/) can show a graphical spectral scan of any RouterOS device with a supported wireless card. Select the device on the Dude map, right-click it and choose **Tools** > **Spectral Scan**.

![The Dude device context menu with Tools > Spectral Scan highlighted](./img/spectral-scan-03.webp)

The Spectral Scan window has several options and view modes:

![The Dude Spectral Scan window for an hAP ac with waterfall, usage and signal graphs for the 2.4 GHz band](./img/spectral-scan-04.webp)
