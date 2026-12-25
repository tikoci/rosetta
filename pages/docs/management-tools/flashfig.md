# FlashFig

> FlashFig is a Windows utility for rapid, high-volume configuration of MikroTik RouterBOARDs by transmitting RouterOS settings through Layer-2 networks in seconds. It supports flash-boot mode for automated...

# FlashFig

FlashFig is a Windows utility for high-volume configuration of MikroTik RouterBOARDs. It is intended for MikroTik distributors, Internet Service Providers, and other organizations that deploy RouterOS configurations to many devices quickly.

When a RouterBOARD in flash-boot mode is powered on in a Layer 2 broadcast domain with FlashFig, FlashFig transmits the target RouterOS configuration file to the device in about three seconds. To provision a batch of routers at the same time, connect each RouterBOARD to the same Layer 2 network and power on the units.

Download the FlashFig utility from the MikroTik [Downloads](https://mikrotik.com/download) page. The [netinstall package](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-package/#flashfig-with-the-netinstall-package) also includes the FlashFig function, so a RouterOS router can serve FlashFig too.

FlashFig mode is enabled by default on all RouterBOARD units manufactured since March 2010. On older models, enable FlashFig: set [`boot-device`](./docs/cli-reference/system/routerboard/settings/#boot-device) to `flash-boot` or `flash-boot-once-then-nand` in the RouterBOARD settings:

```ros
/system/routerboard/settings/set boot-device=flash-boot-once-then-nand
# or
/system/routerboard/settings/set boot-device=flash-boot
```

:::info
After every system reset initiated from the software, or when you reset the router with the reset button, flash boot mode is initiated.  
If you press and hold the reset button before you power on the router, the backup booter is used.
:::

On a brand new RouterBOARD, FlashFig mode is disabled on later boots only after the first successful user login or the first successful FlashFig attempt, to avoid unwanted reconfiguration later. To use FlashFig a second time on the same router, set `boot-device` to `flash-boot` in the RouterBOARD settings again. This setting reverts to NAND after a successful configuration change, or when any user logs in to the board.

If you later use the RouterOS `reset-configuration` command (or reset the configuration with the reset button), the FlashFig configuration is loaded. To overwrite it permanently, reinstall the device with [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/) and enable **Apply Default Config**, or use the `-r` flag of the Linux command-line version.

With the Mode script, you can configure [device-mode](./docs/system-information-and-utilities/device-mode/), protected-routerboot and other settings. The Mode script runs before any custom or default configuration scripts. When it finishes, the script is automatically removed from the device. If the script changes the device mode, the device reboots immediately after the script runs.

You can watch the FlashFig [video tutorial](https://www.youtube.com/watch?v=gticPeOdN54) on the MikroTik YouTube channel.

## FlashFig example

This step-by-step example uses FlashFig to apply a chosen RouterOS configuration to a RouterBOARD fresh from the factory.

### Before you begin

You need:

- A Windows computer with a working Ethernet port.
- A valid *Config* or *Mode* script file (or both) with RouterOS commands, similar to an [export/import file](./docs/getting-started/configuration-management/#import-a-configuration). In addition to valid RouterOS CLI commands, the script can re-apply the factory passwords with the read-only variables `$defconfPassword` and `$defconfWifiPassword`.
- The latest FlashFig program from the [downloads](https://mikrotik.com/download) page. Always use the latest version.
- A RouterBOARD in flash-boot mode. On the very first boot, nothing needs to be done.

:::info
Check how your text editor treats CR/LF characters. Before you apply the configuration with FlashFig, apply it without FlashFig on an identical RouterOS version and check that it has no errors, because FlashFig does not show run-time errors!
:::

### Prepare the Windows computer

- Run FlashFig.
- Prepare the *Config* or *Mode* script **.rsc** files (or both). A *Config* or *Mode* script file is a regular [import file](./docs/getting-started/configuration-management/#import-a-configuration) that accepts valid RouterOS CLI commands. Create the .rsc file with any plain-text editor, such as Notepad, Notepad++ or TextEdit in plain-text mode. Word processors such as Microsoft Word add formatting that RouterOS cannot read.

  For example, a `config.rsc` file that adds a DHCP client on ether1 and sets the system identity:

  ```ros
  /ip/dhcp-client/add interface=ether1
  /system/identity/set name="Router"
  ```

- Enter the **Boot Client Address**. It must be an address in *the same subnet as the address configured on the Ethernet interface of the computer*.

  ![FlashFig window with Boot Client Address 192.168.88.50, an empty Scripts list and the Activate button unavailable](img/flashfig_1.png)

- Select **Browse** and choose the *Config* or *Mode* script **.rsc** files (or both).

  ![Select RouterOS Script dialog with config.rsc and mode.rsc selected](img/flashfig_2.png)

- Highlight the *Config* script file and select **Select Config**. Highlight the *Mode* script file and select **Select Mode**.

  ![FlashFig Scripts list with config.rsc as the config script and mode.rsc as the mode script](img/flashfig_3.png)

- Select **Activate** to start the FlashFig server. FlashFig now configures every RouterBOARD in the network that is powered on with `boot-device` set to `flash-boot` or `flash-boot-once-then-nand`.

  ![FlashFig window with the Active indicator green and the Disable button after Activate](img/flashfig_4.png)

### Prepare the RouterBOARD

- FlashFig mode is enabled on every RouterBOARD from the factory by default, so **no configuration** is required on the RouterBOARD.
- If FlashFig is not enabled on your router, access the RouterBOARD with WinBox or the console and change `boot-device` to `flash-boot` or `flash-boot-once-then-nand`:

  ```ros
  /system/routerboard/settings/set boot-device=flash-boot
  ```

  Or, preferably, use flash-boot for a single boot only:

  ```ros
  /system/routerboard/settings/set boot-device=flash-boot-once-then-nand
  ```

Your router is now ready for FlashFig.

### Connect

Connect the ***Boot*** port of the RouterBOARD and the FlashFig computer to the same local area network.

### Run FlashFig

- Plug in the power of the RouterBOARD.
- Check the status in the FlashFig program.

![FlashFig Messages list with a Flashfigged entry for an RB750Gr4](img/flashfig_5.png)

The Messages log shows "Flashfigged", and the RouterBOARD repeatedly beeps the Morse code for the character "/" (`_.._.`) and flashes the LED. You can now unplug or power down the router:

- The FlashFig **configuration** is applied to the RouterBOARD, and the router is **ready** for production with this new configuration.

## Troubleshooting

### FlashFig cannot find the router

If another device (a router or switch) is between the PC and the router, make sure that on this device:

- The DHCP server is disabled.
- If the used ports are in a bridge, the bridge `protocol-mode` is set to `none`.
- Hardware offloading is disabled for the used ports.

### FlashFig finds the router, but flashing is not done (no TFTP request)

Make sure that the computer that runs FlashFig has only one active network interface.

### FlashFig is done, but the configuration is not applied

If all steps succeeded, but the RouterOS configuration from the .rsc file is not applied, add a [startup delay](./docs/getting-started/configuration-management/#startup-delay) to the .rsc configuration file. The configuration script can run before all interfaces are up.

### Not enough flash space, ignoring

FlashFig shows this message when the configuration file is larger than 4000 bytes, the maximum size.
