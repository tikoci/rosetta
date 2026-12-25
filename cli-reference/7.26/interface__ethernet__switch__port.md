# port

> The ports of the switch chips. Which properties a port has depends on the switch chip model, see Switch chip features and Marvell Prestera switch chip features.

-----------

## interface/ethernet/switch/port 
**Syscap:** musicswitch
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="invalid"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ingress-customer-tpid-override" typ="num">Ingress customer TPID override allows accepting specific frames with a custom customer tag TPID. The default value is for the tag of 802.1Q frames.</ArgTableRow>
<ArgTableRow arg="egress-customer-tpid-override" typ="num">Egress customer TPID override allows custom identification for egress frames with a customer tag. The default value is for the tag of 802.1Q frames.</ArgTableRow>
<ArgTableRow arg="ingress-service-tpid-override" typ="num">Ingress service TPID override allows accepting specific frames with a custom service tag TPID. The default value is for the service tag of 802.1AD frames.</ArgTableRow>
<ArgTableRow arg="egress-service-tpid-override" typ="num">Egress service TPID override allows custom identification for egress frames with a service tag. The default value is for the service tag of 802.1AD frames.</ArgTableRow>
<ArgTableRow arg="drop-secure-static-mac-move" typ="bool">Prevents MAC relearning of static entries until UFDB timeout if the MAC is already learned on another port.</ArgTableRow>
<ArgTableRow arg="drop-dynamic-mac-move" typ="bool">Prevents MAC relearning until UFDB timeout if the MAC is already learned on another port.</ArgTableRow>
<ArgTableRow arg="learn-limit" typ="num">Enable or disable MAC address learning and set the MAC limit on the port. MAC learning limit is disabled by default.</ArgTableRow>
<ArgTableRow arg="allow-unicast-loopback" typ="bool">Unicast loopback on port. When enabled, it permits sending back when the source port and destination port are the same for known unicast packets.</ArgTableRow>
<ArgTableRow arg="allow-multicast-loopback" typ="bool">Multicast loopback on port. When enabled, it permits sending back when the source port and destination port are the same for registered multicast or broadcast packets.</ArgTableRow>
<ArgTableRow arg="action-on-static-station-move" typ="enum (forward | redirect-to-cpu | copy-to-cpu | drop) { forward:0, redirect-to-cpu:1, copy-to-cpu:2, drop:3 }">Action for packets when UFDB already contains a static entry with such a MAC but with a different port.</ArgTableRow>
<ArgTableRow arg="drop-when-ufdb-entry-src-drop" typ="bool">Enable or disable dropping packets when UFDB entry has action src-drop.</ArgTableRow>
<ArgTableRow arg="isolation-leakage-profile-override" typ="num">
Custom port profile for port isolation/leakage configurations.
- Port-level isolation profile 0. Uplink port - allows the port to communicate with all ports in the device.
- Port-level isolation profile 1. Isolated port - allows the port to communicate only with uplink ports.
- Port-level isolation profile 2 - 31. Community port - allows communication among the same community ports and uplink ports.
</ArgTableRow>
<ArgTableRow arg="vlan-type" typ="enum (edge-port | network-port) { edge-port:0, network-port:1 }">Port VLAN type specifies whether VLAN ID is used in UFDB learning. The network port learns VLAN ID in UFDB, edge port does not - VLAN 0. It can be observed only in IVL learning mode.</ArgTableRow>
<ArgTableRow arg="allow-fdb-based-vlan-translate" typ="bool">Enable or disable MAC-based VLAN translation on the port.</ArgTableRow>
<ArgTableRow arg="allow-mac-based-service-vlan-assignment-for" typ="enum (none | untagged-and-priority-tagged-frame-only | tagged-frame-only | all) { none:0, untagged-and-priority-tagged-frame-only:1, tagged-frame-only:2, all:3 }">Frame type for which MAC-based service VLAN translation applies.</ArgTableRow>
<ArgTableRow arg="allow-mac-based-customer-vlan-assignment-for" typ="enum (none | untagged-and-priority-tagged-frame-only | tagged-frame-only | all) { none:0, untagged-and-priority-tagged-frame-only:1, tagged-frame-only:2, all:3 }">Frame type for which MAC-based customer VLAN translation applies.</ArgTableRow>
<ArgTableRow arg="filter-untagged-frame" typ="bool">Whether to filter untagged frames on the port.</ArgTableRow>
<ArgTableRow arg="filter-priority-tagged-frame" typ="bool">Whether to filter tagged frames with priority on the port.</ArgTableRow>
<ArgTableRow arg="filter-tagged-frame" typ="bool">Whether to filter tagged frames on the port.</ArgTableRow>
<ArgTableRow arg="egress-vlan-tag-table-lookup-key" typ="enum (egress-vid | according-to-bridge-type) { egress-vid:0, according-to-bridge-type:1 }">
Egress VLAN table (VLAN Tagging) lookup:
- `egress-vid` - lookup VLAN ID is `CVID` when an Edge port is configured, `SVID` when a Network port.
- `according-to-bridge-type` - lookup VLAN ID is `CVID` when a customer VLAN bridge is configured, `SVID` when a service VLAN bridge.
</ArgTableRow>
<ArgTableRow arg="egress-vlan-mode" typ="enum (untagged | tagged | unmodified) { untagged:0, tagged:1, unmodified:2 }">Egress VLAN tagging action on the port.</ArgTableRow>
<ArgTableRow arg="ingress-mirror-to" typ="enum (none | mirror0 | mirror1) { none:0xffffffff, mirror0:0, mirror1:1 }">Analyzer port for port-based ingress mirroring.</ArgTableRow>
<ArgTableRow arg="ingress-mirroring-according-to-vlan" typ="bool"></ArgTableRow>
<ArgTableRow arg="egress-mirror-to" typ="enum (none | mirror0 | mirror1) { none:0xffffffff, mirror0:0, mirror1:1 }">Analyzer port for port-based egress mirroring.</ArgTableRow>
<ArgTableRow arg="qos-scheme-precedence" typ="multi { array-id, qos-type: enum (pcp-based | vlan-based | protocol-based | da-based | sa-based | dscp-based | ingress-acl-based) { pcp-based:0, vlan-based:1, protocol-based:2, da-based:3, sa-based:4, dscp-based:5, ingress-acl-based:6 }
 }">Specifies applied QoS assignment schemes on the ingress of the port.</ArgTableRow>
<ArgTableRow arg="default-customer-pcp" typ="num">Default customer PCP of the port.</ArgTableRow>
<ArgTableRow arg="default-service-pcp" typ="num">Default service PCP of the port.</ArgTableRow>
<ArgTableRow arg="pcp-propagation-for-initial-pcp" typ="bool">
Enables or disables PCP propagation for initial PCP assignment on ingress.
- If the port `vlan-type` is an Edge port, the service PCP is copied from the customer PCP.
- If the port `vlan-type` is a Network port, the customer PCP is copied from the service PCP.
</ArgTableRow>
<ArgTableRow arg="egress-pcp-propagation" typ="bool">Enables or disables egress PCP propagation. If the port `vlan-type` is an Edge port, the service PCP is copied from the customer PCP. If the port `vlan-type` is a Network port, the customer PCP is copied from the service PCP.</ArgTableRow>
<ArgTableRow arg="dscp-based-qos-dscp-to-dscp-mapping" typ="bool">Enables or disables DSCP to internal DSCP mapping on the port.</ArgTableRow>
<ArgTableRow arg="pcp-or-dscp-based-qos-change-dei" typ="bool">Enables or disables PCP or DSCP based DEI change on the port.</ArgTableRow>
<ArgTableRow arg="pcp-or-dscp-based-qos-change-pcp" typ="bool">Enables or disables PCP or DSCP based PCP change on the port.</ArgTableRow>
<ArgTableRow arg="pcp-or-dscp-based-qos-change-dscp" typ="bool">Enables or disables PCP or DSCP based DSCP change on the port.</ArgTableRow>
<ArgTableRow arg="pcp-based-qos-drop-precedence-mapping" typ="object { range-and-drop-precedence: composite { pcp-dei-range: range [ .. 15]
, drop-precedence: enum (green | yellow | red | drop)
 }
 }">The new value of drop precedence for the PCP/DEI to drop precedence (drop | green | red | yellow) mapping. Multiple mappings are allowed separated by a comma e.g. "0-7:yellow,8-15:red".</ArgTableRow>
<ArgTableRow arg="pcp-based-qos-dscp-mapping" typ="object { range-and-dscp: composite { pcp-dei-range: range [ .. 15]
, dscp: num [ .. 63]
 }
 }">The new value of DSCP for the PCP/DEI to DSCP mapping. Multiple mappings are allowed separated by a comma e.g. "0-7:25,8-15:50".</ArgTableRow>
<ArgTableRow arg="pcp-based-qos-dei-mapping" typ="object { range-and-dei: composite { pcp-dei-range: range [ .. 15]
, dei: num [ .. 1]
 }
 }">The new value of DEI for the PCP/DEI to DEI mapping. Multiple mappings are allowed separated by a comma e.g. "0-7:0,8-15:1".</ArgTableRow>
<ArgTableRow arg="pcp-based-qos-pcp-mapping" typ="object { range-and-pcp: composite { pcp-dei-range: range [ .. 15]
, pcp: num [ .. 7]
 }
 }">The new value of PCP for the PCP/DEI to PCP mapping. Multiple mappings are allowed separated by a comma e.g. "0-7:3,8-15:4".</ArgTableRow>
<ArgTableRow arg="pcp-based-qos-priority-mapping" typ="object { range-and-priority: composite { pcp-dei-range: range [ .. 15]
, priority: num [ .. 15]
 }
 }">The new value of internal priority for the PCP/DEI to priority mapping. Multiple mappings are allowed separated by a comma e.g. "0-7:5,8-15:15".</ArgTableRow>
<ArgTableRow arg="priority-to-queue" typ="object { priority-range-and-queue: composite { priority-range: range [ .. 15]
, queue: num [ .. 7]
 }
 }">Internal priority (0..15) mapping to queue (0..7) per port.</ArgTableRow>
<ArgTableRow arg="per-queue-scheduling" typ="object { scheduling-type-and-weight: composite { scheduling-type: enum (strict-priority | wrr-group0 | wrr-group1) { strict-priority:0, wrr-group0:1, wrr-group1:2 }
, weight: [ num [ .. 255]]
 }
 }">Set port to use either strict or weighted round robin policy for traffic shaping for each queue group.</ArgTableRow>
<ArgTableRow arg="custom-drop-counter-includes" typ="ubit (device-loopback, fdb-hash-violation, exceeded-port-learn-limitation, dynamic-station-move, static-station-move, ufdb-source-drop, host-source-drop, unknown-host, ingress-vlan-filtered)">Custom include to count dropped packets for switch port custom-drop-packet counter.</ArgTableRow>
<ArgTableRow arg="queue-custom-drop-counter0-includes" typ="ubit (red, yellow, green, queue0, queue1, queue2, queue3, queue4, queue5, queue6, queue7)">Custom include to count dropped packets for switch port tx-queue-custom0-drop-packet and bytes for tx-queue-custom0-drop-byte counter.</ArgTableRow>
<ArgTableRow arg="queue-custom-drop-counter1-includes" typ="ubit (red, yellow, green, queue0, queue1, queue2, queue3, queue4, queue5, queue6, queue7)">Custom include to count dropped packets for switch port tx-queue-custom1-drop-packet and bytes for tx-queue-custom1-drop-byte counter.</ArgTableRow>
<ArgTableRow arg="policy-drop-counter-includes" typ="ubit (ingress-policing, ingress-acl, egress-policing, egress-acl)">Custom include to count dropped packets for switch port policy-drop-packet counter.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the switch port.</ArgTableRow>
<ArgTableRow arg="ingress-customer-tpid" typ="num"></ArgTableRow>
<ArgTableRow arg="egress-customer-tpid" typ="num"></ArgTableRow>
<ArgTableRow arg="ingress-service-tpid" typ="num"></ArgTableRow>
<ArgTableRow arg="egress-service-tpid" typ="num"></ArgTableRow>
<ArgTableRow arg="learn" typ="bool"></ArgTableRow>
<ArgTableRow arg="isolation-leakage-profile" typ="num"></ArgTableRow>
<ArgTableRow arg="driver-rx-byte" typ="multi { counter: num
 }">Total count of bytes received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-rx-packet" typ="multi { counter: num
 }">Total count of packets received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-byte" typ="multi { counter: num
 }">Total count of bytes transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-packet" typ="multi { counter: num
 }">Total count of packets transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="rx-bytes" typ="multi { counter: num
 }">Total count of received bytes.</ArgTableRow>
<ArgTableRow arg="rx-packet" typ="multi { counter: num
 }">Total count of received packets.</ArgTableRow>
<ArgTableRow arg="rx-too-short" typ="multi { counter: num
 }">Total count of received frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="rx-64" typ="multi { counter: num
 }">Total count of received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="rx-65-127" typ="multi { counter: num
 }">Total count of received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-128-255" typ="multi { counter: num
 }">Total count of received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-256-511" typ="multi { counter: num
 }">Total count of received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-512-1023" typ="multi { counter: num
 }">Total count of received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1024-1518" typ="multi { counter: num
 }">Total count of received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1519-max" typ="multi { counter: num
 }">Total count of received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-too-long" typ="multi { counter: num
 }">Total count of received frames that were larger than the maximum frame size supported by the network device, see `max-l2mtu` in `/interface`.</ArgTableRow>
<ArgTableRow arg="rx-broadcast" typ="multi { counter: num
 }">Total count of received broadcast frames.</ArgTableRow>
<ArgTableRow arg="rx-pause" typ="multi { counter: num
 }">Total count of received pause frames.</ArgTableRow>
<ArgTableRow arg="rx-multicast" typ="multi { counter: num
 }">Total count of received multicast frames.</ArgTableRow>
<ArgTableRow arg="rx-fcs-error" typ="multi { counter: num
 }">Total count of received frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="rx-align-error" typ="multi { counter: num
 }">Total count of received align error events: frames whose bits are not aligned along octet boundaries.</ArgTableRow>
<ArgTableRow arg="rx-fragment" typ="multi { counter: num
 }">Total count of received fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="rx-overflow" typ="multi { counter: num
 }">Total count of received overflowed frames, which can be caused when device resources are insufficient to receive a frame.</ArgTableRow>
<ArgTableRow arg="rx-control" typ="multi { counter: num
 }">Total count of received control or pause frames.</ArgTableRow>
<ArgTableRow arg="rx-unknown-op" typ="multi { counter: num
 }">Total count of received frames with an unknown Ethernet protocol.</ArgTableRow>
<ArgTableRow arg="rx-length-error" typ="multi { counter: num
 }">Total count of received frames with a frame length error.</ArgTableRow>
<ArgTableRow arg="rx-code-error" typ="multi { counter: num
 }">Total count of received frames with a code error.</ArgTableRow>
<ArgTableRow arg="rx-carrier-error" typ="multi { counter: num
 }">Total count of received frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="rx-jabber" typ="multi { counter: num
 }">Total count of received jabber frames: frames transmitted longer than the maximum frame length.</ArgTableRow>
<ArgTableRow arg="rx-drop" typ="multi { counter: num
 }">Total count of received packets that were dropped.</ArgTableRow>
<ArgTableRow arg="rx-ip-header-checksum-error" typ="multi { counter: num
 }">Total count of received frames with an IP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-tcp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a TCP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-udp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a UDP header checksum error.</ArgTableRow>
<ArgTableRow arg="tx-bytes" typ="multi { counter: num
 }">Total count of transmitted bytes.</ArgTableRow>
<ArgTableRow arg="tx-packet" typ="multi { counter: num
 }">Total count of transmitted packets.</ArgTableRow>
<ArgTableRow arg="tx-too-short" typ="multi { counter: num
 }">Total count of transmitted frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="tx-64" typ="multi { counter: num
 }">Total count of transmitted 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-65-127" typ="multi { counter: num
 }">Total count of transmitted 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-128-255" typ="multi { counter: num
 }">Total count of transmitted 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-256-511" typ="multi { counter: num
 }">Total count of transmitted 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-512-1023" typ="multi { counter: num
 }">Total count of transmitted 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1519-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-too-long" typ="multi { counter: num
 }">Total count of transmitted frames that were larger than the maximum frame size.</ArgTableRow>
<ArgTableRow arg="tx-broadcast" typ="multi { counter: num
 }">Total count of transmitted broadcast frames.</ArgTableRow>
<ArgTableRow arg="tx-pause" typ="multi { counter: num
 }">Total count of transmitted pause frames.</ArgTableRow>
<ArgTableRow arg="tx-multicast" typ="multi { counter: num
 }">Total count of transmitted multicast frames.</ArgTableRow>
<ArgTableRow arg="tx-underrun" typ="multi { counter: num
 }">Total count of underrun frames, which can be caused when device resources are insufficient to transmit a frame.</ArgTableRow>
<ArgTableRow arg="tx-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made collisions.</ArgTableRow>
<ArgTableRow arg="tx-excessive-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made multiple collisions and were never transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-multiple-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made more than one collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-single-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made only a single collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-excessive-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were deferred for an excessive period of time because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were delayed on their first transmit attempt because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-late-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made a collision after being already halfway transmitted.</ArgTableRow>
<ArgTableRow arg="tx-total-collision" typ="multi { counter: num
 }">Total count of collisions.</ArgTableRow>
<ArgTableRow arg="tx-pause-honored" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-drop" typ="multi { counter: num
 }">Total count of transmitted frames that were dropped because the output queue was full.</ArgTableRow>
<ArgTableRow arg="tx-jabber" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-fcs-error" typ="multi { counter: num
 }">Total count of transmitted frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="tx-control" typ="multi { counter: num
 }">Total count of transmitted control or pause frames.</ArgTableRow>
<ArgTableRow arg="tx-fragment" typ="multi { counter: num
 }">Total count of transmitted fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="tx-carrier-sense-error" typ="multi { counter: num
 }">Total count of transmitted frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="tx-rx-64" typ="multi { counter: num
 }">Total count of transmitted and received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-65-127" typ="multi { counter: num
 }">Total count of transmitted and received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-128-255" typ="multi { counter: num
 }">Total count of transmitted and received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-256-511" typ="multi { counter: num
 }">Total count of transmitted and received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-512-1023" typ="multi { counter: num
 }">Total count of transmitted and received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted and received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1519-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter0-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter0-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter1-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter1-includes`.</ArgTableRow>
<ArgTableRow arg="policy-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `policy-drop-counter-includes`.</ArgTableRow>
<ArgTableRow arg="custom-drop-packet" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="current-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="not-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rx-unicast" typ="multi { counter: num
 }">Total count of received unicast frames.</ArgTableRow>
<ArgTableRow arg="tx-unicast" typ="multi { counter: num
 }">Total count of transmitted unicast frames.</ArgTableRow>
<ArgTableRow arg="rx-error-events" typ="multi { counter: num
 }">Total count of received frames with the active error event.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-1024-max" typ="multi { counter: num
 }">Total count of received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-1024-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rs-fec-codewords" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rs-fec-corrected" typ="multi { counter: num
 }">Total count of RS-FEC corrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-uncorrected" typ="multi { counter: num
 }">Total count of RS-FEC uncorrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-symbol-error" typ="multi { counter: num
 }">Total count of RS-FEC symbol errors. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="fc-fec-rx-block" typ="multi { counter: num
 }">Total count of FC-FEC received blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-corrected" typ="multi { counter: num
 }">Total count of FC-FEC corrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-uncorrected" typ="multi { counter: num
 }">Total count of FC-FEC uncorrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="tx-queue0-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue0-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue1-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue1-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue2-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue2-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue3-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue3-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue4-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue4-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue5-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue5-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue6-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue6-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue7-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-queue7-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 7.</ArgTableRow>
</ArgTable>

## interface/ethernet/switch/port 
**Syscap:** rbswitch
**Type:** Directory

The ports of the switch chips. Which properties a port has depends on the switch chip model, see [Switch chip features](./docs/bridging-and-switching/switch-chip-features/) and [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="R" typ="running">Running: the port has a link.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="vlan-mode" typ="enum (disabled | fallback | check | secure) { disabled:0, fallback:1, check:2, secure:3 }" syscap="oldswitch">
Changes the VLAN lookup mechanism against the VLAN table (`/interface/ethernet/switch/vlan`) for ingress traffic. Only on switch chips with a VLAN table in this menu (QCA8337, Atheros8327, Atheros8316, Atheros8227, Atheros7240).
- `disabled` (default) - Disables checking against the VLAN table completely for ingress traffic. No traffic is dropped when set on the ingress port.
- `fallback` - Checks tagged traffic against the VLAN table for ingress traffic and forwards all untagged traffic. If ingress traffic is tagged and the egress port is not found in the VLAN table for the appropriate VLAN ID, traffic is dropped. If a VLAN ID is not found in the VLAN table, traffic is forwarded. Used to allow known VLANs only in specific ports.
- `check` - Checks tagged traffic against the VLAN table for ingress traffic and drops all untagged traffic. If ingress traffic is tagged and the egress port is not found in the VLAN table for the appropriate VLAN ID, traffic is dropped.
- `secure` - Checks tagged traffic against the VLAN table for ingress traffic and drops all untagged traffic. Both ingress and egress ports must be found in the VLAN table for the appropriate VLAN ID, otherwise traffic is dropped.
</ArgTableRow>
<ArgTableRow arg="vlan-header" typ="enum (leave-as-is | always-strip | add-if-missing) { leave-as-is:0, always-strip:1, add-if-missing:2 }" syscap="oldswitch">
Sets the action performed on the port for egress traffic. Only on switch chips with a VLAN table in this menu.
- `leave-as-is` (default) - Does not add or remove a VLAN tag on egress traffic. Used for hybrid ports.
- `always-strip` - Removes a VLAN tag on egress traffic. Used for access ports.
- `add-if-missing` - Adds a VLAN tag on egress traffic, using `default-vlan-id` from the ingress port. Used for trunk ports.
</ArgTableRow>
<ArgTableRow arg="default-vlan-id" typ="num" syscap="oldswitch">Adds a VLAN tag with the specified VLAN ID on all untagged ingress traffic on a port. Use it with `vlan-header=always-strip` to configure the port as an access port. For hybrid ports, `default-vlan-id` is used to tag untagged traffic. If two ports have the same `default-vlan-id`, the VLAN tag is not added, because the switch chip assumes that traffic is forwarded between access ports. Values: `auto` or 0..4095. Default: `auto`.</ArgTableRow>
<ArgTableRow arg="mirror-ingress" typ="bool" syscap="switch-mirror-prestera">Whether to send a copy of the ingress packets to the mirroring target: `mirror-target` in `/interface/ethernet/switch`, or `mirror-ingress-target` on the 88E6393X, 88E6191X and 88E6190 switch chips. Default: `no`.</ArgTableRow>
<ArgTableRow arg="mirror-egress" typ="bool" syscap="switch-mirror-prestera">Whether to send a copy of the egress packets to the mirroring target: `mirror-target` in `/interface/ethernet/switch`, or `mirror-egress-target` on the 88E6393X, 88E6191X and 88E6190 switch chips. Default: `no`.</ArgTableRow>
<ArgTableRow arg="mirror-ingress-target" typ="enum (none) { none:0 }" syscap="switch-mv88e6xxx">Selects a single mirroring ingress target port. Mirrored packets from `mirror-ingress` will be sent to the selected port. Only on the 88E6393X, 88E6191X and 88E6190 switch chips. Default: `none`.</ArgTableRow>
<ArgTableRow arg="ingress-rate" typ="num" syscap="oldswitch">Limits the received (ingress) traffic on the port, in bits per second (for example `10M`). Traffic that exceeds the limit is dropped, which can make TCP reach less than the set rate. On the QCA8337, Atheros8327, Atheros8316, Atheros8227 and Atheros7240 switch chips, use the `bandwidth` property in `/interface/ethernet` instead.</ArgTableRow>
<ArgTableRow arg="egress-rate" typ="num" syscap="oldswitch">Limits the transmitted (egress) traffic on the port, in bits per second (for example `5M`). The shaper queues packets that exceed the limit instead of dropping them, and drops packets when the queue is full. On the 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips, the limit does not work correctly on 10 Gbps ports that are linked at 10 Mbps, 100 Mbps, 1 Gbps, 2.5 Gbps or 5 Gbps. On the QCA8337, Atheros8327, Atheros8316, Atheros8227 and Atheros7240 switch chips, use the `bandwidth` property in `/interface/ethernet` instead.</ArgTableRow>
<ArgTableRow arg="storm-rate" typ="num" syscap="crs_prestera">Traffic storm control: limits the ingress traffic types selected with `limit-broadcasts`, `limit-unknown-multicasts` and `limit-unknown-unicasts` to this percentage of the link speed. For example, `storm-rate=10` on a 1 Gbps link allows 100 Mbps of that traffic. On the 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips, the limit does not work correctly on 10 Gbps ports that are linked at 10 Mbps, 100 Mbps, 1 Gbps, 2.5 Gbps or 5 Gbps. Range: 0..100. Default: `100`.</ArgTableRow>
<ArgTableRow arg="limit-unknown-unicasts" typ="bool" syscap="crs_prestera">Whether `storm-rate` limits unknown unicast traffic on the port: frames whose destination MAC address has no host entry in the switch. Default: `no`.</ArgTableRow>
<ArgTableRow arg="limit-unknown-multicasts" typ="bool" syscap="crs_prestera">Whether `storm-rate` limits unknown multicast traffic on the port: multicast frames whose group has no entry in `/interface/bridge/mdb`. The 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips cannot tell unknown multicast from other multicast traffic and limit all multicast traffic. Default: `no`.</ArgTableRow>
<ArgTableRow arg="limit-broadcasts" typ="bool" syscap="crs_prestera">Whether `storm-rate` limits broadcast traffic on the port. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="l3-hw-offloading" typ="bool" syscap="crs_prestera">Layer 3 hardware offloading on this port. With `no`, it disables hardware routing from and to this port only; the port can still take part in FastTrack connection offloading. Set it on both the ingress and the egress port: with `no` only on the ingress port, the hardware can still route the packets. See [L3 hardware offloading](./docs/bridging-and-switching/l3-hardware-offloading.md).</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the switch port.</ArgTableRow>
<ArgTableRow arg="switch" typ="enum">Switch chip the port belongs to.</ArgTableRow>
<ArgTableRow arg="driver-rx-byte" typ="multi { counter: num
 }">Total count of bytes received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-rx-packet" typ="multi { counter: num
 }">Total count of packets received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-byte" typ="multi { counter: num
 }">Total count of bytes transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-packet" typ="multi { counter: num
 }">Total count of packets transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="rx-bytes" typ="multi { counter: num
 }">Total count of received bytes.</ArgTableRow>
<ArgTableRow arg="rx-packet" typ="multi { counter: num
 }">Total count of received packets.</ArgTableRow>
<ArgTableRow arg="rx-too-short" typ="multi { counter: num
 }">Total count of received frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="rx-64" typ="multi { counter: num
 }">Total count of received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="rx-65-127" typ="multi { counter: num
 }">Total count of received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-128-255" typ="multi { counter: num
 }">Total count of received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-256-511" typ="multi { counter: num
 }">Total count of received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-512-1023" typ="multi { counter: num
 }">Total count of received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1024-1518" typ="multi { counter: num
 }">Total count of received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1519-max" typ="multi { counter: num
 }">Total count of received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-too-long" typ="multi { counter: num
 }">Total count of received frames that were larger than the maximum frame size supported by the network device, see `max-l2mtu` in `/interface`.</ArgTableRow>
<ArgTableRow arg="rx-broadcast" typ="multi { counter: num
 }">Total count of received broadcast frames.</ArgTableRow>
<ArgTableRow arg="rx-pause" typ="multi { counter: num
 }">Total count of received pause frames.</ArgTableRow>
<ArgTableRow arg="rx-multicast" typ="multi { counter: num
 }">Total count of received multicast frames.</ArgTableRow>
<ArgTableRow arg="rx-fcs-error" typ="multi { counter: num
 }">Total count of received frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="rx-align-error" typ="multi { counter: num
 }">Total count of received align error events: frames whose bits are not aligned along octet boundaries.</ArgTableRow>
<ArgTableRow arg="rx-fragment" typ="multi { counter: num
 }">Total count of received fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="rx-overflow" typ="multi { counter: num
 }">Total count of received overflowed frames, which can be caused when device resources are insufficient to receive a frame.</ArgTableRow>
<ArgTableRow arg="rx-control" typ="multi { counter: num
 }">Total count of received control or pause frames.</ArgTableRow>
<ArgTableRow arg="rx-unknown-op" typ="multi { counter: num
 }">Total count of received frames with an unknown Ethernet protocol.</ArgTableRow>
<ArgTableRow arg="rx-length-error" typ="multi { counter: num
 }">Total count of received frames with a frame length error.</ArgTableRow>
<ArgTableRow arg="rx-code-error" typ="multi { counter: num
 }">Total count of received frames with a code error.</ArgTableRow>
<ArgTableRow arg="rx-carrier-error" typ="multi { counter: num
 }">Total count of received frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="rx-jabber" typ="multi { counter: num
 }">Total count of received jabber frames: frames transmitted longer than the maximum frame length.</ArgTableRow>
<ArgTableRow arg="rx-drop" typ="multi { counter: num
 }">Total count of received packets that were dropped.</ArgTableRow>
<ArgTableRow arg="rx-ip-header-checksum-error" typ="multi { counter: num
 }">Total count of received frames with an IP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-tcp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a TCP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-udp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a UDP header checksum error.</ArgTableRow>
<ArgTableRow arg="tx-bytes" typ="multi { counter: num
 }">Total count of transmitted bytes.</ArgTableRow>
<ArgTableRow arg="tx-packet" typ="multi { counter: num
 }">Total count of transmitted packets.</ArgTableRow>
<ArgTableRow arg="tx-too-short" typ="multi { counter: num
 }">Total count of transmitted frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="tx-64" typ="multi { counter: num
 }">Total count of transmitted 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-65-127" typ="multi { counter: num
 }">Total count of transmitted 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-128-255" typ="multi { counter: num
 }">Total count of transmitted 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-256-511" typ="multi { counter: num
 }">Total count of transmitted 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-512-1023" typ="multi { counter: num
 }">Total count of transmitted 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1519-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-too-long" typ="multi { counter: num
 }">Total count of transmitted frames that were larger than the maximum frame size.</ArgTableRow>
<ArgTableRow arg="tx-broadcast" typ="multi { counter: num
 }">Total count of transmitted broadcast frames.</ArgTableRow>
<ArgTableRow arg="tx-pause" typ="multi { counter: num
 }">Total count of transmitted pause frames.</ArgTableRow>
<ArgTableRow arg="tx-multicast" typ="multi { counter: num
 }">Total count of transmitted multicast frames.</ArgTableRow>
<ArgTableRow arg="tx-underrun" typ="multi { counter: num
 }">Total count of underrun frames, which can be caused when device resources are insufficient to transmit a frame.</ArgTableRow>
<ArgTableRow arg="tx-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made collisions.</ArgTableRow>
<ArgTableRow arg="tx-excessive-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made multiple collisions and were never transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-multiple-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made more than one collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-single-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made only a single collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-excessive-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were deferred for an excessive period of time because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were delayed on their first transmit attempt because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-late-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made a collision after being already halfway transmitted.</ArgTableRow>
<ArgTableRow arg="tx-total-collision" typ="multi { counter: num
 }">Total count of collisions.</ArgTableRow>
<ArgTableRow arg="tx-pause-honored" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-drop" typ="multi { counter: num
 }">Total count of transmitted frames that were dropped because the output queue was full.</ArgTableRow>
<ArgTableRow arg="tx-jabber" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-fcs-error" typ="multi { counter: num
 }">Total count of transmitted frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="tx-control" typ="multi { counter: num
 }">Total count of transmitted control or pause frames.</ArgTableRow>
<ArgTableRow arg="tx-fragment" typ="multi { counter: num
 }">Total count of transmitted fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="tx-carrier-sense-error" typ="multi { counter: num
 }">Total count of transmitted frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="tx-rx-64" typ="multi { counter: num
 }">Total count of transmitted and received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-65-127" typ="multi { counter: num
 }">Total count of transmitted and received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-128-255" typ="multi { counter: num
 }">Total count of transmitted and received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-256-511" typ="multi { counter: num
 }">Total count of transmitted and received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-512-1023" typ="multi { counter: num
 }">Total count of transmitted and received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted and received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1519-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter0-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter0-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter1-includes`.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter1-includes`.</ArgTableRow>
<ArgTableRow arg="policy-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `policy-drop-counter-includes`.</ArgTableRow>
<ArgTableRow arg="custom-drop-packet" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="current-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="not-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rx-unicast" typ="multi { counter: num
 }">Total count of received unicast frames.</ArgTableRow>
<ArgTableRow arg="tx-unicast" typ="multi { counter: num
 }">Total count of transmitted unicast frames.</ArgTableRow>
<ArgTableRow arg="rx-error-events" typ="multi { counter: num
 }">Total count of received frames with the active error event.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-1024-max" typ="multi { counter: num
 }">Total count of received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-1024-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rs-fec-codewords" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rs-fec-corrected" typ="multi { counter: num
 }">Total count of RS-FEC corrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-uncorrected" typ="multi { counter: num
 }">Total count of RS-FEC uncorrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-symbol-error" typ="multi { counter: num
 }">Total count of RS-FEC symbol errors. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="fc-fec-rx-block" typ="multi { counter: num
 }">Total count of FC-FEC received blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-corrected" typ="multi { counter: num
 }">Total count of FC-FEC corrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-uncorrected" typ="multi { counter: num
 }">Total count of FC-FEC uncorrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="tx-queue0-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue0-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue1-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue1-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue2-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue2-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue3-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue3-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue4-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue4-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue5-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue5-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue6-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue6-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue7-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-queue7-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 7.</ArgTableRow>
</ArgTable>
