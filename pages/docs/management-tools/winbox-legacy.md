# WinBox v3 (Legacy)

> WinBox v3 is the legacy GUI utility for administering MikroTik RouterOS: a native Windows program that runs on Linux and macOS with Wine. Use WinBox v4 for a native cross-platform application.

# WinBox v3 (Legacy)

:::warning
This page documents the legacy WinBox v3 application, a Windows program that runs on Linux and macOS only with Wine. MikroTik now provides **WinBox v4**, a native cross-platform application for Windows, Linux, and macOS. See the [WinBox v4 documentation](./docs/management-tools/winbox.md) for the current version.

:::

WinBox is a small utility for the administration of MikroTik RouterOS with a fast and simple GUI. It is a native Win32/Win64 binary, and it runs on **Linux** and **macOS (OSX)** with Wine. WinBox interface functions mirror the console functions as closely as possible, which is why the manual has no separate WinBox sections. Some advanced and system-critical configurations are not possible from WinBox, such as a MAC address change on an interface.

WinBox v3.14 and later use the following security features:

- WinBox.exe is signed with an Extended Validation certificate, issued by SIA Mikrotīkls (MikroTik).
- WinBox uses ECSRP for key exchange and authentication (requires a new WinBox version).
- Both sides verify that the other side knows the password (no man-in-the-middle attack is possible).
- WinBox in RoMON mode requires the latest version of the agent to connect to routers with the latest version.
- WinBox uses AES128-CBC-SHA as the encryption algorithm (requires WinBox v3.14 and later).

## Start WinBox

Download the WinBox loader from the [MikroTik download page](https://www.mikrotik.com/download). Open the downloaded WinBox.exe, and the WinBox loader window opens. The WinBox loader has two modes: simple, which is enabled by default, and advanced.

### Simple mode

When you open the WinBox loader for the first time, it uses the simple mode layout:

![WinBox loader in simple mode with Connect To, Login and Password fields and the Neighbors list](./img/winbox-01.webp)

To connect to the router, enter the IP or MAC address of the router, enter the user name and password (if any) and select the **Connect** button. You can also enter the port number after the IP address, separated by a colon, for example 192.168.88.1:9999. You can change the port in the RouterOS [services](./docs/system-information-and-utilities/services/) menu.

:::warning
Use an IP address whenever possible. A MAC session uses network broadcasts and is not 100% reliable.

:::

You can also use neighbor discovery to list available routers. Use the **Neighbors** tab:

![WinBox loader Neighbors tab with the Refresh button and a list of discovered routers](./img/winbox-02.webp)

From the list of discovered routers, select the IP or MAC address column to connect to that router. If you select the IP address, WinBox connects with the IP address. If you select the MAC address, WinBox connects with the MAC address.

:::info
Neighbor discovery also shows devices that are not compatible with WinBox, such as Cisco routers or any other device that uses CDP (Cisco Discovery Protocol). If you try to connect to a SwOS device, the connection opens in a web browser.

:::

#### Simple mode buttons and fields

- **Connect** - Connect to the router.
- **Connect To RoMON** - Connect to a [RoMON](./docs/management-tools/romon.md) agent.
- **Add/Set** - Save or edit an entry in the saved router list on the **Managed** tab.
- **Open In New Window** - Keeps the loader open in the background and opens a new window for each device you connect to.
- **Connect To:** - Destination IP or MAC address of the router.
- **Login** - User name for authentication.
- **Password** - Password for authentication.
- **Keep Password** - If unchecked, the password is not saved to the list.

#### Loader menu

- **File**
  - **New** - Create a new managed router list in a specified location.
  - **Open** - Open a managed router list file.
  - **Save As** - Save the current managed router list to a file.
  - **Exit** - Exit the WinBox loader.

- **Tools**
  - **Advanced Mode** - Enable or disable the advanced mode view.
  - **Import** - Import a saved session file.
  - **Export** - Export a saved session file.
  - **Move Session Folder** - Change the path where session files are stored.
  - **Clear cache** - Clear the WinBox cache.
  - **Check For Updates** - Check for updates of the WinBox loader.

### Advanced mode

To show additional WinBox loader parameters, enable advanced mode with **Tools > Advanced Mode**:

![WinBox loader in advanced mode with extra Session, Note, Group and RoMON Agent fields](./img/winbox-03.webp)

#### Advanced mode buttons and fields

Buttons and check boxes:

- **Browse** - Browse the file directory for a specific session.
- **Keep Password** - If unchecked, the password is not saved to the list.
- **Autosave Session** - Save sessions automatically for devices you connect to.
- **Open In New Window** - Open the router in a new window and keep the loader open, so that you can connect to more routers.

Fields:

- **Session** - Saved router session.
- **Note** - Note assigned to the saved router entry.
- **Group** - Group the saved router entry belongs to.
- **RoMON Agent** - Select a RoMON agent from the available device list.

:::danger
The managed router list is encrypted, but another WinBox can still load it **if** the master password is not set for it!

:::

### Command line

You can use the command line to pass the connect-to address, user, password and session ("workspace" for WinBox 4) parameters automatically:

```text
winbox.exe [<connect-to> [<login> [<password>]] <session|workspace>]
```

For example, without a password:

```text
winbox.exe 192.168.99.1 admin "" "<own>"
```

This command connects to the router 192.168.99.1 as the user "admin" without a password and uses the session or workspace `<own>`.

You can also use the command line to pass the connect-to address, user and password parameters automatically to connect to the router through RoMON. In this case, the RoMON agent must be saved in the managed router list, so WinBox knows the user and password for this device:

```text
winbox.exe --romon [<romon-agent> [<connect-to> [<login> [<password>]]] <session|workspace>]
```

For example, without a password:

```text
winbox.exe --romon 192.168.99.1 D4:CA:6D:E1:B5:7D admin "" "<own>"
```

This command connects to the router D4:CA:6D:E1:B5:7D through the RoMON agent 192.168.99.1 as the user "admin" without a password and applies the session or workspace `<own>`.

### IPv6 connectivity

WinBox supports IPv6 connectivity. To connect to an IPv6 address of the router, enclose the address in square brackets, the same as in web browsers when they connect to an IPv6 server. For example:

```text
[2001:db8::1]
```

To connect to a link-local address, enter the interface index after the `%` sign:

```text
[fe80::a00:27ff:fe70:e88c%2]
```

To connect WinBox to a port other than the default, enter the port number after the closing square bracket.

WinBox neighbor discovery discovers IPv6-enabled routers. Each IPv6-enabled router has two entries: one with an IPv4 address and one with an IPv6 link-local address. Choose the entry you want to connect to.

### Run WinBox on macOS

Starting with macOS 10.15 Catalina, Apple removed support for 32-bit applications, so the regular Wine and the regular WinBox no longer work on this OS. Wine provides a 64-bit version for macOS, and MikroTik provides a special [WinBox64.exe](https://mt.lv/winbox64) version.

To run WinBox64:

1. Install the latest Wine from the [Wine macOS builds page](https://github.com/Gcenx/macOS_Wine_builds/releases) (wine-devel-7.X-osx64.tar.xz) and download the [WinBox64.exe executable](https://mt.lv/winbox64) from the MikroTik download page.
2. Open WinBox64.exe with Wine64.app ("Open With" > Wine64.app).

### Run WinBox on Linux

To run WinBox on Linux, use the Wine emulation software. Install the Microsoft font pack, otherwise the WinBox windows can show distortions.

## Interface overview

The WinBox interface is designed to be intuitive for most users. The interface consists of:

- The main toolbar at the top, where you can add info fields, such as CPU and memory usage.
- The menu bar on the left, which lists all available menus and submenus. This list changes depending on the installed packages. For example, the **Container** menu is displayed only when the `container` package is installed.
- The work area, where all menu windows open.

![WinBox main window with labelled title bar, undo/redo, menu bar, work area and secure mode indicator](./img/winbox-04.webp)

The title bar shows which router the WinBox session is open to. The information has the following format:

```text
[username]@[Router's IP or MAC] ( [RouterID] ) - WinBox [ROS version] on [RB model] ([platform])
```

In the screenshot, user **krisjanis** is logged in to the router with the IPv4/IPv6 address **[fe80::4e5e:cff:fef6:c0ab%3]**. The router ID is **3C18-Krisjanis\_GW**, the title bar also shows the installed RouterOS version, the RouterBOARD is **CCR1036-12G-4S** and the platform is **tile**.

The left side of the main toolbar has:

- **Undo**
- **Redo**
- **Safe Mode**
- The loaded session

For safe mode and undoing actions, see [Configuration management](./docs/getting-started/configuration-management.md#work-safely-with-safe-mode).

The right side has:

- An indicator that shows whether the WinBox session uses encryption.
- A WinBox traffic indicator displayed as a green bar.
- Custom info fields. To add one, right-click the toolbar and pick an info field from the list.

## Work area and child windows

WinBox has an MDI interface: all menu configuration (child) windows are attached to the main (parent) WinBox window and are shown in the work area.

![WinBox work area with Route List and Interface List child windows open](./img/winbox-05.webp)

You cannot drag child windows out of the work area. In the screenshot, the **Interface** window is dragged out of the visible work area, and a horizontal scroll bar appears at the bottom. If any window is outside the visible work area boundaries, the vertical or horizontal scroll bars appear.

### Child window toolbar

Each child window has its own toolbar. Most windows have the same set of toolbar buttons:

- ![Add button (red plus sign)](./img/winbox-06.webp) **Add** - Add a new item to the list.
- ![Remove button (minus sign)](./img/winbox-07.webp) **Remove** - Remove the selected item from the list.
- ![Enable button (blue check mark)](./img/winbox-enable.png) **Enable** - Enable the selected item (the same as the **enable** command in the console).
- ![Disable button (red cross)](./img/winbox-disable.png) **Disable** - Disable the selected item (the same as the **disable** command in the console).
- ![Comment button (yellow note)](./img/winbox-comment.png) **Comment** - Add or edit a comment.
- ![Sort button (funnel)](./img/winbox-sort.png) **Sort** - Sort out items by various parameters, as the next section shows.

Almost all windows have a quick search field on the right side of the toolbar. WinBox searches all items for the text you enter in this field and highlights it, as the following screenshot shows.

![WinBox Route List with quick search text highlighted in matching routes and the routing table drop-down open](./img/winbox-08.webp)

On the right side, next to the quick search field, is a drop-down box. In the open IP Route window, this drop-down box sorts out items by routing table. For example, if you select **main**, only routes from the main routing table are listed.
All firewall windows have a similar drop-down box to sort out rules by chain.

### Filter displayed items

Almost every window has a **Sort** button. When you select this button, several options appear, as the following screenshot shows.

![WinBox Route List filter bar with numbered callouts filtering Dst. Address in 10.0.0.0/8](./img/winbox-09.webp)

The example shows how to filter the routes in the 10.0.0.0/8 range:

1. Press the **Sort** button.
2. Choose **Dst.Address** from the first drop-down box.
3. Choose **in** from the second drop-down box. "in" means that the filter checks whether the destination address value is in the range of the specified network.
4. Enter the network to compare the values against (in this example, "10.0.0.0/8").
5. Use these buttons to add another filter to the stack or remove one.
6. Press the **Filter** button to apply the filter.

In the screenshot, WinBox shows only the routes in the 10.0.0.0/8 range.

The comparison operators (number **3** in the screenshot) can differ for each window. For example, the "IP Route" window has only two: **is** and **in**. Other windows have operators such as "is not", "contains", "contains not".

WinBox can build a stack of filters. For example, to filter by destination address and gateway:

- Set the first filter as described in the previous example.
- Press the **[+]** button to add another filter bar to the stack.
- Set up a second filter to filter by the gateway.
- Press the **Filter** button to apply the filters.

To remove a filter from the stack, press the **[-]** button.

### Customize the displayed columns

By default, WinBox shows the most commonly used parameters. To see other parameters, for example "BGP AS Path" or other BGP attributes to check that routes are selected properly, customize the displayed columns. Each window has its own column settings. For example, to add the BGP AS path column:

- Select the small arrow button on the right side of the column titles, or right-click the route list.
- From the pop-up menu, move to **Show Columns** and pick the column from the submenu, in this case **BGP AS Path**. Columns with a check mark are already shown.

![WinBox Route List context menu with Show Columns submenu listing available columns](./img/winbox-10.webp)

WinBox saves the changes to the window layout and applies the same column order and size the next time you open WinBox.

#### Detail mode

In **Detail mode**, all parameters are displayed in columns: the first column is the parameter name, the second column is the parameter value.

To enable detail mode, right-click the item list and pick **Detail Mode** from the pop-up menu.

![WinBox OSPF Neighbors list in detail mode with Detail Mode selected in the context menu](./img/winbox-11.webp)

#### Category view

You can list items by category. In this mode, all items are grouped alphabetically or by another category. For example, items sorted by name are categorized alphabetically, and items can also be categorized by type, as in the following screenshot.

To enable category view, right-click the item list and pick **Show Categories** from the pop-up menu.

![WinBox OSPF LSA list grouped by type with Show Categories selected in the context menu](./img/winbox-12.webp)

### Drag and drop

To upload files to the router or download them, drag and drop them in WinBox. You can also download a file when you right-click it and select **Download**.

:::info
Drag and drop works if WinBox runs on Linux with wine4. Drag and drop between two WinBox windows can fail.

:::

### Traffic monitoring

WinBox can monitor the traffic of every interface, queue, or firewall rule in real time. The following screenshot shows Ethernet traffic monitoring graphs.

![WinBox interface Traffic tab with Tx/Rx rate counters and live traffic graphs](./img/winbox-13.webp)

### Copy an item

This example uses the **Copy** button to turn a dynamic PPPoE server interface into a static interface.

In the initial state, the interface has the flags DR, where "D" means dynamic:

![WinBox PPP Interface list with a dynamic PPPoE server binding marked DR](./img/winbox-14.webp)

Double-click the interface and select **Copy**:

![WinBox PPPoE server binding interface window with the Copy button highlighted](./img/winbox-15.webp)

A new interface window opens with an automatically created name (in this case pppoe-in1).

![WinBox New Interface window with the auto-generated name pppoe-in1 and the OK button highlighted](./img/winbox-16.webp)

After this down and up event, the interface is static:

![WinBox PPP Interface list showing the copied pppoe-in1 interface as static and running (R)](./img/winbox-17.webp)

## Transfer settings

- **Managed router transfer** - In the **File** menu, use **Save As** to save the managed router list to a file and **Open** to open it again on a new workstation.
- **Router session transfer** - In the **Tools** menu, use **Export** to save existing sessions to a file and **Import** to import them again on a new workstation.

## WinBox v3 keyboard shortcuts

| Shortcut | Description |
| :-- | :-- |
| <kbd>Control</kbd>+<kbd>F</kbd> | Find |
| <kbd>Control</kbd>+<kbd>G</kbd> | Find Next |
| <kbd>F3</kbd> | Find / Find next |
| <kbd>Control</kbd>+<kbd>M</kbd> | Add or edit a comment |
| <kbd>Control</kbd>+<kbd>E</kbd> or <kbd>Num+</kbd> | Enable the selected item |
| <kbd>Control</kbd>+<kbd>D</kbd> or <kbd>Num-</kbd> | Disable the selected item |
| <kbd>Control</kbd>+<kbd>+</kbd> | Zoom in WinBox |
| <kbd>Control</kbd>+<kbd>-</kbd> | Zoom out WinBox |
| <kbd>Tab</kbd> | Choose the next control |
| <kbd>Tab</kbd>+<kbd>Shift</kbd> | Choose the previous control |
| <kbd>Space</kbd> | Select the focused control |
| <kbd>F4</kbd> or <kbd>Esc</kbd> | Close the window |
| <kbd>F6</kbd> | Focus the previous window |
| <kbd>F6</kbd>+<kbd>Shift</kbd> | Focus the next window |
| <kbd>Insert</kbd> | Add a new entry to the list |
| <kbd>Delete</kbd> | Delete the entry from the list |

## WinBox v4 keyboard shortcuts

See [Keyboard Shortcuts](./docs/management-tools/winbox.md#keyboard-shortcuts) on the WinBox v4 page.

## Troubleshooting

### WinBox cannot connect to the router's IP address, devices do not show up in the Neighbors list

Make sure that the Windows firewall allows WinBox connections through Private or Public network interfaces, or both. You can change this in *Control Panel\System and Security\Windows Defender Firewall\Allowed applications*, or disable the Windows firewall.

### MAC connection fails with error "(port 20561) timed out"

Windows (7/8) does not allow a MAC connection if file and print sharing is disabled.

### The device is missing from the IPv4 neighbors list, or MAC connection fails with "ERROR could not connect to XX-XX-XX-XX-XX-XX"

Most network drivers do not enable the IP stack unless the host device has an IP configuration. Set an IPv4 configuration on your host device.

Sometimes the device is discovered because of caching, but the MAC connection still fails with "ERROR: could not connect to XX:XX:XX:XX:XX:XX".

:::warning
A WinBox MAC address connection requires an MTU of 1500, unfragmented. Other values can perform poorly, and connectivity can be lost.

:::
