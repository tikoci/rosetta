# Interworking profiles

> Interworking profiles of the wireless package: IEEE 802.11u and Hotspot 2.0 information that an access point gives to clients in beacons and ANQP responses, the NAI realm encoding, and a Hotspot 2.0 access point for...

# Interworking profiles

**Package:** `wireless`

**Sub-menu:** `/interface/wireless/interworking-profiles`

## Interworking

For a better Wireless network experience, information about the network must be exchanged between Access Points and Wireless client devices. The information that can be found in basic Wireless beacons and probe requests is limited. For this reason, the IEEE 802.11u™-2011 (Interworking with External Networks) standard was created that specifies how devices should exchange information between each other. Network discovery and Access Point selection process can be enhanced with the interworking service. Wireless client devices can have more criteria upon which they can choose the network with which to associate.

## Hotspot 2.0

Hotspot 2.0 is a specification of the Wi-Fi Alliance. It makes connecting to Wi-Fi networks more like connecting to a cellular network. Hotspot 2.0 access points require WPA2 authentication. Hotspot 2.0 relies on interworking and adds its own properties and procedures.

Interworking profiles follow the IEEE 802.11u and Hotspot 2.0 Release 1 specifications.

:::info
This page describes interworking for the `wireless` package (`/interface/wireless`). For the `wifi` package (`/interface/wifi`), see [Interworking for WiFi6](./docs/wireless/wifi/interworking-for-wifi6/).
:::

## Profile settings

An interworking profile is assigned to a wireless interface with its `interworking-profile` setting. The profile settings and their defaults are in the [`interworking-profiles` CLI reference](./docs/cli-reference/interface/wireless/interworking-profiles/). They form three groups:

- The interworking element in beacons and probe responses: `network-type`, `internet`, `asra`, `esr`, `uesa`, `venue` and `hessid`.
- ANQP elements. Beacons and probe responses do not carry all the information a client needs. The access network query protocol (ANQP) lets a client query the access point only for the information it needs before it associates, which keeps the beacons and probe responses small. These elements are `3gpp-raw`, `3gpp-info`, `authentication-types`, `connection-capabilities`, `domain-names`, `ipv4-availability`, `ipv6-availability`, `realms`, `realms-raw`, `roaming-ois` and `venue-names`.
- Hotspot 2.0 ANQP elements, which use a vendor-specific ANQP element ID: `hotspot20`, `hotspot20-dgaf`, `operational-classes`, `operator-names` and the `wan-*` settings.

### Realms raw

**realms-raw** - a list of strings with hex values. Each string specifies the contents of "NAI Realm Tuple", excluding the "NAI Realm Data Field Length" field.

Each hex encoded string must consist of the following fields:

```text
- NAI Realm Encoding (1 byte)
- NAI Realm Length (1 byte)
- NAI Realm (variable)
- EAP Method Count (1 byte)
- EAP Method Tuples (variable)
```

For example, the value "00045465737401020d00" decodes as:

```text
- NAI Realm Encoding: 0 (rfc4282)
- NAI Realm Length: 4
- NAI Realm: Test
- EAP Method Count: 1
- EAP Method Length: 2
- EAP Method Tuple: TLS, no EAP method parameters
```

Setting `realms-raw=00045465737401020d00` gives the same advertisement as `realms=Test:eap-tls`.

802.11-2016, section 9.4.5.10, has the full NAI Realm encoding.

## Hotspot 2.0 access point for Orion Wifi

This guide sets up a MikroTik access point for Orion Wifi. The main steps are the same for other providers. Orion Wifi uses RADIUS over TLS (RadSec) to encrypt the AAA traffic end to end, so the RADIUS connection between the access point and Orion Wifi must use RadSec. The access point either uses RadSec itself (native RadSec), or sends RADIUS to a RadSec proxy (radsecproxy) in the local network, which forwards it to Orion Wifi over the internet.

### Native RadSec: RADIUS client

Import the RadSec certificates you downloaded from Orion. In WinBox, drag and drop the files into **Files**, then import them in **System** > **Certificates**. In the console:

```ros
/certificate

```

![WinBox File List with bw.radsec.cacert.pem, the System > Certificates menu and the certificate Import dialog](./img/interworking-profiles-01.webp)

![Certificate Import dialog with cert.pem selected](./img/interworking-profiles-02.webp)

![Certificate Import dialog with key.pem selected](./img/interworking-profiles-03.webp)

The imported certificates:

![Certificates list with the trusted bw.radsec CA certificate and cert.pem_0 with its private key](./img/interworking-profiles-04.webp)

Add the RADIUS client with the `radsec` protocol:

![New RADIUS Server for the wireless service with address 216.239.32.91, protocol radsec, timeout 1500 ms and certificate cert.pem_0](./img/interworking-profiles-05.webp)

```ros
/radius
add address=216.239.32.91 certificate=cert.pem_0 protocol=radsec \
    service=wireless timeout=1s500ms
```

### RadSec proxy: RADIUS client

With a RadSec proxy that is already configured with the Orion Wifi credentials, the access point sends plain RADIUS to the proxy. Use the secret configured on the proxy. Here the proxy runs on `192.168.88.233`:

![New RADIUS Server for the wireless service with address 192.168.88.233, protocol udp and timeout 1500 ms](./img/interworking-profiles-14.webp)

```ros
/radius
add address=192.168.88.233 secret=yourSecret service=wireless \
    timeout=1s500ms
```

### Security profile and interface

Create a security profile for 802.1X authentication:

![New Security Profile dot1x_profile with dynamic keys, WPA2 EAP, aes ccm ciphers and management protection allowed](./img/interworking-profiles-06.webp)

![RADIUS tab of the dot1x_profile security profile with EAP Accounting selected](./img/interworking-profiles-07.webp)

![EAP tab of the dot1x_profile security profile with EAP method passthrough](./img/interworking-profiles-08.webp)

```ros
/interface/wireless/security-profiles
add name=dot1x_profile mode=dynamic-keys \
    authentication-types=wpa2-eap management-protection=allowed \
    supplicant-identity="" radius-eap-accounting=yes \
    eap-methods=passthrough
```

Assign the security profile to the wireless interface. In WinBox, click **Advanced Mode** to see all settings:

![wlan1 Wireless tab in AP bridge mode with SSID MikroTik and security profile dot1x_profile](./img/interworking-profiles-09.webp)

```ros
/interface/wireless
set [ find default-name=wlan1 ] mode=ap-bridge \
    security-profile=dot1x_profile wps-mode=disabled
```

Make sure the interface has the right `country`. The example uses `wlan1`; the same works for other interfaces.

### Interworking profile

Create the interworking profile (Hotspot 2.0):

![New Interworking Profile Orion_MikroTik with network type public chargeable, venue business unspecified and Internet selected](./img/interworking-profiles-10.webp)

![ANQP tab with domain and realm orion.area120.com, IPv4 public, three roaming OIs and venue name Orion:eng](./img/interworking-profiles-11.webp)

![Hotspot 2.0 tab with Hotspot 2.0 and DGAF selected, operator name Orion:eng, WAN downlink and uplink 50 and WAN status up](./img/interworking-profiles-12.webp)

```ros
/interface/wireless/interworking-profiles
add name=Orion_MikroTik network-type=public-chargeable \
    venue=business-unspecified venue-names=Orion:eng \
    domain-names=orion.area120.com ipv4-availability=public \
    operator-names=Orion:eng realms=orion.area120.com:eap-tls \
    roaming-ois=f4f5e8f5f4,baa2D00100,baa2d00000 \
    wan-downlink=50 wan-uplink=50 wan-status=up
```

:::warning
The value `50` of `wan-downlink` and `wan-uplink` is a placeholder: set the values of your connection. Some client devices use them to decide whether to join the network. Set `venue`, `venue-names` and the other settings for your location. `domain-names` must be the domain of the Hotspot 2.0 operator.
:::

Assign the interworking profile to the interface. In WinBox, the field shows in **Advanced Mode**:

![wlan1 Wireless tab with the interworking profile Orion_MikroTik](./img/interworking-profiles-13.webp)

```ros
/interface/wireless/set wlan1 interworking-profile=Orion_MikroTik
```

Check that `wlan1` uses both profiles. Here the interfaces are still disabled; enable `wlan1` when the RADIUS connection is ready:

```ros
/interface/wireless/print \
    proplist=name,security-profile,interworking-profile
```

```text
Flags: X - DISABLED
0  X name="wlan1" security-profile=dot1x_profile
     interworking-profile=Orion_MikroTik

1  X name="wlan2" security-profile=default interworking-profile=disabled
```

Orion uses the NAS identifier to tell networks apart. The NAS identifier is the system identity; change it with `/system/identity/set name=exampleName`.

When the RADIUS connection works, clients with the right Hotspot 2.0 profile installed can connect.

## Troubleshooting

The RADIUS menu shows the RADIUS message counters:

![RADIUS server 216.239.32.91 Status tab with request, accept, reject and timeout counters](./img/interworking-profiles-15.webp)

In the console, run `/radius/monitor 0`, where `0` is the number of the RADIUS client in `/radius/print`. For more detail, add a logging rule with `/system/logging/add topics=radius,debug,packet` and check the [log](./docs/diagnostics-monitoring-and-troubleshooting/log/).

The registration table shows the connected clients, `/interface/wireless/registration-table/print`:

![Wireless Registration table with one client connected to wlan1](./img/interworking-profiles-16.webp)
