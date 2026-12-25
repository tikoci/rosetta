# Netinstall for Windows

> Install or reinstall RouterOS with Netinstall on Windows: prepare the computer with a static IP address, start Netinstall, connect the device in Etherboot mode, choose the packages and options such as keep old...

# Netinstall for Windows

This guide explains how to install RouterOS on a MikroTik device with [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/) on a Windows computer.

## Prerequisites

:::tip
Make sure you have set a static IP address on your computer's interface before running the netinstall tool.
:::

- Download the **Netinstall** utility (Stable, Testing or Development version) from the [downloads](https://mikrotik.com/download) page.
- Download the RouterOS **System Package** and the extra packages you need or that the device requires (for example `wireless`, `wifi-qcom` or `container`) from the [downloads](https://mikrotik.com/download) page.

:::tip
Select a RouterOS version marked as **Long-term** or **Stable**. Choose the architecture of the device (for example ARM64, ARM, MIPSBE or TILE). If you are unsure, download the RouterOS packages for all architectures: Netinstall shows only the packages that match the selected device.
:::

The tool requires the target device to be booted in BOOTP mode to detect and access it.

### Available actions and parameters

| Control/Action | Description |
| :-- | :-- |
| **Net booting** | Enables, disables, and configures IP addressing for Netinstall's built-in BOOTP and TFTP server. This is required for netbooting a MikroTik device using the Netinstall client. |
| **Shutdown** | Shuts down the selected MikroTik device that is booted in Netinstall mode. |
| **Reboot** | Reboots the selected MikroTik device that is booted in Netinstall mode. |
| **Install** | Performs a RouterOS installation on the selected MikroTik device using the specified options. |
| **Cancel** | Cancels the current in-progress installation. |
| **Routers/Drives** | Displays devices available for installation. A device appears in this list only after it has been started in Netinstall mode. |
| **Packages** | Allows selection of the directory containing RouterOS package files and creation of package sets for use in subsequent installations. |

### Netinstall parameters

| Parameter | Description |
| :-- | :-- |
| **Auto Reboot** | Defines the action performed after device installation completes successfully. |
| **Software ID** | Displays the current device Software ID. |
| **Key** | Allows specification and installation of a new license key during installation. By default, Netinstall retains the detected license key from the device. |
| **Keep Old Configuration** | Instructs Netinstall to read and restore the device core configuration (/export; /users) after installation. This option does not retain user files, containers, or similar data. |
| **Keep Branding** | Instructs Netinstall to retain the device branding package if present on the device. Factory-installed branding packages cannot be discarded and are always preserved. |
| **Apply Default Config** | If enabled, the device will apply the default configuration script after installation and reboot. See `/system/default-configuration/script/print`. |
| **Configure Script** | Allows installation of a custom default configuration script on the device during installation. This replaces the RouterOS-supplied default configuration script. See `/system/default-configuration/custom-script/print`. The script is retained during RouterOS updates and used after subsequent configuration resets until the device is reinstalled with a new script or the script is removed. The script can read the factory-set passwords from the read-only variables `$defconfPassword` and `$defconfWifiPassword`. |
| **Mode Script** | Specifies a one-time custom script that runs on the device's first boot after installation. Use this script to configure **device‑mode**, **protected‑routerboot**, and other settings during device deployment. The mode script executes before any custom or default configuration scripts. Upon completion, the script is automatically removed from the device. If the script modifies the device-mode, the device reboots immediately after execution. |
| **IP Address / Gateway / Baudrate** | Netinstall auto-creates a Configure script with the specified parameters for initial device configuration using IPv4 connectivity or serial console. This parameter is available only when installing to an empty configuration, meaning no other configuration options are specified. |

Configure and Mode scripts are [import files](./docs/getting-started/configuration-management/#import-a-configuration): text files with RouterOS commands.

## Prepare your computer network

1. Disable all network interfaces on your computer (WiFi, Ethernet, LTE, or any other connection) except for the Ethernet interface you will use for installation. Netinstall functions only with one active interface.
    :::warning
    Deactivating all other network interfaces is strongly recommended to ensure Netinstall selects the correct network interface.
    :::

2. Configure a static IP address for your Ethernet interface:

    - Open **Start** and select **Settings**.

    ![Windows Start menu with arrows to the Start button and the Settings gear](./img/netinstall_win10_01.png)

    - Go to **Network & Internet** and select **Change adapter options**.

    ![Windows Settings with an arrow to Network & Internet](./img/netinstall_win10_02.png)
    ![Network & Internet Status page with an arrow to Change adapter options](./img/netinstall_win10_02_2.png)

    - Right-click on your **Ethernet** interface and select **Properties**.

    ![Network Connections with the context menu of the Ethernet adapter and an arrow to Properties](./img/netinstall_win10_03.png)

    - Select **Internet Protocol Version 4 (TCP/IPv4)** and click **Properties**.

    ![Ethernet Properties with Internet Protocol Version 4 (TCP/IPv4) selected](./img/netinstall_win10_04.png)

    - Check **Use the following IP address** and configure: IP address `192.168.88.2`, Subnet mask `255.255.255.0`. Netinstall does not need the default gateway and DNS server, the screenshot sets them to `192.168.88.1`, but they can stay empty.

    ![IPv4 Properties with the static address 192.168.88.2/24, gateway and DNS server 192.168.88.1](./img/netinstall_win10_05.png)

:::tip
Netinstall can also run on a local network. In such case you could skip setting a static IP address, but it is highly recommended that you set a static IP address if you are not familiar with Netinstall.
:::

## Start Netinstall

1. Extract the Netinstall `.zip` file to a convenient location.

   ![File Explorer Downloads folder with the context menu of the Netinstall zip file and an arrow to Extract All](./img/netinstall_win10_06.png)
   ![Extract Compressed Folders dialog with the destination folder and an arrow to Extract](./img/netinstall_win10_07.png)

2. Ensure your Ethernet interface is connected and launch `Netinstall.exe`.
   :::danger
   Netinstall requires administrator rights. Accept the permissions prompt for Netinstall to work properly.

   If you followed this guide, your computer has no Internet connection, and Windows may show a warning about verifying apps. Click **Run** to proceed.
   :::

3. Allow access for Netinstall in the **Public** network when prompted.

   ![Windows Defender Firewall alert for netinstall.exe with Public networks selected and an arrow to Allow access](./img/netinstall_win10_08.png)

4. Select **Net booting** and configure the settings:
   - Select **Boot Server enabled**.
   - Set the **Client IP** address (must be unique and not used by any other device in your network, including your computer).
   - Use an IP address from the same subnet as your computer's static IP but different from the computer's address.
   - Press **OK**.

   ![Netinstall with the Network Booting Settings dialog: Boot Server enabled and Client IP address 192.168.88.3](./img/netinstall_win10_09.png)

## Connect the device

1. Connect your device to your computer using an Ethernet cable directly (without any other devices in between).
2. Plug the Ethernet cable into your device's **Ether1** port or the port marked with **BOOT**.
   :::danger
   Some computers (especially USB Ethernet adapters) may create extra link flaps, causing Netinstall to fail to detect a device in Etherboot mode. If this occurs, use a switch between your device and computer, or use a RouterOS-powered router in bridge mode. If using a router in bridge mode, disable any DHCP client on the bridge interface and disable the [Detect Internet](./docs/diagnostics-monitoring-and-troubleshooting/detect-internet/) feature.

   Netinstall uses BOOTP packets, which use the same port numbers as DHCP packets. If using a switch, ensure the bridge port is not blocked by other network devices. If you have DHCP snooping enabled, enable "trusted" on the bridge port facing the Netinstall PC.
   :::

3. Power up your device and put it into Etherboot mode.

## Install RouterOS

1. Wait for the device to appear in Netinstall.

2. Select the device and click **Browse**. Navigate to your RouterOS packages location and press **OK**.

   ![Netinstall with the device selected, the Browse button and the routeros and wifi-qcom packages selected in the list](./img/netinstall_64_02.png)

3. The **"Keep old configuration"** process downloads the configuration database from the router, reinstalls the router (including disk formatting), and uploads the configuration back. This process applies only to the configuration itself and does not affect files, including databases like User Manager database, Dude database, and others.

   ![Netinstall with Keep old configuration selected for the device](./img/netinstall_64_041.png)

4. The **"Keep branding"** option allows you to retain the device's already installed branding package without reinstalling it using Netinstall.

   ![Netinstall with Keep branding selected for the device](./img/netinstall_64_05.png)

   :::tip
   When using the **Configure script** option, it is recommended to introduce a [delay](./docs/getting-started/configuration-management/#startup-delay) before configuration execution.
   :::

5. Select your desired RouterOS packages and press **Install**.

   ![Netinstall with the device and two packages selected and the Install button marked](./img/netinstall_64_03.png)

6. Wait for the installation to complete. Depending on the Netinstall version and device, a manual reboot may be required.

   ![Netinstall with the device status Done and the message Installation finished successfully](./img/netinstall_64_04.png)
   :::warning
   If you downloaded RouterOS packages for multiple architectures, Netinstall will only display the appropriate architecture packages for your device after selecting it. Unsupported packages will not appear in the window.

   If the installation does not start (progress bar not moving or no status shown), try closing and reopening Netinstall, or put the device into Etherboot mode again. If the issue persists, try using Netinstall on a different computer.
   :::

## After the installation

After using Netinstall, the device resets to defaults (unless you specified not to apply the default configuration or Keep old configuration). For security reasons, some devices are not accessible through the **Ether1** port when using the default configuration. See [Default configurations](./docs/getting-started/configuration-management/default-configurations/) for details.

## Complete setup

Your device is now ready. Configure your device as needed and reconnect it to your network.

[First Time Configuration](./docs/getting-started/first-time-configuration/)

:::tip
Looking for a different installation method? See [Netinstall for Linux](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-linux/) or the [Netinstall package](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-package/).
:::
