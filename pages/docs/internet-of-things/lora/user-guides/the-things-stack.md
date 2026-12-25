# The Things Stack

> This page guides MikroTik RouterOS users through registering LoRaWAN gateways with The Things Stack, covering UDP and LNS/CUPS protocols. It explains how to find Gateway EUI values, configure server settings,...

# The Things Stack

[The Things Stack](https://console.cloud.thethings.network/) is a new version of The Things network.

![The Things Network cluster picker with Europe 1, North America 1 and Australia 1](./img/the-things-stack-01.webp)

Choose your region and log in with The Things network account or other credentials.

## Registering gateway

Once logged in, navigate to "Go to gateways":

![The Things Stack welcome page with Go to applications and Go to gateways](./img/the-things-stack-02.webp)

Register a gateway by clicking on the "**+ Register gateway**" button:

![The Things Stack Gateways page with the Register gateway button](./img/the-things-stack-03.webp)

From here, there are two ways a gateway can connect to the server:

- using UDP protocol;

- using LNS/CUPS protocol.

### UDP scenario

:::warning
[LNS/CUPS](./docs/internet-of-things/lora/user-guides/the-things-stack/#lns-and-cups-scenario) is much more secure and we advise using it instead!
:::
UDP is a legacy method of the communication between the server and the gateway.

#### UDP protocol gateway registration

Fill in the blank spaces. Input **Gateway EUI**. Make sure to select a correct frequency plan. Do not enable the "**Require authenticated connection**" option (it is used for LNS and CUPS)!

![The Things Stack Register gateway form with the Gateway EUI, ID and frequency plan](./img/the-things-stack-04.webp)

In RouterOS, the **Gateway EUI** value can be found under "**IoT>LoRa>Devices>Gateway ID**":

![WinBox LoRa Device dialog with the gateway enabled and its gateway ID](./img/the-things-stack-05.webp)

For additional information check their [documentation page](https://www.thethingsindustries.com/docs/getting-started/).

#### UDP protocol RouterOS configuration

Double-check that the correct TTN server is selected by the LoRa device (in RouterOS) and that the server setting uses "UDP" protocol:

![The Things Stack gateway page above the WinBox LoRa Servers tab using the UDP protocol](./img/the-things-stack-06.webp)

### LNS and CUPS scenario

[**LNS/CUPS**](https://www.thethingsindustries.com/docs/hardware/gateways/concepts/lora-basics-station/) are modern protocols. They provide more security, by using TCP (TLS), where every packet gets encrypted, and they introduce gateway authentication using certificates (among other new features).

#### LNS and CUPS protocol gateway registration

Fill in the blank spaces. Input **Gateway EUI**. Make sure to select a correct frequency plan. Enable "**Require authenticated connection**" and the follow-up (for LNS) "**Generate API key for LNS**" and (for CUPS) "**Generate API key for CUPS**" options:

![The Things Stack Register gateway form with the authenticated connection and API key options enabled](./img/the-things-stack-07.webp)

In RouterOS, the **Gateway EUI** value can be found under "**IoT>LoRa>Devices>Gateway ID**":

![WinBox LoRa Device dialog with the gateway enabled and its gateway ID](./img/the-things-stack-05.webp)

After clicking on the "**Register gateway**" button, you should be prompted to download the keys. Download them.

To view LNS and CUPS keys, inspect download files. LNS key should also be visible under the "**LoRa Basics Station LNS authentication Key**" field:

![The Things Stack gateway general settings with the LNS authentication key field](./img/the-things-stack-08.webp)

For additional information check their [documentation page](https://www.thethingsindustries.com/docs/getting-started/).

#### LNS protocol RouterOS settings

Make sure that the correct TTN server is selected, that the correct port is configured (TTN expects LNS over 8887), that LNS protocol is chosen, that the LNS key (from the "**LoRa Basics Station LNS authentication Key**" field) is input and that "**SSL**" checkbox is enabled:

![The Things Stack gateway page above WinBox LoRa Servers and the TTN V3 server dialog with LNS, key and SSL highlighted](./img/the-things-stack-09.webp)

In case you are using default settings, gateway's internal [**builtin-trust-store**](./docs/authentication-authorization-accounting/certificates/#settings) should be enabled for the **lora** service and should already have required Root CA pre-installed. **You can skip to the next step**.

**Optionally**, if you have disabled [**builtin-trust-store**](./docs/authentication-authorization-accounting/certificates/#settings) and if you want to upload certificates manually, download and import [Root Certificates](https://www.thethingsindustries.com/docs/reference/root-certificates/).

After the certificate file was downloaded, drag and drop it into the RouterOS file menu and import the certificate list:

![WinBox File List with the uploaded certificate list file and the Certificates Import dialog](./img/the-things-stack-10.webp)

This should make the certificate list trusted:

![WinBox Certificates list with the trusted certificate authorities imported](./img/the-things-stack-11.webp)

#### CUPS protocol RouterOS settings

Make sure that the correct TTN server is selected, that the correct port is configured (TTN expects CUPS over 443), that CUPS protocol is chosen, that the CUPS key is input (obtained from the downloaded cups.key file during the gateway registration step) and that the "**SSL**" checkbox is enabled:

![The Things Stack gateway page above WinBox LoRa server TTN V3 (eu1) with CUPS, port 443 and SSL set](./img/the-things-stack-12.webp)

In case you are using default settings, gateway's internal [**builtin-trust-store**](./docs/authentication-authorization-accounting/certificates/#settings) should be enabled for the **lora** service and should already have required Root CA pre-installed. **You can skip to the next step**.

**Optionally**, if you have disabled [**builtin-trust-store**](./docs/authentication-authorization-accounting/certificates/#settings) and if you want to upload certificates manually, download and import [Root Certificates](https://www.thethingsindustries.com/docs/reference/root-certificates/).

After the certificate file was downloaded, drag and drop it into the RouterOS file menu and import the certificate list:

![WinBox File List with the uploaded certificate list file and the Certificates Import dialog](./img/the-things-stack-10.webp)

This should make the certificate list trusted:

![WinBox Certificates list with the trusted certificate authorities imported](./img/the-things-stack-11.webp)

### Gateway registration verification

If everything is configured correctly, right after you enable the LoRa interface in RouterOS ("**IoT>LoRa>Devices>Enable**"):

![WinBox LoRa Device dialog showing the gateway enabled and starting](./img/the-things-stack-13.webp)

You should see the gateway connection "Live data" update:

![The Things Stack gateway overview with the live data updating](./img/the-things-stack-14.webp)

## Registering the node

In this section, we will showcase how to add MikroTik's **TG-LR** tags ([**TG-LR82**](https://mikrotik.com/product/tg_lr82) or [**TG-LR92**](https://mikrotik.com/product/tg_lr92)) to the portal.

The same principles apply to other vendor nodes/sensors/tags.

### Create application

On the TTS portal, navigate to the "**Applications**" tab and click on "**add application**":

![The Things Stack Applications page with the Add application button](./img/tts_appli_1.png)

Input the ID you want it to have, name it, add description, and create it ("**Create application**"):

![The Things Stack Create application form with ID, name and description](./img/tts_appli_2.png)

### Register end device

Under the application you've just created, navigate to "**End devices**" tab and "**+ Register end device**":

![The Things Stack application End devices page with the Register end device button](./img/tts_device_1.png)

You can "Select the end device in the LoRaWAN Device Repository" (and automate the process) or you can add it manually ("Enter end device specifics manually"):

![The Things Stack Register end device form with manual input, frequency plan and LoRaWAN version](./img/tts_device_2.png)

- Input "**Frequency plan**" (for example, *Europe 863-870 MHz (SF9 for RX2 - recommended)*, depending on which frequency your tag supports);
- "**LoRaWAN version**" ("*LoRaWAN Specification 1.0.4*");
- "**Regional Parameters version**"" ("*RP002 Regional Parameters 1.0.4*").

Find "**JoinEUI**", "**DevEUI**" and "**AppKey**" printed on the label within the package and continue with provisioning information:

![The Things Stack provisioning information with JoinEUI, DevEUI, AppKey and end device ID](./img/tts_device_3.png)

- Input "**JoinEUI**" from the label, "Confirm" it;
- Input "**DevEUI**" from the label;
- Input "**AppKey**" from the label;
- ID/name your tag;
- Click on "**Register end device**".

### Enable decoder

:::info
If you skip this step, TTS portal will only display "raw hex" payloads.
:::

In order for the server to display the tag's data in a readable/understandable format, it first needs to be able to "decode" the payloads it receives.
You can input decoder script in the "[Payload formatters](https://www.thethingsindustries.com/docs/integrations/payload-formatters/)" section under the newly created tag options:

![The Things Stack Payload formatters page with a custom JavaScript formatter](./img/payload_decoder.png)

- Select "Custom Javascript formatter";
- Copy/Paste the content of the [provided script **tg-lrx2-2.0-ul-dec.js**](./hardware/tg-lr-setup-guide/#quickstart-guide) into the "Formatter code" field and "Save changes".

### Power on the tag

Please check our full guide on the [TG-LR options](./hardware/tg-lr-setup-guide/).

From the get-go, the tag will be in the "Shutdown" mode (sleeping).

To activate it, check our [Quickstart Guide](./hardware/tg-lr-setup-guide/#quickstart-guide), and simply hold the magnet against the reed switch for about ~1.5 seconds until you see x2 LED blinks (after which remove the magnet).

### Node registration verification

As soon as the node gets powered on, it should start attempting to [join the network](https://www.thethingsnetwork.org/docs/lorawan/end-device-activation/).

End device will send "Join-request" packet and will expect "Join-accept" in return.

In RouterOS, you can see the exchange in the "**IoT>LoRa>Traffic**" tab:

![WinBox LoRa Traffic tab showing the join exchange](./img/joinreq_joinacpt.png)

Lastly, you should be able to confirm registration per the TTS logs:

![The Things Stack end device live data log showing the join and uplink messages](./img/tag_reg_verification.png)
