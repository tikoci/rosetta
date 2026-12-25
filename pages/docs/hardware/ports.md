# Ports

> Serial and USB ports in RouterOS: the /port list, releasing the serial console, serial line settings (baud rate, data bits, parity, flow control), and remote access to a serial device over TCP with RFC 2217, as a TCP...

# Ports

The `/port` menu lists the router's serial ports: the built-in serial port and the ports of USB serial adapters and modems. The most common use of the serial port is the serial console, which gives access to RouterOS for the initial configuration after installation. By default, `serial0` is used by the serial console.

Serial and USB ports can also be used to:

- Connect 3G modems.
- Connect to another device through a serial cable.
- Access the device connected to a serial cable remotely, over the network.

## View the ports

:::warning
The port list is maintained automatically by RouterOS: you cannot add or remove ports, only change their settings.
:::

The `USED-BY` column shows which service uses the port and channel:

```ros
[admin@MikroTik] > /port/print
Columns: NAME, CHANNELS, USED-BY, BAUD-RATE
#  NAME     CHANNELS  USED-BY             BAUD-RATE
0  serial0         1  Serial Console(#0)     115200
```

A device with more ports lists one line per port. On an LtAP, the GPS module has its own port:

```ros
/port/print
```

```text
Columns: DEVICE, NAME, CHANNELS, USED-BY, BAUD-RATE
# DEVICE  NAME     CHANNELS  USED-BY                                     BAUD-RATE
0         serial0         1  Serial Console(#0)                          auto     
1         gps             1  GPS(#0)                                     115200   
```

## Release the serial console

A port that a service uses cannot be changed or given to another service: with the serial console on `serial0`, `/port/set serial0` fails with `Cannot change port while in use!`.

:::warning
By default, `serial0` is used by the serial console. Release the port before you use it for remote access or another service. Console access on that port stops until you enable the console again.
:::

Disable the console on the port to release it:

```ros
/system/console/disable [find port=serial0]
```

The `USED-BY` column of `/port/print` is then empty. To give the port back to the console, remove the service that uses it and enable the console again with `/system/console/enable [find port=serial0]`.

## Set the serial line parameters

Match the port settings to the device on the other end of the cable. Most devices use 8 data bits, no parity and 1 stop bit, and only the speed differs:

```ros
/port/set serial0 baud-rate=9600 data-bits=8 parity=none stop-bits=1
```

A port refuses settings that its hardware does not support. The built-in serial port of a CRS326-24G-2S+, for example, rejects `flow-control=hardware` (`port does not support hardware flow control`), and `latency-timer` works only on ports of FTDI USB serial adapters.

## Access a serial device remotely

The remote access feature connects a serial device that is attached to the router's serial port with a client in the network. With RFC 2217 (the default protocol), RouterOS transfers the data to and from the serial device over a TCP connection.

In this example, the console cable of a switch is connected to `serial0`. The router releases the port from its own console, sets the switch's console speed, and accepts connections on TCP port 9999 from the management network 192.168.99.0/24 only:

```ros
/system/console/disable [find port=serial0]
/port/set serial0 baud-rate=9600
/port/remote-access/add port=serial0 ip-port=9999 \
    remote-addresses=192.168.99.0/24
```

Connect to the router's address on TCP port 9999 with an RFC 2217 client. The `protocol` property selects other modes, among them:

- `tcp-server` - The router accepts TCP connections on `ip-port`, as with `rfc2217`.
- `tcp-client` - The router connects to the address and port in `remote-addresses` (for example, `remote-addresses=192.168.99.10@7777`), and keeps retrying while the peer refuses the connection.

While a client is connected, the remote access entry has the `A` (active) flag, and `active-peer` and `active-peer-port` show the client's address and port. `/port/print` shows `remote-access(#0)` in the `USED-BY` column.

### Check and troubleshoot remote access

Remote access logs with the `sertcp` topic. The router logs when it starts listening (`listening on :::9999 for port serial0`), each accepted connection (`connection to serial remote-access`), each connection from an address outside `remote-addresses` (`connection from forbidden IP`), and in `tcp-client` mode each failed connection attempt.

To keep a record of the data, set `log-file` to a file name. While the file is written, the entry has the `L` (logging-active) flag.

By default, the service listens on all addresses of the router. Limit the clients with `remote-addresses` and protect the port with the firewall like any other service.

All port and remote access properties are described in the CLI reference: [`/port`](./docs/cli-reference/port/) and [`/port/remote-access`](./docs/cli-reference/port/remote-access/).
