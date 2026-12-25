# Backup

> Save the RouterOS configuration to a binary file, encrypt it, and restore it later on the same device.

# Backup

The system backup saves the whole router configuration to a single binary file. Save a backup before a risky change, for example before an upgrade or a batch of firewall edits, and restore it when the configuration breaks. For a change that can cut your connection, or one you plan to undo, [safe mode](./docs/getting-started/configuration-management/#work-safely-with-safe-mode) and [undo/redo](./docs/getting-started/configuration-management/#undo-and-redo-changes) are lighter alternatives.

Use the backup for disaster recovery on the device it was made on. The backup stores the private keys of certificates encrypted with a key bound to the device hardware, and it contains the MAC addresses of the device. Restored on another device, the backup brings the certificates back with unusable private keys, the device uses the SSH host key of the old device, and on a device of the same model the Ethernet ports take the MAC addresses of the old device. If the old device is lost, restore the backup on the replacement anyway, and then:

- Import the certificates from exported files, or create new ones; see [Certificates](./docs/authentication-authorization-accounting/certificates/#move-the-authority-to-another-router).
- Generate a new SSH host key and give its fingerprint to the SSH clients; see [SSH](./docs/management-tools/ssh/#server-host-key):

  ```ros
  /ip/ssh/regenerate-host-key
  ```

- Give the ports their own MAC addresses with `/interface/ethernet/reset-mac-address [find]`. A bridge with `auto-mac=no` keeps the `admin-mac` of the old device.

To move a configuration to a device while the old one still works, export it with `show-sensitive` and import it; see [Export the configuration](./docs/getting-started/configuration-management/#export-the-configuration), which also lists what the export does not contain, such as user accounts and certificates. Move these separately:

- Certificates with their private keys: export them and import them on the new device; see [Certificates](./docs/authentication-authorization-accounting/certificates/#move-the-authority-to-another-router).
- The SSH host key: see [SSH](./docs/management-tools/ssh/#server-host-key).
- Private keys of users for the SSH client: the router cannot export them, so import the original key files again.

:::warning
A backup contains sensitive parameters, such as passwords and keys; see the [list of menus with sensitive parameters](./docs/getting-started/configuration-management/list-of-menus-with-sensitive-parameters/). A backup saved without a password stores the configuration in readable form. Encrypt the backup and keep it in a safe place.
:::

## Save a backup

Save the configuration to a backup file:

```ros
[admin@MikroTik] > /system/backup/save name=config-before-update password=StrongPass
Configuration backup saved
```

The command creates the file `config-before-update.backup` in the [`/file`](./docs/cli-reference/file/) menu:

```ros
[admin@MikroTik] > /file/print where name~"config-before-update"
Columns: NAME, TYPE, SIZE, LAST-MODIFIED
# NAME                         TYPE    SIZE     LAST-MODIFIED      
0 config-before-update.backup  backup  35.8KiB  2026-10-16 07:15:38
```

Store a copy off the router, for example by downloading the file with [WinBox or FTP](./docs/system-information-and-utilities/files/). To create backups regularly, add a scheduler entry that runs the save command; see the [scheduler example](./docs/system-information-and-utilities/scheduler/).

Provide a `password` to encrypt the backup file. Without a password, the backup is stored unencrypted. `encryption` selects the algorithm: `aes-sha256` by default, or `rc4` for compatibility with older RouterOS versions. `dont-encrypt=yes` stores the backup unencrypted even when a password is given.

## Restore a backup

Upload the backup file to the device, for example with [WinBox or FTP](./docs/system-information-and-utilities/files/). Give the backup name as you used with `save`, without the `.backup` extension. Load the backup file and confirm the reboot:

```ros
[admin@MikroTik] > /system/backup/load name=config-before-update password=StrongPass
Restore and reboot? [y/N]: y
Restoring system configuration
System configuration restored, rebooting now
```

The router reboots with the restored configuration. Answer `n` to cancel the restore. When `password` is omitted, RouterOS asks for it; for an unencrypted backup, any password works.

:::note
Restore the backup on the same RouterOS version the backup was made on. To load a backup made on RouterOS v6, add `force-v6-to-v7-configuration-upgrade=yes`.
:::

## What the backup does not contain

The system backup does not include the databases of [The Dude](./docs/management-tools/dude/) or [User Manager](./docs/authentication-authorization-accounting/user-manager/). Both store their data separately on the device, so use their own backup mechanisms to save these databases.

## Cloud backup

Store an encrypted copy of the backup on the MikroTik cloud server and download it later to the same or a replacement device. A cloud backup restored on a replacement device has the same limits as any backup restored on another device: import the certificates again and generate a new SSH host key. See [Cloud backup](./docs/network-management/cloud/cloud-backup/).

## Troubleshoot

- The restore fails with `failure: bad password`. The password does not match the one used with `save`; a wrong password is reported during the restore, after the confirmation.
- A script that runs `load` without the `password` argument fails with `missing value(s) of argument(s) password`. Pass the password as an argument; the interactive prompt is not available in scripts.
