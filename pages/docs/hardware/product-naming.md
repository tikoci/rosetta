# Product naming

> MikroTik product naming follows a structured convention for RouterBOARD models, detailing board series, wired/wireless interfaces, CPU cores, and wireless features like bands and power levels to help users identify...

# Product naming

MikroTik product codes can look confusing at first, but they all follow a logical naming convention. With it, you can identify the key features and specifications of a product from its code. This page explains each segment of MikroTik product codes and decodes some model numbers as examples.

## RouterBOARD naming

RouterBOARD (short version RB) product codes have this format:

`<board name> <board features>-<built-in wireless> <wireless card features>-<connector type>-<enclosure type>`

### Board name

The board name is one of three types:

- **3-symbol name**:
  - The 1st symbol stands for the series (a number or a letter). New additions: D - Dakota, C - Cypress, S - Chateau, L - Maple, E - Econet, MA - Miami.
  - The 2nd digit indicates the number of potential wired interfaces (Ethernet, SFP, SFP+).
  - The 3rd digit indicates the number of potential wireless interfaces (built-in and mPCI and mPCIe slots).
- **Word**: the names in use are **OmniTIK, Groove, SXT, SEXTANT, Metal, LHG, DynaDish, cAP, wAP, LDF, DISC, mANTBox, QRT, hAP, hEX**. If the board has fundamental changes in hardware (such as a completely different CPU), a revision version is added at the end.
- **Exceptional naming**: the 600, 800, 1000, 1100, 1200, 2011, 3011 and 4011 boards are standalone representatives of the series or have more than 9 wired interfaces, so the name was simplified to full hundreds or the development year.

### Board features

Board features follow the board name directly, with no spaces or dashes between them. The exception is a board name that is a word: then a space separates the board features from it.

The features, in the order they appear:

- **U** – USB port.
- **P** – Power injection with a controller.
- **i** – Single-port power injector without a controller.
- **A** – Additional memory, a higher license level, or both.
- **H** – More powerful CPU.
- **G** – Gigabit Ethernet (can be combined with U, A or H, not used with L).
- **L** – Lite edition.
- **D** – Additional storage disk (SSD or M.2).
- **S** – SFP port (legacy usage for SwitchOS devices).
- **e** – PCIe interface extension card.
- **xN** – Number of CPU cores (for example, x2, x16, x36).
- **R** – MiniPCIe slot with both USB and PCIe lines.
- **M** – M.2 slot with both USB and PCIe lines.

### Built-in wireless details

If the board has built-in wireless, its features are written in this format:

`<band><power_per_chain><protocol><number_of_chains>`

- **band**:
  - **6** - 6 GHz.
  - **5** - 5 GHz.
  - **2** - 2.4 GHz.
  - **52** - Dual-band 5 GHz and 2.4 GHz.
- **power per chain**:
  - (Not used) - "Normal" - &lt;23 dBm at 6 Mbps 802.11a. &lt;24 dBm at 6 Mbps 802.11g.
  - **H** - "High" - 23-24 dBm at 6 Mbps 802.11a. 24-27 dBm at 6 Mbps 802.11g.
  - **HP** - "High Power" - 25-26 dBm at 6 Mbps 802.11a. 28-29 dBm at 6 Mbps 802.11g.
  - **SHP** - "Super High Power" - 27+ dBm at 6 Mbps 802.11a. 30+ dBm at 6 Mbps 802.11g.
- **protocol**:
  - (Not used) - For cards with only 802.11a/b/g support.
  - **n** - For cards with 802.11n support.
  - **ac** - For cards with 802.11ac support.
  - **ax** - For cards with 802.11ax support.
  - **be** - For cards with 802.11be support.
  - **bn** - For interfaces with 802.11bn support.
- **number\_of\_chains**:
  - (Not used) - Single chain.
  - **D** - Dual (2) chain.
  - **T** - Triple (3) chain.
  - **Q** - Quad (4) chain.
  - **P** - Penta (5) chain.
  - **H** - Hexa (6) chain.
  - **S** - Septa (7) chain.
  - **O** - Octa (8) chain.
  - **N** - Nona (9) chain.
  - **E** - "Ene" (10) chain (D for "deca" is already taken).

### Connector type

- (Not used) - The model has only one connector option.
- **MMCX** - MMCX connector type.
- **u.FL** - u.FL connector type.

### Enclosure type

- (Not used) - The main type of enclosure for the product.
- **BU** - Board unit (no enclosure), for when a board-only option is required but the main product comes in a case.
- **RM** - Rack-mount enclosure.
- **IN** - Indoor enclosure.
- **EM** - Extended memory.
- **LM** - Lite memory.
- **BE** - Black edition case.
- **TC** - Tower (vertical) case enclosure (for hEX, hAP and other home routers).
- **OUT** - Outdoor enclosure.

### Specific OUT enclosure types

- **SA** - Sector antenna enclosure (for SXT).
- **HG** - High gain antenna enclosure (for SXT).
- **BB** - Basebox enclosure (for RB911).
- **NB** - NetBox enclosure (for RB911).
- **NM** - NetMetal enclosure (for RB911).
- **QRT** - QRT enclosure (for RB911).
- **SX** - Sextant enclosure (for RB911, RB711).
- **SXTsq** - SXTsq enclosure.
- **PB** - PowerBOX enclosure (for RB750P, RB950P).
- **XL** - Extra large enclosure (for example, a bigger size LHG).
- **LTm** - LtAP mini case.
- **LT** - LtAP case.
- **KN** - KNOT case.

## Product code examples

### RB912UAG-5HPnD

- RB - RouterBOARD.
- 912 - 9th series board with 1 wired (Ethernet) interface and two wireless interfaces (built-in and mini PCIe).
- UAG - Has a USB port, more memory and a Gigabit Ethernet port.
- 5HPnD - Has a built-in 5 GHz high power dual chain wireless card with 802.11n support.

### RBD52G-5HacD2HnD-TC

The [hAP ac²](https://mikrotik.com/product/hap_ac2) product code:

- RB - RouterBOARD (deprecated in new products).
- D - Dakota series CPU.
- 5 - Wired interfaces.
- 2 - Wireless interfaces.
- G - Gigabit.
- 5HacD - Has a built-in 5 GHz high power dual chain wireless card with 802.11ac support.
- 2HnD - Has a built-in 2.4 GHz high power dual chain wireless card with 802.11n support.
- TC - Tower case.

### C52iG-5HaxD2HaxD-TC

The [hAP ax²](https://mikrotik.com/product/hap_ax2) product code:

- C - Cypress series CPU.
- 5 - Wired interfaces.
- 2 - Wireless interfaces.
- i - Single port power injector without controller.
- G - Gigabit.
- 5HaxD - Has a built-in 5 GHz high power dual chain wireless card with 802.11ax support.
- 2HaxD - Has a built-in 2.4 GHz high power dual chain wireless card with 802.11ax support.
- TC - Tower case.

## Cloud Core Router naming

Cloud Core Router (short version CCR) product codes have this format:

`<4 digit number>-<list of ports>-<enclosure type>`

- **4 digit number**:
  - The 1st digit stands for the series.
  - The 2nd digit is reserved.
  - The 3rd and 4th digits indicate the total number of CPU cores on the device.
- **List of ports**:
  - -n**G** - Number of 1G Ethernet ports.
  - -n**P** - Number of 1G Ethernet ports with PoE-out.
  - -n**C** - Number of combo 1G Ethernet/SFP ports.
  - -n**S** - Number of 1G SFP ports.
  - -n**G+** - Number of 2.5G Ethernet ports.
  - -n**P+** - Number of 2.5G Ethernet ports with PoE-out.
  - -n**C+** - Number of combo 10G Ethernet/SFP+ ports.
  - -n**S+** - Number of 10G SFP+ ports.
  - -n**XG** - Number of 5G/10G Ethernet ports.
  - -n**XP** - Number of 5G/10G Ethernet ports with PoE-out.
  - -n**XC** - Number of combo 10G/25G SFP+ ports.
  - -n**XS** - Number of 25G SFP+ ports.
  - -n**Q+** - Number of 40G QSFP+ ports.
  - -n**XQ** - Number of 100G QSFP+ ports.
  - -n**DQ** - Number of 200G QSFP56 ports.
  - -n**DDQ** - Number of 400G QSFP-DD ports.
- **Enclosure type**: the same as for RouterBOARD products.

## Cloud Router Switch and Cloud Smart Switch naming

Cloud Router Switch (short version CRS, a RouterOS device) and Cloud Smart Switch (short version CSS, a SwOS device) product codes have this format:

`<3 digit number>-<list of ports>-<built-in wireless card>-<enclosure type>`

- **3-digit number**:
  - The 1st digit stands for the series.
  - The 2nd and 3rd digits indicate the total number of wired interfaces (Ethernet, SFP, SFP+).
- **List of ports**:
  - -n**F** - Number of 100M Ethernet ports.
  - -n**Fi** - Number of 100M Ethernet ports with PoE-out injector.
  - -n**Fp** - Number of 100M Ethernet ports with controlled PoE-out.
  - -n**Fr** - Number of 100M Ethernet ports with Reverse PoE (PoE-in).
  - -n**G** - Number of 1G Ethernet ports.
  - -n**P** - Number of 1G Ethernet ports with PoE-out.
  - -n**C** - Number of combo 1G Ethernet/SFP ports.
  - -n**S** - Number of 1G SFP ports.
  - -n**G+** - Number of 2.5G Ethernet ports.
  - -n**P+** - Number of 2.5G Ethernet ports with PoE-out.
  - -n**C+** - Number of combo 10G Ethernet/SFP ports.
  - -n**S+** - Number of 10G SFP+ ports.
  - -n**XG** - Number of 5G/10G Ethernet ports.
  - -n**XP** - Number of 5G/10G Ethernet ports with PoE-out.
  - -n**XC** - Number of combo 10G/25G SFP+ ports.
  - -n**XS** - Number of 25G SFP+ ports.
  - -n**Q+** - Number of 40G QSFP+ ports.
  - -n**XQ** - Number of 100G QSFP+ ports.
  - -n**DQ** - Number of 200G QSFP56 ports.
  - -n**DDQ** - Number of 400G QSFP-DD ports.
  - `-nP` indicates PoE-out ports that support IEEE 802.3af/at (PoE and PoE+).
  - `-<n>B` indicates PoE-out ports that support IEEE 802.3af/at/bt (includes PoE++, 802.3bt high-power PoE).
- **Built-in wireless card**: the same as for RouterBOARD products.
- **Enclosure type**: the same as for RouterBOARD products.
