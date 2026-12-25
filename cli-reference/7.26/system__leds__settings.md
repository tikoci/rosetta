# settings

> Global LED settings. See LED dark mode.

-----------

## system/leds/settings 
**Type:** Settings Directory

Global LED settings. See [LED dark mode](./docs/hardware/leds.md#turn-off-all-leds-led-dark-mode).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="all-leds-off" typ="enum (never | immediate | after-1min | after-1h) { never:0, immediate:1, after-1min:60, after-1h:3600 }">
Whether and when all LEDs of the device are turned off (LED dark mode). Devices that do not support it refuse a change with `This feature is not supported on this board!`; some devices keep certain LEDs on, see [the device list](./docs/hardware/leds.md#indoor-devices):
- `never` (default) - The LEDs stay on.
- `immediate` - Turn the LEDs off immediately.
- `after-1min` - Turn the LEDs off after 1 minute.
- `after-1h` - Turn the LEDs off after 1 hour.
</ArgTableRow>
</ArgTable>
