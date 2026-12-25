# Quick Set

> Set up a MikroTik home router with Quick Set in WinBox: choose a mode, configure Wi-Fi, select the internet connection type, and review local network settings with annotated screenshots.

# Quick Set

## Summary

**Quick Set** brings the main settings for a home router together on one page. In WinBox, connect to the router and select **Quick Set** in the left menu. Quick Set is also available in the router's web interface at its IP address, usually `192.168.88.1` in the default configuration.

Quick Set is available for all devices that have some sort of default configuration from the factory. Devices that do not have a configuration must be configured by hand. The most popular and recommended mode is the HomeAP (or HomeAP dual, depending on the device). This Quick Set mode provides the simplest terminology and the most common options for the home user.

Use Quick Set for the initial setup of a router with its default configuration. If you have already changed the configuration in other WinBox menus or WebFig, continue in those menus instead: Quick Set can overwrite settings that were configured manually.

## Find the main settings in WinBox

The numbered callouts show the main areas of **Home AP Dual**:

1. **Mode** - Choose the preset for the router's role. Home AP Dual provides separate network names for the 2.4 GHz and 5 GHz radios.
2. **Wireless** - Set the network names and Wi-Fi password.
3. **Internet** - Choose how the router receives its internet address.
4. **Local Network** - Review the LAN address, DHCP server, and NAT settings.
5. **System** - Check for updates, reboot, reset the configuration or set the router password.
6. **OK** - Save the configuration after you review it and close the window. **Apply** saves without closing the window, and **Cancel** closes it without applying unsaved changes.

![WinBox Quick Set overview with numbered callouts for the mode, wireless settings, internet settings, local network, system controls, and save buttons](./img/quick-set-winbox-overview.webp)

:::note
The screenshots show an existing router configuration, not factory defaults. Network names, passwords, device identifiers, and client details are hidden. The firewall, DHCP server, and NAT are off in this example; for a home router that connects your LAN to the internet, follow the settings described in the Internet and Local Network sections. Available modes and fields depend on the router model and installed wireless packages.
:::

## Modes

Depending on the router model, different Quick Set modes are available from the Quick Set dropdown menu:

- **CAP**: Controlled Access Point, an AP device that is managed by a centralized [CAPsMAN](./docs/wireless/abgn/capsman/) server. Only use if you have already set up a CAPsMAN server.
- **CPE**: Client device, which connects to an Access Point (AP) device. Provides an option to scan for AP devices in your area.
- **HomeAP**: The default Access Point config page for most home users. Provides fewer options and simplified terminology.
- **HomeAP dual**: Dual-band devices (2GHz/5GHz). The default Access Point config page for most home users. Provides fewer options and simplified terminology.
- **Home Mesh**: Made for making bigger WiFi networks. Enables the CAPsMAN server in the router, and places the local WiFi interfaces under CAPsMAN control. Boot other MikroTik WiFi APs with the reset button pressed, and they join this HomeMesh network (see their Quick guide for details).
- **PTP Bridge AP**: When you need to transparently interconnect two remote locations together in the same network, set one device to this mode, and the other device to the next (PTP Bridge CPE) mode.
- **PTP Bridge CPE**: When you need to transparently interconnect two remote locations together in the same network, set one device to this mode, and the other device to the previous (PTP Bridge AP) mode.
- **WISP AP**: Similar to the HomeAP mode, but provides more advanced options and uses industry-standard terminology, like SSID and WPA.

## HomeAP

This is the mode you should use to quickly configure a home access point.

### Wireless

Start with the two controls marked in the screenshot:

1. Enter the name your devices should see in **Network Name**. For example, use `Home` for both radios, or `Home` and `Home-5GHz` to distinguish them.
2. Enter your Wi-Fi password in **WiFi Password**. This is the password phones and computers use to join the network; it is separate from the router's administrator password in **System**.

![WinBox Quick Set wireless settings with arrows to the 2GHz Network Name and WiFi Password, the existing names and password are hidden](./img/quick-set-winbox-wireless.webp)

Changing the network name or password disconnects Wi-Fi clients when you apply the configuration. For initial setup, connect your computer to a LAN port with an Ethernet cable so you can finish the configuration without losing the Wi-Fi connection.

Set up your wireless network in this section:

- **Network Name**: How does your smartphone see your network? Set any name you like here. In HomeAP dual, you can set the 2GHz (legacy) and 5GHz (modern) networks to the same, or different names (see FAQ). Use any name you like, in any format.
- **Frequency**: Normally you can leave "Auto", in this way, the router scans the environment, and selects the least occupied frequency channel (it does this once). Use a custom selection if you need to experiment.
- **Band**: Normally leave this to defaults (2GHz b/g/n and 5GHz A/N/AC).
- **Use Access List (ACL)**: Enable this if you want to restrict who can connect to your AP, based on the user's MAC (hardware) address. To use this option, first allow these clients to connect, and then use the button "Copy to ACL". This copies the selected client to the access list. After you have built an Access list (ACL), you can enable this option to forbid anyone else to attempt connections to your device. Normally you can leave this alone, as the Wireless password already provides the needed restrictions.
- **WiFi Password**: The most important option here. Sets a secure password that also encrypts your wireless communications, which is needed to connect to the wireless network.
- **WPS accept**: Use this button to grant access to a specific device that supports the WPS connection mode. Useful for printers and other peripherals where typing a password is difficult. First start WPS mode in your client device, then select the WPS button once here to allow that device. The button works for a few seconds and operates on a per-client basis.
- **Guest network**: Useful for house guests who don't need to know your main WiFi password. Set a separate password for them in this option. Guest users cannot access other devices in your LAN and other guest devices. This mode enables Bridge filters to prevent this.
- **Wireless clients**: This table shows the connected client devices (their MAC address, if they are in your Access List, their last used IP address, how long they are connected, their signal level in dBm and in a bar graph).

### Internet

Use the callouts to distinguish the internet connection from your local network:

1. **Address Acquisition** - Select **Automatic** if the provider supplies an address through DHCP, **Static** if it supplies fixed address details, or **PPPoE** if it supplies a PPPoE username and password. Enter the details your provider gives you; do not copy the addresses from the screenshot.
2. **Firewall Router** - Enable this for a router that connects your home network to the internet.
3. **Local Network > IP Address** - This is the router's address on your LAN, separate from the address in the **Internet** section.
4. **DHCP Server / NAT** - For a typical home router, enable the DHCP server to give LAN clients their addresses and NAT to let them share the internet connection.

![WinBox Quick Set Internet and Local Network settings with arrows to Address Acquisition, Firewall Router, the LAN IP address, and DHCP Server and NAT](./img/quick-set-winbox-network.webp)

The screenshot has **Automatic** selected, so the internet IP address, netmask, and gateway are supplied by the upstream DHCP server. The unchecked options belong to this existing configuration, not a suggested setup for a home router.

- **Port**: Select which port is connected to the ISP (internet) modem. Usually Eth1.
- **Address Acquisition**: Select how the ISP is giving you the IP address. Ask your service provider about this and the other options (IP address, Netmask, Gateway).
- **MAC address**: Normally should not be changed, unless your ISP has locked you to a specific MAC address, and you have changed the router to a new one.
- **Firewall router**: This enables a secure firewall for your router and your network. Always make sure this box is selected, so that no access is possible to your devices from the internet port.
- **MAC server / MAC Winbox**: Allows connection with the [Winbox utility](https://mt.lv/winbox) from the LAN port side in MAC address mode. Useful for debugging and recovery, when IP mode is not available. Advanced use only.
- **Discovery**: Allows the device to be identified by model name from other RouterOS devices.

### Local Network

- **IP address**: Mostly can stay at the default 192.168.88.1 unless your router is behind another router. To avoid an IP conflict, change to 192.168.89.1 or similar.
- **Netmask**: In most situations you can leave 255.255.255.0.
- **Bridge all LAN ports**: Allows your devices to communicate with each other, even if, say, your TV is connected by using an Ethernet LAN cable, but your PC is connected by using WiFi.
- **DHCP server**: Normally, you want automatic IP address configuration in your home network, so leave the DHCP settings ON and on their defaults.
- **NAT**: Turn this off ONLY if your ISP has provided a public IP address for both the router and the local network. If not, leave NAT on.
- **UPnP**: This option enables automatic port forwarding ("opening ports to the local network" as some call it) for supported programs and devices, like your NAS disks and peer-to-peer utilities. Use with care, as this option can sometimes expose internal devices to the internet without your knowledge. Enable only if specifically needed.

### VPN

If you want to access your local network (and your router) from the internet, use a VPN tunnel. This option gives you a domain name to connect to, and enables [PPTP](./docs/virtual-private-networks/pptp/) and [L2TP/IPsec](./docs/virtual-private-networks/l2tp/). Use L2TP/IPsec: PPTP is not secure. You can turn the PPTP server off with `/interface/pptp-server/server/set enabled=no`. The username is 'vpn' and you can specify your own password. All you need to do is enable it here, and then provide the address, username and password on your laptop or phone, and when connected with L2TP/IPsec, you have an encrypted connection to your home network. It is also useful when travelling - you can browse the internet through a secure line, as if connecting from your home. This also helps to avoid geographical restrictions that are set up in some countries.

### System

- **Check For Updates**: Open the RouterOS update dialog to check for a newer release and choose when to install it.
- **Password...**: Set the router's administrator password. This protects access to the router configuration and is separate from **WiFi Password**.

After you review the wireless, internet, and LAN settings, select **OK** to save them and close Quick Set, or **Apply** to save them and keep the window open. A change to the LAN IP address can disconnect an IP-based WinBox session; reconnect to the router at its new address. After a Wi-Fi change, reconnect wireless devices with the new network name and password.

Leave **Reset Configuration** alone during ordinary setup: it resets the router configuration rather than saving your edits.

## Home AP on hAP be³ Media

On hAP be³ Media, Quick Set has one mode, **Home AP**, and no mode selector. A badge below the title shows **INACTIVE** on a router with the default configuration and **ACTIVE** after you apply a configuration with Quick Set. Select **Apply Configuration** to save your changes.

The **Wireless** part has these fields:

- **Network Name**: One name for the main network on all three bands (2.4 GHz, 5 GHz, and 6 GHz).
- **Country**: The country where you use the router.
- **WiFi Password**: The password of the main network.
- **WPS Accept**: Lets a device that is in WPS mode join the network.
- **Guest Network**: Adds a separate network for visitors with its own name and password. Quick Set suggests a name based on the main network name, and enables client isolation on the guest network.
- **IoT Network** and **IoT WiFi Password**: A separate network on the 2.4 GHz band only, with WPA2.
- **Local Clients**: The connected devices with their name, MAC address, uptime, and signal strength.

Quick Set saves the Wi-Fi settings as entries in the `/interface/wifi/network` menu, with the comments `quickset: main`, `quickset: iot`, and `quickset: guest`. See [Network](./docs/wireless/wifi/#network) for this menu and [First steps with hAP be³ Media](./docs/wireless/wifi/first-steps-hap-be3-media/) for the same setup in the terminal.

The **Internet**, **Local Network**, **VPN**, and system controls have the fields described for HomeAP, with these differences: **Internet** has no **Port**, **MAC server**, or **Discovery** fields, and **Local Network** adds **DHCP Server Range** and **Port Mapping**.

**VPN Access** enables the L2TP server with IPsec and the user `vpn`, and turns on the DDNS name shown in **VPN Address**. PPTP stays disabled. Quick Set also adds the firewall rules that accept L2TP/IPsec connections from the internet (UDP ports 500, 1701, and 4500), and VPN clients get addresses from `192.168.89.0/24`.

## FAQ

### Q: How is Quick Set different from the Webfig tab, where a bunch of new menus appear?

A: Quick Set is for new users who only need their device up and running in no time. It provides the most commonly used options in one place. If you need more options, do not use any Quick Set settings at all; select "Webfig" to open the advanced configuration interface. The full functionality is unlocked.

### Q: Can I use Quick Set and Webfig together?

A: If you are going to use Quick Set, use only Quick Set and vice versa. While settings that are not conflicting can be configured this way, it is not recommended to mix up these menus.

### Q: What is the difference between Router and Bridge mode?

A: Bridge mode adds all interfaces to the bridge, allowing forwarding of Layer2 packets (acts as a hub/switch). In Router mode, packets are forwarded in Layer3 by using IP addresses and IP routes (acts as a router).

### Q: In HomeAP mode, should the 2GHz and 5GHz network names be the same, or different?

A: If you prefer that all your client devices, like TVs, phones, game consoles, automatically select the best preferred network, set the names identical. If you want to force a client device to use the faster 5GHz 802.11ac connection, set the names unique.

### Q: Can I create an AP without security settings - no password or connect to such AP while using Quick Set?

A: Quick Set uses WPA2 pre-shared key by default. This means that the minimal password length is 8 symbols and the device can only connect to a WPA2 secured AP or serve as an AP itself. For configurations with no security settings, you need to configure them manually by using WinBox, Webfig, or console.
