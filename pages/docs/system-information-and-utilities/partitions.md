# Partitions

> Split the NAND flash of a RouterBOARD into up to 8 partitions, each with its own RouterOS installation, and fall back to another partition when the active one fails to boot. Covers checking the partitions, the...

# Partitions

Partitioning is supported on ARM, ARM64, MIPS, TILE and PowerPC RouterBOARD devices that use NAND flash.

RouterOS can split the NAND flash into partitions. This gives you:

- A separate RouterOS installation on each partition.
- An active partition to boot from and a fallback partition for each partition.

If one partition fails to boot (because of a failed upgrade, a configuration issue or a software error), the router boots the next partition instead. Use this as a backup that you can boot: keep a verified, working installation on one partition and upgrade only a second partition. When the new configuration is stable, copy it to the other partitions with `save-config-to`.

:::warning

Repartitioning the NAND requires the latest bootloader version.

:::

## Check the partitions

```ros
[admin@MikroTik] > /partitions/print proplist=name,fallback-to,size
Flags: A - ACTIVE; R - RUNNING
Columns: NAME, FALLBACK-TO, SIZE
#    NAME   FALLBACK-TO  SIZE  
0 AR part0  next         128MiB
```

The `A` flag marks the active partition, the one the router boots from. The `R` flag marks the partition the router is running from. This router has one partition, `part0`, which uses the whole 128 MiB of storage. A plain `print` also shows the RouterOS version installed on each partition.

On devices without partition support, such as CHR, the `/partitions` menu does not exist. Viewing the list does not change anything, also when the `partitions` setting of [device mode](./docs/system-information-and-utilities/device-mode/) is off.

### Check the partitions in WinBox

Open **Partition** in the left menu:

1. Check the partition name, **Fallback To** and the installed RouterOS version in the list. The `A` flag identifies the active boot partition, and `R` identifies the running partition. The screenshot shows one partition, `part0`, with both flags.
2. The right panel contains **Repartition**, **Copy To**, **Save Config To** and **Restore Config From**. These actions change storage or configuration: read their descriptions in the following section before you select one.

![WinBox Partition overview with partition details and available actions](./img/partitions-winbox.webp)

Viewing the list does not repartition the router. **Repartition** reformats storage and reboots the device, and **Copy To** replaces the contents of its destination. Check hardware support and device mode before you plan a partition change.

## Change the partitions

:::warning

To use the partitions, update [device mode](./docs/system-information-and-utilities/device-mode/) to enable `partitions`. Changing device mode needs physical access to the router. With `partitions` disabled, the router does not allow changing the count of partitions, but if it is unable to boot, it can still boot from the other partitions.

:::

The `/partitions` commands:

- `repartition` - Reboots the router and reformats the NAND into the given number of partitions (1 to 8), leaving only the active partition.
- `activate` - Makes another partition the active one, which the router boots from. This command is available when `partitions` is enabled in device mode.
- `copy-to` - Copies the running RouterOS with its configuration to the given partition. Data stored on that partition before is deleted.
- `save-config-to` - Copies the running configuration to the given partition. Everything else on that partition stays as it was.
- `restore-config-from` - Copies the configuration from the given partition to the running partition.

Set what happens when a partition fails to boot with `fallback-to`. With `next` (default), the router tries the next partition. With `etherboot`, it switches to Etherboot. With the name of a partition, it boots that partition. See the [`/partitions` CLI reference](./docs/cli-reference/partitions/) for all settings.

## Prerequisites and limits

- The device needs at least 128 MiB of storage to be repartitioned.
- Each RouterOS partition must have at least 60 MiB when you repartition.
- A device can have up to 8 partitions.

On devices where the Partitions menu is meant to be hidden, but which were repartitioned earlier:

- You can still repartition them into a single partition.
- After the next reboot, the Partitions menu is hidden.

### Example: a 128 MiB device with four partitions

A device with 128 MiB of NAND that was split into four 32 MiB partitions earlier, with RouterOS fitting in 32 MiB:

- Keeps using all four partitions, with all partition functions, as before.
- When you repartition it, the only choices are one 128 MiB partition or two 64 MiB partitions. All partition functions stay available.
