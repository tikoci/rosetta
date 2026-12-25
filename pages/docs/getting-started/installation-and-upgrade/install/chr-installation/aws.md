# CHR: AWS Installation

> Deploy MikroTik CHR on Amazon Web Services (AWS): launch it from the AWS Marketplace with a key pair and log in by SSH, or import the raw disk image as an AMI and launch an EC2 instance from it.

# CHR: AWS Installation

There are two ways to deploy CHR on Amazon Web Services (AWS):

- Launch it from the MikroTik listing on the AWS Marketplace. This is the quickest way: the
  instance starts with the RouterOS version of the listing, and you log in with an EC2 key pair.
- Import the CHR raw disk image as an Amazon Machine Image (AMI) and launch an EC2 instance from
  it. Use this way to run a RouterOS version of your choice.

Both ways start CHR on the free license level, which limits the upload speed of each interface to
1 Mbit/s. See
[CHR licensing](./docs/getting-started/routeros-licensing/chr/chr-licensing/) for the paid levels and the trial.

## Launch CHR from the AWS Marketplace

1. Open the [MikroTik Cloud Hosted Router](https://aws.amazon.com/marketplace/pp/prodview-sf5gn6js6av54)
   listing on the AWS Marketplace.

   ![The Cloud Hosted Router listing on AWS Marketplace, sold by MikroTik, with the View purchase options button](img/chr-on-aws.webp)

2. Select **View purchase options** and subscribe to **Cloud Hosted Router**.
3. In the EC2 console, create a key pair in the region where the router will run, and download
   it. You log in to the router with this key pair.

   ![The EC2 Key pairs page with no key pairs and the Create key pair button](img/keypair-01.webp)
   ![The Create key pair form with the name CHR_key_pair, the type ED25519 and the .pem format](img/keypair-02.webp)
   ![The key pair CHR_key_pair in the list after it was created](img/keypair-03.webp)

4. Select **Launch** on the listing. Choose the launch method, the region, the instance type, the
   VPC and the subnet. Choose an instance type with at least 512 MiB of memory, such as
   t3.nano (see the system requirements in [CHR: Installation](./docs/getting-started/installation-and-upgrade/install/chr-installation/)). Create or select a
   [security group](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)
   that allows SSH (TCP port 22) from your management address only. Select the key pair from
   step 3.

   ![The Launch Cloud Hosted Router form with One-click launch, the region, the instance type t3.nano, the VPC, the subnet, the security group CHR and the key pair CHR_key_pair](img/chr-aws-launch-01.webp)

5. Select **Launch**. AWS starts the instance and shows a summary with its instance ID.

   ![The summary after the launch, with the instance ID, the AMI, the region, the instance type, the security group and the key pair](img/chr-aws-launch-02.webp)

The instance needs a public IP address or an Elastic IP address for you to reach it from the
internet. Find the address on the instance page of the EC2 console.

### Log in to the Marketplace instance

Log in by SSH as `admin` with the private key of the key pair:

```bash
ssh -i /path/to/keypair.pem admin@INSTANCE_PUBLIC_IP
```

![A terminal with the ssh -i CHR_key_pair.pem admin command, the MikroTik banner and the RouterOS prompt of the instance](img/connected.webp)

The public key of the key pair is installed as an SSH key of the `admin` user, with the name of
the key pair in the `INFO` column of `/user/ssh-keys/print`. The SSH server refuses password logins for a user that has an SSH key
(`password-authentication=yes-if-no-key` in `/ip/ssh`), so SSH accepts only the key pair.

At the first interactive login, RouterOS asks you to change the password:

```text
Change your password (Ctrl-C to skip)
```

:::warning
Set a strong password for `admin` at the first login, and do not skip the password change. The
other management services (WinBox, WebFig, API, Telnet and FTP) do not use the key pair. Until you
have set the password, keep them closed in the security group, and disable the services that you
do not use with `/ip/service`
(see [Securing your router](./docs/getting-started/securing-your-router/)).
:::

The instance gets its address on `ether1` from the AWS DHCP server (`/ip/dhcp-client/print`), and
RouterOS uses the whole root volume as its disk. Check the license level:

```ros
/system/license/print
```

```text
  system-id: BtolBavES8B
      level: free
```

The instance reaches the MikroTik upgrade server through the default route of the DHCP client,
so `/system/package/update/check-for-updates` works without further configuration (see
[Upgrade](./docs/getting-started/installation-and-upgrade/upgrade/)).

## Import the raw disk image as an AMI

### Prerequisites

- An AWS account with permissions to use EC2, S3 and the VM Import/Export service.
- The [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
  installed and configured on your computer.
- An S3 bucket for the CHR disk image.
- The `vmimport` service role. See the
  [AWS VM Import/Export documentation](https://docs.aws.amazon.com/vm-import/latest/userguide/vmimport-image-import.html)
  for the required permissions and trust policy.

### Step 1: Download the CHR raw disk image

1. Open the Cloud Hosted Router section of the
   [MikroTik download page](https://mikrotik.com/download/chr).
2. Download the **RAW disk** image (x86, `chr-<version>.img.zip`) of the version you want.
3. Extract the archive. It contains the image `chr-<version>.img`.

### Step 2: Upload the image to S3

Upload the raw `.img` file to your S3 bucket:

```bash
aws s3 cp chr-x.x.x.img s3://YOUR-BUCKET-NAME/chr-x.x.x.img
```

Replace `YOUR-BUCKET-NAME` with the name of your S3 bucket and `x.x.x` with the RouterOS version.

### Step 3: Create the import manifest

Create a JSON file (for example `containers.json`) that describes the disk image for the import:

```json
{
  "Description": "MikroTik RouterOS CHR",
  "Format": "raw",
  "UserBucket": {
    "S3Bucket": "YOUR-BUCKET-NAME",
    "S3Key": "chr-x.x.x.img"
  }
}
```

### Step 4: Import the snapshot

Start the snapshot import:

```bash
aws ec2 import-snapshot \
  --description "MikroTik RouterOS CHR" \
  --disk-container file://containers.json
```

The output includes an `ImportTaskId`. Use it to follow the progress:

```bash
aws ec2 describe-import-snapshot-tasks \
  --import-task-ids import-snap-xxxxxxxxxxxxxxxxx
```

Wait until the status is `completed`. The output then contains the `SnapshotId`.

### Step 5: Register the AMI

Register the imported snapshot as an AMI:

```bash
aws ec2 register-image \
  --name "MikroTik RouterOS CHR" \
  --description "MikroTik RouterOS CHR" \
  --architecture x86_64 \
  --virtualization-type hvm \
  --ena-support \
  --root-device-name "/dev/sda1" \
  --block-device-mappings "[{\"DeviceName\": \"/dev/sda1\", \"Ebs\": { \"SnapshotId\": \"snap-xxxxxxxxxxxxxxxxx\"}}]"
```

Replace the `SnapshotId` with the value from the previous step. The output includes an `ImageId`:
this is your new AMI.

### Step 6: Launch an EC2 instance

1. Open the [EC2 console](https://console.aws.amazon.com/ec2/).
2. Go to **Images > AMIs** and find your new CHR AMI.
3. Select it and choose **Launch**.
4. Choose an instance type (for example `t3.micro` for testing).
5. Configure the network, a key pair as needed, and a security group that allows SSH (TCP port 22) and WinBox (TCP port
   8291) from your management address only.
6. Launch the instance. Give it a public IP address or an Elastic IP address if you connect to it
   from the internet.

### Step 7: Connect to CHR

1. Connect by SSH to the public IP address of the instance:

   ```bash
   ssh admin@INSTANCE_PUBLIC_IP
   ```

2. At the first login, set a strong password, then follow
   [Securing your router](./docs/getting-started/securing-your-router/).
3. Continue with the configuration. See
   [First Time Configuration](./docs/getting-started/first-time-configuration/) for the next steps.
