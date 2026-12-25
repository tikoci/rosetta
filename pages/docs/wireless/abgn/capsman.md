# CAPsMAN for the wireless package

> CAPsMAN for the wireless package (/caps-man): which CAPsMAN to use, what runs on the CAPsMAN router and on the access points, and the pages of this section: how CAPsMAN works and an office setup with VLANs. The...

# CAPsMAN for the wireless package

**Package:** `wireless`

CAPsMAN (Controlled Access Point system Manager) manages many access points from one router. This section covers the CAPsMAN of the `wireless` package (`/caps-man`), for access points with `/interface/wireless`: 802.11a/b/g/n/ac access points that run the `wireless` package. `/system/package/print` shows the package of a device.

:::info
Access points with the `wifi-qcom` or `wifi-qcom-ac` package (`/interface/wifi`) use a different CAPsMAN: see [WiFi CAPsMAN](./docs/wireless/wifi/capsman/). A `wireless` CAP connects only to the CAPsMAN of the `wireless` package, and a WiFi CAP only to WiFi CAPsMAN. A router without Wi-Fi radios can have both packages and run both CAPsMANs.
:::

## What runs where

| | CAPsMAN router | CAP (access point) |
| :-- | :-- | :-- |
| Service | `/caps-man/manager` with `enabled=yes` | `/interface/wireless/cap` with `enabled=yes` |
| Wi-Fi settings | Configuration, channel, security, datapath and rates profiles; provisioning rules | Only which interfaces CAPsMAN manages and where to find it |
| Wi-Fi interfaces | One interface for each radio and SSID of every CAP, in `/caps-man/interface` | Its own wireless interfaces, set by CAPsMAN |
| Client traffic | With manager forwarding (the default) | With local forwarding |

## In this section

<DocCardList />

The settings of all `/caps-man` menus are in the CLI reference: [`/caps-man/manager`](./docs/cli-reference/caps-man/manager/) and the other `/caps-man` menus.
