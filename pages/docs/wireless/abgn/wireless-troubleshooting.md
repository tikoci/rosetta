# Wireless troubleshooting

> Troubleshoot the wireless package: enable the wireless debug log, read the access point and station log messages and their reasons, check retransmissions in the registration table, and answers to common questions...

# Wireless troubleshooting

**Package:** `wireless`

## Wireless debug logs

By default, the log shows each client that connects and disconnects as one entry:

```text
 2026-12-03 15:51:37 wireless,info 02:00:00:00:30:01@wlan2: connected, signal strength -52
```

The client with the MAC address `02:00:00:00:30:01` connected to the interface `wlan2`. The debug log shows each step of the connection and the disconnection. With the debug log, the same connection shows as:

```text
 2026-12-03 15:51:37 wireless,debug wlan2: 02:00:00:00:30:01 attempts to associate
 2026-12-03 15:51:37 wireless,debug wlan2: 02:00:00:00:30:01 not in local ACL, by default accept
 2026-12-03 15:51:37 wireless,info 02:00:00:00:30:01@wlan2: connected, signal strength -52
```

The first line shows that the client tried to associate with the access point. The second line shows the access list check and its result. The third line shows that the client is connected.

To enable the wireless debug log in memory:

```ros
/system/logging
add topics=wireless,debug action=memory
```

Check the log with:

```ros
/log/print where topics~"wireless"
```

### Station mode messages

```text
<MAC>@<DEV>: lost connection, <REASON>
```

The station lost the connection to the access point because of \<REASON\>.

```text
<MAC>@<DEV>: failed to connect, on <CHANNEL>, <REASON>
```

The station tried to connect to the access point on \<CHANNEL\>, but failed because of \<REASON\>.

```text
<MAC>@<DEV> established connection on <FREQ>, SSID <SSID>
```

The station connected to the access point with the SSID \<SSID\> on the frequency \<FREQ\>, given in kHz.

```text
<MAC>@<DEV>: MIC failure!!!
```

TKIP message integrity check failure: someone is probably trying to break into the network or to disrupt it. If there is more than one MIC failure in 60 seconds, the station enters the "TKIP countermeasures" state.

```text
<MAC>@<DEV>: enter TKIP countermeasures
```

The station entered the TKIP countermeasures state: it disconnects from the access point and stays silent for 60 seconds.

### Access point mode messages

```text
<DEV>: radar detected on <FREQ>
```

Radar was detected on the frequency \<FREQ\>. The access point looks for another channel.

```text
<DEV>: data from unknown device <MAC>, sent deauth [(XXX events suppressed, YYY deauths suppressed)]
```

A data frame came from a device that is not registered to this access point, with the MAC address \<MAC\>. The access point sent a deauthentication frame to it, as 802.11 requires. XXX is the number of events that were not logged, so that the log does not grow too large (after the first 5 entries, one entry per 5 seconds is logged). YYY is the number of deauthentication frames that were not sent, so that resources are not spent on too many of them (10 deauthentication frames per second are allowed).

The usual cause of this message is a station that was connected to the access point and does not know yet that it was removed from the registration table. The deauthentication frame tells the station that it is no longer connected.

```text
<DEV>: denying assoc to <MAC>, failed to setup compression
```

The access point could not set up compression, most likely because too many clients try to connect with compression.

```text
<DEV>: <MAC> is new WDS master
```

The WDS slave has connected to the WDS master. The WDS slave starts to accept clients and works as an access point.

```text
<DEV>: <MAC> was WDS master
```

The connection with the WDS master \<MAC\> was lost. The WDS slave disconnects all clients and scans for a new WDS master.

```text
<MAC>@<DEV>: connected[, is AP][, wants WDS], signal strength <SIGNAL>
```

The station with the address \<MAC\> connected, with the signal strength \<SIGNAL\>. "is AP" means that the remote device is an access point. "wants WDS" means that the remote device wants to establish a WDS link.

```text
<MAC>@<DEV>: disconnected, <REASON>, signal strength <SIGNAL>
```

The connection with the station \<MAC\> ended because of \<REASON\>.

```text
<DEV>: TKIP countermeasures over, resuming
```

The TKIP countermeasures (60 seconds of silence) are over, and the access point works again.

```text
<DEV>: starting TKIP countermeasures
```

The access point enters the TKIP countermeasures state (60 seconds of silence). All clients are disconnected.

### Reasons

**"joining failed"** - can only happen on Prism cards in station mode, failed to connect to an AP due to some reason.

**"join timeout"** - happens on Station, failed to synchronize to AP (receiving the first beacon frame). Most likely weak signal, remote turned off, strong interference, some other RF related issue that makes communication impossible.

**"no beacons"** - no beacons received from the remote end of the WDS link. Most likely weak signal, remote turned off, strong interference, some other RF-related issue that makes communication impossible.

**"extensive data loss"** - local interface decided to drop the connection to the remote device because of the inability to send data to remote after multiple failures at the lowest possible rate. Possible causes - too weak signal, remote device turned off, strong interference, some other RF related issue that makes communication impossible.

**"decided to deauth, \<802.11 reason\>"** - local interface decided to deauthenticate remote device using 802.11 reason \<802.11 reason\>.

**"inactivity"** - remote device was inactive for too long.

**"disabling"** - the local interface was disabled.

**"access-list changed"** - the access list changed. The client connects again, and the new rules apply to it.

**"got deauth, \<802.11 reason\>"** - received a deauthentication frame from the remote device, the 802.11 reason code is reported in \<802.11 reason\>.

**"received disassoc: \<802.11 reason\>"** - received a disassociation frame from the remote device. The 802.11 reason code is reported in \<802.11 reason\>, for example `received disassoc: sending station leaving (8)`.

**"auth frame from AP"** - authentication frame from a remote device that is known to be an AP, most likely mode changes on the remote device from AP to Station.

**"bad ssid"** - bad ssid for WDS link.

**"beacon from non AP"** - received a beacon frame from a remote device that is known to be a non-AP node, most likely mode changes on the remote device from Station to AP.

**"no WDS support"** - does not report WDS support.

**"failed to confirm SSID"** - failed to confirm SSID of the other end of the WDS link.

**"hardware failure"** - some hardware failure or unexpected behavior. Not likely to be seen.

**"lost connection"** - can only happen on Prism cards in station mode, connection to the AP is lost due to some reason.

**"auth failed \<802.11 status\>"** - happens on the Station, the AP denies authentication, the 802.11 status code is reported in \<802.11 status\>.

**"assoc failed \<802.11 status\>"** - happens on Station, AP denies association, 802.11 status code is reported in \<802.11 status\>.

**"auth timeout"** - happens on Station, Station does not receive a response to authentication frames, either a bad link or AP is ignoring this Station for some reason.

**"assoc timeout"** - happens on a Station, the Station does not receive a response to association frames, either a bad link or the AP is ignoring this Station for some reason.

**"reassociating"** - happens on AP, connection is assumed to be lost, because Station that is considered already associated attempts to associate again. All connection related information must be deleted, because during the association process connection parameters are negotiated (therefore "disconnected"). The reason why Station reassociates must be looked for on Station (most likely the Station dropped the connection without telling the AP, for example because of data loss or configuration changes).

**"compression setup failure"** - connection impossible, because there are not enough resources to do compression (too many stations that want to use compression already connected).

**"control frame timeout"** - AP was unable to transmit to the client (similar to the error message that you see in the 802.11 protocol - extensive data loss).

### 802.11 reason and status codes

These are numeric reason/status codes encoded into 802.11 management messages. Log messages include a numeric code and a textual description from the appropriate standard in the 802.11 standards group. Although these are intended to be as descriptive as possible, it must be taken into account that the actual reason/status code that appears in management frames depends solely on the equipment or software manufacturer - where one device sends an 802.11 management frame including a proper reason/status code for the situation that caused the frame, another may send a frame with an "unspecified" reason/status code. Therefore the reason/status code should only be considered informational.

As 802.11 standards evolve, RouterOS may miss textual descriptions for reason/status codes that some devices use. In such a case the numeric value should be used to look up meaning in 802.11 standards.

To interpret reason/status codes, a good understanding of 802.11 group standards is necessary. Most of the textual descriptions are self-explaining. Explanation for some of the most commonly seen reason/status codes follows:

- **class 2 frame received (6)** - the device received a "class 2" frame (association/reassociation management frame) before completing 802.11 authentication process;

- **class 3 frame received (7)** - the device received a "class 3" frame (data frame) before completing the association process.

## Wireless FAQ

### Settings

**Why I can't connect to MikroTik 802.11n AP with Apple Mac devices?**

This problem is only seen on Mac devices based on Broadcom wireless chipsets. To connect such a wireless device to a MikroTik 802.11n AP, make sure that you don't use 'short' preamble-mode. Use 'long' or 'both' preamble-mode, and Mac wireless devices will be able to connect.

**By changing some wireless settings the wireless link works unstable.**

Sometimes when you change some wireless settings for tuning the links you get so far that the link isn't establishing any more or works unstably and you don't remember what settings you had in the beginning. In this case, use the `reset-configuration` command of the `/interface/wireless` menu. It resets all wireless settings of the interface, so that you can configure it from the start. The command also disables the interface, so do not run it on the wireless link you use to reach the router.

**What are wireless retransmits and where to check them?**

Wireless retransmission occurs when an interface sends out a frame and doesn't receive back an acknowledgment (ACK), causing it to try sending the frame again until an acknowledgment is received or the maximum allowed retransmission count for a packet is reached. Wireless retransmits increase the latency and lower the throughput of a wireless link. The number of retransmissions is the value of **hw-frames** minus the value of **frames** of an entry in the registration table (`/interface/wireless/registration-table/print stats`). Some number of retransmissions is to be expected, but if the value of **hw-frames** exceeds the value of **frames** multiple times, there is an issue with the wireless link that requires troubleshooting.

**Can I compare frames with hw-frames also on Nstreme links?**

The **frames** counts only those which contain actual data. In the case of Nstreme, only the ACK can be transmitted in a single frame, if there is no other data to send. These ACK frames will not be added to the **frames** count, but they will appear at **hw-frames**. If there is traffic in both directions at maximum speed (eg. there will be no only-ack frames), then you can't compare **frames** to **hw-frames** as in the case of regular wireless links.

**What TX-power values can I use?**

The tx-power default setting is the maximum tx-power that the card can use and is taken from the card's eeprom. If you want to use larger tx-power values, you are able to set them, but **do it at your own risk**, as it will probably damage your card eventually! Usually, one should use this parameter only to reduce the tx-power.

In general, tx-power controlling properties should be left at the default settings. Changing the default setting may help with some cards in some situations, but without testing, the most common result is the degradation of range and throughput. Some of the problems that may occur are:

- Overheating of the power amplifier chip and the card will cause lower efficiency and more data errors;
- Overdriving the amplifier will cause more data errors;
- Excessive power usage for the card may overload the 3.3V power supply of the board that the card is located on resulting in voltage drop and reboot or excessive temperatures for the board.

**What TX-power-mode is the best?**

*TX-power-mode* tells the wireless card which tx-power values should be used. By default, this setting is set to *default*.

- **default** means that the card will use the tx-power values from the card's eeprom and will ignore the setting that is specified by the user in the *tx-power* field.
- **card-rates** means that for different data rates the tx-power is calculated according to the card's transmit power algorithm from the card's eeprom and as an argument it takes the *tx-power* value specified by the user.
- **all-rates-fixed** means that the card will use one tx-power value for all data rates which is specified by the user in the *tx-power* field.

Do not use 'all-rates-fixed' mode as the wireless card tx-power for the higher data rates is lower and forcing the use of the fixed tx-power rates also for the higher data rates might result in the same problems as in the previous question about tx-power setting. In the case of MikroTik Radio devices, the power will not be higher than the power written in the EEPROM. For most cases if you want to change the tx-power settings it is recommended to use the *tx-power-mode=card-rates* and it is recommended to lower and not to raise tx-power. In the case of AR9300 and newer Atheros wireless chipsets "tx-power-mode=all-rates-fixed" is the only option as "card-rates" option isn't working on those chipsets.

**What is CCQ and how are the values determined?**

Client Connection Quality (CCQ) is a value in percent that shows how effectively the bandwidth is used regarding the theoretical maximum available bandwidth. CCQ is a weighted average of values Tmin/Treal, that get calculated for every transmitted frame, where Tmin is the time it would take to transmit the given frame at the highest rate with no retries and Treal is the time it took to transmit the frame in real life (taking into account necessary retries it took to transmit the frame and transmit rate).

**What is hw-retries setting?**

Number of times sending a frame is retried without considering it a transmission failure. The data rate is decreased upon failure and the frame is sent again. Three sequential failures on the lowest supported rate suspend transmission to this destination for the duration of *on-fail-retry-time*. After that, the frame is sent again. The frame is being retransmitted until transmission success, or until the client is disconnected after *disconnect-timeout*. The frame can be discarded during this time if *frame-lifetime* is exceeded. In the case of Nstreme "on-fail-retry-time", "disconnect-timeout" and "frame-lifetime" settings are not used. So after three sequential failures on the lowest supported rate, the wireless link is disconnected with an "extensive data loss" message.

**What is disconnect-timeout setting?**

This interval is measured from the third sending failure on the lowest data rate. At this point 3 \* (*hw-retries* + 1) frame transmissions on the lowest data rate have failed. During *disconnect-timeout*, packet transmission will be retried with *on-fail-retry-time* interval. If no frame can be transmitted successfully during *disconnect-timeout*, the connection is closed, and this event is logged as "extensive data loss". Successful frame transmission resets this timer.

**What is adaptive-noise-immunity setting?**

Adaptive Noise Immunity (ANI) adjusts various receiver parameters dynamically to minimize interference and noise effect on the signal quality. This setting is added in the wireless driver for Atheros AR5212 and newer chipset cards.

**How does wireless device measure signal strength, when access-list or connect-list are used ?**

The reported signal level is an exponentially weighted moving average with a smoothing factor of 50%.

**What error correction methods are supported in the RouterOS wireless?**

ARQ method is supported in nstreme protocols. The regular 802.11 standard does not include ARQ - retransmission of corrupt frames is based on the acknowledgment protocol. RouterOS supports forward error correction coding (convolutional coding) with coding rates: 1/2, 2/3, or 3/4.

**Configuring RouterOS device for 160MHz use.**

If the RouterOS device supports 4x4 transmission, set `rate-set=default` on the wireless interface in addition to the 160 MHz channel width, so that all streams are available.

If the client does not support Extended NSS and can only perform 2x2 transmission, set `vht-supported-mcs=mcs0-9,mcs0-9,none`.

### Setups

**Will an amplifier improve the speed on my link?**

It depends on your signal quality and noise. Remember that you can probably get a better link with a low output power setting, and a good antenna. An amplifier increases the noise and will only cause problems with the link.

The amplifier gets a boost on both the transmitted **and** received signals. Thus, in "silent" areas, where you are alone or with very little "noise" or "competition", you might get excellent results. On the other side, in crowded areas, with lots of wireless activity, you will also increase signal received from every other competitor or noise source, which may dramatically lower the overall quality of the link. Also, take into account the EIRP to see if your link remains in legal limits.

You could also get a better signal on "11b only" radios, which see most of 802.11g as "noise", thus filtering the usable signal better.

**How to fine-tune the wireless link with hw-retries?**

You should understand that for 802.11 devices there is a really limited amount of information (or "feedback" from the environment) that devices can use to tune their behavior:

- Signal strength, which could be used to figure out the best transmit rate knowing receiver sensitivity. Still this is not reliable taking into account that sensitivity for different receivers varies (for example, changes over time), path conditions are not symmetric (and device can only measure signal strength it receives), and so on.
- By receiving/not receiving acknowledgment for the frame sent.

Taking into account that using signal strength is not reliable, 802.11 devices are essentially left with only one "feedback" to tune their operation - success/failure of transmission. When transmission fails (ACK not received in time), there is no way the sender can figure out why it failed - either because of noise, multipath, direct interference (and whether that disturbed the actual data frame or the ACK itself) - the frame just did not make it and in general it does not matter "why". All that matters is the packet error rate.

Therefore RouterOS implements an algorithm to try to use the medium most efficiently in any environment by using only this limited information, giving users the ability to control how the algorithm works and describing the algorithm. And there are only a few usage guidelines, not a set of values you should use in a particular situation.

In general - the larger *hw-retries*, the better "feedback" device gets about medium ability to deliver frame at particular rate (for example, if sending frame with rate 54mbps fails 16 times, it is telling you more than if it fails with 2 retries) and the better it can figure out optimal transmit rate, at the expense of latency it can introduce in network - because during all those failing retries, other devices in this channel cannot send. So **bigger** *hw-retries* can be suggested for ptp backbone links - where it is known that link must be always on. **Less** *hw-retries* make rate selection adapt faster at the expense of some accuracy (going below 2 is not reasonable in most cases), this can be suggested for ptmp links, where it is normal for links to connect/disconnect and keeping latency down is important.

*on-fail-retry-time* and *disconnect-timeout* control how hard the device will try to consider the remote party "connected". Larger *disconnect-timeout* will make the device not "disconnect" the other party, even if there are lots of loss at the smallest possible transmission rate. This again is most useful for "weak" links that are known that they "must" be established (for example, backbone links). In ptmp networks large *disconnect-timeout* will again increase latency in the network during the time for example the AP will attempt to send data to some client that has just been disabled (AP will try to do this for the whole *disconnect-timeout*).

*frame-lifetime* allows tuning for how long the AP is attempting to use a frame for transmitting before considering that it is not worth delivering it (for example, if sending a frame fails at the lowest possible rate, the *on-fail-retry-time* timer is enabled. If during this time *frame-lifetime* expires, the particular frame is dropped and the next transmission attempt will happen with the next frame. Disabled *frame-lifetime* means that wireless will ensure in-order delivery of "all" data frames, no matter how long it takes, "or" will drop the connection if everything fails). This allows optimizing for different types of traffic, e.g., for real-time traffic - if the primary use of the wireless network is, e.g., voip, then it can be reasonable to limit *frame-lifetime*, because voip tolerates small loss better than high latency.

**Is it possible to use the wireless repeater only with one radio interface?**

Yes. The `setup-repeater` command connects the interface to the access point as a station and adds a virtual AP with the same SSID on the same radio; see [Repeater](./docs/wireless/abgn/wireless-interface/#repeater). WDS on an interface in `ap-bridge` mode is another way.

**Nv2 wireless link disconnects very often.**

When the Nv2 wireless link disconnects often and most log messages are 'control frame timeout', lower the transmit power of the wireless cards if the signal of the link is strong. Use `tx-power-mode=card-rates` to lower the transmit power. If the problem continues, try another frequency with less interference. If that does not help, contact [support@mikrotik.com](mailto:support@mikrotik.com) with a supout.rif file from the affected AP and the Station which are made after those disconnections.
