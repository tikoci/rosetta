# Getting Started

> Getting Started: connect to a new MikroTik router, set up internet access, the local network and Wi-Fi, secure the router, install and upgrade RouterOS, manage the configuration and licences, and learn the networking...

# Getting Started

These pages bring a new router into service and keep the base system maintained. If you have a new MikroTik router, start with [First Time Configuration](./docs/getting-started/first-time-configuration/): it shows how to connect to the router and log in, then how to set up internet access.

| Task | Page | Menu |
| :-- | :-- | :-- |
| Connect to a new router, set up internet access, NAT and Wi-Fi | [First Time Configuration](./docs/getting-started/first-time-configuration/) | `/ip/dhcp-client`, `/ip/firewall/nat` |
| Set up the local network on a router with no default configuration | [Manual Network Setup](./docs/getting-started/manual-network-setup/) | `/interface/bridge`, `/ip/dhcp-server` |
| Protect the router against unwanted access | [Securing your router](./docs/getting-started/securing-your-router/) | `/user`, `/ip/service` |
| Learn the basics: layers, Ethernet, IPv4, ARP, TCP and IPv6 | [Networking Fundamentals](./docs/getting-started/networking-fundamentals/) | `/ip/address`, `/ip/arp`, `/ipv6/address` |
| Install RouterOS, add packages and upgrade | [Installation and Upgrade](./docs/getting-started/installation-and-upgrade/) | `/system/package` |
| Back up, export, import and reset the configuration | [Configuration Management](./docs/getting-started/configuration-management/) | `/system/backup`, `/export` |
| Find out how RouterOS is licensed on MikroTik hardware, CHR and x86 | [RouterOS Licensing](./docs/getting-started/routeros-licensing/) | `/system/license` |
| Check which features each architecture supports | [Software Specifications](./docs/getting-started/software-specifications/) | |
| Upgrade a router from RouterOS v6 to v7 | [Upgrading to v7](./docs/getting-started/upgrading-to-v7/) | `/system/package/update` |
| Find out why the internet is slow or down | [Internet is slow or down](./docs/diagnostics-monitoring-and-troubleshooting/internet-slow-or-down/) | `/ping`, `/tool/torch` |
| Create a diagnostic file for MikroTik support | [Supout.rif](./docs/getting-started/supout-rif/) | `/system/sup-output` |

<DocCardList />
