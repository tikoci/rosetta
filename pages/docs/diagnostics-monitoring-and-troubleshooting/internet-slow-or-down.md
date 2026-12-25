# Internet is slow or down

> Find out why the internet is slow or down on a MikroTik router: check the link, the address, the default route, DNS and the firewall in order, then find a full link, a busy router, Wi-Fi or cable problems.

# Internet is slow or down

This page helps to find where the problem is: in the provider's network, on the router, or between the router and one device. The commands are for a home or office router with the default configuration, where `ether1` is the internet port and `bridge` is the local network. Run them in a terminal, for example **New Terminal** in WinBox.

First check a second device, connected to the router with a cable:

| What you see | Start with |
| :-- | :-- |
| No device has internet | The internet is down |
| Only devices on Wi-Fi have the problem | Slow on Wi-Fi only |
| Only one device has the problem | The settings of that device: its address, gateway and DNS server |
| Web pages do not open, but some applications work | Check DNS |
| Everything works, but slowly | The internet is slow |

## The internet is down

Do these checks in order. The first one that fails shows where the problem is.

### Check the address

If the provider gave you a user name and a password, the connection uses PPPoE. Check the PPPoE client:

```ros
/interface/pppoe-client/monitor pppoe-out1 once
```

The status must be `connected`. If it is not, see [the PPPoE page](./docs/virtual-private-networks/pppoe/#troubleshoot). With PPPoE, skip the DHCP client: it can show `searching...` although the connection works.

On other connections, the router usually gets its address with DHCP:

```ros
/ip/dhcp-client/print
```

- `bound` in the `STATUS` column: the router has an address. Continue with the next check.
- `searching...`: no DHCP server answers. Check the cable between `ether1` and the device of the provider, restart that device, and ask the provider about an outage.
- `stopped`, or an empty list: the DHCP client is disabled or was removed. If the provider gave you a fixed address, compare it with the list in `/ip/address/print`.

### Check the connection to the internet

Ping an address on the internet that answers pings, for example `1.1.1.1`:

```ros
/ping 1.1.1.1 count=4
```

If there are replies, the connection works. Continue with DNS. If there are none, look at the default route:

```ros
/ip/route/print where dst-address=0.0.0.0/0
```

- No route with the flag `A`: the router does not know where to send the traffic. Check `add-default-route` of the DHCP or PPPoE client.
- A route with the flag `A`: ping the address in its `GATEWAY` column. If the gateway answers and the internet does not, the problem is most likely in the network of the provider. [Traceroute](./docs/diagnostics-monitoring-and-troubleshooting/traceroute/#find-where-the-path-breaks) shows how far the packets get. Some gateways do not answer pings.

### Check DNS

DNS translates names to addresses. When it fails, web pages do not open, although the connection works:

```ros
[admin@MikroTik] > :put [:resolve mikrotik.com]
failure: dns server failure (:resolve; line 1)
[admin@MikroTik] > /ping mikrotik.com count=1
failure: resolve failed (/tool/ping; line 1)
```

When DNS works, the first command prints an address. If it fails, look at the servers that the router uses with `/ip/dns/print`, and try another server:

```ros
/ip/dns/set servers=1.1.1.1,8.8.8.8
```

If the router resolves names and the devices do not, see [Check and troubleshoot DNS](./docs/network-management/dns/#check-and-troubleshoot).

### Check the devices behind the router

If the router reaches the internet and the devices do not, the source NAT rule or the firewall is the likely cause. The rule must be there and must not have the flag `X` (disabled) or `I` (invalid):

```ros
/ip/firewall/nat/print where chain=srcnat
```

See [First Time Configuration](./docs/getting-started/first-time-configuration/) for the rule. The interface of the internet connection, for example `pppoe-out1`, must be in the `WAN` list that the rule uses: check with `/interface/list/member/print`.

## The internet is slow

### Find out if the link is full

When a download or an upload fills the link, the packets of all other applications wait in a queue. Web pages, games and calls become slow, although nothing is broken. A ping shows this. Run it when nobody uses the internet, and again when it is slow:

```ros
/ping 1.1.1.1 count=5
```

If the time is much higher or replies are lost only when the link is in use, the link is full. If the results are the same, continue with the check of the router.

In the following examples, 203.0.113.1 is a host on the internet. Here nobody uses the link:

```ros
[admin@MikroTik] > /ping 203.0.113.1 count=5
  SEQ HOST                                     SIZE TTL TIME       STATUS      
    0 203.0.113.1                                56  63 832us     
    1 203.0.113.1                                56  63 832us     
    2 203.0.113.1                                56  63 788us     
    3 203.0.113.1                                56  63 937us     
    4 203.0.113.1                                56  63 897us     
    sent=5 received=5 packet-loss=0% min-rtt=788us avg-rtt=857us 
   max-rtt=937us 
```

This is the same ping while a download fills the link. The replies take almost a second, and some are lost:

```ros
[admin@MikroTik] > /ping 203.0.113.1 count=5
  SEQ HOST                                     SIZE TTL TIME       STATUS      
    0 203.0.113.1                                56  63 960ms651us
    1 203.0.113.1                                56  63 709ms554us
    2 203.0.113.1                                56  63 979ms542us
    3 203.0.113.1                                                  timeout     
    4 203.0.113.1                                                  timeout     
    sent=5 received=3 packet-loss=40% min-rtt=709ms554us avg-rtt=883ms249us 
   max-rtt=979ms542us 
```

Compare the current rate of the internet port with the speed that you pay for:

```ros
/interface/monitor-traffic ether1
```

Press <kbd>Control</kbd>+<kbd>C</kbd> to stop. `rx-bits-per-second` is the download and `tx-bits-per-second` the upload. If one of them is close to the speed of your connection, find the device that uses it. In [Torch](./docs/diagnostics-monitoring-and-troubleshooting/torch/#find-the-host-that-uses-the-bandwidth) on the local network, `TX` is what a device downloads and `RX` what it uploads:

```ros
/tool/torch bridge src-address=0.0.0.0/0 duration=20s
```

While Torch runs, the router turns FastTrack off, and the CPU load can rise.

To keep the connection usable when the link is full, limit the traffic to slightly less than the speed of the link and share it between the devices, see [CAKE](./docs/firewall-and-quality-of-service/queues/queue-types/cake/). To limit one device, see [Simple queue](./docs/firewall-and-quality-of-service/queues/simple-queue/). Simple queues do not limit FastTracked connections, so do the FastTrack step on these pages first.

### Find out if the router is busy

Run a speed test on a computer that is connected with a cable, and look at the CPU of the router at the same time:

```ros
/tool/profile cpu=all duration=10
```

If one core is close to 100% during the test, the router is the limit. The [Profiler](./docs/diagnostics-monitoring-and-troubleshooting/profiler/) page explains the names in the list. In the default configuration, a FastTrack rule lowers the CPU load of forwarded traffic. Check that nobody disabled it:

```ros
/ip/firewall/filter/print where action=fasttrack-connection
```

A disabled rule has the flag `X`. If you use simple queues, the rule can be disabled on purpose: leave it disabled, or the queues stop working for most of the traffic.

### Check the cable and the port

A damaged cable can lower the speed of a port. Look at the `rate` of the internet port and of the port of a slow computer:

```ros
/interface/ethernet/monitor ether1 once
```

If a port that supports 1 Gbps shows `100Mbps`, replace the cable, and check that the device at the other end supports the higher speed. The [Ethernet](./docs/wired-connections/ethernet/#detect-cable-problems) page shows how to test a cable.

### Some pages do not open, or stop loading

If ping works and only some web pages fail, the cause can be the MTU: large packets do not pass through the path. This happens mostly with PPPoE and VPN connections. See [Find the path MTU](./docs/diagnostics-monitoring-and-troubleshooting/ping/#find-the-path-mtu).

## Slow on Wi-Fi only

If a computer with a cable is fast and Wi-Fi is slow, look at the signal of the connected devices:

```ros
/interface/wifi/registration-table/print
```

If the Wi-Fi interface is named `wlan1`, use `/interface/wireless/registration-table/print`.

A device with a weak signal gets a low speed, for example `-80` is much weaker than `-50`. Move it closer to the access point, or add another access point. If the signal is good, other networks can use the same channel, see [Scan the air](./docs/wireless/wifi/#scan-the-air). A frequency scan disconnects the Wi-Fi devices, so run it from a computer with a cable.

## When you contact the provider or MikroTik support

Write down when the problem happens, whether it affects devices with a cable, and the results of the checks on this page. For MikroTik support, create a [supout.rif](./docs/getting-started/supout-rif/) file while the problem is present.
