# MikroTik Hardware Licensing

> MikroTik hardware comes with a preinstalled RouterOS license. This page lists what each license level limits (wireless AP mode, tunnels, HotSpot users, User Manager sessions), how to buy a higher level or convert a...

# MikroTik Hardware Licensing

MikroTik hardware that runs RouterOS comes with a license preinstalled. If you bought a RouterOS-based
device, no license steps are needed.

The license is bound to the device storage through the **Software ID**. It cannot be moved to another
device, and a license level upgrade applied to the router stays with that router.

## RouterOS License Key Levels

The [`/system/license`](./docs/cli-reference/system/license/) menu shows the Software ID and the
license level number (`nlevel`); see
[Check the license of a router](./docs/getting-started/routeros-licensing/#check-the-license-of-a-router) for an example.

Level 2 was a transitional license from the legacy (pre-2.8) license format. These licenses are no
longer available. Existing Level 2 licenses keep working, but an upgrade needs a new license. Level 3
licenses are for wireless station (client or CPE) use only.

<WideTable>

| **Level Number** | **0 (Trial Mode)** | **1 (Free Demo)** | **3 (WISP CPE)** | **4 (WISP)** | **5 (WISP)** | **6 (Controller)** |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| **Price** | [no key](https://www.mikrotik.com/download.html) | [Free (Registration Required)](https://mikrotik.com/client/) | not for sale | $45 | $95 | $250 |
| **Wireless4 AP mode (PtMP)** | 24h trial | - | no | yes | yes | yes |
| **Wireless6 AP mode** | - | - | yes | yes | yes | yes |
| **PPPoE tunnels** | 24h trial | 1 | 200 | 200 | 500 | unlimited |
| **PPTP tunnels** | 24h trial | 1 | 200 | 200 | 500 | unlimited |
| **L2TP tunnels** | 24h trial | 1 | 200 | 200 | 500 | unlimited |
| **OVPN tunnels** | 24h trial | 1 | 200 | 200 | unlimited | unlimited |
| **HotSpot active users** | 24h trial | 1 | 1 | 200 | 500 | unlimited |
| **User Manager active sessions** | 24h trial | 1 | 10 | 20 | 50 | unlimited |

</WideTable>

A feature that the table does not list is not restricted by the license.

:::note
Devices with the **wifi-qcom** driver support point-to-multipoint operation at every license level:
**mode=ap** is available on all **wifi-qcom** devices and accepts connections from several client
stations.
:::

All licenses:

- Never expire: a running, licensed router can be used without time limit.
- Support an unlimited number of interfaces.
- Are valid for one installation each.
- Include unlimited software upgrades.

### Custom wireless channels

The `features` field of `/system/license` lists extra licensed features. The custom wireless channels
feature (`extra-channels`, only for Atheros 92xx devices) extends the wireless interface
configuration:

- **Expanded scan lists**: cover several frequency bands and channel widths at once.
- **Custom frequencies**: non-standard channel center frequencies, set with kHz granularity, on
  hardware that supports them.
- **Custom channel widths**: non-standard channel widths, set with kHz granularity, on hardware that
  supports them.

## Upgrade the license level

To raise the license level of a device, buy a higher-level license, either as a prepaid key or
directly as a RouterOS license key for the device **Software ID**.

The license key is a block of characters. Copy it from your MikroTik account or from the email you
received after the purchase, and paste it into the router: directly into the terminal, or with
**Paste Key** in the WinBox License menu. The router needs a reboot for the license to take effect.

### Buy a license key

1. Go to [mikrotik.com](https://mikrotik.com) and log in to your account.
2. Open the **Purchase a RouterOS License Key** section.
3. Select the license key level.
4. Set the key type to **License key**.
5. In the License Key Information field, paste the Software ID of your device.
6. Select any optional key features you need.
7. Select **Place key in the cart**.
8. Select **Proceed to checkout**.

   ![Purchase a RouterOS License Key form](../x86/img/purchase-prepaid-01.png)

9. Review the order and pay by credit card or PayPal.

   ![Order review and payment](../x86/img/purchase-prepaid_02.png)

### Convert a prepaid key to a license key

A prepaid key is a license bought in advance, without assigning it to a device. It can upgrade a CHR
instance, or be converted into a license key for the Software ID of a RouterBOARD device or an x86
system.

1. Log in to your [mikrotik.com](https://mikrotik.com) account. Buy a RouterOS prepaid key if you do
   not have one.
2. Open the **Make a key from prepaid key** section.
3. Select the prepaid key and enter the **Software ID** of the router whose license level you want to
   upgrade.

   ![Make a key from prepaid key form](../x86/img/convert-prepaid_01.png)

4. Select **Generate**. The confirmation "Successfully converted prepaid key to a new licence!" is
   shown.

   ![Confirmation of the converted prepaid key](../x86/img/convert-prepaid_02.png)

5. Copy the generated license key and paste it into the router.

## Lost license

If a router has lost its license, upgrade it to the latest available RouterOS version and use the
**Request license key** option in your [mikrotik.com](https://mikrotik.com) account. The request needs
the Software ID (`/system/license/print`) and the serial number (`serial-number` in
`/system/routerboard/print`). Apply the license key you receive to the router. If the request
feature does not work, contact [support@mikrotik.com](mailto:support@mikrotik.com).

Replacement keys are available only for x86, not for MikroTik hardware.

:::warning
If the license was lost because of repairs that a distributor did not do under warranty, you have to
buy a new RouterOS license at full price.
:::

## Transfer a license

A MikroTik hardware license is embedded in the device and cannot be transferred to another device,
to an x86 system or to a CHR, under any circumstances. This also applies to license upgrades applied
to the router.

## Related guides

- [x86 installation](./docs/getting-started/installation-and-upgrade/install/x86-installation/): x86 installation from
  a USB drive or with Netinstall.
- [x86 licensing](./docs/getting-started/routeros-licensing/x86/) and [CHR licensing](./docs/getting-started/routeros-licensing/chr/chr-licensing/).
