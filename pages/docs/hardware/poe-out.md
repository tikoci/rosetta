# PoE

> PoE (Power over Ethernet) on MikroTik devices: supported standards and power classes, configuring and monitoring PoE out (PSE) and PoE in (PD) ports in RouterOS and SwOS, logging, warnings, examples and troubleshooting.

# PoE

## Summary

This page explains PoE (Power over Ethernet) on MikroTik devices: powering other devices with **PoE out** ports (the device acts as PSE, Power Sourcing Equipment) and, on some models, being powered with a **PoE in** port (the device acts as PD, Powered Device). MikroTik devices utilize an RJ45 mode B pinout for power delivery, with PoE supplied through pins 4 and 5 (+) and pins 7 and 8 (-).

## MikroTik supported PoE standards

MikroTik devices can support some or all of the following PoE standards - both for powering other devices (PoE out, the device acts as PSE) and, on some models, for being powered themselves (PoE in, the device acts as PD):

- **Passive PoE up to 30 V** - PoE without negotiation between the PSE (Power Sourcing Equipment) and the PD (Powered Device). A PoE out port delivers the same voltage that is supplied to the PSE itself. Applies to devices that support input voltage up to 30 V. (for example, [hEX PoE lite](https://mikrotik.com/product/RB750UPr2), [RB3011UiAS-RM](https://mikrotik.com/product/RB3011UiAS-RM), [RB2011iL-IN](https://mikrotik.com/product/RB2011iL-IN).)

- **Passive PoE up to 57 V** - Works the same as low-voltage (up to 30 V) passive PoE, but can also deliver or accept higher voltage over the PoE ports. For PoE out, the output voltage depends on the power source connected to the PSE. It can also power af/at compatible PDs that accept power over pairs 4,5 (+) and 7,8 (-) and do not require PoE negotiation. (for example, [cAP ac](https://mikrotik.com/product/cap_ac), [hAP ac](https://mikrotik.com/product/RB962UiGS-5HacT2HnT), [wsAP ac lite](https://mikrotik.com/product/wsap_ac_lite).)

- **IEEE Standards 802.3af/at** - Also known as PoE (802.3af, Type 1) and PoE+ (802.3at, Type 2), these IEEE standards ensure compatibility between vendors. PSEs that support these standards can power both Type 1 and Type 2 PDs, and PDs that support them can be powered from any compliant PSE. (for example, [CRS112-8P-4S-IN](https://mikrotik.com/product/crs112_8p_4s_in), [CRS328-24P-4S+RM](https://mikrotik.com/product/crs328_24p_4s_rm), [CRS354-48P-4S+2Q+RM](https://mikrotik.com/product/crs354_48p_4s_2q_rm).)

- **IEEE Standards 802.3bt** - The 802.3bt standard, also known as PoE++, extends the earlier PoE standards and introduces "Type 3" (Classes 5-6) and "Type 4" (Classes 7-8). This standard uses all four pairs of wires in a Gigabit Ethernet cable to deliver power, hence the name 4PPoE/802.3bt ("4-pair Power over Ethernet"). Depending on the model, 802.3bt is used for PoE out, PoE in, or both. (for example, [CRS320-8P-8B-4S+RM](https://mikrotik.com/product/crs320_8p_8b_4s_rm))

Every PoE out implementation supports overload and short-circuit detection.

### Power classes

The 802.3 PoE standards define power classes which describe the maximum power a PSE provides to a PD:

| Class | Standard | PSE output power | PD available power |
| :-- | :-- | :-- | :-- |
| 0-3 | 802.3af (Type 1) | 15.4 W | 12.95 W |
| 4 | 802.3at (Type 2) | 30 W | 25.5 W |
| 5 | 802.3bt (Type 3) | 45 W | 40 W |
| 6 | 802.3bt (Type 3) | 60 W | 51 W |
| 7 | 802.3bt (Type 4) | 75 W | 62 W |
| 8 | 802.3bt (Type 4) | 90 W | 71.3 W |

The class is used by the PSE and the PD to agree on how much power can be delivered: the PD signals its class, the PSE then allocates the corresponding power budget.

You can tell which passive PoE standard a device supports from its specification page: a **`Low voltage PoE-Out current limit`** entry under the "PoE-OUT" section means the device supports **Passive PoE up to 30 V**, and an additional **`High voltage PoE-Out current limit`** entry means it also supports **Passive PoE up to 57 V**. The supported IEEE standards are listed directly on the specification page as `PoE out` (for example, 802.3af/at or 802.3bt).

As described in the previous list, **Passive PoE up to 57 V** can also power 802.3af/at-compatible devices (PDs) that do not require PoE negotiation - for MikroTik PDs this works reliably. Third-party PDs, however, may classify themselves into a lower PoE class when no negotiation takes place and request less power than they could otherwise use - this can show up as reduced radio output power, disabled peripherals, and similar symptoms. Behavior varies between PDs.

## Configuration

PoE configuration is supported on all MikroTik devices with PoE interfaces. It can be edited from the RouterOS and SwOS interfaces.

### RouterOS

RouterOS configures and monitors PoE in WinBox, WebFig and the CLI, in the `/interface/ethernet/poe` menu:

- `print` shows the PoE settings of the ports.
- `monitor` shows the PoE status of a port: `poe-out-status`, voltage, current and power on PoE out ports, and negotiated power information on PoE in ports. `/interface/ethernet/poe/monitor [find]` monitors all ports.
- `power-cycle` turns off PoE out power on a PoE out port for `duration` (0 to 1 minute, default 5 seconds), then turns it on again.
- `export` shows changed PoE settings in the `/interface ethernet poe` section.

### SwOS

SwOS interface provides basic PoE out configuration and monitoring options, see more details in the [SwOS manual](https://manual.mikrotik.com/docs/bridging-and-switching/swos/).

## Monitor PoE ports

`/interface/ethernet/poe/monitor` shows the PoE state of each port: the port type (`poe-out`, `poe-in` or `poe-in/poe-out`), the configured `poe-out` mode and `poe-voltage`, and the `poe-out-status`. While a port powers a PD, it also shows the voltage applied to the PD, the current (mA) and power the PD draws, and in `poe-out-power-pair` on which pairs the PSE delivers power: `a` - 1,2 (+) 3,6 (-); `b` - 4,5 (+) 7,8 (-); `bt` - all 4 pairs. With the power-cycle ping watchdog enabled, the monitor also shows whether the monitored host is reachable (`power-cycle-host-alive`) and the time after which the port is power-cycled (`power-cycle-after`). On a PSE without switchable voltage, such as a hAP ac³, the `poe-voltage` field is not shown.

### PoE out statuses

- **powered-on** - Power is applied to the port, and PoE out works as intended.
- **waiting-for-load** - The PSE attempts to detect whether power can be applied to the port. For powering, there should be resistance in the range from 3kΩ to 26.5kΩ.
- **short-circuit** - A short circuit is detected on the PoE out port; power is switched off, and only detection with low voltage takes place. This can also mean that PoE is not supported on the connected device.
- **overload** - The PoE out current limit is exceeded, and power is switched off on the port. For port limits, see each model's specifications.
- **voltage-too-low** - The PD cannot be powered with the voltage provided from the PSE (for example, Vmin =>30V, but only 24V is provided).
- **voltage-too-high** - The connected device is detected as a PoE in device, but the output voltage from the PSE is higher than the range supported by the PD.
- **current-too-low** - The PD draws less current (below 10 mA) than a PD should.
- **no-valid-PSU** - No valid power supply unit is detected: the PSE does not have a sufficient or power-capable power source to provide PoE out on the port, so power is not applied. See Power requirements for the supported source combinations.
- **lldp-power-off** - The board is powered with PoE in and the LLDP-approved power budget received from the upstream PSE is insufficient to power the board's own PoE out ports.
- **low-voltage-pd-detected** - The connected PD supports only low voltage and cannot be powered from this PSE with the selected voltage. Power is not applied, to avoid damage to the PD. Power the PD from a low voltage PSE, or switch the port to low voltage (`poe-voltage=low`) on PSEs with switchable voltage modes.
- **voltage-on-poe-in** - Voltage is detected on the PoE out port unexpectedly, which can occur in two cases:
  - **External power source** - another device is supplying power to the port (PoE in voltage).
  - **Internal fault** - the PoE out circuitry on the port may be damaged.
- **low-voltage-too-low** - The low input voltage on the PSE is too low to power the PD; power is not applied.
- **disabled** - All detection and power is turned off for this port (`poe-out=off`).
- **power-cycle** - The PSE controller is resetting the power, for example, during a PoE controller upgrade, when the power-cycle command runs, or when pings fail (power-cycle-ping). The log and the interface comment call this status `power_reset`.
- **controller-init** - PSE controller initialization.
- **controller-upgrade** - The PSE controller is being upgraded.
- **controller-error** - The PSE controller does not respond.

### PoE in ports

:::note
PoE in monitoring is available only on devices that support PoE in with LLDP. Older devices do not show PoE in ports in the monitor.
:::

When you monitor a **PoE in** port (`port-type: poe-in`), the monitor shows information about the power the device receives with PoE, for example, on boards that support 802.3bt PoE in:

```ros
/interface/ethernet/poe/monitor ether1
```

```text
              name: ether1
         port-type: poe-in
```

The monitor may also display a `power-limiting port` message. It means the PD (this device) is powered with limited power, because the power approved by LLDP negotiation is below the power requested by the PD.

### SNMP

PoE out values can also be monitored with SNMP. [SNMP](./docs/diagnostics-monitoring-and-troubleshooting/snmp.md) must be enabled on the PSE.

Available SNMP OIDs:

| OID | Value |
| :-- | :-- |
| 1.3.6.1.4.1.14988.1.1.15.1.1.1 | interface ID |
| 1.3.6.1.4.1.14988.1.1.15.1.1.2 | interface name |
| 1.3.6.1.4.1.14988.1.1.15.1.1.3 | PoE out status (same values as `poe-out-status` in the monitor) |
| 1.3.6.1.4.1.14988.1.1.15.1.1.4 | voltage in dV (decivolt) |
| 1.3.6.1.4.1.14988.1.1.15.1.1.5 | current in mA |
| 1.3.6.1.4.1.14988.1.1.15.1.1.6 | power usage in dW (deciwatt) |

SNMP values can be also requested from RouterOS, for example, `snmp-walk` will print current mA from all available PoE out ports:

```ros
/tool/snmp-walk address=192.168.99.2 oid=1.3.6.1.4.1.14988.1.1.15.1.1.5
```

To get a very specific OID value, use the `snmp-get` tool (displays current mA on ether3 interface):

```ros
/tool/snmp-get address=192.168.99.2 oid=1.3.6.1.4.1.14988.1.1.15.1.1.5.3
```

## Logs and notifications

### Logs

PoE events are [logged](./docs/diagnostics-monitoring-and-troubleshooting/log.md) by default. PoE out state changes use the `poe-out` topic, PoE in events (for example, LLDP power negotiation on boards that are powered with PoE) use the `poe-in` topic. Important events (for example, overload, short-circuit or a power reset) are logged with the "warning" topic, informational state changes with the "info" topic. The log names the statuses with underscores, for example:

```text
 2026-12-17 20:28:23 poe-out,info ether2 detected poe-out status: powered_on
 2026-12-18 15:34:27 poe-out,warning ether20 detected poe-out status: power_reset
```

To avoid unnecessary logging when a PD is not powered because of current-too-low, RouterOS filters such events and adds one log entry per 512 current-too-low events.

The `poe-out` and `poe-in` topics follow the standard [logging](./docs/diagnostics-monitoring-and-troubleshooting/log.md) mechanism - they can be excluded, filtered by severity or sent to a separate log target like any other topic.

Detailed LLDP power negotiation messages use the "debug" topic, for example:

```text
06:56:50 poe-out,debug ether4 LLDP TLV 25.0W request denied : hw-limit
```

Possible LLDP power request denial reasons:

| Reason | Description |
| :-- | :-- |
| **budget** | Requested power exceeds the total PSE budget. |
| **hw-limit** | Requested power is more than hardware supports (PSU affects this). |
| **low-voltage** | LLDP request made to a low-voltage port. |
| **off** | The port is shut down. |
| **class-limit** | LLDP requires more than the class can provide. |
| **cmd-failed** | RouterOS could not make a request to the controller. |

### GUI/CLI warnings

Important PoE related problems are shown as warnings: in the interface list in WinBox and WebFig (under Interfaces), as comments in the CLI printout (for example, `;;; poe-out status: power_reset` in `/interface/ethernet/poe/print`), as the port status in the monitor, and in the logs.

PoE out statuses that trigger a warning:

| Status | Description |
| :-- | :-- |
| **overload** | The PoE out current limit is exceeded. |
| **short-circuit** | Short-circuit detected on the port. |
| **current-too-low** | The connected PD draws less current than it should. |
| **voltage-on-poe-in** | Unexpected voltage detected on the port (for example, another device is supplying power to it). |
| **power-cycle** | PoE out was turned off and on again, for example with `power-cycle` or the power-cycle ping. The comment and the log show it as `power_reset`. |

## PoE out

### How to choose your PoE PSE

This table helps you choose the PSE device that suits your needs.

<WideTable>

| Device name | Software | PoE out port count | PoE type | Power input | Low voltage PoE out current limit, A | High voltage PoE out current limit, A | Max total output power, W |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| **OmniTIK 5 PoE** | RouterOS | 4 | Passive | PoE in only (11-30 V) | 1 |  | 60 |
| **RB260GSP** | SwOS | 4 | Passive | DC jack / PoE in (11-30 V) | 1 |  | 60 |
| **hEX PoE lite / PowerBox** | RouterOS | 4 | Passive | DC jack / PoE in (8-30 V) | 1 | - | 60 |
| **OmniTIK 5 PoE ac** | RouterOS | 4 | Passive, af/at | PoE in only (12-57 V) | 1 | 0.45 | 102 |
| **hEX PoE / PowerBox Pro** | RouterOS | 4 | Passive, af/at | DC jack / PoE in (12-57 V) | 1 | 0.45 | 102 |
| **RB5009UPr+S+** | RouterOS | 8 | Passive, af/at | DC jack / 2-pin / PoE in (24-57 V) | 0.9 | 0.44 | 130 |
| **netPower Lite 8P** | SwOS | 8 | Passive, af/at | 3× 2-pin terminal (24-57 V) | 1 | 0.64 | 120 |
| **CRS112-8P-4S-IN** | RouterOS | 8 | Passive, af/at | 2× DC jack (18-28 V / 48-57 V) | 1 | 0.45 | 150 |
| **CRS418-8P-8G-2S+RM** | RouterOS | 8 | Passive, af/at | AC (2 PSU slots) | 1.1 | 0.56 | 150 |
| **CSS610-8P-2S+IN** | SwOS | 8 | Passive, af/at | AC &amp; DC 48-57 V | 1 | 0.625 | 140 |
| **CRS320-8P-8B-4S+RM** | RouterOS / SwOS | 16 | Passive, af/at, bt | AC (2 PSU slots) | - | 0.56 (af/at) / 1.67 (bt) | 963 |
| **netPower 16P** | RouterOS / SwOS | 16 | Passive, af/at | 2× DC jack (18-30 V / 48-57 V) | 1.1 | 0.6 | 160 |
| **CRS328-24P-4S+RM** | RouterOS / SwOS | 24 | Passive, af/at | AC | 1 | 0.45 | 450 |
| **CRS354-48P-4S+2Q+RM** | RouterOS / SwOS | 48 | Passive, af/at | AC | 1 | 0.57 | 700 |

</WideTable>

:::tip
When powering other devices with PoE out, use a minimum input voltage of 18V.
:::

### Settings

#### Global settings

Some MikroTik PoE out devices have global PoE settings in `/interface/ethernet/poe/settings`; on other devices, such as the CRS328-24P-4S+ and the hAP ac³, the menu does not exist. Depending on the device, the menu holds:

- The maximum power in watts that can be drawn from each power source (PSU, DC jack or 2-pin terminal; default 96 W), and the maximum power of the PoE injector that powers the device (`poe-in-max-power`).
- `ether1-poe-in-long-cable`, which disables strict input current monitoring when the device is powered with PoE in through a long cable.
- Read-only power limits: the power the board reserves for itself, the board's maximum power consumption without PoE out, the total PoE out budget, and the PoE out limit per power source. On devices where the PSU power determines the budget, PoE budget = PSU power − routerboard power.
- The PoE controller (ATtiny) firmware version.

:::warning
`ether1-poe-in-long-cable` is a potentially dangerous setting: use it with caution. It can also affect PoE out behavior on a PSE that is powered with a DC connector.
:::

#### Port settings

PoE out is configured per port in `/interface/ethernet/poe`, and each port is controlled independently:

- `poe-out` - The PoE out mode: `auto-on` (default), `forced-on` or `off`, see PoE out modes. PSEs with 802.3bt PoE out have two more states: `forced-on-a` (as `forced-on`, but power on pair A) and `forced-on-bt` (power on all 4 pairs, available only from the CLI). Short-circuit and overload protection is always on, whatever the mode.
- `poe-priority` - The importance of the port, from 0 (highest) to 99 (lowest), default 10. When the total PoE out limit is reached, the port with the lowest priority is powered off first. With equal priorities, the port with the smaller port number has a higher priority. Every 6 seconds, ports that were turned off because of their priority are checked again.
- `poe-voltage` - `auto` (default), `low` or `high`: switches between the two output voltages on PSEs with switchable voltage modes ([CRS112-8P-4S-IN](https://mikrotik.com/product/crs112_8p_4s_in), [CRS328-24P-4S+RM](https://mikrotik.com/product/crs328_24p_4s_rm), [netPower 16P](https://mikrotik.com/product/netpower_16p), [CRS354-48P-4S+2Q+RM](https://mikrotik.com/product/crs354_48p_4s_2q_rm)). Other PSEs do not have this setting.

LLDP power negotiation between a PSE and a PD is configured with the [Neighbor Discovery](./docs/cli-reference/ip/neighbor/discovery-settings/) `lldp-poe-power` property; the ports have no `poe-lldp-enabled` property.

#### Power-cycle settings

RouterOS can monitor a PD with ping and power-cycle its PoE out port when the host does not respond. The power-cycle ping watchdog is enabled per port in `/interface/ethernet/poe`:

- `power-cycle-ping-enabled` - Enables the watchdog (default `no`). The port is power-cycled if the host does not respond to ICMP or MAC-Telnet packets.
- `power-cycle-ping-address` - The IPv4, IPv6 or MAC address to monitor. With an IP address, the PSE needs an active route to the PD. With a MAC address, the PSE sends MAC-Telnet ping requests only from that Ethernet interface. With [bridge VLAN filtering](./docs/bridging-and-switching.md#bridge-vlan-filtering) or other [VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching.md), monitor the PD by its IP address.
- `power-cycle-ping-timeout` - When the host does not respond for longer than this time (0 to 1 hour, default 5 seconds), PoE out on the port is switched off for 5 seconds.
- `power-cycle-interval` - Power-cycles the port periodically (switches the power off for 5 seconds and then on again) at this interval. Default `none`. Not related to the ping watchdog.

With the watchdog enabled, the monitor also shows the status of the monitored host and the time until the next power cycle.

### LEDs

Most devices indicate the PoE out state with one LED per port - the same LED can light up in different colors:

| LED | PoE out state |
| :-- | :-- |
| Red | **Powered-on** - red regardless of voltage on models without voltage selection; on models with voltage selection and on 802.3bt models, the PD is powered with high voltage (802.3af/at) |
| Green | **Powered-on**, PD uses low voltage (models with selectable voltage output) |
| Purple | **Powered-on**, PD is powered with all 4 pairs (802.3bt) |
| Blinking (any color) | **Short-circuit** or **overload** |

#### Model-specific LED behavior

- [CRS112-8P-4S-IN](https://mikrotik.com/product/crs112_8p_4s_in), [netPower 16P](https://mikrotik.com/product/netpower_16p) - All PoE LEDs flashing: wrong voltage PSU plugged into one of the ports.

### How it works

#### PoE out modes

- **auto-on** - the board checks the resistance on the connected port and applies power only if it is in the range from 3kΩ to 26.5kΩ:
  - when power is applied, the PSE continuously checks for overload and short circuit;
  - if the cable is unplugged, the port returns to the detection state and remains off until a suitable PD is detected again.
- **forced-on** - resistance detection is disabled and power is applied even without a cable attached:
  - power is applied on the pairs depending on the configured `poe-out` state (`forced-on`, `forced-on-a` or `forced-on-bt`);
  - the PSE still continuously checks for overload and short circuit;
  - after the cable is unplugged, power remains enabled on the port.
- **off** - PoE out on the port is turned off, no detection takes place, and the interface behaves like a simple Ethernet port.

#### PoE out limits

The following PoE out characteristics differ between PSE models - check the specification page of the device:

- **Port limit** - PoE out ports are limited by the maximum current which is supported at a particular voltage. The maximum current usually differs for low voltage devices (up to 30 V) and for high voltage devices.
- **Total limit** - the PSE also has a total PoE out current limitation, which cannot be exceeded even if the individual port limit allows it. The total limit scope differs between models: on boards where the limit is per port group (for example, per 8-port section), power priorities also apply within that port group.
- **Polarity** - most MikroTik PSEs use the same PoE out pin polarity, [Mode B](https://en.wikipedia.org/wiki/Power_over_Ethernet#Pinouts) - 4,5 (+) and 7,8 (-). PSEs with 802.3bt capable ports use both polarities: 1,2 (+) and 3,6 (-) as Mode A, and 4,5 (+) and 7,8 (-) as Mode B.

#### Safety

PSE has the following safety features:

- **Compatibility detection** - in auto-on mode, the resistance on the port is checked first and power is applied only if it is within the allowed range of 3kΩ to 26.5kΩ. Non-standard PDs that are outside of this range are not powered.
- **Overload protection** - while a PoE out port is powered on, it is constantly checked for overload. If an overload is detected, PoE out is turned off on the port to avoid damage to the PD or PSE, and powered on again after a few seconds to check if the situation has changed.
- **Short circuit detection** - while power is applied on a PoE out port, the PSE continuously checks for a short circuit. If it is detected, power is turned off on that port to avoid additional damage to the PD and PSE, and the port continues to be checked until the fault is gone.

#### Model-specific features

Some PSEs have independent 8-port sections. On such devices PoE out works independently of RouterOS: you can reboot or upgrade RouterOS and the powered devices will not lose power. An exception is a PoE controller firmware upgrade, during which the power is interrupted - such upgrades are always mentioned in the RouterOS changelog.

The way the PoE budget is defined also differs between models: on some devices the budget limit is set for the whole board, on others it is set per 8-port section. In the same way, PoE out priorities work within the scope of the budget: on boards with a per-section budget, priorities are applied per section, on boards with a board-wide budget, they are applied globally.

## PoE in

MikroTik devices can also be powered over Ethernet themselves, acting as a PD (Powered Device). PoE in ports are managed in the same `/interface/ethernet/poe` menu and can be identified by `port-type: poe-in` in the monitor output.

### Configuration

PoE in related options are a part of the global settings, for example:

- **poe-in-max-power** - informs the device about the maximum power of the PoE injector (for example, 802.3bt) powering it, so the PoE out budget can be calculated correctly;
- **ether1-poe-in-long-cable** - disables strict input/output current monitoring when the device is powered over a long cable.

### Power requirements

When powering a device with PoE in, the power source must match the device input. Check the specification page of the device for the supported PoE in voltage range and standards:

- The PSU or PoE injector output voltage must be within the device input voltage range (for example, 8-30 V or 12-57 V on passive PoE models). Too low a voltage can prevent the device from starting or cause restarts under load, and too high a voltage can damage the device.
- The power source must deliver enough power for the device itself and, if the device powers other equipment, for the PoE out budget as well - see PoE out limits and the global settings for how the budget is calculated.
- Passive PoE in on MikroTik devices uses Mode B polarity (pins 4,5 (+) and 7,8 (-)), except devices with 802.3bt PoE in, which accept power over all four pairs.
- Powering devices that support PoE out and 802.3bt (PoE++) PoE in with an 802.3af/at PSE or a passive 2-pair injector is not considered a valid power source: PoE out will not work and the monitor shows the `no-valid-PSU` status on the PoE out ports. Use an 802.3bt PSE or a 4-pair passive injector instead.

When the device itself is powered with PoE and LLDP power negotiation is used (see [Neighbor Discovery](./docs/cli-reference/ip/neighbor/discovery-settings/) `lldp-poe-power`), the device communicates its requested power to the upstream PSE, which approves power accordingly. If the approved power is below the requested power, the monitor displays the `power-limiting port` message (see PoE in ports) and some PoE out ports may not be powered.

## Examples

### PoE out

#### Power non-standard PDs (forced-on)

PDs that do not present the required resistance (3kΩ to 26.5kΩ) are not powered in `auto-on` mode. Power them with `forced-on` instead:

```ros
/interface/ethernet/poe/set ether5 poe-out=forced-on
```

On PSEs with 802.3bt, `forced-on-a` and `forced-on-bt` power the PD over pair A or all four pairs (`forced-on-bt` from the CLI only). Other PSEs refuse these values. To save power and improve safety, disable PoE out on unused ports with `poe-out=off`.

#### Port priorities

PoE out priorities define which ports lose power first when the total PoE out limit is reached. The priority of *0* is the highest, *99* is the lowest:

```ros
/interface/ethernet/poe/set ether2 poe-priority=10
/interface/ethernet/poe/set ether3 poe-priority=13
/interface/ethernet/poe/set ether4 poe-priority=11
/interface/ethernet/poe/set ether5 poe-priority=14
```

If the total limit is exceeded, the port with the lowest priority is disabled first (ether5, then ether3). Disabled ports are re-checked every few seconds and powered up again in the reverse order once the budget allows it.

When several ports have the same priority, the port with the lowest port number is favored: with equal priorities on all ports, ether5 is disabled first, then ether4, then ether3.

#### Scheduled power-cycle

Periodically power-cycle a PoE out port with `power-cycle-interval`, for example, to reboot the connected device once a day:

```ros
/interface/ethernet/poe/set ether5 power-cycle-interval=1d
```

To power-cycle a port once, run `/interface/ethernet/poe/power-cycle ether5`. During the power cycle, the monitor shows the status `power-cycle`.

#### Power-cycle watchdog (power-cycle-ping)

Monitor the connected PD and power-cycle the port when the host does not respond:

```ros
/interface/ethernet/poe/set ether1 power-cycle-ping-enabled=yes \
    power-cycle-ping-address=192.168.99.10 power-cycle-ping-timeout=30s
```

The PD on ether1 is monitored with ICMP pings. If the host at 192.168.99.10 does not respond for more than 30 seconds, PoE out on the port is switched off for 5 seconds.

#### Monitor PoE out

Monitor a port of a CRS328-24P-4S+ that powers a PD:

```ros
/interface/ethernet/poe/monitor ether2 once
```

```text
                name: ether2    
           port-type: poe-out   
             poe-out: auto-on   
         poe-voltage: auto      
      poe-out-status: powered-on
     poe-out-voltage: 52.3V     
     poe-out-current: 118mA     
       poe-out-power: 6.1W      
  poe-out-power-pair: b         
```

#### Check the power limits

Review the PoE out budget and the read-only power limits of the device with the global settings:

```ros
/interface/ethernet/poe/settings/print
```

```text
               jack-max-power: 96W
               2pin-max-power: 150W
   routerboard-max-self-power: 20W
  routerboard-max-total-power: 30W
          poe-out-limit-power: 240W
       jack-poe-out-max-power: 66W
       2pin-poe-out-max-power: 120W
```

In this example, the board itself reserves 20 W and the total budget for PoE out is 240 W, 66 W of which is available when powered through the DC jack, or 120 W when powered through the 2-pin terminal.

### PoE in

When the device itself is powered with a PoE injector (for example, 802.3bt), declare the power of the injector with the `poe-in-max-power` global setting so the PoE out budget is calculated correctly:

```ros
/interface/ethernet/poe/settings/set poe-in-max-power=144
```

## Troubleshooting

If a PD does not power up or restarts unexpectedly when powered with PoE out, work through this checklist:

1. **Check the port status first.** Run `/interface/ethernet/poe/monitor` on the port - the value of `poe-out-status` usually points directly at the problem, for example `overload`, `short-circuit`, `voltage-too-low` or `no-valid-PSU`. See the full list of PoE out statuses.
2. **Check the logs.** PoE state changes are recorded with the `poe-out` topic, see Logs.
3. **Try a different cable.** Use a short, good-quality patch cable directly at the PSE to rule out cabling problems.
4. **Check the power supply of the PSE.** Review the limits with `/interface/ethernet/poe/settings/print`:
   - The PSU must cover the power consumption of the PSE itself, all powered PDs, and about 10% of headroom.
   - Too low an input voltage can cause the `voltage-too-low` status on the PDs (for example, with a long DC cable or an oversized load on the PSU).
   - On boards with 802.3bt PoE in, make sure the device is powered from a valid power source, otherwise the `no-valid-PSU` status occurs and PoE out stays off - see Power requirements.
5. **Check PD compatibility against its datasheet:**
   - Check the specifications of the PSE and the PD together: a passive PoE in device (for example, with input up to 30 V) cannot be powered from a higher voltage source. On passive PSEs the PoE out voltage matches the PSE input voltage, so a PSE powered with a 48 V PSU also outputs 48 V on its PoE out ports - use a low voltage PSU or a PSE with selectable voltage output for low voltage PDs.
   - The PD supported input voltage must match the PSE output voltage.
   - Pin polarity differences (Mode A or reversed) between the PSE and the PD.
6. **Try `forced-on`** for non-standard PDs, after verifying that the PD supports the PSE voltage and polarity (see Power non-standard PDs).
7. **Update RouterOS.** PoE functionality receives regular fixes and updates, make sure you are running the latest [RouterOS version](https://mikrotik.com/download).
8. **Isolate the PD.** Power it from a matching passive PoE injector. If it works from the injector but not from the PSE port, the problem is the port or its configuration.

If none of these steps solve the issue, collect the monitor output and logs, generate a [supout.rif file](./docs/cli-reference/system/sup-output/), and contact MikroTik support.
