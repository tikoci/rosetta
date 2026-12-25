# default-configuration

> Shows the default configuration scripts of the device. See Default configurations.

-----------

## system/default-configuration 
**Type:** Settings Directory

Shows the default configuration scripts of the device. See [Default configurations](./docs/getting-started/configuration-management/default-configurations/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="script" typ="string">Default configuration script of the device. RouterOS runs it after an installation and after a configuration reset without `no-defaults=yes` or `run-after-reset`. Lines that start with `#|` summarise what it sets up. The commands under `:if ($action = "apply")` create the configuration, the commands under `:if ($action = "revert")` remove it.</ArgTableRow>
<ArgTableRow arg="caps-mode-script" typ="string">CAP configuration script, used instead of `script` when a reset starts CAPs mode (`/system/reset-configuration caps-mode=yes` or the reset button). It adds the Ethernet interfaces to the bridge `bridgeLocal`, adds a DHCP client on the bridge, and sets the wireless interfaces to be managed by CAPsMAN.</ArgTableRow>
<ArgTableRow arg="wps-sync-mode-script" typ="string" syscap="wpssync"></ArgTableRow>
<ArgTableRow arg="custom-script" typ="string">Custom default configuration script, if one is installed (with Netinstall or TR-069). It replaces `script`. Empty when none is installed.</ArgTableRow>
</ArgTable>
