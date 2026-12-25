# leds

> What each LED of the device shows. Every LED belongs to at most one entry; the device's default entries have the flag, and reset returns an entry to its default. See LEDs.

-----------

## system/leds 
**Type:** Directory

What each LED of the device shows. Every LED belongs to at most one entry; the device's default entries have the `*` flag, and `reset` returns an entry to its default. See [LEDs](./docs/hardware/leds.md).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="*" typ="default">Default entry of the device. `/system/leds/reset` returns it to its default settings.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="type" typ="enum (interface-status | interface-receive | interface-transmit | interface-activity | wireless-signal-strength | wireless-status | modem-signal | modem-technology | flash-access | interface-speed | interface-speed-1G | interface-speed-25G | interface-speed-2.5G | interface-speed-100G | poe-out | ap-cap | on | off | fan-fault | poe-fault | gps-valid | align-left | align-right | align-up | align-down)" mandatory="1">
Type of the status the LED shows:
- `interface-status` - Light the LED on interface status change.
- `interface-receive` - Blink the LED on traffic received on the interface.
- `interface-transmit` - Blink the LED on traffic transmitted on the interface.
- `interface-activity` - Blink the LED on interface (traffic) activity.
- `wireless-signal-strength` - Light the LEDs to display the wireless signal (requires more than one LED).
- `wireless-status` - Light the LED on wireless status change.
- `modem-signal` - Blink the LED on the 3G modem signal (USB or miniPCIe modem); see `modem-signal-threshold`.
- `modem-technology` - Turn on LEDs in order of the modem technology generation: GSM, 3G, LTE. A single LED turns on only when LTE is active.
- `flash-access` - Blink the LED on flash access.
- `interface-speed` - Light the LED when the interface works at 10 Gbit/s.
- `interface-speed-1G` - Light the LED when the interface works at 1 Gbit/s.
- `interface-speed-25G` - Light the LED when the interface works at 25 Gbit/s.
- `interface-speed-2.5G` - Light the LED when the interface works at 2.5 Gbit/s.
- `interface-speed-100G` - Light the LED when the interface works at 100 Gbit/s.
- `poe-out` - Light the LED when PoE out turns on on the interface.
- `ap-cap` - Blink while the CAP initializes with CAPsMAN, light steadily when connected.
- `on` - Turn the LED on.
- `off` - Turn the LED off.
- `fan-fault` - Light the LED when any of the device's controlled fans stops working.
- `poe-fault` - Light the LED when the PoE out budget is close to the maximum supported limit.
- `gps-valid`
- `align-left` - Light the LED if the 60 GHz (W60G) device needs to be aligned to the left.
- `align-right` - Light the LED if the 60 GHz device needs to be aligned to the right.
- `align-up` - Light the LED if the 60 GHz device needs to be aligned upwards.
- `align-down` - Light the LED if the 60 GHz device needs to be aligned downwards for the best signal quality.

The values a device offers depend on its hardware.
</ArgTableRow>
<ArgTableRow arg="leds" typ="object { led: enum
 }" mandatory="1">List of LED names the entry uses. Some types, such as wireless signal strength, need more than one LED. An LED can be in one entry only: a second entry fails with `One led can't have multiple assigments!`. The names differ between devices (for example `led1`, `poe-led`, `ether1-led`, `sfp-sfpplus1-led`).</ArgTableRow>
<ArgTableRow arg="interface" typ="object { iface: iface_enum
 }">Name of the interface whose status the LED shows. Applies only to interface-specific types.</ArgTableRow>
<ArgTableRow arg="modem-signal-threshold" typ="num">RSSI threshold: the weakest signal the LEDs show, for type `modem-signal`. The LEDs divide the range from the threshold to -51 into equal parts. Range: `-113..-51`.</ArgTableRow>
<ArgTableRow arg="color" typ="alt { color-name: enum (none | red | orange | yellow | green-yellow | green | green-cyan | cyan | blue-cyan | blue | blue-magenta | magenta | red-magenta) { none:0, red:0xff0000, orange:0xff7f00, yellow:0xffff00, green-yellow:0x7fff00, green:0x00ff00, green-cyan:0x00ff7f, cyan:0x00ffff, blue-cyan:0x007fff, blue:0x0000ff, blue-magenta:0x7f00ff, magenta:0xff00ff, red-magenta:0xff007f }
, color-number: num [0 .. 0xffffff]
 }">LED color, as a color name or a number `0..0xffffff`. Only color LEDs support it; other LEDs refuse it with `Color can only be used with color led`.</ArgTableRow>
</ArgTable>
