# Nv2

> Nv2, the MikroTik TDMA wireless protocol of the wireless package: how the access point schedules the medium, how it compares with 802.11 and Nstreme, the wireless-protocol values, the settings of an Nv2 access point,...

# Nv2

**Package:** `wireless`

Nv2 is a MikroTik wireless protocol for Atheros 802.11 wireless chips. It uses TDMA (Time Division Multiple Access) media access instead of the CSMA (Carrier Sense Multiple Access) of regular 802.11 devices. TDMA solves the hidden node problem and uses the medium better, which gives better throughput and latency, especially in point-to-multipoint networks.

Nv2 works on Atheros 802.11n chips and on 802.11a/b/g chips from AR5212 on. It does not work on the older AR5211 and AR5210 chips. 802.11n and older devices can be in the same Nv2 network.

The Nv2 access point controls the media access. It divides time into fixed-size periods. Each period is split dynamically into a downlink part (from the access point to the clients) and an uplink part (from the clients to the access point), depending on the queue state on the access point and the clients. The uplink time is divided between the connected clients according to their bandwidth needs. At the beginning of each period, the access point broadcasts a schedule that tells each client when to transmit and for how long.

To let new clients connect, the access point regularly assigns uplink time to an "unspecified" client. A new client uses this time to start registration. The access point then estimates the propagation delay to the client and starts to schedule uplink time for it, to complete the registration and to receive data.

Nv2 selects the data rate for each client separately, and uses ARQ for data transmissions.

For QoS, Nv2 has a configurable number of priority queues with a built-in default QoS policy. Firewall rules, or priority information carried across the network in VLAN priority or MPLS EXP bits, can refine it.

An Nv2 interface accepts up to 511 clients.

Nv2 supports:

- TDMA media access.
- WDS.
- QoS with a configurable number of priority queues.
- Data encryption.
- RADIUS authentication.
- Statistics fields.
- A fixed downlink mode and a configurable downlink/uplink ratio.
- Access point synchronization (experimental).

Nv2 does not support virtual access points. With `wireless-protocol=nv2` on the master interface, its virtual interfaces stay disabled, with the comment `virtual interfaces not supported in nv2`.

## Compatibility with other wireless protocols

Nv2 is not compatible with any other wireless protocol, TDMA-based or not, and is not based on one. Only devices with Nv2 enabled take part in an Nv2 network.

Regular 802.11 devices do not see an Nv2 access point and cannot connect to it. A RouterOS device with the `wireless` package sees Nv2 access points in its scan results, and connects to one only if its `wireless-protocol` setting allows it.

Nv2 does not use CSMA, so it can disturb other networks on the same channel. Other networks can disturb an Nv2 network as well, because Nv2 treats every signal that is not Nv2 as noise.

In short:

- Only RouterOS devices take part in an Nv2 network.
- Only RouterOS devices see an Nv2 access point when they scan.
- An Nv2 network disturbs other networks on the same channel.
- Any other network on the same channel, Nv2 or not, can disturb an Nv2 network.
- An Nv2 device does not connect to any other TDMA-based network.

## How Nv2 compares with Nstreme and 802.11

### Nv2 and 802.11

- The access point schedules the media access. This removes the hidden node problem and allows a central media access policy: the access point controls how much time each client uses, and can assign time by a policy instead of letting every device contend for the medium.
- Less propagation delay overhead. Nv2 has no per-frame ACKs. This improves throughput a lot, especially on long links, where the propagation delay of the data frame and of the ACK frame that follows it takes a large part of the medium time.
- Less per-frame overhead. Nv2 aggregates and fragments frames to fill the assigned time and to reduce the per-frame overhead (interframe spaces, preambles).

### Nv2 and Nstreme

- Less polling overhead. Instead of polling each client, the Nv2 access point broadcasts an uplink schedule that assigns time to many clients at once ("group polling"). No time is spent polling clients one by one, which leaves more time for data. This improves throughput, especially in point-to-multipoint networks.
- Less propagation delay overhead. As the access point does not poll each client, it can build the uplink schedule from the estimated distance (propagation delay) to each client, so that the medium is used best. This improves throughput, especially in point-to-multipoint networks.
- More control over latency. The lower overhead, the adjustable period size and the QoS features give more control over the latency in the network.

## Configuring Nv2

The `wireless-protocol` setting selects the wireless protocol. Its meaning depends on whether the interface is an access point or a client, which the interface `mode` decides:

| Value | Access point | Client |
| :-- | :-- | :-- |
| `unspecified` | Nstreme or 802.11 network, depending on the `nstreme` setting | Connects to an Nstreme or 802.11 network, depending on the `nstreme` setting |
| `any` (default) | Same as `unspecified` | Scans for all matching networks of any protocol, and connects with the protocol of the chosen network |
| `802.11` | 802.11 network | Connects only to 802.11 networks |
| `nstreme` | Nstreme network | Connects only to Nstreme networks |
| `nv2` | Nv2 network | Connects only to Nv2 networks |
| `nv2-nstreme-802.11` | Nv2 network | Scans for Nv2 networks and connects if a suitable one is found. Otherwise scans for Nstreme networks, then for 802.11 networks |
| `nv2-nstreme` | Nv2 network | Scans for Nv2 networks and connects if a suitable one is found. Otherwise scans for Nstreme networks |

The values `nv2-nstreme-802.11` and `nv2-nstreme` are not a hybrid or a special protocol. They make the client configuration simpler when the protocol of the network the client connects to can change, for example while a network moves to Nv2.

Most Nv2 settings matter only on the access point. The client takes them from the access point. These settings matter on the access point:

- `nv2-queue-count` - how many priority queues the Nv2 network uses. See QoS in an Nv2 network.
- `nv2-qos` - how frames are mapped to the priority queues. See QoS in an Nv2 network.
- `nv2-cell-radius` - the distance to the farthest client of the network, in km. It sets the size of the contention time slot that the access point gives to clients to start a connection, and the size of the time slots used to estimate the distance to a client. If it is too small, distant clients can have trouble connecting, or disconnect with a "ranging timeout" error. During normal operation its effect is small. For the best performance, do not set it higher than necessary: the access point then reserves time that no client uses instead of using it for data.
- `tdma-period-size` - the size of the period that the access point uses to schedule the media access, in ms. A smaller period can lower the latency (the access point can give time to a client sooner), but increases the protocol overhead and lowers the throughput. A larger period increases the throughput and the latency.

  Long links can need a larger period to get acceptable throughput. Between the downlink and the uplink data there is a gap without data transfer. The client receives the last frame from the access point one propagation delay after the access point sent it, and only then transmits. The frame from the client reaches the access point after another propagation delay, so the gap is twice the propagation delay. The longer the link, the longer the gap in every period. If the gap takes a large part of the period, the throughput drops, and a larger period helps at the cost of latency. Choose the value that gives the best throughput with acceptable latency.
- `nv2-mode` - dynamic or fixed downlink/uplink ratio. The default is `dynamic-downlink`. `fixed-downlink` uses `nv2-downlink-ratio`. `sync-master` works like `fixed-downlink`, and lets other access points synchronize to this one. `sync-slave` synchronizes to the master (or to an access point that is already synchronized) and takes the period size and the downlink ratio from it.
- `nv2-downlink-ratio` - the downlink part of the period, in percent. The uplink part is calculated from it. In `dynamic-downlink` mode, this ratio is used when the link is fully loaded. The range is 20 to 80. Default: `50`.

These settings matter on both the access point and the client:

- `nv2-security` - enables or disables security in the Nv2 network. See Security in an Nv2 network.
- `nv2-preshared-key` - the pre-shared key. See Security in an Nv2 network.
- `nv2-sync-secret` - the secret for Nv2 synchronization. The master and the slave access points need the same secret to synchronize.

All Nv2 settings and their defaults are in the [`/interface/wireless` CLI reference](./docs/cli-reference/interface/wireless/).

## Migrating to Nv2

With the `wireless-protocol` setting, a network moves to Nv2 with little downtime:

1. Configure all clients with `wireless-protocol=nv2-nstreme-802.11`. The clients still connect to the access point with the old protocol, because the access point does not use Nv2 yet.
2. Configure the Nv2 settings on the access point.
3. For data encryption and authentication, configure the Nv2 security settings on the access point and the clients (see Security in an Nv2 network).
4. Set `wireless-protocol=nv2` on the access point. The access point changes to Nv2, and the clients connect with Nv2.
5. If there is a problem, set the access point back to the protocol it used before.
6. Tune the Nv2 settings for acceptable latency and throughput.
7. Set up a QoS policy.

Basic troubleshooting:

- Clients have trouble connecting, or disconnect with a "ranging timeout" error: check that `nv2-cell-radius` is large enough.
- The throughput of a long link is low, although the signal and the rate are good: increase `tdma-period-size`.

## Nv2 access point synchronization

Synchronization lets several Nv2 access points at one location work better together, with less interference between them. The synchronized access points use the same frequency and transmit and receive at the same time. This allows one frequency to be reused for several access points at the location, which makes the frequency planning more flexible.

To synchronize access points:

- Choose a master access point, and set `nv2-mode=sync-master` and `nv2-sync-secret` on it.
- On each slave access point, use the frequency of the master, and set `nv2-mode=sync-slave` with the same `nv2-sync-secret`.
- When the master access point is enabled, the slave access points search for it by the `nv2-sync-secret`.
- When a slave finds the master, it calculates the distance to it, as the master can be at another location.
- The slave then starts to work as an access point, with the period size and the downlink ratio of the master.
- Other slaves can synchronize to a slave that is already working.
- A slave regularly listens for the master, checks that the `nv2-sync-secret` still matches, and takes over changed parameters. If the master interface is disabled and enabled again, all slaves are disabled too and start synchronizing from the beginning.
- If the master stops working, the slaves stop working as well, as they have no synchronization information.

### Configuration example

Master access point:

```ros
/interface/wireless
set wlan1 mode=ap-bridge ssid=Sector1 frequency=5220 \
    wireless-protocol=nv2 nv2-mode=sync-master nv2-security=enabled \
    nv2-preshared-key=clients1 nv2-sync-secret=Tower1
```

Slave access point:

```ros
/interface/wireless
set wlan1 mode=ap-bridge ssid=Sector2 frequency=5220 \
    wireless-protocol=nv2 nv2-mode=sync-slave nv2-security=enabled \
    nv2-preshared-key=clients2 nv2-sync-secret=Tower1
```

Check the synchronization state on the slave access point:

```ros
/interface/wireless/monitor wlan1
```

```text
                   status: running-ap
                  channel: 5220/20/an
        wireless-protocol: nv2
              noise-floor: -110dBm
       registered-clients: 1
    authenticated-clients: 1
           nv2-sync-state: synced
          nv2-sync-master: 02:00:00:00:84:38
        nv2-sync-distance: 1
     nv2-sync-period-size: 2
  nv2-sync-downlink-ratio: 50
```

With the `wireless,debug` log topics, the master access point logs:

```text
 09:22:08 wireless,debug wlan1: 02:00:00:00:85:BE attempts to sync
```

The slave access point logs:

```text
09:22:08 wireless,debug wlan1: attempting to sync to 02:00:00:00:84:38
09:22:09 wireless,debug wlan1: synced to 02:00:00:00:84:38
```

## QoS in an Nv2 network

Nv2 implements QoS with a configurable number of priority queues. A queue is considered for transmission only if all queues with higher priority are empty, as 802.1D-2004 recommends. All frames from the higher priority queue are sent first, and only then the next queue is considered. Design the QoS policy so that the higher priority queues do not starve the lower priority queues.

The access point controls the QoS policy of the network, and the clients take it from the access point. On the access point, `nv2-queue-count` sets the number of priority queues, and `nv2-qos` sets how frames are mapped to the queues.

### nv2-qos=default

The built-in QoS policy inspects each outgoing frame and selects the queue by the packet type and size. If no built-in rule matches, the queue is selected by the frame priority, as with `nv2-qos=frame-priority`.

### nv2-qos=frame-priority

The queue is selected by the frame priority. The frame priority is not a header field: it is valid only while the packet is processed on this device. Firewall rules set it explicitly, or the forwarding process sets it from the ingress priority, for example from MPLS EXP bits. More about the frame priority:

- [EXP bit and MPLS queuing](./docs/user-guides/routing-and-networking-protocols/mpls/exp-bit-and-mpls-queuing/)
- [WMM and VLAN priority](./docs/bridging-and-switching/user-guides/wmm-and-vlan-priority/)

The queue is selected by the 802.1D user priority to traffic class mapping, which depends on the number of queues (`nv2-queue-count`). With 4 queues, the mapping is similar to the one WMM uses:

- Priority 0, 3 - queue 0.
- Priority 1, 2 - queue 1.
- Priority 4, 5 - queue 2.
- Priority 6, 7 - queue 3.

With 2 queues (the default):

- Priority 0, 1, 2, 3 - queue 0.
- Priority 4, 5, 6, 7 - queue 1.

With 8 queues (the maximum):

- Priority 1 - queue 0.
- Priority 2 - queue 1.
- Priority 0 - queue 2.
- Priority 3 - queue 3.
- Priority 4 - queue 4.
- Priority 5 - queue 5.
- Priority 6 - queue 6.
- Priority 7 - queue 7.

802.1D-2004 has the other mappings, the reasons behind them and the recommended practices.

## Security in an Nv2 network

Nv2 security has:

- Hardware-accelerated data encryption with AES-CCM and 128-bit keys.
- A 4-way handshake for key management, similar to the one of 802.11i.
- Pre-shared key authentication, similar to the one of 802.11i.
- Regularly updated group keys (used for broadcast and multicast data).

Nv2 does not use the security mechanisms of 802.11, so its security is configured differently. An Nv2 interface ignores the `security-profile` setting and uses these interface settings:

- `nv2-security` - enables or disables security in the Nv2 network. An access point with security enabled does not accept clients with security disabled, and a client with security enabled does not connect to an access point without security.
- `nv2-preshared-key` - the pre-shared key for authentication. The data encryption keys are derived from it during the 4-way handshake. Two devices need the same pre-shared key to connect. If the keys differ, the connection times out, because the other side cannot read the key exchange messages.
