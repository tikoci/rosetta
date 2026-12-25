# CHR: VirtualBox Installation

> Install MikroTik CHR in Oracle VirtualBox step by step: create the virtual machine with the CHR VDI image, set the boot order and the network adapter, start it and log in; supported network adapters and disk controllers.

# CHR: VirtualBox Installation

The MikroTik video "CHR: installing on VirtualBox" shows the installation:

[![Thumbnail of the MikroTik video CHR: installing on VirtualBox](./img/chr_video.png)](https://www.youtube.com/watch?v=oHXkaHkSVVo)

## Before you start

1. Install the latest version of [VirtualBox](https://www.virtualbox.org/).
2. Download the CHR **VDI** image (the x86 one; the arm64 image is for computers with an ARM CPU)
   of the release channel you want from the
   [MikroTik download page](https://mikrotik.com/download/chr), and extract the archive.

   ![The CHR section of the MikroTik download page with the release channels, the version and the install images, with the VDI image marked](./img/chr_install_virtualbox_01.png)

## Step 1: Create a new virtual machine

1. Start VirtualBox and select **New**.

   ![The VirtualBox Manager window with the New button marked](./img/chr_install_virtualbox_02.png)

2. Enter the name and the operating system:
   - **VM Name**: a name for the virtual machine, for example `MikroTik_CHR`
   - **OS**: Linux
   - **OS Distribution**: Other Linux
   - **OS Version**: Other Linux (64-bit)

   ![The New Virtual Machine dialog with the name MikroTik_CHR and the operating system Linux, Other Linux, Other Linux (64-bit) marked](./img/chr_install_virtualbox_03.png)

## Step 2: Set the memory and the CPUs

- Give the virtual machine at least **256 MB** of memory; 512 MB is recommended (see the system
  requirements in [CHR: Installation](./docs/getting-started/installation-and-upgrade/install/chr-installation/)).
- Choose the number of CPUs.

![The Specify virtual hardware part of the dialog with 512 MB base memory and 1 CPU](./img/chr_install_virtualbox_04.png)

## Step 3: Add the virtual hard disk

1. Select **Use an Existing Virtual Hard Disk File**.
2. Choose the extracted `.vdi` image.

   ![The Specify virtual hard disk part of the dialog with Use an Existing Virtual Hard Disk File and a CHR .vdi image of 128 MB selected](./img/chr_install_virtualbox_05.png)

3. Select **Finish** to create the virtual machine.

## Step 4: Configure the virtual machine

Select the virtual machine and then **Settings**.

![The VirtualBox Manager with the MikroTik_CHR machine selected and the Settings button marked; the details show the CHR disk on the SATA controller](./img/chr_install_virtualbox_06.png)

### System

In the boot order, clear **Floppy** and **Optical**, so that the virtual machine starts from the
hard disk.

![The System settings with Hard Disk as the only selected boot device](./img/chr_install_virtualbox_06_1.png)

### Processor

Set the number of CPUs if you want to change it.

### Network

For **Adapter 1**:

- Select **Enable Network Adapter**.
- In **Attached to**, select **Bridged Adapter** or **NAT**, depending on how the router connects to
  your network. With **NAT**, computers outside the virtual machine, your own computer included,
  cannot reach the CHR unless you set up port forwarding in VirtualBox. To connect with WinBox from
  your network, use **Bridged Adapter**.
- To use the faster paravirtualized adapter, select **Paravirtualized Network (virtio-net)** as the
  **Adapter Type**.

![The Network settings with Adapter 1 enabled, attached to a bridged adapter, with the adapter type Intel PRO/1000 MT Desktop](./img/chr_install_virtualbox_07.png)

## Step 5: Start the virtual machine

Select **Start**.

![The VirtualBox Manager with the Start button marked](./img/chr_install_virtualbox_08.png)

The console of the virtual machine shows the RouterOS login prompt. Log in as `admin` with no
password. RouterOS asks whether to show the software license, then asks you to set a new password.

![The console of the running virtual machine with the MikroTik login prompt](./img/chr_install_virtualbox_09.png)

Continue with the configuration in the console, WinBox or WebFig (see
[First Time Configuration](./docs/getting-started/first-time-configuration/) and
[Securing your router](./docs/getting-started/securing-your-router/)).

## Supported network adapters and disk controllers

Network adapters:

- Intel PRO/1000 (E1000)
- Paravirtualized network adapter (virtio-net)

Disk controllers:

- IDE
- SATA

The paravirtualized adapter (virtio-net) performs better than the E1000 adapter. Use E1000 only when
virtio-net is not an option.
