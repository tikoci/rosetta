# LEDs

> Configure what the LEDs of a MikroTik device show in RouterOS: interface activity, speed or status, wireless signal strength, modem signal and technology, PoE out, CAPsMAN status, or a fixed on/off state for scripts;...

# LEDs

The `/system/leds` menu sets what each LED of the device shows: interface traffic or link speed, wireless signal strength, modem signal, PoE out state, CAPsMAN connection, or a fixed on or off state that a script can switch.

:::warning
Not all boards have the necessary hardware capabilities to support this feature.
:::

## View the LED configuration

Each device has its own default LED entries, marked with the `*` (default) flag. A hAP ac³, for example, shows traffic on each Ethernet port and the PoE out state of ether5:

```ros
[admin@MikroTik] > /system/leds/print
Flags: * - DEFAULT
Columns: TYPE, INTERFACE, LEDS
#   TYPE                INTERFACE  LEDS   
0 * poe-out                        poe-led
1 * interface-activity  ether1     led1   
2 * interface-activity  ether2     led2   
3 * interface-activity  ether3     led3   
4 * interface-activity  ether4     led4   
5 * interface-activity  ether5     led5   
```

:::warning
On an RB Groove, the default entries use five LEDs for wireless signal strength and one for Ethernet activity.
:::

The LED names differ between devices. To list the LEDs of your device, type `/system/leds/add leds=` and press <kbd>Tab</kbd>.

## Change what an LED shows

An LED can belong to one entry only. Adding a second entry for an LED that is already in use fails with `One led can't have multiple assigments!`, so change the existing entry instead. For example, make the ether1 LED show only received traffic:

```ros
/system/leds/set [find leds=led1] type=interface-receive \
    interface=ether1
```

To return an entry to its default, reset it:

```ros
/system/leds/reset [find leds=led1]
```

### Control an LED from a script

The `on` and `off` types light an LED permanently or keep it dark, so a script can use the LED as a signal:

```ros
/system/leds/set [find leds=led1] type=on
/system/leds/set [find leds=led1] type=off
```

Enable the User ACT LED to show the current CAP status on an RB951:

```ros
/system/leds/add leds=user-led type=ap-cap
```

### Show the modem signal strength

The modem examples add new entries. They work only for LEDs that no other entry uses; when the default entries of your device already use the LEDs, change those entries with `set` instead.

The whole modem signal strength range is -113..-51. `modem-signal-threshold` raises the weakest signal that the LEDs show, in this example to -91, so the LEDs show the range -91..-51. That range is divided into equal parts by the number of LEDs in the entry. The first LED turns on when the signal is above -91, and the last LED turns on when the signal reaches -51.

```ros
/system/leds/add interface=lte1 leds=led1,led2,led3,led4,led5 \
    modem-signal-threshold=-91 type=modem-signal
```

### Show the modem access technology

The `modem-technology` type turns on LEDs in order of the modem technology generation: GSM, 3G, LTE. The number of LEDs in the entry decides what each LED shows:

- 1 LED: `led1` turns on when LTE is active.
- 2 LEDs: `led1` - 3G, `led2` - LTE.
- 3 LEDs: `led1` - GSM, `led2` - 3G, `led3` - LTE.

```ros
/system/leds/add interface=lte1 leds=led1,led2,led3 \
    type=modem-technology
```

## Turn off all LEDs (LED dark mode)

`all-leds-off` in `/system/leds/settings` sets whether and when all LEDs of the device are turned off: `immediate`, `after-1min`, `after-1h`, or `never` (the default):

```ros
/system/leds/settings/set all-leds-off=immediate
```

On a device that does not support LED dark mode, the command fails with `This feature is not supported on this board!`. To switch dark mode with a button, see [Toggle LED dark mode with the Mode button](./docs/hardware/routerboard/#toggle-led-dark-mode-with-the-mode-button).

The following devices support LED dark mode; however, some LEDs still cannot be turned off due to the device design.

### Indoor devices

| RouterBoard | LED description |
| :-- | :-- |
| **CRS305-1G-4S+; CRS309-1G-8S+** | Turns off all LEDs except Ethernet LED and Power LED |
| **RB5009UG+S+IN; RB5009UPr+S+** | Turns off all LEDs |
| **L009UiGS-RM; L009UiGS-2HaxD-IN** | Turns off PWR, USR and Ether1 LEDs |
| **L41G-2axD; L41G-2axD&FG621-EA (hAP ax lite series)** | Turns off all LEDs except Ethernet LEDs |
| **RB760iGS (hEX S)** | Turns off Power LED and SFP LED |
| **E50UG** | Turns off all LEDs except Ethernet1 LED |
| **RB924i-2nD-BT5&BG77; RB924iR-2nD-BT5&BG77 (KNOT series)** | Turns off all LEDs |
| **RB951Ui-2HnD** | Turns off all LEDs except Power LED |
| **RB951Ui-2nD (hAP); RB952Ui-5ac2nD (hAP ac lite); RB952Ui-5ac2nD-TC (hAP ac lite TC)** | Turns off all LEDs except Power LED |
| **RB962UiGS-5HacT2HnT (hAP ac)** | Turns off all LEDs except Port5 PoE LED |
| **RBcAP2n; RBcAP2nD (cAP)** | Turns off all LEDs |
| **RBcAPGi-5acD2nD (cAP ac); RBcAPGi-5acD2nD-XL (cAP XL ac)** | Turns off all LEDs |
| **cAPGi-5HaxD2HaxD (cAP ax)** | Turns off all LEDs except Ethernet LEDs |
| **RBD25G/RB25GR-5HPacQD2HPnD (Audience)** | Turns off all LEDs except Ethernet LEDs |
| **RBD52G-5HacD2HnD-TC (hAP ac^2)** | Turns off all LEDs |
| **RBD53iG-5HacD2HnD (hAP ac^3)** | Turns off all LEDs |
| **RBD53G-5HacD2HnD-TC (Chateau series)** | Turns off all LEDs |
| **RBwsAP5Hac2nD (wsAP ac lite)** | Turns off all LEDs |
| **C52iG-5HaxD2HaxD-TC (hAP ax^2)** | Turns off all LEDs except Ethernet LEDs |
| **C53UiG+5HPaxD2HPaxD (hAP ax^3)** | Turns off all LEDs except Ethernet LEDs |
| **S53UG+5HaxD2HaxD-TC (Chateau ax series)** | Turns off all LEDs except Ethernet LEDs |

### Wireless systems

| RouterBoard | LED description |
| :-- | :-- |
| **CME22-2n-BG77 (CME Gateway)** | Turns off all LEDs |
| **CubeG-5ac60ay (Cube 60Pro ac); CubeG-5ac60ay-SA (CubeSA 60Pro ac)** | Turns off all LEDs |
| **CubeG-5ac60ad (Cube 60G ac)** | Turns off all LEDs |
| **RB912R-2nD-LTm (ltAP mini / ltAP mini LTE kit)** | Turns off all LEDs |
| **RB912UAG-6HPnD (BaseBox 6)** | Turns off all LEDs |
| **RBD23UGS-5HPacD2HnD (NetMetal ac^2)** | Turns off all LEDs |
| **L11UG-5HaxD; L11UG-5HaxD-NB (NetBox 5 ax)** | Turns off all LEDs |
| **L22UGS-5HaxD2HaxD-15S (mANTBox ax 15s)** | Turns off all LEDs |
| **L23UGSR-5HaxD2HaxD; L23UGSR-5HaxD2HaxD-NM (NetMetal ax)** | Turns off all LEDs |
| **RBLDF-2nD (LDF 2); RBLDF-5nD (LDF 5); RBLHGR** | Turns off all LEDs |
| **RBLDFG-5acD (LDF 5 ac)** | Turns off all LEDs except Ethernet LED |
| **RBLHG2nD (LHG 2); RBLHG2nD-XL (LHG XL 2)** | Turns off all LEDs |
| **RBLHG5nD (LHG 5); RBLHG5HPnD (LHG HP5); RBLHG5HPnD-XL (LHG XL HP5)** | Turns off all LEDs |
| **RBLHGG-5acD (LHG 5 ac); RBLHGG-5acD-XL (LHG XL 5 ac); RBLHGG-5HPacD2HPnD (LHG XL 52 ac); RBSXTsqG-5acD (SXTsq 5 ac)** | Turns off all LEDs except Ethernet LED |
| **RBLHGG-60ad (Wireless Wire Dish)** | Turns off all LEDs |
| **LHGGM&EG18-EA (LHG LTE18 kit); ATLGM&EG18-EA (ATL LTE18 kit)** | Turns off all LEDs |
| **RBLtAP-2HnD (LtAP)** | Turns off all LEDs except Ethernet LEDs |
| **RBSXTsq-60ad (SXTsq Lite60); RBCube-60ad (Cube Lite60)** | Turns off all LEDs |
| **RBwAPG-60ad (Wireless Wire)** | Turns off all LEDs |
| **RBwAPGR-5HacD2HnD (wAP ac)** | Turns off all LEDs except Ethernet LED |

All LED properties and values are described in the CLI reference: [`/system/leds`](./docs/cli-reference/system/leds/) and [`/system/leds/settings`](./docs/cli-reference/system/leds/settings/).
