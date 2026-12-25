# Enterprise wireless security with User Manager

> Use User Manager as the RADIUS server for standalone access points with PEAP and EAP-TLS: certificates for the server and a client, User Manager groups and users, an access point with the wireless package and one...

# Enterprise wireless security with User Manager

User Manager authenticates users with the Extensible Authentication Protocol (EAP). This guide sets up User Manager as the authentication server for standalone MikroTik access points, and offers the users the PEAP and EAP-TLS methods. One access point runs the `wireless` package and the other the `wifi-qcom` package.

For access points managed by CAPsMAN, and for MAC address authentication, see [Enterprise Wi-Fi and MAC authentication with User Manager](./docs/wireless/wifi/configuring-enterprise-and-mac-authentication/). That guide also shows how to check the authentication on the client and in User Manager.

The guide uses one router that runs User Manager at `192.168.99.10`, and two access points: ap1 at `192.168.99.11` and ap2 at `192.168.99.12`.

## Install User Manager

The `user-manager` package is in the "Extra packages" archive on the [download page](https://mikrotik.com/download). Download the archive for the CPU architecture of the router, extract it, upload the `user-manager` package to the router and reboot it.

## Generate TLS certificates

With the secure EAP methods, the client device (supplicant) checks the identity of the authentication server before it sends its own credentials. For this, the authentication server needs a TLS certificate.

The server certificate must:

1. Be valid and signed by a certificate authority that the client device trusts.
2. Have a fully qualified domain name in the Common Name (CN) and Subject Alt Name fields.
3. Have the Extended Key Usage attribute that allows TLS server authentication.
4. Have a validity period of no more than 825 days.

With the EAP-TLS method, the client device uses a TLS certificate instead of a password. User Manager accepts a client certificate that:

1. Is valid and signed by a certificate authority that the User Manager router trusts.
2. Has the user name in the Subject Alt Name (SAN) field. For backward compatibility, you can also add it to the CN field. See [RFC 5216, section 5.2](https://datatracker.ietf.org/doc/html/rfc5216#section-5.2).

The WPA3 enterprise specification also has a mode with 192-bit cryptographic security. It requires EAP-TLS with certificates that:

1. Use P-384 elliptic curve keys or RSA keys of at least 3072 bits.
2. Use SHA384 as the digest (hashing) algorithm.

To keep this guide short, all certificates are generated on the User Manager router. In a large network, the authentication server and the client devices generate their private keys and certificate signing requests themselves, and a certificate authority signs the requests.

On the User Manager router:

```ros
# Generate a certificate authority
/certificate
add name=radius-ca common-name="RADIUS CA" key-size=secp384r1 \
    digest-algorithm=sha384 days-valid=1825 \
    key-usage=key-cert-sign,crl-sign
sign radius-ca ca-crl-host=radius.example.net
# Generate the server certificate for User Manager
add name=userman-cert common-name=radius.example.net \
    subject-alt-name=DNS:radius.example.net key-size=secp384r1 \
    digest-algorithm=sha384 days-valid=800 key-usage=tls-server
sign userman-cert ca=radius-ca
# Generate a client certificate
add name=mario-client-cert common-name=mario@example.net \
    subject-alt-name=email:mario@example.net key-usage=tls-client \
    days-valid=800 key-size=secp384r1 digest-algorithm=sha384
sign mario-client-cert ca=radius-ca
# Export the CA certificate, and the client certificate with its
# private key, for the client devices
export-certificate radius-ca file-name=radius-ca
# The export includes the private key only with a passphrase
export-certificate mario-client-cert type=pkcs12 \
    export-passphrase="true zebra capacitor ziptie"
```

Check the certificates. `radius-ca` has the flags `A` (authority) and `T` (trusted), the two signed certificates have the flag `I` (issued), and all three have the flag `K` (private key):

```ros
/certificate/print where name~"radius-ca|userman|mario"
```

```text
Flags: K - PRIVATE-KEY; L - CRL; A - AUTHORITY; I - ISSUED; T - TRUSTED
Columns: NAME, TRUST-STORE, COMMON-NAME, SUBJECT-ALT-NAME
#       NAME               TRU  COMMON-NAME         SUBJECT-ALT-NAME
2 KLA T radius-ca          all  RADIUS CA
3 K  I  userman-cert       all  radius.example.net  DNS:radius.example.net
4 K  I  mario-client-cert  all  mario@example.net   email:mario@example.net
```

The export creates the files `radius-ca.crt` and `cert_export_mario-client-cert.p12`. Copy them to the client device, for example with [Files](./docs/system-information-and-utilities/files/).

## Configure User Manager

On the User Manager router:

```ros
# Enable User Manager with the server certificate
/user-manager
set enabled=yes certificate=userman-cert
# Check the CRL, so that revoked user certificates are not accepted
/certificate/settings
set crl-download=yes crl-use=yes
# Add the access points
/user-manager/router
add name=ap1 address=192.168.99.11 \
    shared-secret="Use a secure password generator for this"
add name=ap2 address=192.168.99.12 \
    shared-secret="Use a secure password generator for this too"
# Limit the authentication methods
/user-manager/user/group
set [find where name=default] outer-auths=eap-tls,eap-peap
add name=certificate-authenticated outer-auths=eap-tls
# Add the users
/user-manager/user
add name=mario@example.net group=certificate-authenticated
add name=normie@example.net group=default \
    password="right mule accumulator nail"
```

`mario@example.net` logs in with the client certificate (EAP-TLS), and `normie@example.net` with the password (PEAP).

:::info
With CAPsMAN, provision the CAPs with an SSID and the `wpa2-eap` or `wpa3-eap` authentication type, as on the access points below. Then CAPsMAN is the RADIUS client (`/radius`) instead of each access point.
:::

## Configure the access points

### Access point with the wireless package

On ap1:

```ros
# Configure the RADIUS client
/radius
add address=192.168.99.10 service=wireless timeout=1s \
    secret="Use a secure password generator for this"
/radius/incoming
set accept=yes
# Add a security profile and use it on the wireless interfaces
/interface/wireless/security-profiles
add name=radius mode=dynamic-keys authentication-types=wpa2-eap
/interface/wireless
set [find] security-profile=radius
```

The default `eap-methods` of the security profile is `passthrough`: the access point relays the EAP authentication to User Manager. See [Security profiles](./docs/wireless/abgn/wireless-interface/#security-profiles) for the other settings. `set [find]` puts the profile on every wireless interface of the access point; name the interfaces instead if some of them must keep another profile. `/radius/incoming accept=yes` lets User Manager send disconnect and change-of-authorization requests to the access point. Check that the access point interfaces use the profile:

```ros
/interface/wireless/print proplist=name,ssid,security-profile
```

```text
0  name="wlan1" ssid="Office" security-profile=radius

1  name="wlan2" ssid="Office" security-profile=radius
```

### Access point with the wifi-qcom package

On ap2:

```ros
# Configure the RADIUS client
/radius
add address=192.168.99.10 service=wireless timeout=1s \
    secret="Use a secure password generator for this too"
/radius/incoming
set accept=yes
# Set the authentication types. A security profile can set them too,
# but the interface properties override the profile properties
/interface/wifi
set [find] security.authentication-types=wpa2-eap,wpa3-eap
```

A `wifi-qcom` access point can also use the `wpa3-eap-192` mode, which gives the 192-bit security. All client devices then need the GCMP-256 cipher and EAP-TLS authentication.

## Notes on client device configuration

### Windows

When you install a CA in Windows by hand, place it in the "Trusted Root Certification Authorities" certificate store. Windows does not place it there automatically.

### Android

When connecting to a network with EAP authentication, Android devices ask for a "domain". This is the expected domain of the host name in the TLS certificate of the RADIUS server (`example.net` in this guide).

By default, Android devices check the certificate of the RADIUS server with their built-in list of root CAs. To use your own CA, select it in the CA certificate menu.

### iOS

Apple iOS does not appear to trust a CA that was imported by hand for the authentication of RADIUS servers. The server certificate shows as "Not Trusted", unless the CA was imported with the Apple Configurator utility or an approved MDM tool.
