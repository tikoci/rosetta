# CHR: Licensing

> CHR license levels (free, P1, P10, P-Unlimited) and the 60-day trial: what each level limits, how to start a trial, how the license is renewed, what an expired license blocks, and how to upgrade, pay for and transfer...

# CHR: Licensing

A Cloud Hosted Router (CHR) runs at the free license level after installation. The paid levels raise
the interface speed limit, and a paid perpetual license adds the cloud services; all other RouterOS
features work at every level. A license is bound to the
CHR System ID, and trial and paid licenses are managed through a [MikroTik.com](https://mikrotik.com/)
account.

## CHR License Levels

| License | Speed limit per interface (sent traffic) | Price |
| :-- | :-- | :-- |
| Free | 1 Mbit/s | Free |
| P1 (Perpetual-1) | 1 Gbit/s | $45 |
| P10 (Perpetual-10) | 10 Gbit/s | $95 |
| P-Unlimited (Perpetual-Unlimited) | No limit | $250 |
| 60-day trial of P1, P10 or P-Unlimited | As the level on trial | Free |

- **Free**: CHR runs at this level without time limit. Each interface sends at most 1 Mbit/s; received
  traffic is not limited. The [cloud services](./docs/network-management/cloud/) need a paid
  perpetual license and are not available at the free level or during a trial. To start, download the disk image and deploy
  it as a virtual machine or cloud instance.
- **P1, P10 and P-Unlimited** are perpetual licenses: you buy one once and use it without time limit.
  The speed limit applies to the traffic each interface sends (upload). P1 can be upgraded to P10 or
  P-Unlimited, and P10 to P-Unlimited. P-Unlimited is the highest level and has no enforced
  limitations.
- **60-day trial**: every paid level can be tested free of charge for 60 days. The trial needs a
  registered MikroTik.com account and links the CHR System ID to it; this also enables license
  management and purchases for that instance.

The free level shows only the System ID and the level:

```text
[admin@MikroTik] > /system/license/print
  system-id: HDlXorQ3f7L
      level: free
```

On the free level, the cloud services menu says that they are not available:

```text
[admin@MikroTik] > /ip/cloud/print
                    ;;; Cloud services not supported on CHR free license
          ddns-enabled: auto
  ddns-update-interval: none
           update-time: no
```

The properties of the license menu are described in the
[`/system/license`](./docs/cli-reference/system/license/) CLI reference.

## Start a trial

A new CHR instance runs at the free level. To get a trial of a paid level, register the instance with
your MikroTik.com account: run
[`/system/license/renew`](./docs/cli-reference/system/license/renew/) (or **Renew License** in
WinBox) on the CHR. This links the CHR System ID to the account and starts a 60-day trial of the
level you select; it does not start by itself. The command asks for the MikroTik.com account name and password (a
[sensitive](./docs/getting-started/configuration-management/list-of-menus-with-sensitive-parameters/) parameter).

### Start a trial in WinBox

1. Open WinBox and connect to your CHR instance.
2. Open **System > License** and select **Renew License**.

   ![WinBox License window of a free CHR with the Renew License button](./img/chr_free_to_trial_01.png)
   ![WinBox Renew License dialog](./img/chr_free_to_trial_02.png)

3. Enter your MikroTik.com account name and password, and select the license level.

   ![WinBox Renew License dialog with the account, password and level fields](./img/chr_free_to_trial_03.png)

4. Confirm the upgrade.

   ![WinBox License window after the trial started](./img/chr_free_to_trial_04_1.png)

### Start a trial from the command line

1. Check the current license level:

   ```text
   [admin@MikroTik] > /system/license/print
     system-id: HDlXorQ3f7L
         level: free
   ```

2. Run [`renew`](./docs/cli-reference/system/license/renew/) and enter your account name,
   password and the level:

   ```text
   [admin@MikroTik] > /system/license/renew
   account: mymikrotikcomaccount
   password: *********************
   level: p1
     status: done
   ```

3. Check the result:

   ```text
   [admin@MikroTik] > /system/license/print
            system-id: HDlXorQ3f7L
                level: p1
     limited-upgrades: no
      next-renewal-at: 2026-06-11 10:55:29
          deadline-at: 2026-07-11 10:55:29
   ```

   The license level is now P1, with the next renewal time and the renewal deadline.

### Check the registration in your account

1. Log in to [mikrotik.com/client](https://mikrotik.com/client/) with your MikroTik.com account.
2. In the **CHR LICENCES** section, select **All CHR keys**.
3. The list shows your CHR instances by System ID, with their license levels.

### Trial rules

- The trial is valid for 60 days from activation. All paid levels are available for trial.
- The trial changes only the license level. The System ID stays the same, and the cloud services
  stay unavailable until a paid license is bought.
- The trial level of an instance cannot be raised. To try a higher level, deploy a new CHR instance
  and select that level when you register it.
- When the trial ends, the license expires and its status changes to **limited upgrades** (see
  "Expired license"): CHR keeps running at the same level, but RouterOS cannot be upgraded. Buy the
  license before the trial ends if you intend to keep the instance.
- If no license is bought within two months after the trial ended, the instance is removed from your
  MikroTik.com account, and a new CHR installation is needed.
- A cloned or copied CHR keeps the trial status of the original, so a copy does not extend the
  trial. Each copy can still be licensed on its own. To start a new trial, install a fresh CHR and
  configure RouterOS again.

## License renewal

A CHR with a trial or paid license contacts the MikroTik license server, `licence.mikrotik.com`, to
renew its license. The [`/system/license`](./docs/cli-reference/system/license/) menu shows two
times:

- **next-renewal-at**: the next time the router contacts the license server.
- **deadline-at**: the latest time by which the license server must be reached.

After the `next-renewal-at` time, the router tries to renew the license once an hour until the
server answers. A successful renewal updates both times.

### Expired license

If the router cannot reach the license server before `deadline-at`, or when the 60-day trial ends,
the license expires:

- The router keeps running at its current license level.
- `limited-upgrades` changes to `yes`: RouterOS cannot be upgraded, and packages cannot be enabled,
  disabled, installed or removed.

To license an expired CHR instance, use a prepaid key (see "Buy a prepaid key"); a perpetual
license cannot be transferred to an expired instance. Expired instances that do not contact the license
server for a certain time are removed from your MikroTik.com account.

## Upgrade a trial to a paid license

1. Go to the [MikroTik account server](https://www.mikrotik.com/client).
2. In the **CHR LICENCES** section, select **All CHR keys**.

   ![CHR LICENCES section of the MikroTik account with the All CHR keys link](./img/payment01.png)

3. The list shows your CHR instances and their license levels.

   ![List of CHR instances in the MikroTik account](./img/license_trial_to_paid_02.png)

4. Select **Upgrade** next to the instance.
5. Select the license level. It can differ from the level of the trial.

   ![License level selection for a CHR upgrade](./img/payment02.png)

6. Select **Upgrade** to confirm.
7. If you have prepaid keys, select **Pay using Prepaid key**. Otherwise, select
   **Proceed to checkout** and pay by credit card or PayPal.

   ![Pay using Prepaid key option](./img/payment03.png)
   ![Checkout with the credit card and PayPal options](./img/payment04.png)

8. On the CHR, run [`renew`](./docs/cli-reference/system/license/renew/) (**Renew License** in
   WinBox) with your account. The router applies the paid license only when it renews: a reboot does
   not apply it.

   ```text
   [admin@MikroTik] > /system/license/renew
   account: mymikrotikcomaccount
   password: *********************
   level: p1
     status: done
   ```

The System ID stays the same. In **All CHR keys**, the level changes from *P1-Perpetual (Trial)* to
*P1-Perpetual*, and **Expires** shows `---`. The router keeps `next-renewal-at` and `deadline-at` and
contacts the license server each month (see "License renewal"). After the renewal, the cloud services
work.

## Upgrade a perpetual license level

These upgrades are available:

- P1 to P10 or P-Unlimited.
- P10 to P-Unlimited.

P-Unlimited is the highest level and cannot be upgraded further.

Before you start, have your MikroTik.com account name and password, and a prepaid key of the level you
want, or pay at checkout.

:::note
Prepaid keys cannot be combined to reach a higher level. A higher level needs a prepaid key of that
level at full price: two P1 prepaid keys and an extra payment do not make one P10 license.
:::

1. Log in to your MikroTik account and open **All CHR keys**.
2. Select the CHR instance you want to upgrade.
3. Select **Upgrade**.

   ![All CHR keys list with the Upgrade button](./img/license_upgade_level_01.png)

4. Choose the level (P10 or P-Unlimited) and select **Upgrade**.

   ![Target license level selection](./img/license_upgrade02.png)

5. Select a payment option:
   - **Pay using Prepaid key**, if you have prepaid keys.

     ![Pay using Prepaid key option for a level upgrade](./img/license_upgade_level_03.png)

   - **Proceed to checkout**, to pay another way.

     ![Proceed to checkout option for a level upgrade](./img/license_upgade_level_04.png)

6. Choose the payment method: credit card or PayPal.

   ![Payment method selection](./img/license_upgade_level_05.png)

7. Complete the payment.

The CHR license is upgraded to the selected level. Run `/system/license/renew` on the CHR to apply
the new level.

## Transfer a license

You can transfer a perpetual license to another CHR instance when both instances are registered under
the **same** MikroTik.com account.

| License type | Transferable | Notes |
| :-- | :-- | :-- |
| Perpetual license | Yes | Only to another CHR instance under the same account |
| Prepaid key (bought) | Yes | To another account with **Transfer prepaid keys** |
| Prepaid key (from a training) | No | These keys cannot be transferred |

After the transfer, the instance the license was transferred from goes back to its trial, with the
end date of the original 60-day trial. When that trial ends, its status changes to **limited
upgrades** (see "Expired license"): it keeps running at the same level, but RouterOS cannot be
upgraded.

A perpetual license cannot be transferred to an expired instance; license an expired instance with a
prepaid key.

Before the transfer, you need:

- The CHR instance that has the license.
- A target CHR instance registered under the same MikroTik.com account. If you do not have one,
  create it and register it first.

To transfer the license:

1. Register the new CHR instance under the account of the old one with
   [`renew`](./docs/cli-reference/system/license/renew/):

   ```text
   /system/license/renew
   ```

2. Check that both instances are listed in the **All CHR keys** section of your account.
3. In **All CHR keys**, select **Transfer** for the System ID that has the license.

   ![Transfer button in the All CHR keys list](./img/chr_transfer01.png)

4. Choose the System ID that receives the license.

   ![Selection of the target CHR instance](./img/chr_transfer02.png)

5. Select **Transfer subscription**.

   ![Transfer subscription confirmation](./img/chr_transfer03.png)

6. Run `/system/license/renew` (**Renew License** in WinBox) on both instances. Each router applies
   the change only when it renews.

If the transfer fails with *"This key is not eligible for transfer as there is no other valid CHR key
that could be upgraded to the license level of this key."*, there is no CHR instance in trial mode to
receive the license. Create a new CHR instance, register it with your account, and transfer the
license to it.

## Buy a prepaid key

A prepaid key is a license bought in advance, without assigning it to a device. Use it to upgrade a
CHR System ID, or convert it into a license key for the Software ID of a MikroTik device or an x86
system.

1. Go to [mikrotik.com](https://mikrotik.com/) and log in to your account.
2. Open the **Purchase a RouterOS License Key** section.
3. Select the license level.
4. Choose **Prepaid key** as the key type.
5. Enter the number of prepaid keys.
6. Optionally, select additional key features.
7. Select **Place key in the cart**.
8. Select **Proceed to checkout**.

   ![Purchase a RouterOS License Key form with the Prepaid key type](./img/purchase-prepaid_01.png)

9. Review the order and pay by credit card or PayPal.

   ![Order review and payment](./img/purchase-prepaid_02.png)

The prepaid key is now in your account.

![Prepaid key in the MikroTik account](./img/prepaid_key_01.png)

## Deploy several CHR instances

A license belongs to one System ID, so each CHR instance needs its own. To run several instances:

1. Download the CHR disk image from the MikroTik website.
2. Make a separate copy of the image for each virtual machine.
3. Deploy each copy as a separate virtual machine in your hypervisor or cloud platform.

Make the copies **before** you boot or register the image.

Some cloud providers (for example, Linode) can give the same System ID to several machines deployed
from one disk image. To prevent this, run
[`/system/license/generate-new-id`](./docs/cli-reference/system/license/generate-new-id/) after
the first boot and before you request a trial license.

:::warning
Use `generate-new-id` only on a CHR at the free level. Do not use it after a trial or paid license
has been applied: it can prevent further license updates.
:::
