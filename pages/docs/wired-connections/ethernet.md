# Ethernet

> MikroTik RouterOS supports diverse Ethernet interfaces from 10Mbps to 400Gbps, including copper and fiber options with combo interfaces. It enables control over link speed, duplex mode, auto-negotiation, and SFP/QSFP...

# Ethernet

MikroTik RouterOS supports various types of Ethernet interfaces - ranging from 10Mbps to 10Gbps Ethernet over copper twisted pair, 1Gbps, 10Gbps, 25Gbps SFP/SFP+/SFP28 interfaces and 40Gbps, 100Gbps, 200Gbps, 400Gbps QSFP+/QSFP28/QSFP56/QSFP56-DD interfaces. Certain RouterBoard devices are equipped with a combo interface that simultaneously contains two interface types (for example, Ethernet over twisted pair and an SFP/SFP+ interface), allowing selection of the most suitable option or creation of a physical link failover. RouterOS controls Ethernet properties such as link speed, auto-negotiation and duplex mode, shows transceiver diagnostic information and a wide range of Ethernet statistics.

:::info
For MikroTik SFP and QSFP interfaces and their compatibility, see [MikroTik wired interface compatibility](./docs/wired-connections/mikrotik-wired-interface-compatibility.md).
:::

## Auto-negotiation and forced link mode

Auto-negotiation lets the two ends of a link agree on a link mode: the speed and the duplex mode, and on some links also flow control and forward error correction (FEC). The `advertise` property lists the link modes that an interface offers. With `auto-negotiation=no` (forced mode), the interface uses only the link mode set in `speed`, and the other end must use the same link mode.

How the two ends agree depends on the interface and on the cable or module:

- **Ethernet over twisted pair (RJ45):** both ends exchange the link modes they advertise and use the fastest mode that both support.
- **Direct attach copper (DAC) cables at 25 Gbit/s and faster on CRS8xx switches:** the ports use IEEE 802.3 Clause 73 auto-negotiation. Both ends exchange the link modes and FEC modes they advertise, use the fastest link mode that both advertise, and then tune the link with link training. The two ends do not need the same fastest mode. With `fec-mode=auto`, they also agree on the FEC mode. These ports negotiate only link modes of 25 Gbit/s and faster: for a 10 Gbit/s link, use forced mode on both ends (see [Forced mode](./docs/wired-connections/ethernet/#forced-mode)).
- **Other SFP and QSFP links, and optical modules:** the two ends exchange no advertised link modes. Each end tries its fastest advertised link mode, so the link comes up only when both ends have the same fastest advertised mode.

On a CRS8xx DAC link, negotiation and link training take a few seconds, longer for link modes with 50 Gbit/s per lane, such as `200G-baseCR4`. When no link follows, the port starts auto-negotiation again by itself.

### Auto-negotiation examples

A CRS804 port connects to the 200 Gbit/s network adapter of a server with a 200G DAC. The adapter advertises all its link modes up to `200G-baseCR4`. To run the link at 100 Gbit/s, advertise only slower modes on the switch port:

```routeros
/interface/ethernet
set qsfp56-dd-1-1 advertise=25G-baseCR,100G-baseCR4
```

The link comes up in `100G-baseCR4`, the fastest mode that both ends advertise. `/interface/ethernet/monitor qsfp56-dd-1-1` shows `auto-negotiation: done`, `rate: 100Gbps` and `fec: fec91`.

On an SFP28 interface of a switch without Clause 73 auto-negotiation, device A advertises `10G-baseCR` and `25G-baseCR`, and device B advertises only `10G-baseCR`. The link does not come up: device A tries 25 Gbit/s, device B only 10 Gbit/s. Give both ends the same fastest advertised mode, for example `25G-baseCR` on device B too, or only `10G-baseCR` on device A.

### Advertise

With auto-negotiation enabled, the `advertise` property sets the link modes that the interface offers. With auto-negotiation disabled, the `speed` property sets the one link mode that the interface uses. Each link mode includes the duplex mode, as the following table shows.

| Link Modes (for advertise and speed properties) | Description |
| :-- | :-- |
| 10M-baseT-half | 10M twisted-pair half-duplex |
| 10M-baseT-full | 10M twisted-pair full-duplex |
| 100M-baseT-half | 100M twisted-pair half-duplex |
| 100M-baseT-full | 100M twisted-pair full-duplex |
| 100M-baseFX-full | 100M optical-fiber |
| 1G-baseT-half | 1G twisted-pair half-duplex |
| 1G-baseT-full | 1G twisted-pair full-duplex |
| 1G-baseX | 1G optical-fiber |
| 2.5G-baseT | 2.5G twisted-pair full-duplex |
| 2.5G-baseX | 2.5G optical-fiber |
| 5G-baseT | 5G twisted-pair full-duplex |
| 10G-baseT | 10G twisted-pair full-duplex |
| 10G-baseSR-LR | 10G optical-fiber |
| 10G-baseCR | 10G twinaxial-copper |
| 40G-baseSR4-LR4 | 4x10G optical-fiber |
| 40G-baseCR4 | 4x10G twinaxial-copper |
| 25G-baseSR-LR | 25G optical-fiber |
| 25G-baseCR | 25G twinaxial-copper |
| 50G-baseSR2-LR2 | 2x25G optical-fiber |
| 50G-baseCR2 | 2x25G twinaxial-copper |
| 100G-baseSR4-LR4 | 4x25G optical-fiber |
| 100G-baseCR4 | 4x25G twinaxial-copper |
| 50G-baseSR-LR | 50G optical-fiber |
| 50G-baseCR | 50G twinaxial-copper |
| 100G-baseSR2-LR2 | 2x50G optical-fiber |
| 100G-baseCR2 | 2x50G twinaxial-copper |
| 200G-baseSR4-LR4 | 4x50G optical-fiber |
| 200G-baseCR4 | 4x50G twinaxial-copper |
| 400G-baseSR8-LR8 | 8x50G optical-fiber |
| 400G-baseCR8 | 8x50G twinaxial-copper |

:::info
**Link Mode Naming Scheme**

**Transmission Rates**: The first number followed by 'M' or 'G' (for example, 10M, 100M, 1G) represents the data transmission rates in megabits or gigabits per second.

**Interface Types**: The symbols after "base" indicate the interface types:

- **T**: Stands for twisted pair cabling, followed by the duplex mode (either half or full).
- **SR-LR**: Stands for "short-range" and "long-range" optical modules, including other variants such as LRM, ER and ZR. These link modes should be used with optical modules.
- **CR**: Stands for twin-axial copper and is used with direct attach cable (DAC). For 1Gbps DAC, the appropriate link mode is 1G-baseX.
- **FX:** Stands for Fast Ethernet over Fiber optic cable. This also includes LX - long-wavelength standard.

**Number of Lines**:

- **SR2-LR2/CR2**: means two lines.
- **SR4-LR4/CR4**: means four lines.
- **SR8-LR8/CR8:** means eight lines.

:::

Before you set `advertise` by hand, check which link modes the interface supports with `/interface/ethernet/monitor`: `supported` lists the link modes of the interface, and `sfp-supported` the link modes of the module. `advertising` shows the link modes that RouterOS sets automatically: the link modes that both the interface and the module support.

```ros
[admin@MikroTik] > /interface/ethernet/monitor qsfp28-1-1
                      name: qsfp28-1-1
                 supported: 10M-baseT-half,10M-baseT-full,100M-baseT-half,100M-baseT-full,1G-baseT-half,1G-baseT-full,
                            1G-baseX,2.5G-baseT,2.5G-baseX,5G-baseT,10G-baseT,10G-baseSR-LR,10G-baseCR,40G-baseSR4-LR4,
                            40G-baseCR4,25G-baseSR-LR,25G-baseCR,50G-baseSR2-LR2,50G-baseCR2,100G-baseSR4-LR4,100G-baseCR4
             sfp-supported: 10G-baseSR-LR,25G-baseSR-LR,100G-baseSR4-LR4
               advertising: 10G-baseSR-LR,25G-baseSR-LR,100G-baseSR4-LR4
... 
```

One application where manually set advertise settings could be used is for all sub-interfaces under QSFP. The overall configuration process starts with the topmost enabled port. If the chosen mode is valid and supported, it will be applied. If that particular link mode requires multiple lanes, the advertise and speed configuration of the next interface is ignored, but the interface should remain **enabled**. The next available free lane or port follows a similar process.

```ros
/interface/ethernet
set [ find default-name=qsfp28-1-1 ] advertise=50G-baseCR2
set [ find default-name=qsfp28-1-3 ] advertise=25G-baseCR
set [ find default-name=qsfp28-1-4 ] advertise=25G-baseCR
```

:::warning
Multiple-channel link modes (`50G-baseCR2`, `50G-baseSR2-LR2`) cannot be configured on a single-channel interface (SFP28/SFP56).

IEEE 802.3az Energy Efficient Ethernet (EEE) is disabled on all MikroTik products, and there is no setting to enable it.
:::

### Ethernet LED behavior

#### Green LED (Link/Speed)

- On (solid) – max rate

#### Yellow/Amber LED (Activity/Speed)

- On (solid) - link established.  
- Off – No link.  
- Blinking – Data is being transmitted.

### Forced mode

With `auto-negotiation=no`, the interface uses only the link mode set in `speed` and the FEC mode set in `fec-mode`. Set the same link mode and FEC mode on both ends. Use forced mode when the two ends cannot negotiate a link mode, for example for a 10 Gbit/s DAC link on a CRS8xx switch port, or when the automatic configuration fails because of the cable or module.

Do not force the link mode on one end only. In the following example, `ether2` is forced to 100 Mbit/s full duplex, and the other end of the cable, `ether3`, still uses auto-negotiation:

```ros
/interface/ethernet/set ether2 auto-negotiation=no speed=100M-baseT-full
```

The link comes up at 100 Mbit/s, but `ether3` runs in half duplex (`full-duplex: no`):

```ros
[admin@MikroTik] > /interface/ethernet/monitor ether3 once
                      name: ether3
                    status: link-ok
          auto-negotiation: done
                      rate: 100Mbps
               full-duplex: no
           tx-flow-control: no
           rx-flow-control: no
                 supported: 10M-baseT-half
                            10M-baseT-full
                            100M-baseT-half
                            100M-baseT-full
                            1G-baseT-half
                            1G-baseT-full
               advertising: 10M-baseT-half
                            10M-baseT-full
                            100M-baseT-half
                            100M-baseT-full
                            1G-baseT-half
                            1G-baseT-full
  link-partner-advertising: 100M-baseT-half
```

Set the same link mode on both ends, or keep auto-negotiation on both ends and limit the speed with `advertise`, for example `advertise=100M-baseT-full`. Gigabit and NBASE-T twisted-pair links are not supported with auto-negotiation disabled.

When a warning like this appears in the log after a DAC cable or optical module is connected:

```ros
10:20:47 interface,warning sfp-sfpplus1 module auto-initialization failed, try forced-mode
```

This may indicate that the connected cable or module has a corrupted or bad EEPROM checksum, which causes the automatic connection configuration to fail.

In such cases, setting the link mode manually can help to establish a working link. Examples of forced port settings:

- For DAC cables and connection speeds of 1G/10G/25G.

```ros
/interface/ethernet
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=1G-baseX
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=10G-baseCR
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=25G-baseCR
```

:::info
Choose a link mode that the DAC cable supports, see the cable specification.
:::

- For optical modules and connection speeds of 1G/10G/25G.

```ros
/interface/ethernet
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=1G-baseX
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=10G-baseSR-LR
set [ find default-name=sfp-sfpplus1 ] auto-negotiation=no speed=25G-baseSR-LR
```

:::warning
Choose a link mode that the optical module supports, see the module specification.

Modules with a bad EEPROM checksum show no EEPROM information in the Ethernet monitor, so their DDM values are not shown either.
:::

### FEC

FEC (Forward Error Correction) is a digital signal processing method that improves the bit error rate of SFP28, QSFP+, and QSFP28 links by adding information (parity bits) to the data at the transmitter side. The receiver side then uses this information to detect and correct errors that may have been introduced during transmission.

To ensure a successful link, use the same `fec-mode` on both ends of the link. The default, `auto`, disables FEC, except where the two ends negotiate the FEC mode: on DAC links at 25 Gbit/s and faster on CRS8xx switches (see [Auto-negotiation and forced link mode](./docs/wired-connections/ethernet/#auto-negotiation-and-forced-link-mode)). It can be changed to `fec74` (also known as FC-FEC) or `fec91` (also known as RS-FEC). For more information on FEC mode options, see `fec-mode` in the [`/interface/ethernet` CLI reference](./docs/cli-reference/interface/ethernet/). The following table shows link modes and supported FEC modes:

| Link Modes (for advertise and speed properties) | Supported FEC modes |
| :-- | :-- |
| 40G-baseSR4-LR4 | fec74 |
| 40G-baseCR4 | fec74 |
| 25G-baseSR-LR | fec74, fec91\* |
| 25G-baseCR | fec74, fec91\* |
| 50G-baseSR2-LR2 | fec74, fec91 |
| 50G-baseCR2 | fec74, fec91 |
| 100G-baseSR4-LR4 | fec91 |
| 100G-baseCR4 | fec91 |
| 50G-baseSR-LR | fec91 (required) |
| 50G-baseCR | fec91 (required) |
| 100G-baseSR2-LR2 | fec91 (required) |
| 100G-baseCR2 | fec91 (required) |
| 200G-baseSR4-LR4 | fec91 (required) |
| 200G-baseCR4 | fec91 (required) |
| 400G-baseSR8-LR8 | fec91 (required) |
| 400G-baseCR8 | fec91 (required) |

:::warning
The CCR2004-1G-2XS-PCIe does not support `fec91` on SFP28 interfaces.
:::

## Monitor

To see the current link rate and other Ethernet properties, or detailed diagnostic information for transceivers, use the `/interface/ethernet/monitor` command. The information differs between interface types (for example, Ethernet over twisted pair or an SFP interface) and between transceivers (for example, SFP and QSFP).

For the meaning of each value, see the [`/interface/ethernet/monitor` CLI reference](./docs/cli-reference/interface/ethernet/monitor/).

Example output of an Ethernet status:

```ros
[admin@MikroTik] > /interface/ethernet/monitor ether2 once
                      name: ether2
                    status: link-ok
          auto-negotiation: done
                      rate: 1Gbps
               full-duplex: yes
           tx-flow-control: no
           rx-flow-control: no
                 supported: 10M-baseT-half
                            10M-baseT-full
                            100M-baseT-half
                            100M-baseT-full
                            1G-baseT-half
                            1G-baseT-full
               advertising: 10M-baseT-half
                            10M-baseT-full
                            100M-baseT-half
                            100M-baseT-full
                            1G-baseT-half
                            1G-baseT-full
  link-partner-advertising: 10M-baseT-half
                            10M-baseT-full
                            100M-baseT-half
                            100M-baseT-full
                            1G-baseT-half
                            1G-baseT-full
```

Example output of an SFP status:

```ros
[admin@MikroTik] > /interface/ethernet/monitor sfp3
                      name: sfp3
                    status: link-ok
          auto-negotiation: done
                       rate: 1Gbps
                full-duplex: yes
            tx-flow-control: no
           rx-flow-control: no
                 supported: 10M-baseT-half,10M-baseT-full,100M-baseT-half,100M-baseT-full,1G-baseT-half,1G-baseT-full,1G-baseX
             sfp-supported: 1G-baseX
               advertising: 1G-baseX
  link-partner-advertising: 
        sfp-module-present: yes
               sfp-rx-loss: no
              sfp-tx-fault: no
                  sfp-type: SFP/SFP+/SFP28/SFP56
        sfp-connector-type: LC
       sfp-link-length-om1: 500m
       sfp-link-length-om2: 550m
           sfp-vendor-name: Mikrotik
    sfp-vendor-part-number: S-85DLC05D
         sfp-vendor-serial: SG85M31401687
    sfp-manufacturing-date: 13-04-24
            sfp-wavelength: 850nm
           sfp-temperature: 33C
        sfp-supply-voltage: 3.237V
       sfp-tx-bias-current: 2mA
              sfp-tx-power: -5.792dBm
              sfp-rx-power: -5.22dBm
           eeprom-checksum: good
                    eeprom: 0000: 03 04 07 00 00 00 01 00  00 00 00 03 0d 00 00 00  ........ ........
                            0010: 37 32 00 00 4d 69 6b 72  6f 74 69 6b 20 20 20 20  72..Mikr otik    
                            0020: 20 20 20 20 00 00 00 00  53 2d 38 35 44 4c 43 30      .... S-85DLC0
                            0030: 35 44 20 20 20 20 20 20  00 00 00 00 03 52 00 50  5D       .....R.P
                            0040: 00 1a 00 00 53 47 38 35  4d 33 31 34 30 31 36 38  ....SG85 M3140168
                            0050: 37 20 20 20 31 33 30 34  32 34 20 20 68 b0 01 f3  7   1304 24  h...
                            0060: 00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  ........ ........
                            *
                            0080: 64 00 d2 ff 5a 00 d7 ff  8c a0 75 30 88 b8 79 18  d...Z... ..u0..y.
                            0090: 75 30 00 fa 61 a8 01 f4  1f 07 03 1a 18 a5 03 e7  u0..a... ........
                            00a0: 31 2e 00 13 27 12 00 27  00 00 00 00 00 00 00 00  1...'..' ........
                            00b0: 00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  ........ ........
                            00c0: 00 00 00 00 3f 80 00 00  00 00 00 00 01 00 00 00  ....?... ........
                            00d0: 01 00 00 00 01 00 00 00  01 00 00 00 00 00 00 23  ........ .......#
                            00e0: 21 7c 7e 72 05 27 0a 4b  0b be 00 00 00 00 00 94  !|~r.'.K ........
                            00f0: 00 00 00 00 00 00 00 00  20 21 2a ff ff ff ff 00  ........  !*.....

```

## Detect cable problems

A cable test can detect problems or measure the approximate cable length if the cable is unplugged on the other end and there is, therefore, "no-link". RouterOS will show:

- which cable pair is damaged
- the distance to the problem
- how exactly the cable is broken - short-circuited or open-circuited

This also works when the other end is unplugged: then the total cable length is shown.

Here is an example output:

```ros
[admin@CCR] > interface ethernet cable-test ether2 
name: ether2 
status: no-link 
cable-pairs: open:4,open:4,open:4,open:4
```

In this example, the cable is not shorted but “open” at 4 meters distance; all cable pairs are equally faulty at the same distance from the switch chip.

`cable-test` is implemented on the following devices:

| Devices |  |  |
| :-- | :-- | :-- |
| CCR1xxx series | RB952Ui-5ac2nD | RBLHGG-5acD |
| CRS1xx series | RB962UiGS-5HacT2HnT | RB5009 series (eth1) |
| CRS2xx series | RB1100AHx2 | C52iG-5HaxD2HaxD |
| OmniTIK series | RB1100x4 | C53UiG+5HPaxD2HPaxD |
| RB450G series | RBD52G-5HacD2HnD | S53UG+5HaxD2HaxD series |
| RB951 series | RBD53G-5HacD2HnD series | H53UiG-5HaxQ2HaxQ |
| RB2011 series | RBcAPGi-5acD2nD |  |
| RB4011 series | RBmAPL-2nD |  |
| RB750Gr2 | RBmAP2nD |  |
| RB750UPr2 | RBwsAP-5Hac2nD |  |
| RB751U-2HnD | RB3011UiAS-RM |  |
| RB850Gx2 | RBMetal 2SHPn |  |
| RB931-2nD | RBDynaDishG-5HacD |  |
| RB941-2nD | RBLDFG-5acD |  |

:::warning
`cable-test` is not supported on combo ports.
:::

## Stats

The `/interface/ethernet/print stats` command shows a wide range of Ethernet statistics. The list of statistics differs between devices because of different Ethernet drivers. Most of the Ethernet statistics can be remotely monitored using [SNMP](./docs/diagnostics-monitoring-and-troubleshooting/snmp.md) and MIKROTIK-MIB.

The counters are described in the read-only arguments of the [`/interface/ethernet` CLI reference](./docs/cli-reference/interface/ethernet/).

For example, the output of Ethernet stats on the hAP ac2 device:

```ros
[admin@MikroTik] > /interface/ethernet/print stats
                      name:           ether1 ether2         ether3        ether4 ether5
            driver-rx-byte:  182 334 805 898      0  5 836 927 820    24 895 692      0
          driver-rx-packet:    4 449 562 546      0  4 320 155 362       259 449      0
            driver-tx-byte:   15 881 099 971      0 70 502 669 211    60 498 056     53
          driver-tx-packet:       52 724 428      0     54 231 229       106 498      1
                  rx-bytes:  178 663 398 808      0  5 983 590 739 1 358 140 795      0
              rx-too-short:                0      0              0             0      0
                     rx-64:       12 749 144      0        362 459       125 917      0
                 rx-65-127:        9 612 406      0     20 366 513       292 189      0
                rx-128-255:        6 259 883      0      1 672 588       261 013      0
                rx-256-511:        2 950 578      0        211 380       278 147      0
               rx-512-1023:        3 992 258      0        185 666       163 241      0
              rx-1024-1518:      119 034 611      0      2 796 559       696 254      0
               rx-1519-max:                0      0              0             0      0
               rx-too-long:                0      0              0             0      0
              rx-broadcast:       12 025 189      0      1 006 377        64 178      0
                  rx-pause:                0      0              0             0      0
              rx-multicast:        4 687 869      0         36 188       220 136      0
              rx-fcs-error:                0      0              0             0      0
            rx-align-error:                0      0              0             0      0
               rx-fragment:                0      0              0             0      0
               rx-overflow:                0      0              0             0      0
                  tx-bytes:   16 098 535 973      0 72 066 425 886   225 001 772      0
                     tx-64:        1 063 375      0        924 855        37 877      0
                 tx-65-127:       26 924 514      0      2 442 200       959 209      0
                tx-128-255:       14 588 113      0        924 746       295 961      0
                tx-256-511:        1 323 733      0      1 036 515        33 252      0
               tx-512-1023:        1 287 464      0      2 281 554         3 625      0
              tx-1024-1518:        7 537 154      0     48 212 304        64 659      0
               tx-1519-max:                0      0              0             0      0
               tx-too-long:                0      0              0             0      0
              tx-broadcast:              590      0        145 800       823 038      0
                  tx-pause:                0      0              0             0      0
              tx-multicast:                0      0      1 039 243        41 716      0
               tx-underrun:                0      0              0             0      0
              tx-collision:                0      0              0             0      0
    tx-excessive-collision:                0      0              0             0      0
     tx-multiple-collision:                0      0              0             0      0
       tx-single-collision:                0      0              0             0      0
     tx-excessive-deferred:                0      0              0             0      0
               tx-deferred:                0      0              0             0      0
         tx-late-collision:                0      0              0             0      0
```

For all parameters, see the [`/interface/ethernet` CLI reference](./docs/cli-reference/interface/ethernet/).
