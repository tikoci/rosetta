# Fail-over PtP CLI example

> Configure automatic failover from a 60 GHz point-to-point link to a 5 GHz link with active-backup bonding from the RouterOS command line.

# Fail-over PtP CLI example

In this example, two devices with 60 GHz and 5 GHz interfaces form a point-to-point link. Traffic uses the 60 GHz link. When it is lost, active-backup bonding moves the traffic to the 5 GHz link, and moves it back when the 60 GHz link returns.

Replace the SSIDs and passwords with your own values, and set `region` to the region where you use the devices.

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

## Add failover to an existing link

If the devices already have a 60 GHz link from the [PtP CLI example](./docs/wireless/w60g/ptp-cli-example/), do not reset them. Remove the 60 GHz interfaces from the bridge, and then continue with the 5 GHz link. The link does not pass traffic until the bonding is configured, so do not manage a device through this link.

On the bridge device:

```ros
/interface/w60g/set wlan60-1 put-stations-in-bridge=none
```

On the station device:

```ros
/interface/bridge/port/remove [find interface=wlan60-1]
```

`ether1` is already in the bridge, so skip the last command of each bonding block.

## Configure the 60 GHz link

On the bridge device:

```ros
/interface/bridge/add name=bridge
/interface/w60g/set wlan60-1 mode=bridge region=eu \
    ssid=MySSID password=choosepassword disabled=no
```

On the station device:

```ros
/interface/bridge/add name=bridge
/interface/w60g/set wlan60-1 mode=station-bridge region=eu \
    ssid=MySSID password=choosepassword disabled=no
```

Do not set `put-stations-in-bridge` in this setup. The station interface becomes a member of the bonding interface, which is then added to the bridge.

## Configure the 5 GHz link

On the bridge device:

```ros
/interface/wireless/security-profiles/set [find default=yes] \
    mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=choosepassword
/interface/wireless/set wlan1 mode=bridge ssid=MikroTik1 \
    band=5ghz-a/n/ac channel-width=20/40/80mhz-Ceee \
    frequency=auto installation=outdoor country=latvia \
    disabled=no
```

On the station device:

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

## Configure bonding

The bonding interface of the bridge device uses the interface of the connected station. Check its name when the station is connected:

```ros
/interface/w60g/station/print
```

The first station of a new configuration gets the name `wlan60-station-1`. If another station was connected before, the number can be higher.

On the bridge device, add the station interface and `wlan1` to the bonding interface:

```ros
/interface/bonding/add name=bond1 mode=active-backup \
    primary=wlan60-station-1 slaves=wlan60-station-1,wlan1
/interface/bridge/port/add bridge=bridge interface=bond1
/interface/bridge/port/add bridge=bridge interface=ether1
```

On the station device, use `wlan60-1` instead:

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

`active-ports` shows the interface that carries the traffic. On the station device:

```ros
[admin@MikroTik] > /interface/bonding/monitor bond1 once
            mode: active-backup
    active-ports: wlan60-1     
  inactive-ports: wlan1        
```

To test the failover, disable the 60 GHz interface on the station device. The station device then uses `wlan1`:

```ros
/interface/w60g/disable wlan60-1
```

```ros
[admin@MikroTik] > /interface/bonding/monitor bond1 once
            mode: active-backup
    active-ports: wlan1        
  inactive-ports: wlan60-1     
```

Enable the interface again after the test:

```ros
/interface/w60g/enable wlan60-1
```

Set an administrator password on all devices.

If the link does not work, see the [troubleshooting section](./docs/wireless/w60g/#troubleshoot) of the W60G page.
