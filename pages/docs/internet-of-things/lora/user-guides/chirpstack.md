# ChirpStack

> This page guides MikroTik RouterOS users through registering LoRaWAN gateways with ChiprStack open-source server.

# ChirpStack

[ChirpStack](https://www.chirpstack.io/) is an open-source LoRaWAN server, which you can install locally.

After the server is up and running, log into the ChirpStack management portal.

## Gateway Registration

### Registering gateway

Navigate to "Tenant>Gateways" section and "Add gateway":

![ChirpStack Gateways page with no gateways and the Add gateway button](./img/chirpstack_reg_gw.png)

Name the device, and enter "Gateway ID":

![ChirpStack Add gateway form with the gateway ID field](./img/chirpstack_reg_gw_2.png)

In RouterOS, the **Gateway EUI** value can be found under "**IoT>LoRa>Devices>Gateway ID**"):

![WinBox LoRa Device dialog with the gateway enabled and its gateway ID](./img/chirpstack-01.webp)

### Connecting gateway

The gateway can be connected via either **UDP** or **LNS**. See ChirpStack documentation for more details on how to configure both.

In RouterOS, add a new server, pointing at the ChripStack's IP/domain name. If using UDP:

```ros
/iot lora servers
add address=10.x.x.x name=Chirpstack protocol=UDP
```

If using LNS:

```ros
/iot lora servers
add address=10.x.x.x name=Chirpstack port=3001 protocol=LNS ssl=no
```

:::info
Port, address and SSL option can differ depending on how you setup ChirpStack itself.
:::

Make sure that the interface is disabled (otherwise you will not be able to apply any changes):

```ros
/iot lora disable [find]
```

Attach the server to the interface:

```ros
/iot lora set servers=Chirpstack [find]
```

Enable the interface:

```ros
/iot lora enable [find]
```

### Gateway registration verification

In RouterOS, you can confirm that the gateway connected using logs:

```ros
/log print where topics ~"lora"
```

You should see "forwarder is ready" message:

```text
 2026-06-15 14:31:09 lora,info [FWD] gateway-0 forwarder started
 2026-06-15 14:31:22 lora,info [FWD] gateway-0 forwarder is ready
 2026-06-15 14:31:41 lora,debug [FWD] gateway-0, Rx, Freq 868.100, CRC Error
 2026-06-15 14:32:10 lora,debug [FWD] gateway-0, Rx, Freq 867.100, CRC Error
```

On the ChirpStack portal, check status under the "Gateway" dashboard ("Tenant>Gateway" section):

![ChirpStack Gateways list showing the gateway as online](./img/chirpstack_reg_gw3.png)

## Node registration

### Create device profile

Add a new ["Device Profile"](https://www.chirpstack.io/docs/chirpstack/use/device-profiles.html):

![ChirpStack Add device profile page with region, MAC version and regional parameters](./img/chirpstack_device_profile.png)

Configure "*Region*", "*MAC version*", "*Regional parameters revision*", "*ADR algorithm*" and other settings, depending on what your node/sensor supports.
Optionally, you can enable different classes (like Class B).

For the MikroTik **TG-LR** tag, see the [TG-LR setup guide](./hardware/tg-lr-setup-guide/).

Add "Payload codec":

![ChirpStack Add device profile Codec tab with a JavaScript payload codec](./img/chirpstack_device_profile2.png)

- Select "JavaScript functions";
- Copy/Paste the content of the [provided script **tg-lrx2-2.0-ul-dec.js**](./hardware/tg-lr-setup-guide/#quickstart-guide) into the "Codec functions" field and "Submit".

### Create application

Add a new ["Application"](https://www.chirpstack.io/docs/chirpstack/use/applications.html):

![ChirpStack Add application form with a name field](./img/chirpstack_appli.png)

### Create device

If you are using **TG-LR** MikroTik tags, find "**JoinEUI**", "**DevEUI**" and "**AppKey**" printed on the label within the package. If you are using another vendor sensors, find out what they are through the manufacturer.

Add a new ["Device"](https://www.chirpstack.io/docs/chirpstack/use/devices.html) under previously created "Application":

![ChirpStack Add device form with Device EUI, Join EUI and device profile](./img/chirpstack_device.png)

Input "**Device EUI**", "**Join EUI**", select previously created "Device profile" and "Submit".

Lastly:

![ChirpStack device Keys page with the Application key field](./img/chirpstack_device2.png)

Input "**Application key**" and "Submit".

### Power on the tag

Please check our full guide on the [TG-LR options](./hardware/tg-lr-setup-guide/).

From the get-go, the tag will be in the "Shutdown" mode (sleeping).

To activate it, check our [Quickstart Guide](./hardware/tg-lr-setup-guide/#quickstart-guide), and simply hold the magnet against the reed switch for about ~1.5 seconds until you see x2 LED blinks (after which remove the magnet).

:::info
When using another vendor sensor, find out how to activate it.
:::

### Node registration verification

As soon as the node gets powered on, it should start attempting to join the network.

End device will send "Join-request" packet and will expect "Join-accept" in return.

In RouterOS, you can see the exchange in the "**IoT>LoRa>Traffic**" tab:

![WinBox LoRa Traffic tab showing the join exchange](./img/joinreq_joinacpt.png)

On the portal, you should be able to confirm registration per the "LoRaWAN frames" tab:

![ChirpStack device LoRaWAN frames tab listing the join frames](./img/chirpstack_verification.png)
