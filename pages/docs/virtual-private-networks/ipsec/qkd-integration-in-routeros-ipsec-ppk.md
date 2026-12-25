# QKD Integration in RouterOS IPsec (PPK)

> This page introduces RouterOS IPsec's Post-Quantum Pre-shared Key (PPK) feature, detailing its integration with Quantum Key Distribution (QKD), supported key sources (static, PSK, QKD), security recommendations, and...

# QKD Integration in RouterOS IPsec (PPK)

## 1. Introduction

This manual describes the Post-Quantum Pre-shared Key (RFC9867) feature in RouterOS IPsec and its integration with Quantum Key Distribution (QKD).

PPK provides forward security against quantum attacks by using keys that are either dynamically distributed or statically configured. All PPK types (static, PSK, QKD) benefit from RFC 8784 recommendations: keys should have at least 256 bits of entropy to provide ~128 bits of post-quantum security.

RouterOS supports three PPK sources:

- Static PPK — manually configured per-peer secret.
- PSK (Pre-shared Key) — one-time generated keys, optionally usable only for initial IKE SA.
- QKD — dynamically distributed keys from a QKD server.

Dynamic keys (PSK/QKD) are consumed and invalidated after use. Static keys remain valid across sessions but offer weaker security if reused.

## ![Diagram of key exchange between Site A and Site B using SAE, KME and a QKD link](./img/qkd-integration-in-routeros-ipsec-ppk-01.webp)

## 2. Concepts

- **PPK (Post-Quantum Pre-shared Key):** An additional secret shared during IKE negotiation to resist quantum attacks.
- **QKD:** Quantum-based key distribution providing fresh symmetric keys via a Key Management Entity (KME).

### IKE SA vs ESP SA

- IKE SA: Controls tunnel negotiation.
- ESP SA: Carries encrypted user data.

### Static vs Dynamic keys

- Dynamic: ephemeral PSK or QKD-distributed secrets, used once and discarded.
- Static: manually set per peer, persistent across sessions.

### 2.1 RouterOS PPK Sources

| PPK Source | Description |
| :-- | :-- |
| Static | Persistent, manually configured secret. |
| PSK | One-time dynamically generated pre-shared keys. Can optionally be used only for initial IKE SA (`psk-ike-initial`). |
| QKD | Keys pulled dynamically from a QKD server, consumed after use. |

## 3. Security Recommendations

- All PPK keys should meet RFC 8784 recommendations: ≥256 bits of entropy.
- Static PPK keys improve post-quantum protection if sufficiently long, but re-use reduces security.
- Dynamic keys (PSK/QKD) offer stronger security since they are one-time use. Synchronization failure may cause key desynchronization.

## 4. Two-Device Setup Overview

This manual focuses on a minimal setup with two devices:

| Role | Device | Function |
| :-- | :-- | :-- |
| Server | RouterOS | Hosts an IPsec tunnel; provides a QKD/PPK key |
| Client | ROS/LibreSwan | Connects to the server using QKD/PPK |

QKD needs a Key Management Entity (KME) at each site, and the QKD link connects the two KMEs. Each router asks the KME of its own site for keys. In the KME configuration, a device that asks for keys is called a Secure Application Entity (SAE), so each router has an SAE ID.

Without QKD equipment, use one-time PSKs or a static PPK.

On a router with the default firewall, accept the IPsec packets from the internet first, see [Allow IKE and ESP](./docs/virtual-private-networks/ipsec/firewall-and-routing/#allow-ike-and-esp). The NAT and FastTrack rules of the default configuration must leave out the tunnel traffic, see [Site-to-site tunnel](./docs/virtual-private-networks/ipsec/site-to-site/#keep-nat-away-from-the-tunnel-traffic).

## 5. Configuration Objects

### 5.1 Certificates

QKD requires:

- CA certificate (to validate the server).
- SAE client certificate (for authentication to the QKD server).

Get the files from the operator of the KME and upload them to the router. The commands for the server:

```ros
/certificate/import file-name=ca.crt.pem
/certificate/import file-name=sae-server.crt.pem name=sae-server
/certificate/import file-name=sae-server.key.pem name=sae-server
```

`name` sets the name under which the other commands on this page refer to the certificate. The client has its own certificate and key: import them with `name=sae-client`.

### 5.2 QKD Key Manager

RouterOS server can act as a QKD client. The key server is configured as a provider of key material:

```ros
/system/keymat-provider
add name=kme type=qkd key-size=256 qkd-address=10.2.3.4:8020 \
    qkd-cache-size=1 qkd-certificate=sae-server \
    qkd-kme-id=server-kme-id qkd-peer-sae-id=client-sae-id
```

- `key-size` is in bits.
- `qkd-cache-size` is the number of keys that the router fetches from the KME in advance. `qkd-cache-state` in the output of `print detail` shows how many of them are available.
- `qkd-kme-id` is used to validate the certificate of the KME. If it is not specified, the KME identity is not validated.

All parameters are in the [CLI reference](./docs/cli-reference/system/keymat-provider/).

### 5.3 Profiles and Peers

The profile refers to the provider by its name:

```ros
/ip/ipsec/profile
add name=qkd-profile ppk=kme
/ip/ipsec/peer
add address=10.2.1.2 exchange-mode=ike2 name=peer-client \
    profile=qkd-profile
/ip/ipsec/identity
add peer=peer-client secret="Replace-With-A-Long-Random-Secret"
```

The peers authenticate each other with `secret`, which must be the same on both devices. The PPK is used in addition to it.

PPK options for profiles:

| Option | Description |
| :-- | :-- |
| no | PPK disabled. |
| psk | One-time PSK used for IKE and ESP rekey. |
| psk-ike-initial | PSK used only for the initial IKE SA (renamed from `psk-ike-only`). |
| name of a provider | Keys from this entry of `/system/keymat-provider`, for example from a QKD server. |

### 5.4 Proposal / Policy

AES-GCM authenticates the packets itself, so `auth-algorithms` must be empty. The router refuses a proposal that has both.

```ros
/ip/ipsec/proposal
add name=qkd-proposal auth-algorithms="" enc-algorithms=aes-256-gcm \
    pfs-group=modp2048
/ip/ipsec/policy
add src-address=10.1.0.0/24 dst-address=10.2.0.0/24 peer=peer-client \
    proposal=qkd-proposal tunnel=yes
```

To check the tunnel, send traffic between the two networks and look at the active peers. The flag `P` shows that the connection uses a PPK:

```ros
/ip/ipsec/active-peers/print
```

The flag does not tell where the PPK comes from. `qkd-total-keys-received` in the output of `/system/keymat-provider/print detail` counts the keys received from the KME.

### 5.5 One-time PSKs instead of QKD

Set the PPK option of the profile on both routers:

```ros
/ip/ipsec/profile/set qkd-profile ppk=psk
```

Generate the keys on one router:

```ros
/ip/ipsec/key/psk/generate peer=peer-client count=10 size=256
```

- **peer** → the peer that uses the PSKs.
- **count** → number of PSKs to generate.
- **size** → size of each key in bytes, not bits, from 256 to 1024.

The other router needs the same keys with the same IDs. Show them:

```ros
/ip/ipsec/key/psk/print detail show-sensitive
```

Transfer the output over a secure channel, and add each key on the other router with the name of the peer there:

```ros
/ip/ipsec/key/psk/add peer=peer-server id="ID-Of-The-Key" \
    key="Value-Of-The-Key"
```

Each used key is deleted on both routers. When no key is left, new connections fail and the log shows `ppk: no psk available`, unless the peer has a static PPK.

### 5.6 Static PPK as a fallback

A static PPK is used when the KME does not answer or no one-time PSK is left. Set the same value on both routers:

```ros
/ip/ipsec/peer/set peer-client \
    ppk-secret="Replace-With-Another-Long-Random-Secret"
```

On the client, the peer is `peer-server`. If the profile has a PPK option set and there is no key at all, the tunnel is not established.

## 6. Behaviour

- Dynamic keys: Pulled from `/ip/ipsec/key/psk/` or QKD server, consumed once, then deleted.
- Static key: Configured per peer, used repeatedly.
- One-time dynamic keys ensure the strongest protection but require synchronization.
- Static fallback keeps the tunnel working when no dynamic key is available, but should be long enough (≥256 bits entropy).
- PPK usage can optionally be restricted to IKE SA only (`psk-ike-initial`) to reduce key consumption.

## 7. Debugging and Troubleshooting

If the KME does not answer, the log shows an error of the topic `ipsec`:

```text
2026-12-23 11:30:49 ipsec,error qkd error: timeout connecting
```

To see more, enable IPsec debug logging:

```ros
/system/logging/add topics=ipsec,debug action=memory
```

:::warning
The debug log contains the keys. Do not share it, and remove the logging rule when you finish.
:::

```ros
/system/logging/remove [find topics="ipsec,debug"]
```

If keys are not being added to the cache, check network connectivity to the KME, certificate validation, and correct `qkd-kme-id` and `qkd-peer-sae-id` configuration.

## 8. Example Export (Two-Device Setup)

Import the certificates on both routers first. Each router has the address of the KME of its own site.

### RouterOS Server

```ros
/system/keymat-provider
add name=kme type=qkd key-size=256 qkd-address=10.2.3.4:8020 \
    qkd-cache-size=1 qkd-certificate=sae-server \
    qkd-kme-id=server-kme-id qkd-peer-sae-id=client-sae-id
/ip/ipsec/profile
add name=qkd-profile ppk=kme
/ip/ipsec/proposal
add name=qkd-proposal auth-algorithms="" enc-algorithms=aes-256-gcm \
    pfs-group=modp2048
/ip/ipsec/peer
add address=10.2.1.2 exchange-mode=ike2 name=peer-client \
    profile=qkd-profile
/ip/ipsec/identity
add peer=peer-client secret="Replace-With-A-Long-Random-Secret"
/ip/ipsec/policy
add src-address=10.1.0.0/24 dst-address=10.2.0.0/24 peer=peer-client \
    proposal=qkd-proposal tunnel=yes
```

### Client Device

```ros
/system/keymat-provider
add name=kme type=qkd key-size=256 qkd-address=10.2.4.4:8020 \
    qkd-cache-size=1 qkd-certificate=sae-client \
    qkd-kme-id=client-kme-id qkd-peer-sae-id=server-sae-id
/ip/ipsec/profile
add name=qkd-profile ppk=kme
/ip/ipsec/proposal
add name=qkd-proposal auth-algorithms="" enc-algorithms=aes-256-gcm \
    pfs-group=modp2048
/ip/ipsec/peer
add address=10.2.1.1 exchange-mode=ike2 name=peer-server \
    profile=qkd-profile
/ip/ipsec/identity
add peer=peer-server secret="Replace-With-A-Long-Random-Secret"
/ip/ipsec/policy
add src-address=10.2.0.0/24 dst-address=10.1.0.0/24 peer=peer-server \
    proposal=qkd-proposal tunnel=yes
```

## 9. References

- IETF Draft: IKEv2 Post-Quantum PPK: [https://datatracker.ietf.org/doc/draft-ietf-ipsecme-ikev2-qr-alt/](https://datatracker.ietf.org/doc/draft-ietf-ipsecme-ikev2-qr-alt/)
- [https://datatracker.ietf.org/doc/html/rfc9867](https://datatracker.ietf.org/doc/html/rfc9867)

## Notes

### QKD as a Distribution Mechanism

- QKD in RouterOS is not a new encryption method itself - it’s a **key distribution mechanism**.
- It provides dynamically generated keys via the **Key Management Entity (KME)**, which both peers retrieve securely.

### Dynamic vs Static Sources

- *Dynamic sources*: QKD-distributed keys, one-time PSKs from `/ip/ipsec/key/psk/`.
- *Static sources*: Per-peer configured static PPK secret.
- Recommendation: prefer **dynamic keys** for long-term security; keep a **static fallback** to prevent tunnel drops if dynamic keys run out.

### Security Guidelines (RFC 8784)

- Post-quantum preshared keys should contain **at least 256 bits of entropy** to provide 128-bit post-quantum security.
- Using only one static key for IKE SA protection is possible, but carries risk if reused.

### Operational Considerations

- **Key exhaustion**: one-time PSKs are consumed quickly during aggressive rekeying (IKE + ESP). QKD avoids this by continuously providing fresh keys.
- **Hub-and-spoke topologies**: dynamic PSKs need peer association to avoid desynchronization between spokes.
- **Fallback behavior**: set a static PPK on both peers, so that the tunnel can be established when dynamic keys are unavailable.

### Compatibility Notes

- **RouterOS - RouterOS**: supports both PSK and QKD PPK.
- **RouterOS - LibreSwan**: works with static PPK; dynamic PSK may require custom builds.
- **RouterOS - StrongSwan**: requires adaptation, as identifiers differ between draft versions.
