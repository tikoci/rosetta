# run-script

> Runs a single-line RouterOS script on each selected device and shows the status and the output of each device. Select the devices with numbers or labels. Without a selection the command fails with "numbers and/or...

-----------

## cmr/device/run-script 
**Package:** cmr
**Type:** Command

Runs a single-line RouterOS script on each selected device and shows the status and the output of each device. Select the devices with `numbers` or `labels`. Without a selection the command fails with "numbers and/or labels required". With labels that match no device it fails with "no devices selected". The script runs on each device with a fixed set of policies that includes `policy` and `sensitive`. The run-script permissions section of the [CMR](./docs/management-tools/cmr/) page lists the policies and what a script can do with them.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="script" typ="alt { script: string
 }">The script to run on the selected devices.</ArgTableRow>
<ArgTableRow arg="labels" typ="object" unset="1">Select the devices to run the script on using labels. Supports + and - signs as AND and AND NOT operators, respectively; if no sign is provided, the OR operator is used.</ArgTableRow>
<ArgTableRow arg="order" typ="object">Execution order (by labels).</ArgTableRow>
<ArgTableRow arg="strategy" typ="enum ()" unset="1">How devices are processed: `parallel` or `sequential`.</ArgTableRow>
<ArgTableRow arg="fail-policy" typ="enum ()" unset="1">Behaviour if a device fails: `continue`, `stop`, or `continue-order`.</ArgTableRow>
<ArgTableRow arg="timeout" typ="time" unset="1">Script execution timeout.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="device" typ="enum">Device the script is running on.</ArgTableRow>
<ArgTableRow arg="status" typ="string">Execution status.</ArgTableRow>
<ArgTableRow arg="output" typ="string">Script output.</ArgTableRow>
</ArgTable>
