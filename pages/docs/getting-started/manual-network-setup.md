# Manual Network Setup (No Default Configuration)

> Set up the local network of a MikroTik router that has no default configuration: start from a clean configuration, create a bridge, add the LAN IP address and run the DHCP server setup, in the CLI or in WinBox and...

# Manual Network Setup (No Default Configuration)

Most MikroTik routers ship with a [default configuration](./docs/getting-started/configuration-management/default-configurations/) that already has a bridge, a LAN IP address, a DHCP server and a basic firewall. If you keep the default configuration, skip this page.

Follow these steps only if your device has **no default configuration**, or if you have reset it to a clean state. At the end, your computer gets an IP address from the router, and you can continue with the internet connection in [First Time Configuration](./docs/getting-started/first-time-configuration/).

## Start from a clean configuration

1. Leave the internet cable unplugged: the router has no firewall yet. Later, the internet cable goes to the **ether1** port.
2. Connect your computer to any other **Ethernet** port.
3. Open WinBox and find the router with neighbor discovery. The [WinBox](./docs/management-tools/winbox/) page has the details.
4. Select the MAC address of the router and select **Connect**. Log in as `admin` with the password from the label of the device, as described in [Default Configuration Passwords](./docs/getting-started/configuration-management/default-configuration-passwords/).

If the router already has a configuration, start from a completely clean configuration with this command:

```ros
/system/reset-configuration no-defaults=yes skip-backup=yes
```

The router reboots without the default configuration: no bridge, no IP address, no DHCP server and no firewall rules. After the reboot, connect again by MAC address in WinBox.

In WinBox, open **System > Reset Configuration**, select **No Default Configuration** and **Do Not Backup**, and select **Reset Configuration**:

![WinBox System menu with Reset Configuration selected, and the Reset Configuration dialog with No Default Configuration and Do Not Backup selected and the Reset Configuration button](./img/reset-config-to-default_01.png)

## Create a bridge and assign an IP address

A connection by MAC address works only inside the same network segment and can be unreliable, so the first task is IP connectivity:

- Create a bridge interface and add the LAN ports to it.
- Add an IP address to the bridge interface.
- Set up a DHCP server.

<Tabs>
<TabItem value="cli" label="CLI" default>

Create a bridge, add an Ethernet port to it, and add the IP address to the bridge:

```ros
/interface/bridge/add name=bridge1
/interface/bridge/port/add interface=ether2 bridge=bridge1
/ip/address/add address=192.168.88.1/24 interface=bridge1
```

Repeat the second command for each LAN port you want in the bridge, for example `ether3` to `ether5`. Do not add the internet port (`ether1`). Set the IP address on the bridge, not on its ports.

</TabItem>
<TabItem value="winbox" label="WinBox / WebFig">

1. Open the **Bridge** window, on the **Bridge** tab.
   - Select <kbd>**New**</kbd> or <kbd>**+**</kbd> to open a new dialog. Keep the default name **bridge1** or enter your own, and select <kbd>**OK**</kbd>.

     ![WinBox Bridge window: New selected, and the new interface dialog with the name bridge1 and the OK button](./img/add_bridge.png)
2. Open the **Ports** tab and select <kbd>**New**</kbd> or <kbd>**+**</kbd> to open another dialog.
   - Select **ether2** as the interface and **bridge1** as the bridge, and select <kbd>**OK**</kbd>. Repeat this step for each port you want in the bridge.

     ![WinBox Bridge window, Ports tab: New selected, and the Bridge Port dialog with the interface ether2, the bridge bridge1 and the OK button](./img/add_bridge_port.png)
   - Close the Bridge window.
3. Open **IP > Addresses**.
   - Select <kbd>**New**</kbd> or <kbd>**+**</kbd> to open a new dialog.
   - Enter the address **`192.168.88.1/24`** and select **bridge1** as the interface.

     ![WinBox IP menu with Addresses selected, and the new address dialog with the address 192.168.88.1/24, the interface bridge1 and the OK button](./img/ip_addr_add.png)
   - Select <kbd>**OK**</kbd>.

</TabItem>
</Tabs>

## Set up a DHCP server

<Tabs>
<TabItem value="cli" label="CLI" default>

The setup command asks a few questions and suggests an answer for most of them, based on the address of the bridge. Enter `bridge1` as the interface, `yes` at `send dns`, and press <kbd>Enter</kbd> to accept the other values:

```ros
[admin@MikroTik] > /ip/dhcp-server/setup
Select interface to run DHCP server on

dhcp server interface: bridge1
Select network for DHCP addresses

dhcp address space: 192.168.88.0/24
Select gateway for given network

gateway for dhcp network: 192.168.88.1
Select pool of ip addresses given out by DHCP server

addresses to give out: 192.168.88.2-192.168.88.254
Select whether the DHCP server sends DNS servers to clients

send dns: yes
Select DNS servers (leave empty to use servers from DNS settings)

dns servers:
Select lease time

lease time: 1800s
```

At `dns servers`, the setup suggests the DNS servers that the router uses at that moment. Leave the field empty: the DHCP server then gives the clients the DNS servers that the router itself uses, from its [DNS](./docs/network-management/dns/) settings. After you set up the internet connection, these are usually the DNS servers of your ISP.

</TabItem>
<TabItem value="winbox" label="WinBox / WebFig">

The DHCP server setup is also available in [WinBox](./docs/management-tools/winbox/) and [WebFig](./docs/management-tools/webfig/):

- Open **IP > DHCP Server**, on the **DHCP** tab.
- Select <kbd>**DHCP Setup**</kbd> to open the setup dialog.

  ![WinBox IP menu with DHCP Server selected, the DHCP Setup button, and the DHCP Setup dialog with the DHCP Server Interface bridge1 and the Next button](./img/dhcp_setup_01.png)

- Select **bridge1** as the **DHCP Server Interface** and select <kbd>**Next**</kbd>.
- Answer the other questions of the setup, as in the CLI tab.

</TabItem>
</Tabs>

## Check the connection

Your computer now gets an IP address from the router automatically, in the range `192.168.88.2` to `192.168.88.254`. On the router, the lease shows which address the computer got:

```ros
[admin@MikroTik] > /ip/dhcp-server/lease/print
Flags: D - DYNAMIC
Columns: ADDRESS, MAC-ADDRESS
#   ADDRESS         MAC-ADDRESS
0 D 192.168.88.254  42:54:43:1C:5A:D9
```

Close WinBox and connect to the router again by its IP address, **`192.168.88.1`**.

When IP connectivity works, continue with [Configuring the Internet Connection](./docs/getting-started/first-time-configuration/#configuring-the-internet-connection-wan) and the rest of First Time Configuration. The router has no firewall yet: set it up as described in [Securing your router](./docs/getting-started/securing-your-router/) before you connect the internet cable to `ether1`.
