# Try before RMA

> A pre-RMA diagnostic checklist for MikroTik hardware. Rule out common power, boot, connectivity, and LTE issues before submitting a warranty request.

# Try before RMA

Before you send a device for warranty repair (RMA), work through the following checks. Power supplies, cables, software versions and configuration cause many problems that look like hardware faults, and you can solve them without sending the device back.

## Power and boot

| Symptom | What to try |
| :-- | :-- |
| Device does not power on | Use a different compatible power supply, PoE injector, or both. |
| Device does not boot | Load the backup RouterBOOT: hold the **Reset** button, power on the device, keep holding **Reset** for 2–3 seconds. If the device boots, upgrade the bootloader with `/system/routerboard/upgrade`. If it still fails, reinstall with [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall.md). |
| Device reboots under load | Try a different power supply. Upgrade RouterOS to the latest Stable version. Reset the configuration with `/system/reset-configuration`. |
| Device reboots without load | Upgrade RouterOS to the latest Stable version. Reset the configuration with `/system/reset-configuration`. |

## Ethernet and SFP

| Symptom | What to try |
| :-- | :-- |
| Cannot connect to the device | Try a different port. You might be connected to the WAN port of the default configuration. Verify the cable and port are not physically damaged. |
| [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall.md) fails | Make sure the connection is a direct Ethernet connection, the PC and the device are in the same subnet, and firewalls are disabled. Try a switch between the PC and the device. See [Netinstall for Windows](./docs/getting-started/installation-and-upgrade/netinstall/netinstall-windows.md) for details. |
| Ethernet port does not link | Try a different Ethernet cable. If PoE-in is used, try a different PoE injector. |
| SFP, SFP+ or QSFP port does not link or has low throughput | Make sure both ends of the link are compatible. Use the correct optical cable type (single-mode or multimode). Verify the SFP module is supported. |

## LTE

| Symptom | What to try |
| :-- | :-- |
| SIM card not recognized | Try a different SIM card. Check the card orientation and make sure it is fully inserted or clicked into the slot. |
| LTE does not connect | Verify the APN is correct. Check your service provider's documentation for the required APN value. |
| LTE connects but no data passes | Verify the APN is correct. Make sure routing and firewall rules allow traffic. |
| Missing LTE interface | Confirm the device is an LTE Kit variant and that the modem is physically installed. |
| LTE modem not recognized | Install the latest RouterOS Stable version. |

## Other

| Symptom | What to try |
| :-- | :-- |
| LED does not work | Install the latest RouterOS Stable version and apply the default configuration. |
| Case is bent or damaged | Inspect the packaging for damage. Report shipping damage to the shipping company. |

:::info
If none of these steps solve the problem, contact [MikroTik support](https://mikrotik.com/support) with a description of the problem and a [support output file (`supout.rif`)](./docs/getting-started/supout-rif/).
:::
