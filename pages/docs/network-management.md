# Network Services

> Network services in RouterOS: DHCP and DHCPv6 client, server and relay, the DNS resolver, MikroTik cloud services, the web proxy and reverse proxy, the SOCKS proxy and Socksify, and OpenFlow.

# Network Services

This section covers the services a router provides to the hosts on its networks and the services it uses itself:

- [DHCP](./docs/network-management/dhcp/): how DHCP and DHCPv6 work in RouterOS and which component to use.
  - [DHCP client](./docs/network-management/dhcp/client/): get an IPv4 address and network settings for an interface from a DHCP server.
  - [DHCP server](./docs/network-management/dhcp/server/): assign IPv4 addresses and network settings to clients from IP pools.
  - [DHCP relay](./docs/network-management/dhcp/relay/): forward DHCP and DHCPv6 requests to a server in another network.
  - [DHCPv6 client](./docs/network-management/dhcp/dhcpv6-client/): request IPv6 addresses and delegated prefixes from a DHCPv6 server.
  - [DHCPv6 server](./docs/network-management/dhcp/dhcpv6-server/): delegate IPv6 prefixes and assign IPv6 addresses to clients.
- [DNS](./docs/network-management/dns/): use the router as the DNS server for your network, with local names, forwarders, adlists and DNS over HTTPS.
- [Cloud](./docs/network-management/cloud/): MikroTik cloud services, such as the DDNS name and the clock at startup.
  - [Back To Home](./docs/network-management/cloud/back-to-home/): a WireGuard VPN server on the router that you can reach from anywhere, also behind NAT.
  - [Cloud backup](./docs/network-management/cloud/cloud-backup/): store an encrypted backup on the MikroTik cloud server and restore it.
  - [File Share](./docs/network-management/cloud/file-share/): serve files from the router's storage over HTTPS through a secret link.
  - [Communication with MikroTik Cloud Services](./docs/network-management/cloud/communication-mikrotik-cloud-servers/): every connection RouterOS makes to MikroTik servers and how to turn it off.
- [Proxy](./docs/network-management/proxy/): the two web proxies of RouterOS.
  - [Web proxy](./docs/network-management/proxy/web-proxy/): fetch, filter and cache web content for the clients on your network.
  - [Reverse proxy](./docs/network-management/proxy/reverse-proxy/): make web servers behind the router reachable over HTTPS by host name.
- [SOCKS](./docs/network-management/socks/): the SOCKS proxy server, its access list and users.
  - [Socksify](./docs/network-management/socks/socksify/): send traffic selected by firewall NAT rules through an upstream SOCKS5 server.
- [OpenFlow](./docs/network-management/openflow/): OpenFlow 1.0 and 1.3 support for software-defined networking controllers.

<DocCardList />
