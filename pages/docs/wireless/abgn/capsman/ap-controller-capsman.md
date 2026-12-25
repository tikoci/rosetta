# How CAPsMAN works (wireless package)

> How CAPsMAN for the wireless package works: how a CAP finds and connects to CAPsMAN (Layer 2 or IP, UDP 5246 and 5247, DTLS), certificates and CAP locking, how provisioning rules give each radio its interfaces,...

# How CAPsMAN works (wireless package)

**Package:** `wireless`

:::info
This page covers the CAPsMAN of the `wireless` package (`/caps-man`), for access points with `/interface/wireless`. For access points with the `wifi-qcom` or `wifi-qcom-ac` package (`/interface/wifi`), see [WiFi CAPsMAN](./docs/wireless/wifi/capsman/).
:::

CAPsMAN (Controlled Access Point system Manager) manages the Wi-Fi of many access points from one router. The access points are CAPs: they connect to CAPsMAN and need only the settings for that connection. CAPsMAN keeps the Wi-Fi settings, authenticates the clients, and can also forward the client traffic. For a complete setup, see [Wi-Fi for an office with CAPsMAN (wireless package)](./docs/wireless/abgn/capsman/capsman-with-vlans/).

## Requirements and limits

- Any RouterOS device with the `wireless` package can be a CAP, if it has at least a level 4 RouterOS licence.
- CAPsMAN runs on any RouterOS device with the `wireless` package, also without a Wi-Fi radio. A router without Wi-Fi radios can have the `wireless` and a `wifi` package installed and run both CAPsMANs.
- A CAP can have up to 32 radios, and a master interface up to 32 virtual interfaces.
- Nv2 and Nstreme cannot be used.

## How a CAP connects to CAPsMAN

A CAP connects to CAPsMAN over Layer 2 (MAC) or over IP:

- **Layer 2:** the CAP needs no IP address, but has to be in the same Layer 2 network as CAPsMAN.
- **IP:** the CAP needs an IP connection to CAPsMAN, also through NAT. The CAP connects to UDP port 5246 for control and, with manager forwarding, UDP port 5247 for client data. With the default firewall, CAPs in the LAN are accepted; for CAPs behind another interface, accept these ports in the input chain of the CAPsMAN router. A CAP in another Layer 2 network needs the CAPsMAN address, because discovery does not cross routers.

The CAP looks for CAPsMAN at the addresses in `caps-man-addresses`, at the addresses it gets from its DHCP server (option 138), and with broadcasts on the interfaces in `discovery-interfaces`. When it finds more than one:

- it prefers the one that comes first in `caps-man-names` (the identity of CAPsMAN); with an empty list, any CAPsMAN is accepted;
- it prefers a CAPsMAN it reaches over Layer 2 to one it reaches over IP.

CAPsMAN answers only on the interfaces that `/caps-man/manager/interface` allows. An entry added there is disabled until you enable it; set `forbid=yes` on the default entry (`all`) to refuse all other interfaces:

```ros
/caps-man/manager/interface
set [find default=yes] forbid=yes
add interface=bridge disabled=no
```

To give CAPs the CAPsMAN address with DHCP option 138, set `caps-manager` in the DHCP network of the CAPs. The CAP shows the address in `/ip/dhcp-client/print detail`:

```ros
/ip/dhcp-server/network
set [find address=192.168.99.0/24] caps-manager=192.168.99.1
```

The control connection is encrypted with DTLS. It authenticates the two sides by their certificates:

- Without certificates, there is no authentication.
- With a certificate only on CAPsMAN, the CAP checks it, but connects also when it does not have the certificate authority; CAPsMAN needs `require-peer-certificate=no`.
- With certificates on both sides, they authenticate each other. The client data that CAPs send to CAPsMAN (manager forwarding) is not encrypted: if the CAPs reach CAPsMAN over an untrusted network, protect it with IPsec or another tunnel. CAPsMAN and the CAP notice a lost connection after about 10 to 20 seconds.

## Certificates and CAP locking

Without certificates, any CAP can connect, and the CAP accepts any CAPsMAN. With certificates:

- `certificate` and `ca-certificate` in `/caps-man/manager` are `none` by default. With `auto`, CAPsMAN creates its certificate authority `CAPsMAN-CA-<MAC>` and its certificate `CAPsMAN-<MAC>`, valid until 2038-01-18.
- `certificate=request` in `/interface/wireless/cap` makes the CAP request a certificate `CAP-<MAC>` from that authority; `requested-certificate` shows it. CAPsMAN then lists the CAP by this name instead of its base MAC address.
- `lock-to-caps-man=yes` on the CAP records the certificate name of the CAPsMAN it connects to (`locked-caps-man-common-name`) and accepts only that CAPsMAN later. To lock a CAP to another CAPsMAN, set it to `no` and then to `yes` again. `caps-man-certificate-common-names` sets the accepted names by hand; when it is not empty, CAPsMAN needs a certificate.
- `require-peer-certificate=yes` on CAPsMAN refuses CAPs without a certificate from its authority. While it is on, a new CAP cannot get its first certificate: set it to `no` until the new CAP has one, then to `yes` again. Changing it reconnects all CAPs.

Automatic certificates have no renewal or revocation. For a full certificate authority, issue the certificates yourself, for example with SCEP, as below.

### Example: certificates with SCEP

On CAPsMAN, create and sign the certificate authority and the CAPsMAN certificate, export the certificate of the authority (without a passphrase, the private key is not exported), and start an SCEP server. Setting `require-peer-certificate=yes` disconnects CAPs that do not have a certificate yet:

```ros
/certificate
add name=CA-temp common-name=CA
add name=CAPsMAN-temp common-name=CAPsMAN
sign CA-temp ca-crl-host=192.168.99.1 name=CA
sign CAPsMAN-temp ca=CA name=CAPsMAN
export-certificate CA
/certificate/scep-server
add ca-cert=CA path=/scep/CAPsMAN
/caps-man/manager
set ca-certificate=CA certificate=CAPsMAN
set require-peer-certificate=yes
```

Copy the exported file `cert_export_CA.crt` to each CAP, for example with WinBox or SFTP. On each CAP, import it, request a certificate with SCEP and use it:

```ros
/certificate

add name=CAP1 common-name=CAP1
add-scep template=CAP1 scep-url="https://192.168.99.1/scep/CAPsMAN"
/interface/wireless/cap
set certificate=CAP1
```

Then grant the request on CAPsMAN, for example `/certificate/scep-server/requests/grant numbers=0`.

## The CAP

On a CAP, `/interface/wireless/cap` sets which wireless interfaces CAPsMAN manages (`interfaces`), where to look for CAPsMAN, and the bridge for local forwarding (`bridge`). The wireless settings of a managed interface on the CAP are ignored, except `antenna-gain` and `antenna-mode`; CAPsMAN sends the rest. CAP mode (`/system/reset-configuration caps-mode=yes`, or the reset button as the hardware page of the device describes) puts all ports in the bridge `bridgeLocal` and sets the CAP to manage all wireless interfaces, to look for CAPsMAN on `bridgeLocal` and to use it for local forwarding.

The interface comment on the CAP shows its state, for example `managed by CAPsMAN` with the channel, the SSID and the forwarding mode. In manager forwarding, the wireless interfaces of the CAP are disabled and do not forward traffic on the CAP. In local forwarding they are enabled, and the virtual (slave) interfaces are dynamic; the wireless settings that the CAP shows for them are not the ones CAPsMAN applied. With `static-virtual=yes`, the CAP creates the virtual interfaces as static interfaces, which can have addresses. The CAP remembers a static interface by its MAC address; with two static interfaces with the same MAC address, the settings can be applied in either order.

## Configuration profiles

The settings of a CAP interface come from named profiles: `channel`, `datapath`, `security` and `rates`, and `configuration`, which refers to the others and has the main settings (SSID, country, mode). A setting can also be set directly in a configuration profile or on an interface, with the profile prefix, for example `datapath.vlan-id=10`. RouterOS uses the first value it finds, in this order (for the WPA2 passphrase):

1. the interface;
2. the security profile of the interface;
3. the configuration profile of the interface;
4. the security profile of that configuration profile.

A master interface holds the settings of a radio; a slave interface is a virtual access point (another SSID) on the radio of its master. A radio accepts clients only when its master interface is enabled; a slave interface works only when it and its master are enabled.

## Provisioning

CAPsMAN identifies a CAP by the common name of its certificate, or, without a certificate, by its base MAC address (`[48:8F:5A:A4:65:EF]`), and a radio by its MAC address; two radios with the same MAC address cannot be managed. When a CAP connects:

1. A radio that already has a static master interface with its MAC address uses it.
2. Otherwise CAPsMAN goes through `/caps-man/provisioning` in order. The first rule that matches the radio (by `radio-mac`, `hw-supported-modes`, `identity-regexp`, `common-name-regexp` or `ip-address-ranges`) creates the interfaces: a master interface with `master-configuration`, and a slave interface for each of `slave-configurations`.
3. When no rule matches, CAPsMAN creates enabled static interfaces without a configuration, and the radio can start as an access point without your settings. Keep rules that match every radio, or a last rule with `action=none` and no matching settings, which matches every radio and leaves it unprovisioned.

`action` is `create-dynamic-enabled` (dynamic interfaces, created again when the CAP reconnects), `create-enabled` or `create-disabled` (static interfaces that stay in `/caps-man/interface`), or `none`. `name-format` names the interfaces: `cap` (`cap1`, `cap2`), `identity` (the CAP's identity), `prefix` (`name-prefix`), or `prefix-identity` (`name-prefix`, a dash and the identity, for example `5g-ap-reception-1`); a slave gets the master's name and a number.

To run the provisioning again after a rule changed, use `/caps-man/remote-cap/provision` for all radios of a CAP, or `/caps-man/radio/provision` for one radio. A static master interface stays bound to its radio (step 1); remove it first to let the rules apply. To change one radio without a new profile, give it a static interface (a rule with `action=create-enabled`) and set the setting on that interface, for example `channel.frequency`; dynamic interfaces cannot be edited. `/caps-man/radio/print` lists the radios, with `P` for provisioned ones.

## Client traffic: local or manager forwarding

`local-forwarding` in the datapath decides where client traffic goes. It can differ between the interfaces of one CAP:

- **Local forwarding** (`local-forwarding=yes`): the CAP forwards the traffic itself, in the bridge set on the CAP. With `vlan-mode=use-tag` and `vlan-id`, the CAP tags the client traffic with the VLAN; the switches between the CAPs and the router have to carry the VLANs.
- **Manager forwarding** (`local-forwarding=no`, the default): the CAP sends all client traffic to CAPsMAN, unencrypted (a CAP that connects over IP uses UDP port 5247), and CAPsMAN adds the CAP interfaces to `bridge` as dynamic ports, with the VLAN from `vlan-id`. CAPsMAN also forwards the traffic between the clients. The switches between the CAPs and CAPsMAN see only this traffic, not the VLANs inside it.

`client-to-client-forwarding` allows traffic between the clients of one interface; it is off by default. Clients of different interfaces (another band, another CAP) can still reach each other in the same VLAN.

## Access list

`/caps-man/access-list` decides which clients may connect to any CAP. CAPsMAN checks the rules in order when a client connects and uses the first rule that matches; without a matching rule, the client is accepted. A rule matches by MAC address (with `mac-address-mask` for a range, for example `mac-address=18:34:51:00:00:00 mac-address-mask=FF:FF:FF:00:00:00`), interface, time, SSID or signal range, and `action` accepts, rejects or asks a RADIUS server (`query-radius`). An accepting rule can set the connection parameters of the client, for example a VLAN, a speed limit or a private passphrase.

To let only listed devices connect to the CAPs, add the rules on the CAPsMAN router: an accept rule for each device and a reject rule at the end of the list.

Take the MAC address of each device from the registration table while the device is connected, before you add the reject rule. Make the change from a wired connection, or list the device you work from first.

```ros
/caps-man/access-list
add mac-address=02:00:00:00:30:01 action=accept comment=laptop
add action=reject comment="reject other clients"
```

When the list changes, the connected clients are checked against the new rules, and a client the rules reject is disconnected.

`add` puts a new rule at the end of the list, after the reject rule. To let another device connect later, place its rule before the reject rule:

```ros
/caps-man/access-list
add mac-address=02:00:00:00:20:01 action=accept comment=phone \
    place-before=[find comment="reject other clients"]
```

Check that only the listed devices are connected. The registration table shows the comment of the accepting rule for each client:

```ros
/caps-man/registration-table/print
```

```text
Columns: INTERFACE, SSID, MAC-ADDRESS, UPTIME, RX-SIGNAL
#  INTERFACE  SSID      MAC-ADDRESS        UPTIME      RX-SIGNAL
;;; laptop
0  cap2       ACL-Test  02:00:00:00:30:01  1m19s630ms  -45
;;; phone
1  cap1       ACL-Test  02:00:00:00:20:01  22s330ms    -45
```

The log shows each rejected connection attempt with the MAC address of the client, here the phone before its rule was added:

```ros
/log/print where message~"forbidden by access-list"
```

```text
 2026-11-27 13:42:18 caps,info 02:00:00:00:20:01@cap1 rejected, forbidden by access-list
 2026-11-27 13:42:20 caps,info 02:00:00:00:20:01@cap1 rejected, forbidden by access-list
 2026-11-27 13:42:52 caps,info 02:00:00:00:20:01@cap1 rejected, forbidden by access-list
```

## RADIUS authentication

For WPA2 Enterprise, CAPsMAN passes the authentication of the clients to a RADIUS server, here at `192.168.99.10`. The RADIUS server sees the requests from the CAPsMAN router, so add its address as a client there:

```ros
/caps-man/security
add name=sec-radius authentication-types=wpa2-eap \
    eap-methods=passthrough encryption=aes-ccm
/radius
add address=192.168.99.10 secret="change-this-secret" service=wireless
/caps-man/configuration
set [find ssid=Office] security=sec-radius
```

With a RADIUS server for each SSID, set `/caps-man/aaa/set called-format=ssid` (the default `mac:ssid` does not match) and give each RADIUS entry `called-id=<SSID>`. `/caps-man/aaa` also sets how the MAC address of a client is written for MAC authentication and how often accounting is updated.

## Upgrade the CAPs

CAPsMAN can upgrade CAPs to its own RouterOS version; it compares only the version numbers and ignores the update channel of the CAP. `upgrade-policy` in `/caps-man/manager` is `none` (the default), `suggest-same-version` (the CAP is provisioned also if the upgrade fails) or `require-same-version` (it is not). CAPsMAN takes the packages from `package-path`, for example `/upgrade`; with an empty path it uses its own packages and can upgrade only CAPs with its architecture.

## Monitor

- `/caps-man/remote-cap/print`: the connected CAPs, with their address, name and state (`Run`).
- `/caps-man/radio/print`: the radios and their interfaces.
- `/caps-man/interface/print detail`: the interfaces, with `current-state`, `current-channel` and the number of clients.
- `/caps-man/registration-table/print`: the clients, with their interface, SSID and signal.

## Related pages

- [Wi-Fi for an office with CAPsMAN (wireless package)](./docs/wireless/abgn/capsman/capsman-with-vlans/)
- [CAPsMAN for the wireless package](./docs/wireless/abgn/capsman/)
- [WiFi CAPsMAN](./docs/wireless/wifi/capsman/), for `wifi-qcom` and `wifi-qcom-ac` access points.
- CLI reference: [`/caps-man/manager`](./docs/cli-reference/caps-man/manager/) and the other `/caps-man` menus.
