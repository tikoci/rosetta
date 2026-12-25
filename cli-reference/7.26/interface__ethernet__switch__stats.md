# stats

> RouterOS settings reference for /interface/ethernet/switch/stats.

-----------

## interface/ethernet/switch/stats 
**Conditions:** !smips
**Syscap:** musicswitch
**Type:** Settings Directory

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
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
 }">Count of dropped packets, selected with `queue-custom-drop-counter0-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter0-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter1-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter1-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="policy-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `policy-drop-counter-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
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
