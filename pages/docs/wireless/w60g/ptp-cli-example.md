# PtP CLI example

> Configure a transparent point-to-point bridge between two MikroTik 60 GHz devices from the command line.

# PtP CLI example

This example connects two Ethernet networks with a transparent 60 GHz bridge. Replace the SSID and the password with your own values, and set `region` to the region where you use the devices.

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

## Configure the bridge device

The device in the `bridge` mode is the access point of the link. `put-stations-in-bridge` adds the interface of the connected station to the bridge:

```ros
/interface/bridge/add name=bridge
/ip/address/add address=192.168.99.1/24 interface=bridge
/interface/w60g/set wlan60-1 mode=bridge region=eu \
    ssid=MySSID password=choosepassword \
    put-stations-in-bridge=bridge disabled=no
/interface/bridge/port/add bridge=bridge interface=ether1
```

## Configure the station device

Use the same SSID and password. On the station, add the `wlan60-1` interface to the bridge:

```ros
/interface/bridge/add name=bridge
/interface/bridge/port/add bridge=bridge interface=wlan60-1
/ip/address/add address=192.168.99.2/24 interface=bridge
/interface/w60g/set wlan60-1 mode=station-bridge region=eu \
    ssid=MySSID password=choosepassword disabled=no
/interface/bridge/port/add bridge=bridge interface=ether1
```

The last command of each block bridges `ether1`. Your session can disconnect at this point. Connect to the device again if this happens.

:::warning
Do not leave the Ethernet ports of the devices in the same network when the wireless link is up. The Ethernet network and the wireless link form a loop, and a ping can pass through the cable instead of the wireless link.
:::

## Check the link

On the bridge device, the station interface has the `R` flag when the station is connected:

```ros
[admin@MikroTik] > /interface/w60g/station/print detail
Flags: R - RUNNING
0  R name="wlan60-station-1" parent=wlan60-1 remote-address=04:CE:14:F7:89:04
     mtu=1500 mac-address=04:CE:14:F7:88:F7 arp=enabled arp-timeout=auto
     put-in-bridge=parent
```

From the station, ping the bridge device to check that traffic passes through the link:

```ros
/ping 192.168.99.1 count=3
```

Set an administrator password on all devices.

If the link does not work, see the [troubleshooting section](./docs/wireless/w60g/#troubleshoot) of the W60G page.
