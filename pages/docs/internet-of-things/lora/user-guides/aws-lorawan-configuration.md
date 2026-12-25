# AWS LoRaWAN configuration

> This page guides users through configuring AWS LoRaWAN integration on MikroTik RouterOS, covering gateway registration in AWS IoT Core, certificate generation and importation, and server setup for LNS connectivity.

# AWS LoRaWAN configuration

:::info
This scenario will work starting with RouterOS version **7.14beta8**.
:::

Before we proceed with the settings, you need to create an account in the AWS system. To learn how, see [Create and activate an AWS account](https://aws.amazon.com/premiumsupport/knowledge-center/create-and-activate-aws-account/).

After you are logged-in, go to the **Services>IoT Core** section on the portal.

## AWS - Registering the gateway

The first step is to register the LoRaWAN gateway.

Navigate to the [Gateways](https://eu-central-1.console.aws.amazon.com/iot/home?region=eu-central-1#/wireless/gateways) section (under [LPWAN devices](https://eu-central-1.console.aws.amazon.com/iot/home?region=eu-central-1#/wireless/landing)).

![AWS IoT Core for LoRaWAN Gateways page with the Add gateway button](./img/aws-lorawan-configuration-01.webp)

Click on the "**Add gateway**" button.

### Step 1 - add gateway

- Input the gateway's EUI.
- Select device's frequency band.
- Configure optional fields if required.

![AWS IoT Core Add gateway page with the gateway details form](./img/aws-lorawan-configuration-02.webp)

Finish the step by clicking on the "**Add gateway**" once again.

In RouterOS settings, gateway's EUI and frequency plan can be checked under the **IoT>LoRa>Devices** tab:

![WinBox LoRa Device dialog showing the gateway ID and the EU868 channel plan](./img/aws-lorawan-configuration-03.webp)

### Step 2 - configure your gateway

- Generate a gateway certificate ("**Create certificate**" button), and download the certificate file and private key files ("**Download certificate files**" button).
- Copy CUPS and LNS endpoints and download server trust certificates ("**Download server trust certificates**" button).
- Add suggested gateway permissions.

![AWS IoT Core Configure your gateway page with the gateway certificate, CUPS and LNS endpoints](./img/aws-lorawan-configuration-04.webp)

Finish the step by clicking on "**Submit**".

You will be redirected to the page where your newly created gateway should appear.

## RouterOS - Connecting the gateway

### Uploading and importing certificates

:::info
By default, **lora** service is trusted in the [certificate **trust-store**](./docs/authentication-authorization-accounting/certificates/) and the build-in store already has required AWS Root certificate.
The steps below shows how to get and install Root AWS certificate if you wish to do it manually.

Skip importing AWS Root CA if **lora** service is enabled in the [certificate **trust-store**](./docs/authentication-authorization-accounting/certificates/).
You still need to import unique device certificates.
:::

Before we proceed with the setup, you need to download [Amazon Root CA](https://www.amazontrust.com/repository/) and upload it, together with the gateway certificate file and its key, into the RouterOS file list menu:

![WinBox File List with the Amazon root CA, gateway certificate and private key files highlighted](./img/aws-lorawan-configuration-05.webp)

After the files were uploaded, import the certificates, one by one (under **System>Certificates**):

![WinBox Certificates window with the Import dialog for AmazonRootCA1.pem](./img/aws-lorawan-configuration-06.webp)

Make sure to upload the gateway certificate first and then its key (so that the gateway certificate has both K-key and T-trusted flags present). In the end, you should have all 3 files imported, like so:

![WinBox Certificates list with the Amazon root CA and the gateway certificate imported](./img/aws-lorawan-configuration-07.webp)

### Server configuration

#### LNS scenario

Navigate to the **IoT>LoRa>Servers** tab and add a new server:

![WinBox LoRa Servers tab with the aws server using the LNS protocol, port 443, SSL and the gateway certificate](./img/aws-lorawan-configuration-08.webp)

- Name the server.
- Input the LNS endpoint address (without `wss://` and `:443`).
- Select the LNS protocol.
- Change port to "443".
- Enable SSL checkbox.
- Select the gateway certificate.

Make sure to apply the newly configured server under the **IoT>LoRa>Devices** tab:

![WinBox LoRa Device dialog with the aws network server selected and EU868 channel plan](./img/aws-lorawan-configuration-09.webp)

And then, **enable** the LoRa interface.

#### CUPS scenario

Navigate to the **IoT>LoRa>Servers** tab and add a new server:

![WinBox LoRa Servers tab with the aws server using the CUPS protocol, port 443, SSL and the gateway certificate](./img/aws-lorawan-configuration-10.webp)

- Name the server.
- Input the CUPS endpoint address (without `https://` and `:443`).
- Select the CUPS protocol.
- Change the port to "443".
- Enable the SSL checkbox.
- Select the gateway certificate.

Make sure to apply the newly configured server under the **IoT>LoRa>Devices** tab:

![WinBox LoRa Device dialog with the aws network server selected and EU868 channel plan](./img/aws-lorawan-configuration-11.webp)

And then, **enable** the LoRa interface.

### Connection verification

If everything is configured correctly, you should see a "connected" status on the AWS portal:

![AWS IoT Core gateway details page showing the connected status](./img/aws-lorawan-configuration-12.webp)
