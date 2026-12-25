# RouterOS configuration reset

> Reset a MikroTik device to its default configuration with the reset button or from RouterOS, and use the button to load the backup RouterBOOT loader, start CAPs mode or Netinstall.

# RouterOS configuration reset

A configuration reset removes the current configuration, including users and their passwords (unless
you keep them with `keep-users=yes`), and starts the device with its [default configuration](./docs/getting-started/configuration-management/default-configurations/)
(or with the custom default configuration, if one is installed). The `admin` user
gets its default password back: the one printed on the device, or none on devices without one (see
[Default configuration passwords](./docs/getting-started/configuration-management/default-configuration-passwords/)).

- If you can still log in, reset from RouterOS.
- If you cannot log in, for example because you lost the password, use the reset button.

## Reset from RouterOS

If you still have access to the device, you can restore the default configuration directly from RouterOS:

- Run `/system/reset-configuration` in the terminal.
- Or open **System → Reset Configuration** in [WinBox](./docs/management-tools/winbox/) or [WebFig](./docs/management-tools/webfig/).

The command resets users and the `admin` password, saves a backup first, and has options to keep
users, skip the default configuration or run your own script. See [Reset the
configuration](./docs/getting-started/configuration-management/#reset-the-configuration).

## Reset with the reset button

To reset RouterOS to its factory defaults with the reset button:

1. Disconnect the device from power.
2. Press and hold the reset button.
3. While holding the button, reconnect power to the device.
4. Watch the LEDs. One of the LEDs, usually the USR or User LED, starts flashing.
5. Release the reset button when the LED starts flashing.

![Back panel of a router with the Reset button between the Power and User LEDs](./img/reset-button_01.png)

The device starts with the default configuration.

## Other reset button functions

The reset button does more than a configuration reset. What it does depends on how long you hold it
while the device starts.

:::tip
Watch the official MikroTips series: [reset sequence](https://youtu.be/6Unz92rABs8).
:::

### Load the backup RouterBOOT loader

Press and hold the reset button before applying power, then release it after approximately 3 seconds. This loads the backup RouterBOOT loader.

Use it when the device cannot boot because of a failed RouterBOOT upgrade. When the device has started with the backup loader, you can either force the backup loader in the RouterBOARD settings or reinstall RouterBOOT from an `.fwf` file.

### Reset the RouterOS configuration

Press and hold the reset button while you power on the device, until the LED starts flashing, then release it. The device resets its RouterOS configuration to the factory defaults.

### Enable CAPs mode

Continue holding the button for approximately **5 additional seconds** after the LED begins flashing. When the LED becomes solid, release the button to enable CAPs mode (see [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) or, for the `wireless` package, [CAPsMAN](./docs/wireless/abgn/capsman/)).

**CAPs mode** can also be enabled from the command line: `/system/reset-configuration caps-mode=yes`

### Start Netinstall mode

Press and hold the reset button while powering on the device. Continue holding the button until the LED sequence completes (typically blinking → solid → off), then release it.

The device enters Netinstall mode and searches for a Netinstall server on the network.

:::tip
Watch the official MikroTips series: [Netinstall](https://youtu.be/gzlLbIf3Dbk).
:::

For the Netinstall steps, see [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/).

## Reset jumper on older models

Older RouterBOARD models also have a reset jumper hole. On some devices, you have to open the enclosure to reach it. RB750, RB951 and RB751 have the jumper hole under one of the rubber feet of the enclosure.

Short the reset jumper with a metal screwdriver and boot the board until the configuration is cleared:

![Circuit board with an arrow to the reset jumper hole](./img/reset_hole_01.jpg) ![Screwdriver shorting the reset jumper hole on a circuit board](./img/reset_hole_02.jpg)

On older RouterBOARDs such as RB133C, the reset is a jumper on the board:

![RB133 circuit board with an arrow to the Soft Reset jumper](./img/jumper_set_01.jpg)

:::danger
Remove the jumper after the configuration has been reset. Otherwise the configuration is reset at every reboot.
:::

## WPS button

Some devices have a WPS button, or a reset button that also works as a WPS button. WPS connects wireless clients without typing the password. Some models also support WPS synchronization between devices.
For the WPS and reset button functions of a model, see the [user manual](./hardware/) of your device.
