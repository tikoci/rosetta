# port

> Serial and USB serial ports of the router. RouterOS maintains the list automatically; you can change the settings of a port only while no service uses it. See Ports.

-----------

## port 
**Type:** Directory

Serial and USB serial ports of the router. RouterOS maintains the list automatically; you can change the settings of a port only while no service uses it. See [Ports](./docs/hardware/ports.md).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="inactive">The device the port was previously connected to is no longer present.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the port.</ArgTableRow>
<ArgTableRow arg="baud-rate" typ="enum (auto | 50 | 75 | 110 | 134 | 150 | 200 | 300 | 600 | 1200 | 1800 | 2400 | 4800 | 9600 | 19200 | 38400 | 57600 | 115200 | 230400 | 460800 | 500000 | 576000 | 921600 | 1000000 | 1152000 | 1500000 | 2000000 | 2500000 | 3000000 | 3500000 | 4000000) { auto:0, 50:50, 75:75, 110:110, 134:134, 150:150, 200:200, 300:300, 600:600, 1200:1200, 1800:1800, 2400:2400, 4800:4800, 9600:9600, 19200:19200, 38400:38400, 57600:57600, 115200:115200, 230400:230400, 460800:460800, 500000:500000, 576000:576000, 921600:921600, 1000000:1000000, 1152000:1152000, 1500000:1500000, 2000000:2000000, 2500000:2500000, 3000000:3000000, 3500000:3500000, 4000000:4000000 }">Baud rate (speed) of the port. With `auto`, RouterOS tries to detect the baud rate automatically. Default: `auto`; the built-in `serial0` port of a CRS326 and a CCR2116 uses `115200`.</ArgTableRow>
<ArgTableRow arg="data-bits" typ="enum (7 | 8) { 7:0, 8:1 }">
The number of data bits in each character:
- `7` - True ASCII.
- `8` - Any data (matches the size of a byte).
</ArgTableRow>
<ArgTableRow arg="parity" typ="enum (none | odd | even) { none:0, odd:1, even:2 }">
Error detection method. With `odd` or `even`, an extra bit is sent with each character to detect communication errors. In most cases parity is `none`, and errors are handled by the communication protocol:
- `none` - No parity bit.
- `odd` - Odd parity.
- `even` - Even parity.
</ArgTableRow>
<ArgTableRow arg="stop-bits" typ="enum (1 | 2) { 1:1, 2:2 }">Stop bits sent after each character. Electronic devices usually use 1 stop bit.</ArgTableRow>
<ArgTableRow arg="flow-control" typ="enum (xon-xoff | hardware | none) { xon-xoff:0, hardware:1, none:2 }">
Method of flow control that pauses and resumes the transmission of data:
- `xon-xoff` - Software flow control.
- `hardware` - Hardware flow control. A port without the hardware lines refuses it with `port does not support hardware flow control`.
- `none` - No flow control.
</ArgTableRow>
<ArgTableRow arg="latency-timer" typ="num" unset="1">Latency timer of the USB serial adapter. Only ports of FTDI adapters support it; other ports refuse it with `latency-timer is only supported for FTDI ports`.</ArgTableRow>
<ArgTableRow arg="rts" typ="enum (off | on)">Whether to turn on the RS-232 RTS (request to send) signal circuit used by flow control.</ArgTableRow>
<ArgTableRow arg="dtr" typ="enum (off | on)">Whether to turn on the RS-232 DTR (data terminal ready) signal circuit used by flow control.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="used-by" typ="string">The service that uses the port and the channel (#), for example `Serial Console(#0)` or `remote-access(#0)`. Empty when the port is free. By default, `serial0` is used by the serial console.</ArgTableRow>
<ArgTableRow arg="device" typ="string">The hardware device the port belongs to. Empty for the built-in `serial0` port.</ArgTableRow>
<ArgTableRow arg="channels" typ="num">The number of channels the port supports.</ArgTableRow>
<ArgTableRow arg="line-state" typ="multi { array-id, line: enum (dtr | rts | cts | dcd | ri | dsr) { dtr:1, rts:2, cts:5, dcd:6, ri:7, dsr:8 }
 }">RS-232 control lines reported by the port (`dtr`, `rts`, `cts`, `dcd`, `ri`, `dsr`).</ArgTableRow>
</ArgTable>
