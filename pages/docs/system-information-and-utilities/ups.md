# UPS

> UPS monitor feature for APC UPS units supports serial/USB connections, enabling graceful power outage handling with hibernate and safe reboot capabilities. It monitors battery status, runs tests, logs power changes,...

# UPS

## Summary

**Sub-menu:** `/system/ups`
**Standards:**  `APC Smart Protocol`

The UPS monitor feature works with APC UPS units that support “smart” signalling over serial RS232 or a USB connection. The UPS monitor service is not included in the default set of packages, so it needs to be downloaded and installed manually with the ups.npk package. This feature enables the network administrator to monitor the UPS and set the router to ‘gracefully’ handle any power outage with no corruption or damage to the router. The basic purpose of this feature is to ensure that the router will come back online after an extended power failure. To do this, the router will monitor the UPS and set itself to hibernate mode when the utility power is down and the UPS battery has less than 10% of its battery power left. The router will then continue to monitor the UPS (while in hibernate mode) and then restart itself when the utility power returns. If the UPS battery is drained and the router loses all power, the router will power back to full operation when the ‘utility’ power returns.

The UPS monitor feature on the MikroTik RouterOS supports:

- hibernate and safe reboot on power and battery failure
- UPS battery test and run time calibration test
- monitoring of all "smart" mode status information supported by UPS
- logging of power changes

## Connecting the UPS unit

A UPS can be connected to the router either with a serial RS232 cable or with a USB cable.

### USB connection

USB units are addressed through a HID port. The port name is `usbhidX`, for example `usbhid1`:

```ros
/system/ups/add port=usbhid1 name=ups disabled=no
```

The USB port shown in `/port/print` as `usb1` is not a valid port for a USB UPS. Using it results in a failure:

```text
[admin@MikroTik] > /system/ups/add port=usb1 name=ups
failure: port is inactive
```

### Serial connection

A serial APC UPS (BackUPS Pro or SmartUPS) requires a special serial cable. If no cable came with the UPS, one can be ordered from APC or made as shown. Use the following diagram:

| Router Side (DB9f) | Signal | Direction | UPS Side (DB9m) |
| --: | :-- | :-- | --: |
| 2 | Receive | IN | 2 |
| 3 | Send | OUT | 1 |
| 5 | Ground |  | 4 |
| 7 | CTS | IN | 6 |

If using a RouterBOARD device, make sure to set your "RouterBOOT setup key" to *Delete* instead of the default *Any key*. This is to avoid accidental opening of the setup menu if the UPS unit sends some data to the serial port during RouterBOARD startup. This can be done in the RouterBOOT options during boot time or via the RouterBoard Settings in Winbox:

```text
Select key which will enter setup on boot:
 * 1 - any key
   2 - <Delete> key only
your choice:

```

## General Properties

| Property | Description |
| :-- | :-- |
| **alarm-setting** (*delayed \| immediate \| low-battery \| none*; Default: **immediate**) | UPS sound alarm setting:delayed - alarm is delayedimmediate - alarm sounds immediately when the UPS switches to batterylow-battery - alarm only when the battery is lownone - no alarm |
| **check-capabilities** (*yes \| no*; Default: **yes**) | Whether to check UPS capabilities before reading information. Disabling it can help with compatibility issues. |
| **min-runtime** (*time*; Default: **never**) | Minimum run time remaining. After a utility failure the router monitors the runtime-left value and hibernates when it reaches this value:never - hibernate when the UPS signals "battery low", which means the battery is below 10%0s - keep running as long as the battery supplies sufficient voltage |
| **name** (*string*) | Name of the UPS entry. |
| **offline-time** (*time*; Default: **0s**) | How long to run on battery before hibernating:0s - hibernate according to the min-runtime setting, that is, wait until the UPS reports battery power below 10% |
| **port** (*string*) | Communication port of the router. Use `usbhidX` for a USB-connected UPS, or a serial port for RS232. |

## Read-only properties

| Property | Description |
| :-- | :-- |
| **load** (*percent*) | The UPS's output load as a percentage of full rated load in Watts. The typical accuracy of this measurement is ±3% of the maximum of 105% |
| **manufacture-date** (*string*) | UPS's date of manufacture in the format "mm/dd/yy" (month, day, year). |
| **model** (*string*) | A string of less than 32 ASCII characters consisting of the UPS model name (the words on the front of the UPS itself). |
| **nominal-battery-voltage** (*integer*) | UPS's nominal battery voltage rating (this is not the UPS's actual battery voltage). |
| **offline-after** (*time*) | When the router goes offline. |
| **on-line** (*yes \| no*) | Whether the UPS is currently receiving utility power. |
| **serial** (*string*) | A string of at least 8 characters directly representing the UPS's serial number as set at the factory. Newer SmartUPS models have 12-character serial numbers. |
| **version** (*string*) | UPS version consists of three fields: SKU number, firmware revision, country code. The country code may be one of the following:I - 220/230/240 VacD - 115/120 VacA - 100 VacM - 208 VacJ - 200 Vac |

:::info
**Note:** In order to enable UPS monitor, the serial port should be available.
:::

### Example

To enable the UPS monitor for port serial1:

```ros
[admin@MikroTik] /system/ups> add port=serial1 disabled=no
[admin@MikroTik] /system/ups> print
Flags: X - disabled, I - invalid
 0    name="ups" port=serial1 offline-time=5m min-runtime=5m
      alarm-setting=immediate model="SMART-UPS 1000" version="60.11.I"
      serial="QS0030311640" manufacture-date="07/18/00"
      nominal-battery-voltage=24V
[admin@MikroTik] /system/ups>

```

## Runtime Calibration

**Command:**  `/system/ups/rtc/<id>`

Starts a runtime calibration. The UPS runs on battery until less than 25% of its capacity remains, and the runtime value it reports is recalibrated from the measurement.

:::info
**Note:** The calibration starts only if the battery is fully charged.
:::

## Self Test

**Command:**  `/system/ups/self-test <id>`

Starts a battery self test. During the test the UPS runs on its battery while utility power remains connected.

| Argument | Description |
| :-- | :-- |
| **hid-test-type** (*quick \| deep \| abort*) | Type of test to run. quick - short battery testdeep - full battery testabort - stop a running test |

```ros
/system/ups/self-test ups hid-test-type=quick
```

The result is reported by the `hid-self-test` property in `/system/ups/monitor`, which changes from `no-test-initiated` to `done-and-passed` when the test completes.

## Beep

**Command:**  `/system/ups/beep <id>`

Makes the UPS sound its beeper.

```ros
/system/ups/beep ups
```

## Monitoring

**Command:**  `/system/ups/monitor <id>`

| Property | Description |
| :-- | :-- |
| **battery-charge** () | the UPS's remaining battery capacity as a percent of the fully charged condition |
| **battery-voltage** () | the UPS's present battery voltage. The typical accuracy of this measurement is ±5% of the maximum value (depending on the UPS's nominal battery voltage) |
| **frequency** () | when operating on-line, the UPS's internal operating frequency is synchronized to the line within variations of 3 Hz of the nominal 50 or 60 Hz. The typical accuracy of this measurement is ±1% of the full scale value of 63 Hz |
| **hid-self-test** (*string*) | only shown when the UPS reports this status |
| **line-voltage** () | the in-line utility power voltage |
| **load** () | the UPS's output load as a percentage of full rated load in Watts. The typical accuracy of this measurement is ±3% of the maximum of 105% |
| **low-battery** (*yes \| no*) | only shown when the UPS reports this status |
| **on-battery** (*yes \| no*) | Whether the UPS battery is supplying power |
| **on-line** (*yes \| no*) | whether power is being provided by the external utility (power company) |
| **output-voltage** () | the UPS's output voltage |
| **overload** (*yes \| no*) | only shown when the UPS reports this status |
| **replace-battery** (*yes \| no*) | only shown when the UPS reports this status |
| **rtc-running** (*yes \| no*) | only shown when the UPS reports this status |
| **runtime-left** (*time*) | the UPS's estimated remaining run time in minutes. You can query the UPS when it is operating in the on-line, bypass, or on-battery modes of operation. The UPS's remaining run time reply is based on available battery capacity and output load |
| **smart-boost** (*yes \| no*) | only shown when the UPS reports this status |
| **smart-trim** (*yes \| no*) | only shown when the UPS reports this status |
| **temperature** () | |
| **transfer-cause** (*string*) | the reason for the most recent transfer to on-battery operation (only shown when the unit is on-battery) |

### Example

When running on utility power:

```ros
[admin@MikroTik] /system/ups> monitor 0
          on-line: yes
       on-battery: no
      rtc-running: no
     runtime-left: 20m
   battery-charge: 100%
  battery-voltage: 27V
     line-voltage: 226V
   output-voltage: 226V
             load: 45%
      temperature: 39C
        frequency: 50Hz
  replace-battery: no
      smart-boost: no
       smart-trim: no
         overload: no
      low-battery: no

[admin@MikroTik] /system/ups>

```

When running on battery:

```ros
[admin@MikroTik] /system/ups> monitor 0
          on-line: no
       on-battery: yes
   transfer-cause: "Line voltage notch or spike"
      rtc-running: no
     runtime-left: 19m
    offline-after: 4m46s
   battery-charge: 94%
  battery-voltage: 24V
     line-voltage: 0V
   output-voltage: 228V
             load: 42%
      temperature: 39C
        frequency: 50Hz
  replace-battery: no
      smart-boost: no
       smart-trim: no
         overload: no
      low-battery: no

      [admin@MikroTik] /system/ups>

```

## SNMP

UPS state is exported over SNMP as UPS-MIB (`1.3.6.1.2.1.33`, defined in RFC 1628) when the `ups` package is installed and a UPS entry is configured. Enable the agent with `/snmp/set enabled=yes` and grant read access with `/snmp/community`.

Exported objects:

| OID | Object | Description |
| :-- | :-- | :-- |
| `.1.3.6.1.2.1.33.1.1.1.0` | upsIdentManufacturer | manufacturer, read from the UPS |
| `.1.3.6.1.2.1.33.1.1.2.0` | upsIdentModel | model and firmware string |
| `.1.3.6.1.2.1.33.1.1.3.0` | upsIdentUPSSoftwareVersion | UPS firmware version |
| `.1.3.6.1.2.1.33.1.2.1.0` | upsBatteryStatus | 2 - batteryNormal, 3 - batteryLow |
| `.1.3.6.1.2.1.33.1.2.2.0` | upsSecondsOnBattery | seconds since the last transfer to battery, 0 while on line |
| `.1.3.6.1.2.1.33.1.2.3.0` | upsEstimatedMinutesRemaining | estimated remaining runtime, minutes |
| `.1.3.6.1.2.1.33.1.2.4.0` | upsEstimatedChargeRemaining | remaining battery charge, percent |
| `.1.3.6.1.2.1.33.1.2.5.0` | upsBatteryVoltage | battery voltage, 0.1 V |
| `.1.3.6.1.2.1.33.1.3.2.0` | upsInputLineBads | number of times the input line was bad |
| `.1.3.6.1.2.1.33.1.3.3.1.3.x` | upsInputVoltage | input voltage, per input line |
| `.1.3.6.1.2.1.33.1.4.1.0` | upsOutputSource | 3 - normal, 5 - battery |
| `.1.3.6.1.2.1.33.1.4.3.0` | upsOutputNumLines | number of output lines |
| `.1.3.6.1.2.1.33.1.4.4.1.5.x` | upsOutputPercentLoad | output load, per line, percent |
| `.1.3.6.1.2.1.33.1.6.1.0` | upsAlarmsPresent | number of active alarms |

The full list of OIDs for a configured UPS, including the per-line table indexes, is shown by:

```ros
/system/ups/print oid
```

`upsOutputSource` tells an RFC 1628 client whether the UPS is running on utility power or on battery. NUT's `snmp-ups` driver with `mibs=ietf` takes the `OL`/`OB` status from this object, which is what NAS systems such as Synology and TrueNAS use.

### Example

```bash
snmpwalk -v2c -c public 192.0.2.1 1.3.6.1.2.1.33
```

```text
SNMPv2-SMI::mib-2.33.1.1.1.0 = STRING: "American Power Conversion"
SNMPv2-SMI::mib-2.33.1.1.2.0 = STRING: "Back-UPS RS 900G FW:879.L4 .I USB FW:L4"
SNMPv2-SMI::mib-2.33.1.2.1.0 = INTEGER: 2
SNMPv2-SMI::mib-2.33.1.2.2.0 = INTEGER: 0
SNMPv2-SMI::mib-2.33.1.2.3.0 = INTEGER: 24
SNMPv2-SMI::mib-2.33.1.2.4.0 = INTEGER: 100
SNMPv2-SMI::mib-2.33.1.2.5.0 = INTEGER: 272
SNMPv2-SMI::mib-2.33.1.4.1.0 = INTEGER: 3
```

:::info
**Note:** The configuration and control groups of RFC 1628 are not exported, and the alarm table is not populated, so `upsAlarmsPresent` always reports 0. Clients that use only the battery and output objects, such as NUT `snmp-ups`, are not affected.
:::

## Logging

AC power changes are logged to the `ups` topic, once per transition:

```text
ups,info USB UPS AC power off
ups,info USB UPS AC power on
```

A transfer to battery caused by a battery self test does not produce these messages, because utility power is still present during the test.
