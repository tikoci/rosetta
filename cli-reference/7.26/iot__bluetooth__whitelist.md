# whitelist

> Advertiser addresses that the scanner accepts when its filter-policy is whitelist (see scanners). An entry can have a comment, and the comment is shown as filter-comment in the advertising reports that the entry...

-----------

## iot/bluetooth/whitelist 
**Package:** iot
**Type:** Directory

Advertiser addresses that the scanner accepts when its `filter-policy` is `whitelist` (see [`scanners`](./docs/cli-reference/iot/bluetooth/scanners/)). An entry can have a comment, and the comment is shown as `filter-comment` in the advertising reports that the entry matched. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled and the scanner does not use it.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="device" typ="enum" mandatory="1">Bluetooth device from [`/iot/bluetooth`](./docs/cli-reference/iot/bluetooth/) that the entry applies to.</ArgTableRow>
<ArgTableRow arg="address-type" typ="enum (public | random | any) { public:0, random:1, any:2 }" mandatory="1">
Address type that the advertiser must use.
- `public` - Match advertisers with a public address.
- `random` - Match advertisers with a random address.
- `any` - Match both address types.
</ArgTableRow>
<ArgTableRow arg="address" typ="string" mandatory="1">Advertiser address to accept, six octets separated by colons. An asterisk in place of an octet matches every value, and asterisks are allowed only at the end of the address: `AA:BB:CC:DD:EE:*`, `AA:BB:CC:DD:*:*`, `AA:*:*:*:*:*` and `*:*:*:*:*:*` are valid, and `AA:*:*:BB:*:*` is refused with `invalid mac/wildcard format`.</ArgTableRow>
</ArgTable>
