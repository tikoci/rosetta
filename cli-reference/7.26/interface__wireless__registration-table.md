# registration-table

> The clients connected to an access point and, on a station, the access point it is connected to. See Wireless interface.

-----------

## interface/wireless/registration-table 
**Package:** wireless-rep
**Type:** Directory

The clients connected to an access point and, on a station, the access point it is connected to. See [Wireless interface](./docs/wireless/abgn/wireless-interface/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum">Name of the wireless interface to which the wireless client is associated.</ArgTableRow>
<ArgTableRow arg="radio-name" typ="string">Radio name of the peer.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the registered client.</ArgTableRow>
<ArgTableRow arg="ap" typ="bool">Shows whether the registered device is configured as an access point.</ArgTableRow>
<ArgTableRow arg="wds" typ="bool">Whether the connected client is using wds or not.</ArgTableRow>
<ArgTableRow arg="bridge" typ="bool"></ArgTableRow>
<ArgTableRow arg="rx-rate" typ="string">Receive data rate.</ArgTableRow>
<ArgTableRow arg="tx-rate" typ="string"></ArgTableRow>
<ArgTableRow arg="packets" typ="composite { tx: num
, rx: num
 }">Number of sent and received network layer packets.</ArgTableRow>
<ArgTableRow arg="bytes" typ="composite { tx: num
, rx: num
 }">Number of sent and received packet bytes.</ArgTableRow>
<ArgTableRow arg="frames" typ="composite { tx: num
, rx: num
 }">Number of frames that need to be sent over the wireless link. This value can be compared to **hw-frames** to check wireless retransmits.</ArgTableRow>
<ArgTableRow arg="frame-bytes" typ="composite { tx: num
, rx: num
 }">Number of sent and received data bytes excluding header information.</ArgTableRow>
<ArgTableRow arg="hw-frames" typ="composite { tx: num
, rx: num
 }">Number of frames sent over the wireless link by the driver. This value can be compared to **frames** to check wireless retransmits.</ArgTableRow>
<ArgTableRow arg="hw-frame-bytes" typ="composite { tx: num
, rx: num
 }">Number of sent and received data bytes including header information.</ArgTableRow>
<ArgTableRow arg="packed-frames" typ="composite { tx: num
, rx: num
 }">Number of frames packed into larger ones for transmitting/receiving (framing).</ArgTableRow>
<ArgTableRow arg="packed-bytes" typ="composite { tx: num
, rx: num
 }">Number of bytes packed into larger frames for transmitting/receiving (framing).</ArgTableRow>
<ArgTableRow arg="tx-frames-timed-out" typ="num"></ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time the client is associated with the access point.</ArgTableRow>
<ArgTableRow arg="last-activity" typ="time">Last interface data tx/rx activity.</ArgTableRow>
<ArgTableRow arg="signal-strength" typ="composite { strength: num
, rate: enum ()
 }">Average strength of the client signal received by the AP.</ArgTableRow>
<ArgTableRow arg="signal-to-noise" typ="num"></ArgTableRow>
<ArgTableRow arg="signal-strength-ch0" typ="num"></ArgTableRow>
<ArgTableRow arg="signal-strength-ch1" typ="num"></ArgTableRow>
<ArgTableRow arg="signal-strength-ch2" typ="num"></ArgTableRow>
<ArgTableRow arg="signal-strength-ch3" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-signal-strength-ch0" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-signal-strength-ch1" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-signal-strength-ch2" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-signal-strength-ch3" typ="num"></ArgTableRow>
<ArgTableRow arg="evm-ch0" typ="num"></ArgTableRow>
<ArgTableRow arg="evm-ch1" typ="num"></ArgTableRow>
<ArgTableRow arg="evm-ch2" typ="num"></ArgTableRow>
<ArgTableRow arg="evm-ch3" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-evm-ch0" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-evm-ch1" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-evm-ch2" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-evm-ch3" typ="num"></ArgTableRow>
<ArgTableRow arg="strength-at-rates" typ="multi { strength-at-rate: super { strength: num
, [rate] @enum ()
, [time]  time
 }
 }">Signal strength level at different rates together with the time these rates were used.</ArgTableRow>
<ArgTableRow arg="tx-signal-strength" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-ccq" typ="num">Client Connection Quality (CCQ) for transmitting.</ArgTableRow>
<ArgTableRow arg="rx-ccq" typ="num">Client Connection Quality (CCQ) for receiving.</ArgTableRow>
<ArgTableRow arg="p-throughput" typ="num">Estimated approximate throughput that is expected to the given peer, taking into account the effective transmit rate and hardware retries. Calculated once in 5 seconds.</ArgTableRow>
<ArgTableRow arg="ack-timeout" typ="num">Current value of ack-timeout.</ArgTableRow>
<ArgTableRow arg="distance" typ="num"></ArgTableRow>
<ArgTableRow arg="nstreme" typ="bool">Shows whether Nstreme is enabled.</ArgTableRow>
<ArgTableRow arg="nstreme-plus" typ="bool"></ArgTableRow>
<ArgTableRow arg="framing-mode" typ="enum (none | best-fit | exact-size) { none:0, best-fit:2, exact-size:3 }">The method how to combine frames.</ArgTableRow>
<ArgTableRow arg="framing-limit" typ="num">Maximal size of combined frames.</ArgTableRow>
<ArgTableRow arg="framing-current-size" typ="num">Current size of combined frames.</ArgTableRow>
<ArgTableRow arg="routeros-version" typ="string">RouterOS version of the registered client.</ArgTableRow>
<ArgTableRow arg="last-ip" typ="ipAddr">IP address found in the last IP packet received from the registered client.</ArgTableRow>
<ArgTableRow arg="ap-tx-limit" typ="num">Transmit rate limit on the AP, in bits per second.</ArgTableRow>
<ArgTableRow arg="client-tx-limit" typ="num">Transmit rate limit on the client, in bits per second.</ArgTableRow>
<ArgTableRow arg="802.1x-port-enabled" typ="bool">Whether the data exchange is allowed with the peer (i.e., whether 802.1x authentication is completed, if needed).</ArgTableRow>
<ArgTableRow arg="authentication-type" typ="enum (wpa-psk | wpa2-psk | wpa-eap | wpa2-eap) { wpa-psk:0, wpa2-psk:1, wpa-eap:2, wpa2-eap:3 }">Authentication method used for the peer.</ArgTableRow>
<ArgTableRow arg="encryption" typ="enum ()">Unicast encryption algorithm used.</ArgTableRow>
<ArgTableRow arg="group-encryption" typ="enum ()">Group encryption algorithm used.</ArgTableRow>
<ArgTableRow arg="management-protection" typ="bool"></ArgTableRow>
<ArgTableRow arg="compression" typ="bool">Whether data compression is used for this peer.</ArgTableRow>
<ArgTableRow arg="wmm-enabled" typ="bool">Shows whether WMM is enabled.</ArgTableRow>
<ArgTableRow arg="wmm-ps-enabled" typ="bool"></ArgTableRow>
<ArgTableRow arg="tx-rate-set" typ="string"></ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num"></ArgTableRow>
<ArgTableRow arg="tdma-timing-offset" typ="num">Tdma-timing-offset is proportional to the **distance** and is approximately two times the propagation delay. AP measures this so that it can tell clients what offset to use for their transmissions - clients then subtract this offset from their target transmission time such that propagation delay is accounted for and transmission arrives at the AP when expected. You may occasionally see a small negative value (like a few usecs) there for close-range clients because of additional unaccounted delay that may be produced in transmitter or receiver hardware that varies from chipset to chipset.</ArgTableRow>
<ArgTableRow arg="tdma-tx-size" typ="num">Value in bytes that specifies the size of a data unit whose loss can be detected (data unit over which CRC is calculated) sent by the device. In general - the bigger the better, because overhead is less. On the other hand, a small value in this setting cannot always be considered a signal that connection is poor - if the device does not have enough pending data that would enable it to use bigger data units (e.g. if you are just pinging over the link), this value will not go up.</ArgTableRow>
<ArgTableRow arg="tdma-rx-size" typ="num"></ArgTableRow>
<ArgTableRow arg="tdma-retx" typ="num"></ArgTableRow>
<ArgTableRow arg="tdma-winfull" typ="num"></ArgTableRow>
<ArgTableRow arg="eap-identity" typ="string">EAP identity the client used when authenticating to the RADIUS server.</ArgTableRow>
</ArgTable>
