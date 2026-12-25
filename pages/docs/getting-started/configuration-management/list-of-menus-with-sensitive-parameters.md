# List of menus with sensitive parameters

> RouterOS menus with sensitive parameters (passwords, keys and secrets), how print and export hide them, and how to show them with show-sensitive.

# List of menus with sensitive parameters

Sensitive parameters are passwords, pre-shared keys, private keys and other secrets. RouterOS leaves
them out of `print` and `export` output: the export line has no such parameter, and `print` has no
column or field for it. To see the values, add `show-sensitive`:

- `/ppp/secret/print show-sensitive` shows the passwords of PPP secrets.
- `/export show-sensitive` writes the whole configuration with the sensitive values.
- `/export hide-sensitive` gives the same output as a plain `/export`.

For more about export, see [Export the configuration](./docs/getting-started/configuration-management/#export-the-configuration).

User accounts in `/user` are not exported at all (user groups are), so their passwords are never in an
export, not even with `show-sensitive`. WinBox hides sensitive values when the "Hide password" option is
enabled.

## Show a hidden value

The password of a PPP secret is a sensitive parameter. Create a secret, then print it without and with
`show-sensitive`:

```routeros
/ppp/secret/add name=mario password=Ch4ngeMe-2u
/ppp/secret/print
/ppp/secret/print show-sensitive
```

```text
[admin@MikroTik] > /ppp/secret/print
Columns: NAME, SERVICE, PROFILE
# NAME   SERVICE  PROFILE
0 mario  any      default

[admin@MikroTik] > /ppp/secret/print show-sensitive
Columns: NAME, SERVICE, PASSWORD, PROFILE
# NAME   SERVICE  PASSWORD     PROFILE
0 mario  any      Ch4ngeMe-2u  default
```

When you need an export to restore the router later, add `show-sensitive` and keep the file as safe
as the router itself: it holds the secrets in plain text.

## Menus

The table lists the menus where sensitive parameters can be configured, the parameter names, and the page
that describes the menu.

| Menu | Parameter names | Documentation |
| :-- | :-- | :-- |
| `/caps-man/access-list` | private-passphrase | [`/caps-man/access-list`](./docs/cli-reference/caps-man/access-list/) |
| `/caps-man/security` | passphrase | [`/caps-man/security`](./docs/cli-reference/caps-man/security/) |
| `/certificate` | export-passphrase, passphrase, challenge-password, pin, key-passphrase, challenge-passphrase | [Export certificates](./docs/authentication-authorization-accounting/certificates/#export-certificates), [Import a certificate with its private key](./docs/authentication-authorization-accounting/certificates/#import-a-certificate-with-its-private-key). The `pin` parameter belongs to the `card-reinstall` and `card-verify` commands. |
| `/container/config` | password | [Containers](./docs/containers/) |
| `/disk` | smb-password, smb-server-password, sshfs-password, nvme-tcp-password, nvme-tcp-server-password, self-encryption-password, encryption-key | [SMB](./docs/storage/smb/), [NVMe over TCP](./docs/storage/nvme-over-tcp/), [Self-encrypting drives](./docs/storage/self-encrypting-drives/) |
| `/interface/6to4` | ipsec-secret | [6to4](./docs/virtual-private-networks/6to4/) |
| `/interface/dot1x/client` | password | [Dot1X](./docs/authentication-authorization-accounting/dot1x/) |
| `/interface/eoip`, `/interface/eoipv6` | ipsec-secret | [EoIP](./docs/virtual-private-networks/eoip/) |
| `/interface/gre`, `/interface/gre6` | ipsec-secret | [GRE](./docs/virtual-private-networks/gre/) |
| `/interface/ipip`, `/interface/ipipv6` | ipsec-secret | [Protect the tunnel with IPsec](./docs/virtual-private-networks/ipip/#protect-the-tunnel-with-ipsec) |
| `/interface/l2tp-client` | password, ipsec-secret | [L2TP](./docs/virtual-private-networks/l2tp/) |
| `/interface/l2tp-ether` | ipsec-secret | [L2TP](./docs/virtual-private-networks/l2tp/) |
| `/interface/l2tp-server/server` | ipsec-secret | [L2TP](./docs/virtual-private-networks/l2tp/) |
| `/interface/lte` | pin | [LTE/5G](./docs/mobile-networking/lte-5g/) |
| `/interface/lte/apn` | password | [LTE/5G](./docs/mobile-networking/lte-5g/) |
| `/interface/macsec` | cak | [Manage keys and ciphers](./docs/bridging-and-switching/macsec/#manage-keys-and-ciphers) |
| `/interface/ovpn-client` | password | [OpenVPN](./docs/virtual-private-networks/openvpn/) |
| `/interface/ppp-client` | password, pin | [PPP](./docs/mobile-networking/ppp/) |
| `/interface/pppoe-client` | password | [PPPoE](./docs/virtual-private-networks/pppoe/) |
| `/interface/pptp-client` | password | [PPTP](./docs/virtual-private-networks/pptp/) |
| `/interface/sstp-client` | password | [SSTP](./docs/virtual-private-networks/sstp/) |
| `/interface/vrrp` | password | [`/interface/vrrp`](./docs/cli-reference/interface/vrrp/) |
| `/interface/w60g` | password | [W60G](./docs/wireless/w60g/) |
| `/interface/wifi` | passphrase, eap-password | [WiFi](./docs/wireless/wifi/) |
| `/interface/wireguard` | private-key | [WireGuard](./docs/virtual-private-networks/wireguard/) |
| `/interface/wireguard/peers` | private-key, preshared-key. The `show-client-config` command also shows the private key. | [WireGuard](./docs/virtual-private-networks/wireguard/) |
| `/interface/wireless` | nv2-preshared-key | [Wireless interface](./docs/wireless/) |
| `/interface/wireless/access-list` | private-key, private-pre-shared-key, management-protection-key | [Wireless interface](./docs/wireless/) |
| `/interface/wireless/security-profiles` | wpa-pre-shared-key, wpa2-pre-shared-key, static-key-0, static-key-1, static-key-2, static-key-3, static-sta-private-key, management-protection-key, mschapv2-password | [Wireless interface](./docs/wireless/) |
| `/iot/lora/servers` | key | [LoRa servers](./docs/internet-of-things/lora/general-properties/#servers) |
| `/iot/mqtt/brokers` | password | [MQTT](./docs/internet-of-things/mqtt/) |
| `/ip/cloud` | vpn-private-key, vpn-peer-private-key, private-key | [Back To Home](./docs/network-management/cloud/back-to-home/) |
| `/ip/hotspot/profile` | mac-auth-password | [HotSpot](./docs/authentication-authorization-accounting/hotspot-captive-portal/) |
| `/ip/hotspot/user` | password, otp-secret | [HotSpot](./docs/authentication-authorization-accounting/hotspot-captive-portal/) |
| `/ip/ipsec/identity` | secret, password | [`/ip/ipsec/identity`](./docs/cli-reference/ip/ipsec/identity/) |
| `/ip/ipsec/installed-sa` | auth-key, enc-key | [`/ip/ipsec/installed-sa`](./docs/cli-reference/ip/ipsec/installed-sa/) |
| `/ip/ipsec/key` | key, passphrase | [`/ip/ipsec/key`](./docs/cli-reference/ip/ipsec/key/) |
| `/ip/ipsec/peer` | ppk-secret | [`/ip/ipsec/peer`](./docs/cli-reference/ip/ipsec/peer/) |
| `/ip/smb/users` | password | [SMB](./docs/storage/smb/) |
| `/ip/socks/users` | password | [SOCKS](./docs/network-management/socks/) |
| `/ip/ssh` | passphrase of the `export-host-key` and `import-host-key` commands | [Server host key](./docs/management-tools/ssh/#server-host-key) |
| `/mpls/ldp` | tcp-md5-key | [`/mpls/ldp`](./docs/cli-reference/mpls/ldp/) |
| `/mpls/ldp/neighbor` | tcp-md5-key | [`/mpls/ldp/neighbor`](./docs/cli-reference/mpls/ldp/neighbor/) |
| `/password` | old-password, new-password, confirm-new-password | [Change a password](./docs/authentication-authorization-accounting/user/#change-a-password) |
| `/ppp/l2tp-secret` | secret | [`/ppp/l2tp-secret`](./docs/cli-reference/ppp/l2tp-secret/) |
| `/ppp/secret` | password | [PPP AAA](./docs/authentication-authorization-accounting/ppp-aaa/) |
| `/radius` | secret | [RADIUS](./docs/authentication-authorization-accounting/radius/) |
| `/routing/bgp/connection` | tcp-md5-key | [`/routing/bgp/connection`](./docs/cli-reference/routing/bgp/connection/) |
| `/routing/ospf/interface-template` | auth-key | [`/routing/ospf/interface-template`](./docs/cli-reference/routing/ospf/interface-template/) |
| `/routing/rip/interface-template` | password | [`/routing/rip/interface-template`](./docs/cli-reference/routing/rip/interface-template/) |
| `/routing/rip/keys` | key | [`/routing/rip/keys`](./docs/cli-reference/routing/rip/keys/) |
| `/snmp/community` | authentication-password, encryption-password | [SNMP](./docs/diagnostics-monitoring-and-troubleshooting/snmp/) |
| `/system/backup` | password | [Backup](./docs/getting-started/configuration-management/backup/) |
| `/system/license` | password | [CHR license levels](./docs/getting-started/routeros-licensing/chr/chr-licensing/#chr-license-levels) |
| `/system/ntp/key` | key-val | [NTP](./docs/system-information-and-utilities/ntp/) |
| `/system/package/local-update/mirror` | password | [Packages](./docs/getting-started/installation-and-upgrade/packages/) |
| `/system/ssh-exec` | password | [Run remote commands from scripts](./docs/management-tools/ssh/#run-remote-commands-from-scripts) |
| `/system/swos/password` | new-password, confirm-new-password | [`/system/swos/password`](./docs/cli-reference/system/swos/password/) |
| `/tool/e-mail` | password | [Email](./docs/system-information-and-utilities/e-mail/) |
| `/tool/romon`, `/tool/romon/port` | secrets | [RoMON](./docs/management-tools/romon/) |
| `/tool/sms` | secret, sim-pin | [SMS](./docs/mobile-networking/sms/) |
| `/tr069-client` | password, connection-request-password | [TR-069](./docs/management-tools/tr-069/) |
| `/user` | password | [User](./docs/authentication-authorization-accounting/user/) |
| `/user-manager` | password and otp-secret (users), shared-secret (routers), paypal-password and web-private-password (advanced settings) | [User Manager](./docs/authentication-authorization-accounting/user-manager/) |
| `/zerotier` | identity | [ZeroTier](./docs/virtual-private-networks/zerotier/) |
