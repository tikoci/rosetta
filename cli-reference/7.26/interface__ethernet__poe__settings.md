# settings

> Global PoE settings. Only some PoE devices have this menu (it does not exist on a CRS328-24P-4S+ or a hAP ac³); the properties depend on the device's power sources. See PoE.

-----------

## interface/ethernet/poe/settings 
**Syscap:** (poe or poe-in) and poesettings
**Type:** Settings Directory

Global PoE settings. Only some PoE devices have this menu (it does not exist on a CRS328-24P-4S+ or a hAP ac³); the properties depend on the device's power sources. See [PoE](./docs/hardware/poe-out.md).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ether1-poe-in-long-cable" typ="bool" syscap="poeattiny">Set it to `yes` when the device itself is powered with PoE in through a long cable. It disables strict input current monitoring (short-circuit detection), so that a long cable is not incorrectly detected as a short circuit. This is a potentially dangerous setting; use it with caution. It can also affect PoE out behavior on a PSE that is powered with a DC connector.</ArgTableRow>
<ArgTableRow arg="psu-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="psu1-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="psu2-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="jack-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="jack1-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="jack2-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="2pin-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="2pin1-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="2pin2-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that can be drawn from this power source. Default: `96`.</ArgTableRow>
<ArgTableRow arg="poe-in-max-power" typ="num" syscap="poepwrchg">Maximum power in watts that the PoE injector (for example, 802.3bt) can deliver, when the device (PSE) itself is powered with PoE in. Used to calculate the PoE out budget.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="version" typ="string" syscap="poeattiny">PoE controller (ATtiny) firmware version.</ArgTableRow>
<ArgTableRow arg="routerboard-max-self-power" typ="num" syscap="poepwrchg">How much power the device reserves for itself.</ArgTableRow>
<ArgTableRow arg="routerboard-max-total-power" typ="num" syscap="poepwrchg">Maximum power consumption of the board itself, without PoE out. Used to calculate the PoE out budget on devices where the budget is determined by PSU power (PoE budget = PSU power - routerboard power).</ArgTableRow>
<ArgTableRow arg="poe-out-limit-power" typ="num" syscap="poepwrchg">Total PoE out budget limit.</ArgTableRow>
<ArgTableRow arg="psu-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="psu1-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="psu2-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="jack-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="jack1-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="jack2-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="2pin-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="2pin1-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="2pin2-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts for this power source.</ArgTableRow>
<ArgTableRow arg="poe-in-poe-out-max-power" typ="num" syscap="poepwrchg">PoE out limit in watts when the device is powered with the PoE in injector.</ArgTableRow>
</ArgTable>
