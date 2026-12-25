# Fail-over PtMP CLI example

> Configure automatic failover from 60 GHz to 5 GHz for several stations of one access point with bonding and bridging from the RouterOS command line.

# Fail-over PtMP CLI example

In this example, one access point connects two stations over 60 GHz, with a 5 GHz link as a backup for each station. You can connect up to 8 stations to one access point.

Replace the SSIDs and passwords with your own values, and set `region` to the region where you use the devices. The access point needs a level 4 [license](./docs/getting-started/routeros-licensing/x86/#routeros-license-key-levels).

## Connect to the device

The example starts from an empty configuration. To remove the current configuration, use this command:

```ros
/system/reset-configuration no-defaults=yes
```

:::warning
This command erases the configuration of the device. Make a [backup](./docs/getting-started/configuration-management/backup/) first if you need it.
:::

After this reset, the device has no IP address. Connect to it by its MAC address with WinBox, or with MAC Telnet from another RouterOS device in the same network:

1. Find the MAC address of the device:

   ```ros
   /ip/neighbor/print
   ```

2. Connect to this address and log in:

   ```ros
   /tool/mac-telnet C4:AD:34:84:EE:5D
   ```

The default user name is `admin`. If the device has a password on its label, use that password. Otherwise, the password is empty. To check that you are connected to the correct device, compare the model and serial number in the output of `/system/routerboard/print`.

## Configure the 60 GHz network

On the access point:

```ros
/interface/bridge/add name=bridge priority=0x1000
/interface/w60g/set wlan60-1 mode=ap-bridge region=eu \
    ssid=MySSID password=choosepassword \
    isolate-stations=no disabled=no
```

The low `priority` value makes the access point the root bridge of the Rapid Spanning Tree Protocol (RSTP). If a station becomes the root bridge, other stations can lose traffic for several seconds when the 60 GHz link fails.

`isolate-stations=no` allows traffic between the stations.

On each station:

```ros
/interface/bridge/add name=bridge
/interface/w60g/set wlan60-1 mode=station-bridge region=eu \
    ssid=MySSID password=choosepassword disabled=no
```

## Configure the 5 GHz network

On the access point:

```ros
/interface/wireless/security-profiles/set [find default=yes] \
    mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=choosepassword
/interface/wireless/set wlan1 mode=ap-bridge ssid=MikroTik1 \
    band=5ghz-a/n/ac channel-width=20/40/80mhz-Ceee \
    frequency=auto installation=outdoor country=latvia \
    disabled=no
```

On each station:

```ros
/interface/wireless/security-profiles/set [find default=yes] \
    mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=choosepassword
/interface/wireless/set wlan1 mode=station-bridge ssid=MikroTik1 \
    band=5ghz-a/n/ac channel-width=20/40/80mhz-Ceee \
    frequency=auto installation=outdoor country=latvia \
    disabled=no
```

Set `country` to the country where you use the devices.

:::note
Outdoor 5 GHz channels can require a radar check. During the check, `/interface/wireless/monitor wlan1` shows the status `radar-detecting` on the access point, and the backup link is not available. Wait until the status is `running-ap`.
:::

## Configure the bridge on the access point

The bridge ports of the access point use the interface names of the stations. Check the names when the stations are connected:

```ros
/interface/w60g/station/print
```

The first station of a new configuration gets the name `wlan60-station-1`. If other stations were connected before, the number can be higher.

Add the Ethernet interface, the 5 GHz interface and all station interfaces to the bridge:

```ros
/interface/bridge/port/add bridge=bridge interface=wlan1
/interface/bridge/port/add bridge=bridge interface=wlan60-station-1
/interface/bridge/port/add bridge=bridge interface=wlan60-station-2
/interface/bridge/port/add bridge=bridge interface=ether1
```

## Configure bonding on the stations

On each station, add `wlan60-1` and `wlan1` to a bonding interface, and bridge it with the Ethernet interface:

```ros
/interface/bonding/add name=bond1 mode=active-backup \
    primary=wlan60-1 slaves=wlan60-1,wlan1
/interface/bridge/port/add bridge=bridge interface=bond1
/interface/bridge/port/add bridge=bridge interface=ether1
```

The backup interface can also be an Ethernet interface.

The last command of each block bridges `ether1`. Your session can disconnect at this point. Connect to the device again if this happens.

:::warning
Do not leave the Ethernet ports of the devices in the same network when the wireless link is up. The Ethernet network and the wireless link form a loop, and a ping can pass through the cable instead of the wireless link.
:::

## Check the failover

On a station, `active-ports` shows the interface that carries the traffic. This is the output when the 60 GHz link is lost:

```ros
[admin@MikroTik] > /interface/bonding/monitor bond1 once
            mode: active-backup
    active-ports: wlan1        
  inactive-ports: wlan60-1     
```

When the 60 GHz link returns, the station uses it again. Traffic can stop for about 10 seconds while the bridge of the access point starts to forward on the 60 GHz ports.

Set an administrator password on all devices.

If the link does not work, see the [troubleshooting section](./docs/wireless/w60g/#troubleshoot) of the W60G page.
