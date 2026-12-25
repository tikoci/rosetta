# Default configuration passwords

> Find the default login credentials for MikroTik RouterOS devices fresh from the factory or after a full reset.

# Default configuration passwords

MikroTik devices ship from the factory with a default configuration that includes a preset password
for the `admin` user. A [configuration reset](./docs/getting-started/configuration-management/routeros-configuration-reset/) applies the same
password again, unless the reset keeps the users. You need this password for the first login.

:::tip[Watch the official explainer]
[Default passwords: WHY?!](https://www.youtube.com/watch?v=mq7nIIILrVc) — a short overview of why MikroTik devices now ship with unique factory passwords.
:::

Earlier MikroTik models typically used the username `admin` with no password: type `admin` for the login and press **Enter** when asked for the password. Later models are manufactured with a unique default password per device. On a device without a default password, RouterOS asks you to set a password at the first login.

:::note[Custom-branded units]
Custom-branded or OEM units can have a different default password. If you cannot locate a standard sticker, the device can still be reset with the **[Netinstall utility](./docs/getting-started/installation-and-upgrade/netinstall/)**.
:::

If the password on the sticker does not work on a device that someone else configured before, reset
the configuration with the [reset button](./docs/getting-started/configuration-management/routeros-configuration-reset/). The reset applies the
default password again, unless a custom default configuration is installed.

## Where to find the password

The default password is printed in several physical locations:

- On the device itself, on the serial number sticker
- On the device packaging, also on the serial number sticker
- On the printed Quick Guide sheet included inside the product box

Some MikroTik [indoor wireless](https://mikrotik.com/products/indoor-wireless) devices (such as the [hAP ac³](https://mikrotik.com/product/hap_ac3) and [hAP ax³](https://mikrotik.com/product/hap_ax3)) have a dedicated **product information compartment** — a small panel on the underside of the device that houses the sticker with default credentials. Look for a compartment near the Ethernet ports or under an RF connector cover. Open the panel to reveal the serial number and default password printed on the sticker inside.

:::warning

Always check for these stickers before contacting support. No public lookup exists for the default password. The only digital source is the password database kept by the distributor that supplied the device (see the next section).

:::

## If you cannot find the password

If the stickers are missing or illegible, contact the MikroTik distributor that supplied the device. Provide the device serial number and the name of the seller or shop where you purchased the unit. Distributors maintain a password database and can retrieve the default password from the serial number.

:::tip

Watch the video guide: [Secret CSV password file for seamless configuration](https://www.youtube.com/watch?v=q9F871KkGBw) — learn how to use a CSV password file for automated device setup.

:::

If you cannot reach the distributor or the password cannot be retrieved, you can still regain access by reinstalling RouterOS with [Netinstall](./docs/getting-started/installation-and-upgrade/netinstall/). A [configuration reset](./docs/getting-started/configuration-management/routeros-configuration-reset/) helps only when the password was changed after delivery: it brings back the default password, not a different one.

## Use the default password in a script

The default configuration script sets the password from the read-only variable `$defconfPassword`,
and sets none when the variable is empty.
To see this, look for `$defconfPassword` in the output of `/system/default-configuration/print`. A
custom default configuration script installed with Netinstall can use the same variable, so a custom
configuration keeps the password printed on the device.

:::tip[Mass-configuration with Flashfig]

For deploying multiple devices at scale, use the Flashfig tool:

- [Mass-config MikroTik with flashfig](https://www.youtube.com/watch?v=gticPeOdN54) (Windows)
- [Mass-config MikroTik with flashfig from Linux](https://www.youtube.com/watch?v=xasM81Qc11g) (Linux)

:::
