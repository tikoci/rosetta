# CHR: Vultr Installation

> Install MikroTik CHR on a Vultr cloud server: deploy the server with the SystemRescue ISO, write the CHR raw disk image to its disk with wget, unzip and dd, remove the ISO, set the admin password and connect by SSH.

# CHR: Vultr Installation

Vultr has more than [two dozen data center locations](https://www.vultr.com/features/datacenter-locations/)
where you can deploy MikroTik CHR. To install CHR, deploy a server that starts from the
SystemRescue ISO, write the CHR raw disk image to its disk, and start the server from the disk.

## Step 1: Deploy a server in rescue mode

Deploy a new server at Vultr with SystemRescue, a bootable Linux ISO:

1. [Deploy](https://my.vultr.com/deploy/) a new
   [Cloud Compute](https://www.vultr.com/products/cloud-compute/) instance.
2. Choose the location with the best performance for your needs. Vultr's
   [network looking glass](https://nj-us-ping.vultr.com/) tests the throughput and latency of each
   location.
3. Select the **ISO Library** tab in the **Server Image** section.
4. Choose **SystemRescue x64**.
5. Choose a server size with
   [enough bandwidth allowance](https://www.vultr.com/resources/faq/?query=bandwidth#bandwidthcalculation)
   for your needs.
6. Give the server a host name and a label, then select **Deploy Now**.

When the server has finished deploying, continue with the next step.

## Step 2: Write the CHR image to the disk

1. Open the server's information page in the [Vultr customer portal](https://my.vultr.com/).
2. Connect to the [web console](https://docs.vultr.com/vultr-web-console-faq).

   ![The View Console button among the server controls in the Vultr customer portal](./img/vultr-02.webp)

3. In the web console, download the CHR raw disk image to the server with `wget`. Set `VERSION` to
   the RouterOS version you want (see the [MikroTik download page](https://mikrotik.com/download/chr)).
   To paste the commands, use the clipboard function of the web console.

   ```bash
   VERSION=7.x.y
   wget https://download.mikrotik.com/routeros/$VERSION/chr-$VERSION.img.zip
   ```

4. Extract the downloaded file:

   ```bash
   unzip chr-$VERSION.img.zip
   ```

5. Write the CHR image to the server's disk, `/dev/vda`, with `dd`:

   ```bash
   dd if=chr-$VERSION.img of=/dev/vda bs=1M
   sync
   ```

   `if` is the image that you extracted in the previous step, and `of` is the server's disk.

Writing the image takes a few minutes. Continue when `dd` has finished.

## Step 3: Connect to CHR

1. Open the server's [settings page](https://my.vultr.com/).
2. Choose the **Custom ISO** menu, then select **Remove ISO**. The server reboots and starts CHR.
3. Connect to the web console.
4. Log in as `admin`. There is no password: press <kbd>Enter</kbd> at the password prompt.
5. View the software license if you want to, then set a new, strong password when RouterOS asks
   for one.
6. Close the web console, and open a terminal on your computer.
7. Connect by SSH as `admin` to the IP address of the server, for example:

   ```bash
   ssh admin@192.0.2.2
   ```

8. Enter the password that you set in step 5.

The basic installation is complete. [Secure your router](./docs/getting-started/securing-your-router/), and see
[First Time Configuration](./docs/getting-started/first-time-configuration/) to configure it for production use.
Vultr also offers [VPC networks](https://docs.vultr.com/products/network/vpc-networks) and
[firewall groups](https://docs.vultr.com/products/network/firewall-groups).
