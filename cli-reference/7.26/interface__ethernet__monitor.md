# monitor

> Shows the link status of Ethernet interfaces and, for SFP and QSFP interfaces, the module information and diagnostics. See Monitor.

-----------

## interface/ethernet/monitor 
**Type:** Command

Shows the link status of Ethernet interfaces and, for SFP and QSFP interfaces, the module information and diagnostics. See [Monitor](./docs/wired-connections/ethernet.md#monitor).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface.</ArgTableRow>
<ArgTableRow arg="status" typ="enum (unknown | link-ok | no-link | initializing | auto-init-failed)">
Current link status of the interface.
- `link-ok` - The interface is connected to the network.
- `no-link` - The interface is not connected to the network.
- `unknown` - The connection is not recognized, when the card does not report its connection status.
</ArgTableRow>
<ArgTableRow arg="auto-negotiation" typ="enum (incomplete | done | no-negotiation | failed | restarted | disabled | not-supported) { incomplete:0, done:1, no-negotiation:2, failed:3, restarted:4, disabled:5, not-supported:6 }">
Current auto-negotiation status.
- `disabled` - Negotiation is disabled.
- `done` - Negotiation is completed.
- `failed` - Negotiation failed.
- `incomplete` - Negotiation is not completed yet.
</ArgTableRow>
<ArgTableRow arg="rate" typ="enum (unknown | 10Mbps | 100Mbps | 1Gbps | 2.5Gbps | 5Gbps | 10Gbps | 25Gbps | 40Gbps | 50Gbps | 100Gbps | 200Gbps | 400Gbps) { unknown:0, 10Mbps:1, 100Mbps:2, 1Gbps:3, 2.5Gbps:4, 5Gbps:5, 10Gbps:6, 25Gbps:7, 40Gbps:8, 50Gbps:9, 100Gbps:10, 200Gbps:11, 400Gbps:12 }">Actual data rate of the connection.</ArgTableRow>
<ArgTableRow arg="full-duplex" typ="bool">Whether data is transmitted in both directions at the same time.</ArgTableRow>
<ArgTableRow arg="tx-flow-control" typ="bool">Whether TX flow control is used.</ArgTableRow>
<ArgTableRow arg="rx-flow-control" typ="bool">Whether RX flow control is used.</ArgTableRow>
<ArgTableRow arg="fec" typ="enum (off | fec74 | fec91) { off:0, fec74:2, fec91:3 }">Current FEC mode.</ArgTableRow>
<ArgTableRow arg="supported" typ="multi { array-id }">Link modes that the interface hardware supports.</ArgTableRow>
<ArgTableRow arg="sfp-supported" typ="multi { array-id }">Link modes that the module supports. Only on some devices.</ArgTableRow>
<ArgTableRow arg="advertising" typ="multi { array-id }">Link modes that the interface advertises. They apply only when auto-negotiation is enabled.</ArgTableRow>
<ArgTableRow arg="link-partner-advertising" typ="multi { array-id }">Link modes that the link partner advertises. They apply only when auto-negotiation is enabled.</ArgTableRow>
<ArgTableRow arg="default-cable-setting" typ="enum (short | standard) { short:0, standard:1 }">
Default cable length setting. Only for NS DP83815/6 network cards.
- `short` - Supports short cables.
- `standard` - Supports standard cables.
</ArgTableRow>
<ArgTableRow arg="combo-state" typ="enum (copper | sfp) { copper:1, sfp:2 }">The port of a combo interface in use.</ArgTableRow>
<ArgTableRow arg="sfp-module-present" typ="bool">Whether a module is in the cage.</ArgTableRow>
<ArgTableRow arg="sfp-rx-loss" typ="bool">Whether the receiver signal is lost.</ArgTableRow>
<ArgTableRow arg="sfp-tx-fault" typ="bool">Whether the module transmitter is in a fault state.</ArgTableRow>
<ArgTableRow arg="sfp-type" typ="enum (unknown | SFP/SFP+/SFP28/SFP56 | DWDM-SFP/SFP+ | QSFP | QSFP+ | QSFP28/QSFP56 | QSFPDD | QSFP-CMIS)">Type of the module.</ArgTableRow>
<ArgTableRow arg="sfp-cmis-revision" typ="composite { major: num
, minor: num
 }">CMIS revision number of the module.</ArgTableRow>
<ArgTableRow arg="sfp-cmis-module-state" typ="enum (low-power | power-up | ready | power-down | fault)">Module state that a CMIS module reports.</ArgTableRow>
<ArgTableRow arg="sfp-connector-type" typ="enum (unknown | SC | LC | optical-pigtail | multifiber-parallel-optic-1x12 | multifiber-parallel-optic-1x16 | copper-pigtail | no-separable-connector | RJ45)">Connector type of the module.</ArgTableRow>
<ArgTableRow arg="sfp-encoding" typ="enum (unspecified | 8B/10B | 4B/5B | nrz | manchester | sonet | 64B/66B | 256B/257B | pam4)">Line encoding that the module reports in its EEPROM.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-sm" typ="num">Link length that the module supports on single-mode fiber, in kilometers.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-om1" typ="num">Link length that the module supports on 62.5/125 µm multi-mode fiber (OM1), in meters.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-om2" typ="num">Link length that the module supports on 50/125 µm multi-mode fiber (OM2), in meters.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-om3" typ="num">Link length that the module supports on multi-mode fiber (OM3), in meters.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-om4" typ="num">Link length that the module supports on multi-mode fiber (OM4), in meters.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-om5" typ="num">Link length that the module supports on multi-mode fiber (OM5), in meters.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-cable-assembly" typ="num">Length of the cable assembly that the module reports.</ArgTableRow>
<ArgTableRow arg="sfp-link-length-copper-active-om4" typ="num">Length of the copper or active cable, or the supported link length over OM4 fiber, as reported by the module. For example, `1m` for a direct attach cable of 1 meter.</ArgTableRow>
<ArgTableRow arg="sfp-vendor-name" typ="string">Manufacturer of the module.</ArgTableRow>
<ArgTableRow arg="sfp-vendor-part-number" typ="string">Part number of the module.</ArgTableRow>
<ArgTableRow arg="sfp-vendor-revision" typ="string">Revision number of the module.</ArgTableRow>
<ArgTableRow arg="sfp-vendor-serial" typ="string">Serial number of the module.</ArgTableRow>
<ArgTableRow arg="sfp-manufacturing-date" typ="string">Manufacturing date of the module.</ArgTableRow>
<ArgTableRow arg="sfp-power-class" typ="num">Power class of the module.</ArgTableRow>
<ArgTableRow arg="sfp-max-power" typ="num">Maximum power consumption of the module, in watts.</ArgTableRow>
<ArgTableRow arg="sfp-wavelength" typ="num">Wavelength of the optical signal that the module transmits, in nanometers.</ArgTableRow>
<ArgTableRow arg="sfp-dwdm-channel-spacing" typ="num"></ArgTableRow>
<ArgTableRow arg="sfp-temperature" typ="num">Temperature of the module, in degrees Celsius.</ArgTableRow>
<ArgTableRow arg="sfp-supply-voltage" typ="num">Supply voltage of the module, in volts.</ArgTableRow>
<ArgTableRow arg="sfp-tx-bias-current" typ="num">TX bias current of the module, in milliamperes.</ArgTableRow>
<ArgTableRow arg="sfp-tx-power" typ="num">Optical power that the module transmits, in dBm.</ArgTableRow>
<ArgTableRow arg="sfp-rx-power" typ="num">Optical power that the module receives, in dBm.</ArgTableRow>
<ArgTableRow arg="sfp-mac" typ="macAddr"></ArgTableRow>
<ArgTableRow arg="phy-regs" typ="multi { array-id, method: string
 }"></ArgTableRow>
<ArgTableRow arg="eeprom-checksum" typ="enum (bad | good)">Whether the EEPROM checksum of the module is correct. A module with a bad checksum shows no EEPROM information, so its DDM values are not shown either.</ArgTableRow>
<ArgTableRow arg="eeprom" typ="string">Raw EEPROM content of the module.</ArgTableRow>
</ArgTable>
