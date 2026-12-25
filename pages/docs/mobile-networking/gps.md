# GPS

> This page documents GPS configuration and monitoring in MikroTik RouterOS, covering properties like channel selection, coordinate formats, GPS initialization strings, and monitoring commands with parameters such as...

# GPS

This section covers GPS tracking examples. Use it to send RouterOS GPS data to HTTP endpoints, MQTT brokers, and IoT platforms.

<DocCardList />

## Summary

**Package requirement:** `gps`
**Sub-menu:** `/system/gps`
**Standards:** `GPS, NMEA 0183, Simple Text Output Protocol`

Global Positioning System (GPS) is used for determining the precise location of a GPS receiver.

## Configuration Properties

GPS is disabled by default. Set the port that the receiver is connected to and enable GPS; the basic examples below show the steps. With `set-system-time=yes`, RouterOS sets the router's date and time from GPS. Coordinates are shown in the NMEA format by default (`coordinate-format=ddmm`); `dd` selects decimal degrees and `dms` degrees, minutes, and seconds. The [`/system/gps`](./docs/cli-reference/system/gps/) reference describes all properties.

## Monitoring Status

**Command:** `/system/gps/monitor`

This command is used for monitoring the data received from a GPS receiver.

`data-age` shows the time that has passed since the device received the last NMEA message. Without a position fix, `valid` is `no`, and `latitude` and `longitude` are `none`. The [`/system/gps/monitor`](./docs/cli-reference/system/gps/monitor/) reference describes all values.

## Basic examples

Check port usage, as only one instance can use the serial port simultaneously:

```ros
[admin@MikroTik] /port/print
Flags: I - inactive 
 #   DEVICE NAME                     CHANNELS USED-BY                   BAUD-RATE
 0          serial0                         1 Serial Console            auto    
```

In case there is one port and it is used by the console, release it from the console menu:

```ros
[admin@MikroTik] > /system/console/print 
Flags: X - disabled, U - used, F - free
 #   PORT                                                                       TERM                                                                     
 0 U serial0                                                                    vt102 

[admin@MikroTik] > /system/console/disable 0   
```

Adjust port settings specifically for your device (leave "auto" for LtAP mini):

```ros
[admin@MikroTik] /port> set 0 baud-rate=4800 parity=odd
[admin@MikroTik] /port> print detail 
Flags: I - inactive 
 0   name="usb1" used-by="" channels=1 baud-rate=4800 data-bits=8 parity=odd stop-bits=1 flow-control=none
```

Enable GPS:

```ros
[admin@MikroTik] /system/gps> set enabled=yes port=usb1
[admin@MikroTik] /system/gps> print 
          enabled: yes
             port: usb1
          channel: 0
     init-channel: 0
      init-string:
  set-system-time: no
```

Monitor status:

```ros
[admin@MikroTik] /system/gps> monitor  
        date-and-time: 2021-09-07 08:26:26
             latitude: 56.969689
            longitude: 24.162471
              altitude: 25.799999 m
                speed: 0.759320 km/h
  destination-bearing: none
         true-bearing: 185.500000 deg. True
     magnetic-bearing: 0.000000 deg. Mag
                valid: yes
           satellites: 6
          fix-quality: 1
  horizontal-dilution: 1.3
```

## Port and GPS settings for **LtAP**

The GPS receiver of the LtAP is on the port named `gps`, which is preset to a baud rate of 115200. Select the port and enable GPS:

```ros
/system/gps/set port=gps channel=0 enabled=yes
```

We have also created an in-depth article about live GPS tracking, using scripting and a web server: [GPS-tracking](./docs/mobile-networking/gps/gps-tracking-using-http-post.md).

### Troubleshooting

Note that sometimes to make the GPS module recognized in RouterOS you need to change the baud-rate setting in the `/port` menu.

[LtAP mini](https://mikrotik.com/product/ltap_mini) has a low-gain GPS antenna built-in, and for a better experience, we suggest using an additional [external antenna](https://mikrotik.com/product/acgpsa).

Switch between internal and external antennas under the GPS menu:

```ros
[admin@MikroTik] > /system/gps/set gps-antenna-select=external
```

On some modems with GPS support, you need to send multiple init commands for continuous GPS monitoring, for example, for Huawei cards you need to send the "AT^WPDST=1,AT^WPDGP" init string to get continuous monitoring.
