# Step by step installation

> This page provides a step-by-step guide for installing and configuring LoRa mini-PCIe cards on MikroTik RouterOS, including hardware installation, GUI setup, package management, and initial network server configuration.

# Step by step installation

## LoRa card installation

LtAP LTE kit will be used as an example in this section.

Open your router's case. For LtAP specifically, once you have removed all the screws, carefully move the upper case to the left side, as the LTE antennas are attached to the inner side of it:

![1.png](./img/step-by-step-installation-01.webp)

Insert R11e-LoRa card into the mini-PCIe slot and apply two screws to the threaded inserts:

![LtAP board opened with arrows at the two screws and the R11e-LoRa card in the mini-PCIe slot](./img/step-by-step-installation-02.webp)

Attach antenna to the card (UFL connector). In this case UFL → SMA cable is also used, as the LtAP's case has a specific slot for it.

![LtAP board with arrows at the UFL connector on the LoRa card and the SMA antenna cable](./img/step-by-step-installation-03.webp)

Once the previous steps are done, you can close the router's case and move on to configuration.

## Configuration

### GUI setup

Connect to your router via Winbox or WebFig.

Download WinBox from the [MikroTik download page](https://mikrotik.com/download/winbox).

Run it:

![WinBox login window with arrows at the Neighbors tab, the device MAC address and the Connect button](./img/step-by-step-installation-04.webp)

It is highly recommended to upgrade your RouterOS version to the latest available. Installing the version will perform a reboot:

![WinBox Check For Updates window with arrows at the System menu, Packages and the Download and Install button](./img/step-by-step-installation-05.webp)

If your device does not have the **IoT>LoRa** menu, download "**Extra packages**" specifically for your router's architecture and rOS version. You can see the type of your router's architecture at the top of the Winbox window or in System →  Resources → Architecture Name.
[https://mikrotik.com/download](https://mikrotik.com/download)
![MikroTik download page with RouterOS v7 stable packages for each architecture](./img/step-by-step-installation-06.webp)

Once the package is downloaded and extracted, upload the **IoT** package to your router. It can be done via drag & drop as well. It should appear in the files folder after the upload is complete. Reboot your router (System → Reboot) to install the package:
![WinBox File List with arrows at Files and Upload, and the file dialog with the iot package selected](./img/step-by-step-installation-07.webp)

After the reboot, the package should be visible in the Package list:
![WinBox Package List with the iot package listed and arrows at the System menu and Packages](./img/step-by-step-installation-08.webp)

Check if the LoRa gateway has initialized under **IoT>LoRa>Devices**. If it is an LtAP model, make sure to set USB Type to Mini-PCIe:
![WinBox System RouterBOARD window with the USB dialog set to Mini PCIe, above the LoRa Devices list](./img/step-by-step-installation-09.webp)

Once the gateway has shown up (under **IoT>LoRa>Devices**), select it, choose Network Servers from the default ones or add your own (under **IoT>LoRa>Servers**) and enable it:
![WinBox LoRa Device dialog with arrows at the Devices tab, the network server and the Enable button](./img/step-by-step-installation-10.webp)

Navigate to the Traffic tab to monitor the surrounding nodes sending requests:
![WinBox LoRa Traffic tab listing join-request packets from surrounding nodes](./img/step-by-step-installation-11.webp)

This concludes basic installation and configuration of LoRa mini-PCIe cards. For additional settings check: [General Properties](./docs/internet-of-things/lora/general-properties.md)
