# Feature support based on architecture

> Which RouterOS features are not supported, or supported only, on each CPU architecture (ARM, ARM64, MIPSBE, MMIPS, SMIPS, TILE, PPC, x86 and CHR), how to find the architecture of a router, and where to read about...

# Feature support based on architecture

## Feature Support by Architecture

Most features work the same on every CPU architecture, with a few exceptions. The table shows which
features each architecture does not support, and which features are supported only on the
architectures that list them in the last column. BTH is [Back To Home](./docs/network-management/cloud/back-to-home/);
Cloud is the [cloud services](./docs/network-management/cloud/).

| Architecture | Not Supported | Exclusively Supported |
| :-- | :-- | :-- |
| **ARM (ARM32)** | — | ZeroTier, Container, BTH |
| **ARM64** | — | ZeroTier, Container, BTH |
| **MIPSBE** | ZeroTier, Dude Server | — |
| **MMIPS** | ZeroTier | — |
| **SMIPS** | ZeroTier, DOT1X, BGP, MPLS, PIMSM, Dude Server, User Manager, Reverse Proxy | — |
| **TILE** | ZeroTier | BTH |
| **PPC** | ZeroTier, Dude Server | — |
| **x86 PC** | ZeroTier, Cloud | Container |
| **CHR (Cloud Hosted Router)** | ZeroTier (CHR on x86_64) | Container |

ZeroTier, Container, the Dude server and User Manager are extra packages: a feature is available
when the package for that architecture exists and is installed. See
[Packages](./docs/getting-started/installation-and-upgrade/packages/) for the package list. On SMIPS, HotSpot is also a
separate package, `hotspot`.

## Find the architecture of a router

`architecture-name` in [`/system/resource`](./docs/cli-reference/system/resource/) shows the
architecture:

```text
[admin@MikroTik] > :put [/system/resource/get architecture-name]
arm
```

A CHR on an x86_64 host shows `x86_64` and uses the `x86` packages.

## Hardware-dependent features

Besides the architecture, hardware capabilities differ by device model. See:

- [WiFi](./docs/wireless/wifi/): the driver for 802.11ax and 802.11be devices and the supported older
  devices.
- [L3 hardware offloading](./docs/bridging-and-switching/l3-hardware-offloading/): which devices
  support it.
- [Precision Time Protocol (PTP)](./docs/system-information-and-utilities/precision-time-protocol/):
  overview and configuration.
- [Switch chip features](./docs/bridging-and-switching/switch-chip-features/): capabilities and
  limitations.
