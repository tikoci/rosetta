/**
 * query.test.ts — Tests for the NL→FTS5 query planner and DB query functions.
 *
 * Pure-function tests (extractTerms, buildFtsQuery) need no database.
 * Integration tests use an in-memory SQLite seeded with fixture data.
 *
 * DB_PATH must be set BEFORE db.ts is first imported; dynamic imports
 * ensure this env-var assignment wins over Bun's static-import hoisting.
 */
import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";
import { writeCommandVersions } from "./extract-schema.ts";

// Set BEFORE any import that transitively loads db.ts
process.env.DB_PATH = ":memory:";

// Dynamic imports so the env-var assignment above is visible to db.ts
const { replaceVersionPaths } = await import("./command-versions.ts");
const { db, initDb, rebuildClirefSearch, getDbStats, getCommandVersionRange, checkSchemaVersion, SCHEMA_VERSION, DB_PATH } = await import("./db.ts");

// Hard guard: if some other test file imported db.ts before us with a real
// path, the singleton will be pointing at the project's ros-help.db and the
// DELETEs in beforeAll() below would wipe it. Fail fast with a clear message
// so this can never silently ship an empty DB again (release v0.7.6 regression).
if (DB_PATH !== ":memory:") {
  throw new Error(
    `query.test.ts: DB singleton is at "${DB_PATH}" — expected ":memory:". ` +
      `Another test file imported db.ts before this one without setting DB_PATH=:memory:. ` +
      `Refusing to run because beforeAll() would DELETE FROM real tables.`,
  );
}
const {
  extractTerms,
  buildFtsQuery,
  exportDevicesCsv,
  exportDeviceTestsCsv,
  searchPages,
  getPage,
  lookupProperty,
  browseCommands,
  searchCallouts,
  searchChangelogs,
  checkCommandVersions,
  diffCommandVersions,
  searchDevices,
  searchDeviceTests,
  getTestResultMeta,
  normalizeDeviceQuery,
  truncateDeviceTestResultsPrefer512,
  searchVideos,
  searchDude,
  getDudePage,
  listSkills,
  getSkill,
  getSkillReference,
  lookupGlossary,
  listGlossary,
  KNOWN_TOPICS,
  searchAll,
  searchCliReference,
  explainCommand,
  EXCERPT_MARK_START,
  EXCERPT_MARK_END,
} = await import("./query.ts");
const { parseChangelog } = await import("./extract-changelogs.ts");
const { parseVtt, segmentTranscript } = await import("./extract-videos.ts");

// ---------------------------------------------------------------------------
// Fixtures: one "DHCP Server" page + one "Firewall Filter" page
// ---------------------------------------------------------------------------

beforeAll(() => {
  initDb();

  // Keep this test deterministic even if another test file initialized db.ts first
  // against a non-empty DB (e.g., workflow-generated ros-help.db).
  db.run("PRAGMA foreign_keys=OFF;");
  db.run("DELETE FROM skill_references");
  db.run("DELETE FROM skills");
  db.run("DELETE FROM dude_images");
  db.run("DELETE FROM dude_pages");
  db.run("DELETE FROM video_segments");
  db.run("DELETE FROM videos");
  db.run("DELETE FROM changelogs");
  db.run("DELETE FROM device_test_results");
  db.run("DELETE FROM devices");
  db.run("DELETE FROM schema_node_presence");
  db.run("DELETE FROM schema_nodes");
  db.run("DELETE FROM command_path_sets");
  db.run("DELETE FROM command_version_sets");
  db.run("DELETE FROM commands");
  db.run("DELETE FROM ros_versions");
  db.run("DELETE FROM callouts");
  db.run("DELETE FROM properties");
  db.run("DELETE FROM page_table_cells");
  db.run("DELETE FROM page_table_rows");
  db.run("DELETE FROM page_tables");
  db.run("DELETE FROM sections");
  db.run("DELETE FROM pages");
  // Reset autoincrement counters so fixture IDs are deterministic
  db.run("DELETE FROM sqlite_sequence");
  db.run("PRAGMA foreign_keys=ON;");

  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (1, 'DHCP', 'DHCP Server', 'RouterOS > IP > DHCP Server', 2, NULL,
     'https://help.mikrotik.com/docs/spaces/ROS/pages/1/DHCP',
     'DHCP server assigns IP addresses to clients on the local network. Configure lease time and address pool.',
     '/ip dhcp-server add name=myserver', NULL, NULL, NULL, 20, 1, 'test.html')`);

  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (2, 'Firewall-Filter', 'Firewall Filter', 'RouterOS > IP > Firewall', 2, NULL,
     'https://help.mikrotik.com/docs/spaces/ROS/pages/2/Firewall-Filter',
     'Firewall filter rules control packet forwarding and processing. Add chains and actions.',
     '/ip firewall filter add chain=forward action=drop', NULL, NULL, NULL, 15, 1, 'test2.html')`);

  db.run(`INSERT INTO callouts (id, page_id, type, content, sort_order)
    VALUES (1, 1, 'Note', 'DHCP lease time defaults to 10 minutes on a fresh install', 0)`);

  db.run(`INSERT INTO callouts (id, page_id, type, content, sort_order)
    VALUES (2, 2, 'Warning', 'Dropping all forward traffic will break routing', 0)`);

  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, sort_order)
    VALUES (1, 1, 'lease-time', 'time', '10m', 'Lease duration for DHCP clients', NULL, 0)`);

  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, sort_order)
    VALUES (2, 1, 'address-pool', 'string', '', 'Name of the address pool to use', NULL, 1)`);

  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, sort_order)
    VALUES (3, 2, 'chain', 'string', '', 'Firewall chain to match or create', NULL, 0)`);

  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, sort_order)
    VALUES (4, 2, 'action', 'string', 'accept', 'Action to take when a packet matches the rule', NULL, 1)`);

  // Page 90: issue #90's shape, mirroring the real ppp-aaa page — one page documenting the same
  // property name twice under two headings whose TEXT is identical ("Properties") but whose
  // anchors differ. Pre-#90 the second row could not exist at all: UNIQUE(page_id, name, section)
  // plus INSERT OR IGNORE discarded it. Kept on its own page so the existing pages' fixtures
  // (page 1 deliberately has no sections) keep meaning what their tests assume.
  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (90, 'ppp-aaa', 'PPP AAA', 'Docs > PPP AAA', 2, NULL,
     'https://manual.mikrotik.com/docs/authentication-authorization-accounting/ppp-aaa',
     'Profile properties. User properties.', '', NULL, NULL, NULL, 4, 0, 'ppp-aaa.html')`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (90, 90, 'Properties', 2, 'properties', 'Profile properties.', '', 2, 0)`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (91, 90, 'Properties', 2, 'properties-1', 'User properties.', '', 2, 1)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (90, 90, 'profile-name', 'string', '', 'PPP profile name', 'Properties', 90, 0)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (91, 90, 'profile-name', 'string', '', 'Name used for authentication', 'Properties', 91, 1)`);

  // Harder case, mirroring dot1x: same name AND same section_id — one section holding a server
  // table and a client table, each defining `iface`. This is what rules out re-keying the
  // constraint on section_id (it would still destroy 74 distinct rows corpus-wide). If anyone
  // re-adds UNIQUE(page_id, name, section_id), these two INSERTs throw and beforeAll() fails
  // loudly — which is the point.
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (92, 90, 'iface', 'string', '', 'Name of the interface or interface list the server will run on.', 'Properties', 90, 2)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (93, 90, 'iface', 'string', '', 'Name of the interface.', 'Properties', 90, 3)`);

  db.run(`INSERT INTO ros_versions (version, arch, channel, extra_packages, extracted_at)
    VALUES ('7.22', 'x86', 'stable', 0, '2024-01-01T00:00:00Z')`);
  db.run(`INSERT INTO ros_versions (version, arch, channel, extra_packages, extracted_at)
    VALUES ('7.9', 'x86', 'stable', 0, '2023-01-01T00:00:00Z')`);
  db.run(`INSERT INTO ros_versions (version, arch, channel, extra_packages, extracted_at)
    VALUES ('7.10.2', 'x86', 'stable', 0, '2023-06-01T00:00:00Z')`);

  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (1, '/ip', 'ip', 'dir', NULL, NULL, 'IP menu', '7.22')`);

  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (2, '/ip/dhcp-server', 'dhcp-server', 'dir', '/ip', 1, 'DHCP Server configuration', '7.22')`);

  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (3, '/ip/firewall', 'firewall', 'dir', '/ip', 2, 'Firewall configuration', '7.22')`);

  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (4, '/ip/firewall/filter', 'filter', 'dir', '/ip/firewall', 2, 'Firewall filter rules', '7.22')`);

  // schema_nodes for arch-filter tests: shared + x86-only child of /ip
  db.run(`INSERT INTO schema_nodes (path, name, type, parent_path, dir_role, _arch)
    VALUES ('/ip', 'ip', 'dir', NULL, 'namespace', NULL)`);
  db.run(`INSERT INTO schema_nodes (path, name, type, parent_path, dir_role, _arch)
    VALUES ('/ip/dhcp-server', 'dhcp-server', 'dir', '/ip', 'list', NULL)`);
  db.run(`INSERT INTO schema_nodes (path, name, type, parent_path, dir_role, _arch)
    VALUES ('/ip/x86-feature', 'x86-feature', 'cmd', '/ip', NULL, 'x86')`);
  // Also insert a commands row for x86-feature so it participates in browseCommands
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (99, '/ip/x86-feature', 'x86-feature', 'cmd', '/ip', NULL, 'x86-only', '7.22')`);

  // --- B-0024 step 4: property-confidence fixture -------------------------------------------
  // Mirrors the real #131 shape. Page 92 documents `pvid` in three sections that name three
  // different menus; page 93 documents it in a section that names none (the "Apps" row that
  // polluted every global pvid lookup). `/interface/bridge/port` deliberately has NO page link,
  // so a lookup scoped to it falls through to the global branch — exactly as it does in the
  // shipped corpus — and the tier has to come from the section, not the branch.
  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (92, 'bridging', 'Bridging and Switching', 'Docs > Bridging', 2, NULL,
     'https://manual.mikrotik.com/docs/bridging-and-switching',
     'Bridge configuration.', '', NULL, NULL, NULL, 2, 0, 'bridging.html')`);
  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (93, 'apps', 'Apps', 'Docs > Apps', 2, NULL,
     'https://manual.mikrotik.com/docs/apps',
     'Mobile app reference.', '', NULL, NULL, NULL, 3, 0, 'apps.html')`);

  // Section 94 names the port menu exactly; 95 a sibling menu; 96 the parent menu.
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (94, 92, 'Bridge Port Settings', 2, 'bridge-port-settings',
     'Port membership is configured under /interface/bridge/port.',
     '/interface/bridge/port add bridge=br1 pvid=10', 7, 0)`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (95, 92, 'Bridge VLAN Table', 2, 'bridge-vlan-table',
     'The VLAN table lives at /interface/bridge/vlan; tag membership is set on /interface/bridge/port too.', '', 14, 1)`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (96, 92, 'Bridge Interface Setup', 2, 'bridge-interface-setup',
     'Create a bridge with /interface/bridge before adding ports.', '', 9, 2)`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (97, 93, 'Properties', 2, 'properties',
     'Settings shown in the mobile app.', '', 6, 0)`);
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (98, 92, 'Static Entries', 2, 'static-entries',
     'Static host entries are added under /interface/bridge/host.', '', 8, 3)`);
  // Page 93 also documents /interface/bridge properly, so `pvid` grades `high` on two pages at
  // once. Page titles sort "Apps" before "Bridging and Switching", which is how a same-tier
  // off-page row used to take first place away from the linked one.
  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES (99, 93, 'App Bridge Settings', 2, 'app-bridge-settings',
     'The app exposes the same /interface/bridge settings.', '', 8, 2)`);

  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (94, 92, 'pvid', 'integer', '1', 'Port VLAN ID.', 'Bridge Port Settings', 94, 0)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (95, 92, 'pvid', 'integer', '1', 'Bridge-level PVID.', 'Bridge Interface Setup', 96, 1)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (96, 93, 'pvid', 'integer', '1', 'PVID shown in the app.', 'Properties', 97, 0)`);
  // `frob` sits in a section that names the port menu exactly, but the command tree says the
  // port menu does not accept it — the one case where field existence changes a tier.
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (97, 92, 'frob', 'string', '', 'Not a bridge port field.', 'Bridge Port Settings', 94, 2)`);
  // Section 95 names the port menu as a cross-reference while documenting the VLAN table — the
  // shape that made the bridge-firewall section claim /ip/firewall/filter in the real corpus.
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (98, 92, 'vlan-ids', 'string', '', 'VLAN IDs in this entry.', 'Bridge VLAN Table', 95, 3)`);
  // `vid` on two pages: the section that names /interface/bridge/host, and the wrong page that
  // /interface/bridge/host is actually linked to. Scoping the candidate set to the link would
  // return only the second — the suppression this fixture exists to catch.
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (99, 92, 'vid', 'integer', '', 'VLAN ID of the host entry.', 'Static Entries', 98, 4)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (100, 93, 'vid', 'integer', '', 'VLAN ID shown in the app.', 'Properties', 97, 1)`);
  db.run(`INSERT INTO properties
    (id, page_id, name, type, default_val, description, section, section_id, sort_order)
    VALUES (101, 93, 'pvid', 'integer', '1', 'PVID as the app labels it.', 'App Bridge Settings', 99, 2)`);

  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (100, '/interface', 'interface', 'dir', NULL, NULL, 'Interfaces', '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (101, '/interface/bridge', 'bridge', 'dir', '/interface', 92, 'Bridge', '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (102, '/interface/bridge/port', 'port', 'dir', '/interface/bridge', NULL, 'Bridge ports', '7.22')`);
  // The inspect oracle: an arg under a verb proves the *menu* accepts the name.
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (103, '/interface/bridge/port/add/pvid', 'pvid', 'arg', '/interface/bridge/port/add', NULL, NULL, '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (104, '/interface/bridge/add/pvid', 'pvid', 'arg', '/interface/bridge/add', NULL, NULL, '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (105, '/ip/dhcp-server/add/frob', 'frob', 'arg', '/ip/dhcp-server/add', NULL, NULL, '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (106, '/interface/bridge/vlan', 'vlan', 'dir', '/interface/bridge', NULL, 'Bridge VLANs', '7.22')`);
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (107, '/interface/bridge/vlan/add/vlan-ids', 'vlan-ids', 'arg', '/interface/bridge/vlan/add', NULL, NULL, '7.22')`);
  // Mislinked on purpose: the host menu points at page 93 (Apps), not the page documenting it.
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (108, '/interface/bridge/host', 'host', 'dir', '/interface/bridge', 93, 'Bridge hosts', '7.22')`);

  // Known NAT argument with prose only in an unrelated menu (#147).
  db.run(`INSERT INTO commands
    (id, path, name, type, parent_path, page_id, description, ros_version)
    VALUES (109, '/ip/firewall/nat', 'nat', 'dir', '/ip/firewall', NULL, 'NAT rules', '7.22'),
    (110, '/ip/firewall/nat/add/action', 'action', 'arg', '/ip/firewall/nat/add', NULL, NULL, '7.22')`);

  // For diffCommandVersions: dhcp-server/lease is added in 7.22, old-feature is gone by 7.22, and
  // /other/path sits outside the /ip prefix.
  replaceVersionPaths(db, "7.9", ["/ip/dhcp-server", "/ip/old-feature"]);
  replaceVersionPaths(db, "7.10.2", ["/other/path"]);
  replaceVersionPaths(db, "7.22", ["/ip/dhcp-server", "/ip/firewall/filter", "/ip/dhcp-server/lease"]);

  // Device fixtures for searchDevices tests
  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd,
     product_url, block_diagram_url)
    VALUES
    ('hAP ax3', 'C53UiG+5HPaxD2HPaxD', 'ARM 64bit', 'IPQ-6010', 4, 'auto (864 - 1800) MHz',
     4, 'RouterOS v7', '1 GB', 1024, '128 MB', 128,
     '802.3af/at', NULL, 2, 2,
     NULL, 4, 1, NULL, NULL,
     NULL, 1, NULL, 139.00,
     'https://mikrotik.com/product/hap_ax3', 'https://cdn.mikrotik.com/web-assets/product_files/hap_ax3_123.png')`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('CCR2216-1G-12XS-2XQ', 'CCR2216-1G-12XS-2XQ', 'ARM 64bit', 'AL73400', 16, '2000 MHz',
     6, 'RouterOS v7', '16 GB', 16384, '128 MB', 128,
     NULL, NULL, NULL, NULL,
     NULL, 1, NULL, NULL, 12,
     NULL, 1, NULL, 2795.00)`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('hAP lite', 'RB941-2nD', 'SMIPS', 'QCA9533', 1, '650 MHz',
     4, 'RouterOS', '32 MB', 32, '16 MB', 16,
     NULL, NULL, 1, NULL,
     4, NULL, NULL, NULL, NULL,
     NULL, NULL, NULL, 24.95)`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('Chateau LTE18 ax', 'S53UG+5HaxD2HaxD-TC&EG18-EA', 'ARM 64bit', 'IPQ-6010', 4, 'auto (864 - 1800) MHz',
     4, 'RouterOS v7', '1 GB', 1024, '128 MB', 128,
     NULL, NULL, 2, 2,
     NULL, 4, 1, NULL, NULL,
     NULL, 1, 2, 599.00)`);

  // Device fixture: model number without hyphens (substring matching needed)
  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('RB1100AHx4', 'RB1100x4', 'ARM 32bit', 'AL21400', 4, '1400 MHz',
     6, 'RouterOS', '1 GB', 1024, '128 MB', 128,
     NULL, NULL, NULL, NULL,
     NULL, 13, NULL, NULL, NULL,
     NULL, NULL, NULL, 299.00)`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('RB1100AHx4 Dude Edition', 'RB1100Dx4', 'ARM 32bit', 'AL21400', 4, '1400 MHz',
     6, 'RouterOS', '1 GB', 1024, '512 MB', 512,
     NULL, NULL, NULL, NULL,
     NULL, 13, NULL, NULL, NULL,
     NULL, NULL, NULL, 369.00)`);

  // Device fixtures: Unicode superscript names (matching production DB naming)
  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd,
     product_url)
    VALUES
    ('hAP ax\u00b2', 'C52iG-5HaxD2HaxD-TC', 'ARM 64bit', 'IPQ-6010', 4, 'auto (864 - 1800) MHz',
     4, 'RouterOS v7', '1 GB', 1024, '128 MB', 128,
     '802.3af/at', NULL, 2, 2,
     NULL, 4, 1, NULL, NULL,
     NULL, 1, NULL, 119.00,
     'https://mikrotik.com/product/hap_ax2')`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('hAP ac\u00b3', 'RBD53iG-5HacD2HnD', 'ARM 64bit', 'IPQ-4019', 4, '716 MHz',
     4, 'RouterOS v7', '256 MB', 256, '128 MB', 128,
     NULL, NULL, 2, 2,
     NULL, 5, NULL, NULL, NULL,
     NULL, 1, NULL, 69.00)`);

  // Device fixtures: RB5009 family for disambiguation testing
  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('RB5009UG+S+IN', 'RB5009UG+S+IN', 'ARM 64bit', 'Marvell 88F7040', 4, '1400 MHz',
     5, 'RouterOS v7', '1 GB', 1024, '1 GB', 1024,
     NULL, NULL, NULL, NULL,
     NULL, 7, 1, NULL, 1,
     NULL, 1, NULL, 219.00)`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('RB5009UPr+S+IN', 'RB5009UPr+S+IN', 'ARM 64bit', 'Marvell 88F7040', 4, '1400 MHz',
     5, 'RouterOS v7', '1 GB', 1024, '1 GB', 1024,
     '802.3af/at', '802.3af/at', NULL, NULL,
     NULL, 7, 1, NULL, 1,
     NULL, 1, NULL, 269.00)`);

  db.run(`INSERT INTO devices
    (product_name, product_code, architecture, cpu, cpu_cores, cpu_frequency,
     license_level, operating_system, ram, ram_mb, storage, storage_mb,
     poe_in, poe_out, wireless_24_chains, wireless_5_chains,
     eth_fast, eth_gigabit, eth_2500, sfp_ports, sfp_plus_ports,
     eth_multigig, usb_ports, sim_slots, msrp_usd)
    VALUES
    ('RB5009UPr+S+OUT', 'RB5009UPr+S+OUT', 'ARM 64bit', 'Marvell 88F7040', 4, '1400 MHz',
     5, 'RouterOS v7', '1 GB', 1024, '1 GB', 1024,
     '802.3af/at', '802.3af/at', NULL, NULL,
     NULL, 7, 1, NULL, 1,
     NULL, 1, NULL, 299.00)`);

  // hardware_catalog + device_aliases overlay fixtures (#49). Device ids by insert order:
  // 1=hAP ax3, 4=Chateau LTE18 ax, 7=hAP ax². Plus catalog-only entities (no device_id).
  // cspell:ignore uig hpaxd — normalized (lowercase) product-code fragments in alias fixtures below.
  db.run(`INSERT INTO hardware_catalog
    (rosetta_device_id, device_id, name, category, discontinued, specs_json, source_hardware_slug, source_www_code)
    VALUES
    ('hap-ax3', 1, 'hAP ax3', 'Indoor wireless', 0, '{"Product code":"C53UiG+5HPaxD2HPaxD"}', 'hap-ax3', 'hap_ax3'),
    ('chateau-lte18', 4, 'Chateau LTE18 ax', 'LTE products', 0, '{"_non_default_ips":["192.168.188.1"]}', 'chateau-lte18', 'chateau_lte18'),
    ('hap-ax2', 7, 'hAP ax2', 'Indoor wireless', 0, '{}', 'hap-ax2', 'hap_ax2'),
    ('hw-gper', NULL, 'GPeR', 'Accessories', 0, '{"Product code":"GPeR"}', 'gper', 'gper'),
    ('hw-wap-60g-series', NULL, 'wAP 60G series', 'Wireless wire', 0, '{}', 'wap-60g-series', NULL),
    ('hw-zenith-legacy', NULL, 'Zenith Legacy', 'Routers', 1, '{}', 'zenith-legacy', 'zenith_legacy')`);

  // The 'collapsed' rows mirror what the ETL derives from the name-bearing aliases above
  // (canon(): +→plus, strip separators) — never from a matrix-linked row's hardware-slug (#67).
  db.run(`INSERT INTO device_aliases (alias, rosetta_device_id, source) VALUES
    ('c53uig+5hpaxd2hpaxd', 'hap-ax3', 'matrix.csv'),
    ('hap_ax3', 'hap-ax3', 'hardware-link'),
    ('hap-ax3', 'hap-ax3', 'hardware-slug'),
    ('chateau lte18 ax', 'chateau-lte18', 'matrix.csv'),
    ('chateau_lte18', 'chateau-lte18', 'www-declared-code'),
    ('hap_ax2', 'hap-ax2', 'hardware-link'),
    ('hap ax2', 'hap-ax2', 'matrix.csv'),
    ('gper', 'hw-gper', 'hardware-slug'),
    ('c53uigplus5hpaxd2hpaxd', 'hap-ax3', 'collapsed'),
    ('hapax3', 'hap-ax3', 'collapsed'),
    ('chateaulte18ax', 'chateau-lte18', 'collapsed'),
    ('chateaulte18', 'chateau-lte18', 'collapsed'),
    ('hapax2', 'hap-ax2', 'collapsed')`);

  // Device test results fixtures (hAP ax3 = id 1)
  db.run(`INSERT INTO device_test_results
    (device_id, test_type, mode, configuration, packet_size, throughput_kpps, throughput_mbps)
    VALUES (1, 'ethernet', 'Routing', '25 ip filter rules', 512, 755.9, 3096.2)`);
  db.run(`INSERT INTO device_test_results
    (device_id, test_type, mode, configuration, packet_size, throughput_kpps, throughput_mbps)
    VALUES (1, 'ethernet', 'Routing', 'none (fast path)', 512, 2332.0, 9551.9)`);
  db.run(`INSERT INTO device_test_results
    (device_id, test_type, mode, configuration, packet_size, throughput_kpps, throughput_mbps)
    VALUES (1, 'ipsec', 'Single tunnel', 'AES-128-CBC + SHA1', 1400, 120.9, 1354.1)`);
  // RB5009UG+S+IN = id 9 (9th device inserted)
  db.run(`INSERT INTO device_test_results
    (device_id, test_type, mode, configuration, packet_size, throughput_kpps, throughput_mbps)
    VALUES (9, 'ethernet', 'Routing', 'none (fast path)', 1518, 1613.0, 19577.3)`);

  // Page 3: a "large" page with sections for TOC testing
  // Text is ~200 chars to keep fixture small, but we'll use max_length=50 to trigger truncation
  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (3, 'Bridging', 'Bridging and Switching', 'RouterOS > Bridging', 1, NULL,
     'https://help.mikrotik.com/docs/spaces/ROS/pages/3/Bridging',
     'Bridging overview text that is moderately long for testing purposes. It covers bridge setup and VLAN configuration and STP protocol details.',
     '/interface bridge add name=bridge1', NULL, NULL, NULL, 25, 1, 'test3.html')`);

  // Native Markdown bold around the match term itself — regression fixture for
  // the snippet-marker collision (issue #24): raw Docusaurus prose can already
  // contain **bold**, so the FTS excerpt marker must not reuse '**'.
  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (4, 'hAP-Series', 'hAP Series', 'RouterOS > Devices > hAP', 2, NULL,
     'https://manual.mikrotik.com/docs/devices/hap',
     'The **hAP** series is a popular home access point lineup with wireless and Ethernet ports.',
     '', NULL, NULL, NULL, 16, 0, 'test4.html')`);

  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (5, 'Sensitive-Parameters', 'Sensitive Parameters', 'RouterOS > Security', 1, NULL,
     'https://manual.mikrotik.com/docs/security/sensitive-parameters',
     'A WireGuard peer secret key is treated as a sensitive parameter.',
     '', NULL, NULL, NULL, 10, 0, 'test5.html')`);

  db.run(`INSERT INTO pages
    (id, slug, title, path, depth, parent_id, url, text, code, code_lang,
     author, last_updated, word_count, code_lines, html_file)
    VALUES
    (6, 'WireGuard', 'WireGuard', 'RouterOS > VPN > WireGuard', 2, NULL,
     'https://manual.mikrotik.com/docs/vpn/wireguard',
     'WireGuard interfaces provide a modern VPN tunnel.',
     '/interface wireguard add name=wg0', NULL, NULL, NULL, 8, 1, 'test6.html')`);

  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES
    (1, 3, 'Summary', 1, 'BridgingandSwitching-Summary',
     'Bridge summary text with basic overview.', '', 6, 0)`);

  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES
    (2, 3, 'Bridge Interface Setup', 1, 'BridgingandSwitching-BridgeInterfaceSetup',
     'Setup instructions for bridge interfaces.', '/interface bridge add name=bridge1', 6, 1)`);

  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES
    (4, 3, 'Port Configuration', 2, 'BridgingandSwitching-PortConfiguration',
     'Add ports to the bridge for switching.', '/interface bridge port add bridge=bridge1 interface=ether2', 7, 2)`);

  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES
    (5, 3, 'VLAN Setup', 2, 'BridgingandSwitching-VLANSetup',
     'Configure VLANs on the bridge.', '/interface bridge vlan add bridge=bridge1 vlan-ids=10', 5, 3)`);

  db.run(`INSERT INTO sections
    (id, page_id, heading, level, anchor_id, text, code, word_count, sort_order)
    VALUES
    (3, 3, 'Spanning Tree Protocol', 1, 'BridgingandSwitching-SpanningTreeProtocol',
     'STP protocol configuration and monitoring.', '', 5, 4)`);

  // Synthetic level-0 introductions precede headings without parenting them (#144).
  for (const [id, lead] of [[7, 'Intro.'], [8, 'Long introduction. '.repeat(80)]] as const) {
    db.run(`INSERT INTO pages (id, slug, title, path, depth, url, text, code, word_count, code_lines, html_file)
      VALUES (?, ?, ?, 'Docs > Lead fixture', 1, 'https://manual.mikrotik.com/docs/lead-fixture', ?, '', 200, 0, 'lead-fixture.md')`,
      [id, `lead-fixture-${id}`, `Lead fixture ${id}`, `${lead}\n${'Body. '.repeat(240)}`]);
    db.run(`INSERT INTO sections (page_id, heading, level, anchor_id, text, code, word_count, sort_order)
      VALUES (?, ?, 0, '_lead', ?, ':put "intro"', ?, 0),
             (?, 'Body', 1, 'body', ?, ':put "body"', 240, 1)`,
      [id, `Lead fixture ${id}`, lead, id === 7 ? 1 : 160, id, 'Body. '.repeat(240)]);
  }

  // Changelog fixtures
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.21', '2025-Oct-15 12:00', 'bgp', 0, 'fixed BGP output sometimes not being cleaned after session restart', 0)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.21', '2025-Oct-15 12:00', 'bridge', 0, 'fixed performance regression in complex setups with vlan-filtering', 1)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.22', '2026-Mar-09 10:38', 'certificate', 1, 'added support for multiple ACME certificates (services that use a previously generated certificate need to be reconfigured after the certificate expires)', 0)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.22', '2026-Mar-09 10:38', 'bgp', 0, 'added BGP unnumbered support', 1)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.22', '2026-Mar-09 10:38', 'bridge', 0, 'added local and static MAC synchronization for MLAG', 2)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.22', '2026-Mar-09 10:38', 'firewall', 0, 'improved firewall filter rule handling', 3)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.22.1', '2026-Apr-01 09:00', 'wifi', 0, 'fixed channel switching for MediaTek access points', 0)`);
  db.run(`INSERT INTO changelogs (version, released, category, is_breaking, description, sort_order)
    VALUES ('7.23.1', '2026-Apr-15 09:00', 'routing', 0, 'fixed route cache after upgrade', 0)`);

  // Video and transcript fixtures for searchVideos tests
  db.run(`INSERT INTO videos
    (id, video_id, title, description, channel, upload_date, duration_s, url, has_chapters)
    VALUES
    (1, 'abc123', 'RouterOS VLAN Tutorial', 'How to configure VLANs on MikroTik', 'MikroTik', '20240101', 600,
     'https://www.youtube.com/watch?v=abc123', 1)`);
  db.run(`INSERT INTO videos
    (id, video_id, title, description, channel, upload_date, duration_s, url, has_chapters)
    VALUES
    (2, 'def456', 'BGP Routing with RouterOS', 'Advanced BGP configuration', 'MikroTik', '20240201', 900,
     'https://www.youtube.com/watch?v=def456', 0)`);
  db.run(`INSERT INTO video_segments
    (id, video_id, chapter_title, start_s, end_s, transcript, sort_order)
    VALUES
    (1, 1, 'Introduction', 0, 120, 'Welcome to the VLAN tutorial. In this video we cover VLAN trunking on MikroTik bridge.', 0)`);
  db.run(`INSERT INTO video_segments
    (id, video_id, chapter_title, start_s, end_s, transcript, sort_order)
    VALUES
    (2, 1, 'Bridge VLAN configuration', 120, 600, 'To set up bridge VLAN filtering enable vlan-filtering on the bridge interface.', 1)`);
  db.run(`INSERT INTO video_segments
    (id, video_id, chapter_title, start_s, end_s, transcript, sort_order)
    VALUES
    (3, 2, NULL, 0, NULL, 'BGP peering and route reflection allow scalable routing in large networks.', 0)`);
  // Changelog-style video (issue #89): the word "changelog" and the version live only in
  // the TITLE; the narration never says either, so a transcript-only search buries it.
  db.run(`INSERT INTO videos
    (id, video_id, title, description, channel, upload_date, duration_s, url, has_chapters)
    VALUES
    (3, 'chg723', 'RouterOS 7.23 changelog - VRF offloading, DoH with HTTP/2, option82 changes and more', 'Release highlights walkthrough', 'MikroTik', '20240301', 500,
     'https://www.youtube.com/watch?v=chg723', 0)`);
  db.run(`INSERT INTO video_segments
    (id, video_id, chapter_title, start_s, end_s, transcript, sort_order)
    VALUES
    (4, 3, NULL, 0, NULL, 'In this release VRF offloading gets hardware support and DoH now runs over HTTP two.', 0)`);
  // Dedup regression pair (issue #89): both videos match "gigabit throughput tuning" only in
  // the transcript (never the title). video 4 has THREE matching segments; without per-video
  // dedup its segments consume the SQL limit and hide video 5.
  db.run(`INSERT INTO videos
    (id, video_id, title, description, channel, upload_date, duration_s, url, has_chapters)
    VALUES
    (4, 'perf-a', 'Lab Session A', 'Benchmarking notes', 'MikroTik', '20240401', 700,
     'https://www.youtube.com/watch?v=perf-a', 1)`);
  db.run(`INSERT INTO videos
    (id, video_id, title, description, channel, upload_date, duration_s, url, has_chapters)
    VALUES
    (5, 'perf-b', 'Lab Session B', 'Benchmarking notes', 'MikroTik', '20240402', 300,
     'https://www.youtube.com/watch?v=perf-b', 0)`);
  db.run(`INSERT INTO video_segments (id, video_id, chapter_title, start_s, end_s, transcript, sort_order) VALUES
    (5, 4, 'Part 1', 0, 100, 'We measure gigabit throughput tuning on the test bench.', 0),
    (6, 4, 'Part 2', 100, 200, 'More gigabit throughput tuning with different packet sizes.', 1),
    (7, 4, 'Part 3', 200, 300, 'Final gigabit throughput tuning results and analysis.', 2),
    (8, 5, NULL, 0, NULL, 'A quick look at gigabit throughput tuning for small setups.', 0)`);

  // Dude wiki page fixtures for searchDude tests
  db.run(`INSERT INTO dude_pages
    (id, slug, title, path, version, url, wayback_url, text, code, word_count)
    VALUES
    (1, 'Probes', 'Probes', 'The Dude > v6 > Probes', 'v6',
     'https://wiki.mikrotik.com/wiki/Manual:The_Dude_v6/Probes',
     'https://web.archive.org/web/2024/https://wiki.mikrotik.com/wiki/Manual:The_Dude_v6/Probes',
     'Probes are used to monitor specific services on devices. SNMP probes query MIB values. TCP probes check port availability. The Dude supports custom probe definitions with thresholds and alerts.',
     NULL, 30)`);
  db.run(`INSERT INTO dude_pages
    (id, slug, title, path, version, url, wayback_url, text, code, word_count)
    VALUES
    (2, 'Device_discovery', 'Device Discovery', 'The Dude > v6 > Device Discovery', 'v6',
     'https://wiki.mikrotik.com/wiki/Manual:The_Dude_v6/Device_discovery',
     'https://web.archive.org/web/2024/https://wiki.mikrotik.com/wiki/Manual:The_Dude_v6/Device_discovery',
     'Device discovery scans networks using SNMP, TCP, and ICMP. The Dude can automatically discover routers, switches, and other network devices on specified subnets.',
     '/dude discovery add address=10.0.0.0/24', 25)`);
  db.run(`INSERT INTO dude_pages
    (id, slug, title, path, version, url, wayback_url, text, code, word_count)
    VALUES
    (3, 'Notifications', 'Notifications', 'The Dude > v3 > Notifications', 'v3',
     'https://wiki.mikrotik.com/wiki/Manual:The_Dude/Notifications',
     'https://web.archive.org/web/2024/https://wiki.mikrotik.com/wiki/Manual:The_Dude/Notifications',
     'The Dude can send email and SMS notifications when device status changes. Configure SMTP settings for email alerts.',
     NULL, 20)`);
  db.run(`INSERT INTO dude_images (page_id, filename, alt_text, caption, local_path, original_url, sort_order)
    VALUES (1, 'Dude-probes-all.JPG', 'Probes list', 'All probes view', 'dude/images/Dude-probes-all.JPG',
     'https://wiki.mikrotik.com/wiki/File:Dude-probes-all.JPG', 0)`);
  db.run(`INSERT INTO dude_images (page_id, filename, alt_text, caption, local_path, original_url, sort_order)
    VALUES (1, 'Dude-probe-settings.JPG', 'Probe settings', 'Probe configuration dialog', 'dude/images/Dude-probe-settings.JPG',
     'https://wiki.mikrotik.com/wiki/File:Dude-probe-settings.JPG', 1)`);
  db.run(`INSERT INTO dude_images (page_id, filename, alt_text, caption, local_path, original_url, sort_order)
    VALUES (2, 'Dude-discovery.JPG', 'Discovery settings', NULL, 'dude/images/Dude-discovery.JPG',
     'https://wiki.mikrotik.com/wiki/File:Dude-discovery.JPG', 0)`);
});

// ---------------------------------------------------------------------------
// Pure function: extractTerms
// ---------------------------------------------------------------------------

describe("extractTerms", () => {
  test("lowercases and tokenises", () => {
    expect(extractTerms("DHCP Server")).toEqual(["dhcp", "server"]);
  });

  test("removes stop words", () => {
    // every word here is in the STOP_WORDS set
    expect(extractTerms("how and the with without")).toEqual([]);
  });

  test("drops switch as context for bridge VLAN filtering queries", () => {
    expect(extractTerms("bridge vlan filtering on a switch")).toEqual(["bridge", "vlan", "filtering"]);
  });

  test("drops the particle of the phrasal verb 'set up', keeps a standalone up", () => {
    expect(extractTerms("how do I set up a DHCP server")).toEqual(["set", "dhcp", "server"]);
    expect(extractTerms("interface up event")).toEqual(["interface", "up", "event"]);
    // Both contextual filters apply together.
    expect(extractTerms("how do I set up bridge vlan filtering on a switch")).toEqual(["set", "bridge", "vlan", "filtering"]);
    // Adjacency is judged before "switch" is dropped: here "up" does not follow "set".
    expect(extractTerms("set switch up bridge vlan filtering")).toEqual(["set", "up", "bridge", "vlan", "filtering"]);
    // The dropped particle frees its MAX_TERMS slot for a trailing term.
    expect(extractTerms("set up alpha beta gamma delta epsilon zeta dhcp")).toContain("dhcp");
  });

  test("filters terms shorter than 2 characters", () => {
    expect(extractTerms("a x y")).toEqual([]);
  });

  test("keeps 2-character terms", () => {
    expect(extractTerms("ip route")).toEqual(["ip", "route"]);
  });

  test("removes punctuation but preserves hyphens", () => {
    // Hyphens are preserved by the regex keep rule /[^\w\s-]/g
    const terms = extractTerms("lease-time (default: 10m)");
    expect(terms).toContain("lease-time");
    expect(terms).not.toContain("default:");
  });

  test("caps at MAX_TERMS (8)", () => {
    const input = "alpha bravo charlie delta echo foxtrot golf hotel india";
    expect(extractTerms(input).length).toBeLessThanOrEqual(8);
  });

  test("returns empty array for empty string", () => {
    expect(extractTerms("")).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Pure function: buildFtsQuery
// ---------------------------------------------------------------------------

describe("buildFtsQuery", () => {
  test("single term produces quoted token", () => {
    expect(buildFtsQuery(["dhcp"], "AND")).toBe('"dhcp"');
  });

  test("two unrelated terms joined with AND", () => {
    expect(buildFtsQuery(["bridge", "vlan"], "AND")).toBe('NEAR("bridge" "vlan", 5)');
  });

  test("two unrelated terms joined with OR", () => {
    // 'bridge' + 'vlan' IS a compound term → NEAR even in OR mode
    // Use non-compound pair to test plain OR join
    expect(buildFtsQuery(["lease", "expire"], "OR")).toBe('"lease" OR "expire"');
  });

  test("compound term becomes NEAR expression", () => {
    // "dhcp" + "server" is a registered compound pair
    const q = buildFtsQuery(["dhcp", "server"], "AND");
    expect(q).toBe('NEAR("dhcp" "server", 5)');
  });

  test("compound term plus extra term", () => {
    const q = buildFtsQuery(["firewall", "filter", "chain"], "AND");
    expect(q).toContain('NEAR("firewall" "filter", 5)');
    expect(q).toContain('"chain"');
  });

  test("empty terms array returns empty string", () => {
    expect(buildFtsQuery([], "AND")).toBe("");
  });
});

// ---------------------------------------------------------------------------
// DB integration: searchPages
// ---------------------------------------------------------------------------

describe("searchPages", () => {
  test("returns empty for all-stop-word query", () => {
    const res = searchPages("how the what");
    expect(res.results).toHaveLength(0);
    expect(res.ftsQuery).toBe("");
  });

  test("finds DHCP page", () => {
    const res = searchPages("dhcp lease");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].title).toBe("DHCP Server");
  });

  test("finds firewall page", () => {
    const res = searchPages("firewall filter packet");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].title).toBe("Firewall Filter");
  });

  test("fallback OR mode when AND returns no results", () => {
    // "dhcp" is in page 1, "firewall" in page 2 — AND should fail, OR should return both
    const res = searchPages("dhcp firewall");
    expect(res.fallbackMode).toBe("or");
    expect(res.results.map((result) => result.title)).toEqual(
      expect.arrayContaining(["DHCP Server", "Firewall Filter"]),
    );
  });

  test("backfills a partially filled AND result from OR matches without duplicates", () => {
    const res = searchPages("wireguard peer secret key", 5);
    const ids = res.results.map((result) => result.id);

    expect(res.fallbackMode).toBe("or");
    expect(res.results[0].title).toBe("Sensitive Parameters");
    expect(res.results.some((result) => result.title === "WireGuard")).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(res.results.length).toBeLessThanOrEqual(5);
  });

  test("respects limit parameter", () => {
    const res = searchPages("server filter", 1);
    expect(res.results.length).toBeLessThanOrEqual(1);
  });

  test("returns ftsQuery in response", () => {
    const res = searchPages("dhcp server");
    expect(res.ftsQuery).toBeTruthy();
    expect(res.query).toBe("dhcp server");
  });

  test("returns best_section for pages with matching sections", () => {
    // Page 3 (Bridging and Switching) has sections including "VLAN Setup" with VLAN content
    const res = searchPages("bridge vlan");
    const bridging = res.results.find((r) => r.id === 3);
    expect(bridging).toBeDefined();
    expect(bridging?.best_section).toBeDefined();
    expect(bridging?.best_section?.heading).toBe("VLAN Setup");
    expect(bridging?.best_section?.anchor_id).toBe("BridgingandSwitching-VLANSetup");
    expect(bridging?.best_section?.url).toContain("#BridgingandSwitching-VLANSetup");
  });

  test("omits best_section for pages without sections", () => {
    // Page 1 (DHCP Server) has no sections
    const res = searchPages("dhcp lease");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].best_section).toBeUndefined();
  });

  test("excerpt uses sentinel markers, not collided '**', when the match term is already Markdown-bold (issue #24)", () => {
    // Page 4's text is 'The **hAP** series is a popular home access point...' —
    // native Markdown bold already wraps the match term. Before the fix, snippet()
    // wrapped it in the same '**' marker, producing '****hAP****'.
    const res = searchPages("hAP");
    const hapPage = res.results.find((r) => r.id === 4);
    expect(hapPage).toBeDefined();
    expect(hapPage?.excerpt).not.toContain("****");
    expect(hapPage?.excerpt).toContain(EXCERPT_MARK_START);
    expect(hapPage?.excerpt).toContain(EXCERPT_MARK_END);
  });
});

// ---------------------------------------------------------------------------
// DB integration: getPage
// ---------------------------------------------------------------------------

describe("getPage", () => {
  test("returns null for unknown numeric ID", () => {
    expect(getPage(9999)).toBeNull();
  });

  test("returns null for unknown title", () => {
    expect(getPage("Nonexistent Page")).toBeNull();
  });

  test("fetches page by numeric ID", () => {
    const page = getPage(1);
    expect(page).not.toBeNull();
    expect(page?.title).toBe("DHCP Server");
  });

  test("fetches page by string-encoded ID", () => {
    const page = getPage("1");
    expect(page?.title).toBe("DHCP Server");
  });

  test("fetches page by title (case-insensitive)", () => {
    const page = getPage("dhcp server");
    expect(page?.title).toBe("DHCP Server");
  });

  test("includes callouts", () => {
    const page = getPage(1);
    expect(page?.callouts).toHaveLength(1);
    expect(page?.callouts[0].type).toBe("Note");
    expect(page?.callouts[0].content).toContain("DHCP lease time");
  });

  test("page with no callouts returns empty callouts array", () => {
    // page 2 has a callout too in our fixture; add a page with none by checking page 2
    const page = getPage(2);
    // page 2 has one callout in fixtures
    expect(Array.isArray(page?.callouts)).toBe(true);
  });

  test("includes code_lines in response", () => {
    const page = getPage(1);
    expect(page?.code_lines).toBe(1);
  });

  test("truncates large pages with max_length", () => {
    const full = getPage(1);
    expect(full).not.toBeNull();
    if (!full) return;
    const fullLen = full.text.length + full.code.length;
    // Request truncation well below actual page size
    const truncated = getPage(1, 50);
    expect(truncated).not.toBeNull();
    if (!truncated) return;
    expect(truncated.truncated).toBeDefined();
    expect(truncated.text.length + truncated.code.length).toBeLessThan(fullLen + 100); // allow for truncation message
    expect(truncated.truncated?.text_total).toBe(full.text.length);
  });

  test("no truncation when page fits within max_length", () => {
    const page = getPage(1, 999999);
    expect(page).not.toBeNull();
    expect(page?.truncated).toBeUndefined();
  });

  test("returns TOC when page would be truncated and has sections", () => {
    // Page 3 has sections + its text is ~135 chars. max_length=50 triggers truncation.
    const result = getPage(3, 50);
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.sections).toBeDefined();
    expect(result.sections?.length).toBe(5);
    expect(result.sections?.[0].heading).toBe("Summary");
    expect(result.sections?.[0].anchor_id).toBe("BridgingandSwitching-Summary");
    expect(result.sections?.[0].char_count).toBeGreaterThan(0);
    expect(result.sections?.[0].url).toContain("#BridgingandSwitching-Summary");
    expect(result.text).toBe("");
    expect(result.note).toContain("table of contents");
    expect(result.truncated).toBeDefined();
  });

  test("truncates normally when page has no sections", () => {
    // Page 1 has no sections — should truncate the old way
    const result = getPage(1, 50);
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.sections).toBeUndefined();
    expect(result.truncated).toBeDefined();
    expect(result.text.length).toBeGreaterThan(0);
  });

  test("returns specific section by heading text", () => {
    const result = getPage(3, undefined, "Summary");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.section).toBeDefined();
    expect(result.section?.heading).toBe("Summary");
    expect(result.text).toContain("Bridge summary");
    expect(result.url).toContain("#BridgingandSwitching-Summary");
  });

  test("returns specific section by anchor_id", () => {
    const result = getPage(3, undefined, "BridgingandSwitching-BridgeInterfaceSetup");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.section?.heading).toBe("Bridge Interface Setup");
    expect(result.text).toContain("Setup instructions");
    expect(result.code).toContain("bridge add");
  });

  test("parent section includes descendant content", () => {
    // "Bridge Interface Setup" (level 1) has two level-2 children: Port Configuration, VLAN Setup
    const result = getPage(3, undefined, "Bridge Interface Setup");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.section?.heading).toBe("Bridge Interface Setup");
    // Should include own content
    expect(result.text).toContain("Setup instructions");
    // Should include child section content
    expect(result.text).toContain("Port Configuration");
    expect(result.text).toContain("Add ports to the bridge");
    expect(result.text).toContain("VLAN Setup");
    expect(result.text).toContain("Configure VLANs");
    // Should include child code
    expect(result.code).toContain("bridge port add");
    expect(result.code).toContain("bridge vlan add");
    // word_count sums parent + children
    expect(result.word_count).toBe(6 + 7 + 5);
  });

  test("synthetic lead returns only its own text/code by anchor or heading (#144)", () => {
    const toc = getPage(7, 100);
    expect(toc?.sections?.[0]).toMatchObject({ anchor_id: "_lead", level: 0, char_count: 18 });
    for (const section of ["_lead", "lead fixture 7"]) {
      const result = getPage(7, 100, section);
      expect(result).toMatchObject({ text: "Intro.", code: ':put "intro"', word_count: 1, code_lines: 1 });
      expect(result?.section).toEqual({ heading: "Lead fixture 7", level: 0, anchor_id: "_lead" });
      expect(result?.sections).toBeUndefined();
      expect((result?.text.length ?? 0) + (result?.code.length ?? 0)).toBe(toc?.sections?.[0].char_count ?? 0);
    }
    expect(getPage(7, undefined, "_lead")?.text).toBe("Intro.");
  });

  test("oversized synthetic lead truncates its own content instead of returning a sub-TOC", () => {
    const result = getPage(8, 100, "_lead");
    expect(result?.section?.anchor_id).toBe("_lead");
    expect(result?.text).toContain("Long introduction.");
    expect(result?.text).toContain("truncated");
    expect(result?.text).not.toContain("Body.");
    expect(result?.code).toBe(':put "intro"');
    expect(result?.word_count).toBe(160);
    expect(result?.sections).toBeUndefined();
  });

  test("ordinary parent exceeding the budget still returns descendants in a sub-TOC", () => {
    const result = getPage(3, 100, "Bridge Interface Setup");
    expect(result?.text).toBe("");
    expect(result?.code).toBe("");
    expect(result?.sections?.map((entry) => entry.heading)).toEqual([
      "Bridge Interface Setup", "Port Configuration", "VLAN Setup",
    ]);
    expect(result?.word_count).toBe(6 + 7 + 5);
    expect(result?.note).toContain("sub-sections");
  });

  test("leaf section does not include sibling content", () => {
    // "Port Configuration" (level 2) should NOT include VLAN Setup content
    const result = getPage(3, undefined, "Port Configuration");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.section?.heading).toBe("Port Configuration");
    expect(result.text).toContain("Add ports to the bridge");
    expect(result.text).not.toContain("Configure VLANs");
  });

  test("last top-level section has no descendants", () => {
    const result = getPage(3, undefined, "Spanning Tree Protocol");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.section?.heading).toBe("Spanning Tree Protocol");
    expect(result.text).toBe("STP protocol configuration and monitoring.");
    // No child content contamination
    expect(result.text).not.toContain("Port Configuration");
  });

  test("returns section by heading case-insensitive", () => {
    const result = getPage(3, undefined, "summary");
    expect(result).not.toBeNull();
    expect(result?.section?.heading).toBe("Summary");
  });

  test("returns TOC when section not found on page with sections", () => {
    const result = getPage(3, undefined, "Nonexistent Section");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.sections).toBeDefined();
    expect(result.sections?.length).toBe(5);
    expect(result.note).toContain("not found");
    expect(result.text).toBe("");
  });

  test("returns full page with note when section not found on page without sections", () => {
    const result = getPage(1, undefined, "Nonexistent Section");
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.note).toContain("no sections");
    expect(result.text.length).toBeGreaterThan(0);
    expect(result.sections).toBeUndefined();
  });

  test("section response includes callouts", () => {
    const result = getPage(3, undefined, "Summary");
    expect(result).not.toBeNull();
    expect(Array.isArray(result?.callouts)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// DB integration: lookupProperty
// ---------------------------------------------------------------------------

describe("lookupProperty", () => {
  test("finds property by exact name", () => {
    const rows = lookupProperty("lease-time");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].name).toBe("lease-time");
    expect(rows[0].page_title).toBe("DHCP Server");
    expect(rows[0].confidence).toBe("medium");
  });

  test("case-insensitive name lookup", () => {
    const rows = lookupProperty("LEASE-TIME");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.confidence === "medium")).toBe(true);
  });

  test("returns empty for unknown property", () => {
    expect(lookupProperty("nonexistent-prop")).toHaveLength(0);
  });

  test("same-named properties on one page are distinguishable by section_anchor, not section (issue #90)", () => {
    const rows = lookupProperty("profile-name");
    // Both survive. Pre-#90 the UNIQUE constraint meant only the first was ever stored.
    expect(rows.length).toBe(2);
    // `section` is heading text and is identical — useless for telling them apart.
    expect(rows.map((r) => r.section)).toEqual(["Properties", "Properties"]);
    // The anchor is what disambiguates, and it round-trips into getPage(section=…).
    expect(rows.map((r) => r.section_anchor).sort()).toEqual(["properties", "properties-1"]);
    expect(rows.map((r) => r.description).sort()).toEqual(["Name used for authentication", "PPP profile name"]);
  });

  test("section_anchor feeds getPage's section argument, resolving to the documenting fragment", () => {
    const row = lookupProperty("profile-name").find((r) => r.description === "Name used for authentication");
    expect(row?.section_anchor).toBe("properties-1");
    const page = getPage(row?.page_id as number, undefined, row?.section_anchor as string);
    expect(page).not.toBeNull();
    expect(page?.section?.anchor_id).toBe("properties-1");
    expect(page?.text).toContain("User properties.");
  });

  test("two properties sharing name AND section_id both persist — rules out UNIQUE(page_id, name, section_id) (issue #90)", () => {
    // The ppp-aaa test above only covers repeated heading TEXT across distinct anchors, which a
    // section_id-keyed constraint would survive. This is the case that does not: dot1x documents
    // `interface` twice inside one section. Both rows must be stored and returned.
    const rows = lookupProperty("iface");
    expect(rows.length).toBe(2);
    // Same section — so the anchor cannot disambiguate these two, and nothing should try to.
    expect(new Set(rows.map((r) => r.section_anchor))).toEqual(new Set(["properties"]));
    expect(rows.map((r) => r.description).sort()).toEqual([
      "Name of the interface or interface list the server will run on.",
      "Name of the interface.",
    ]);
  });

  test("section_anchor is null for a property with no section context, not omitted", () => {
    // lease-time's fixture row has section_id NULL — the honest answer when a property sits
    // above any heading. The key must still be present so consumers can branch on it.
    const row = lookupProperty("lease-time")[0];
    expect(row).toHaveProperty("section_anchor");
    expect(row.section_anchor).toBeNull();
  });

  test("filters by command path", () => {
    const rows = lookupProperty("lease-time", "/ip/dhcp-server");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].name).toBe("lease-time");
    // Page-aligned only: page 1 is the page `/ip/dhcp-server` links to, but this row sits above
    // any heading (section_id NULL) so nothing ties it to that menu specifically. Pre-B-0024
    // this shipped as `high` purely because the scoped branch ran.
    expect(rows[0].confidence).toBe("medium");
  });

  test("marks global fallback low when command path has no linked page", () => {
    const rows = lookupProperty("lease-time", "/ip/unlinked");
    // /ip/unlinked has no page_id → falls through to global search
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.confidence === "low")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// DB integration: lookupProperty CLI-Reference fallback (#169)
// ---------------------------------------------------------------------------

// MikroTik moved many property tables out of manual pages into /docs/cli-reference/, so the
// fallback must answer from cliref_fields when the manual has nothing menu-aligned. Inserted and
// removed here so the other suites keep a cliref-free fixture.
describe("lookupProperty — CLI-Reference fallback (#169)", () => {
  const CR = 16900;
  const entries: Array<[number, string, string]> = [
    [CR, "system/note", "Settings Directory"],
    [CR + 1, "ip/unlinked", "Directory"],
    [CR + 2, "ip/dhcp-server", "Directory"],
    [CR + 3, "tool/fetch", "Command"],
    [CR + 4, "ping", "Command"],
    [CR + 5, "tool", "Directory"],
    [CR + 6, "ip/firewall/filter", "Directory"],
    [CR + 7, "interface/bridge/port", "Directory"],
    [CR + 8, "system/note/display", "Directory"],
  ];
  const fields: Array<[number, number, string, string, string]> = [
    [CR, CR, "show-at-login", "bool", "Show the note after login."],
    [CR + 1, CR, "note", "string\n  (0..4096)\n", "Note text."],
    [CR + 2, CR + 1, "lease-time", "time", "Overlay lease time."],
    [CR + 3, CR + 2, "lease-time", "time", "Overlay DHCP lease time."],
    [CR + 4, CR + 3, "fetch-target", "string", "Where fetch writes."],
    [CR + 5, CR, "last-shown", "time", "When the note was last shown."],
    [CR + 6, CR + 4, "ping-target", "string", "Host to ping."],
    [CR + 7, CR + 5, "fetch-mode", "enum", "Tool-wide status."],
    [CR + 8, CR + 3, "fetch-mode", "enum", "How fetch transfers."],
    [CR + 9, CR + 6, "chain", "enum", ""],
    [CR + 10, CR + 7, "pvid", "num", "Overlay port VLAN ID."],
    [CR + 11, CR, "note-color", "enum", "  \n"],
    [CR + 12, CR + 6, "chain", "enum", "Read-only described chain."],
    [CR + 13, CR + 1, "ws-arg", "num", "\t\n"],
    [CR + 14, CR + 1, "ws-arg", "num", "Described ws-arg."],
    [CR + 15, CR + 3, "action", "string", "Fetch's own action."],
    [CR + 16, CR + 8, "color", "enum", "Display color of the note."],
    [CR + 17, CR, "display.size", "num", "Directly listed dotted name."],
    [CR + 18, CR + 8, "size", "num", "Nested size."],
  ];

  beforeAll(() => {
    // `/tool fetch` only splits into path + verb when the command tree knows `fetch` is a cmd.
    // `/tool` and `/system/note/look` link to the Firewall Filter page, so manual rows there are
    // page-aligned `medium` for those menus.
    db.run(`INSERT INTO properties (id, page_id, name, type, default_val, description, section, sort_order)
      VALUES (${CR}, 2, 'shade', 'string', '', 'Manual-only nested shade.', NULL, 99)`);
    db.run(`INSERT INTO commands (id, path, name, type, parent_path, page_id, description, ros_version)
      VALUES (${CR}, '/tool', 'tool', 'dir', NULL, 2, 'Tools', '7.22'),
             (${CR + 3}, '/system/note/look', 'look', 'dir', '/system/note', 2, 'Look', '7.22'),
             (${CR + 1}, '/tool/fetch', 'fetch', 'cmd', '/tool', NULL, 'Fetch', '7.22'),
             (${CR + 2}, '/ping', 'ping', 'cmd', '/', NULL, 'Ping', '7.22')`);
    // Two trees (#188): every fixture page lives in the default 7.26 tree, and a 7.24 copy of
    // system/note carries an older show-at-login that no lookup may return.
    db.run(`INSERT INTO cliref_trees (manual_version, base_url, is_default, fetched_at, retained, llms_txt, llms_sha256, landing_markdown, landing_sha256)
      VALUES ('7.26', 'https://manual.mikrotik.com/docs/', 1, 'x', 0, '', '', '', ''),
             ('7.24', 'https://manual.mikrotik.com/docs/7.24/', 0, 'x', 0, '', '', '', '')`);
    db.run(`INSERT INTO cliref_pages (id,manual_version,slug,url,toc_name,toc_group,source_title,source_markdown,source_sha256,source_order)
      VALUES (${CR + 50}, '7.24', 'system/note', 'https://manual.mikrotik.com/docs/7.24/cli-reference/system/note', 'system/note', '', '', '', '', 0)`);
    db.run(`INSERT INTO cliref_entries (id,page_id,source_heading,source_path,source_type,heading_level,description_markdown,source_order,source_line,source_end_line)
      VALUES (${CR + 50}, ${CR + 50}, 'system/note', 'system/note', 'Settings Directory', 1, '', 0, 1, 1)`);
    db.run(`INSERT INTO cliref_fields (id,entry_id,field_kind,name,raw_type,mandatory,unsettable,description_markdown,source_order,source_line)
      VALUES (${CR + 50}, ${CR + 50}, 'Argument', 'show-at-login', 'bool', 0, 0, 'Older 7.24 wording.', 0, 1)`);
    for (const [id, path, type] of entries) {
      db.run(
        `INSERT INTO cliref_pages (id,manual_version,slug,url,toc_name,toc_group,source_title,source_markdown,source_sha256,source_order)
         VALUES (?,'7.26',?,?,?,'','', '', '', ?)`,
        [id, path, `https://manual.mikrotik.com/docs/cli-reference/${path}`, path, id],
      );
      db.run(
        `INSERT INTO cliref_entries (id,page_id,source_heading,source_path,source_type,heading_level,description_markdown,source_order,source_line,source_end_line)
         VALUES (?,?,?,?,?,1,'',0,1,1)`,
        [id, id, path, path, type],
      );
    }
    for (const [id, entry, name, rawType, description] of fields) {
      db.run(
        `INSERT INTO cliref_fields (id,entry_id,field_kind,name,raw_type,mandatory,unsettable,description_markdown,source_order,source_line)
         VALUES (?,?,?,?,?,0,0,?,?,1)`,
        [id, entry, [CR + 5, CR + 7, CR + 12].includes(id) ? "Read-only Argument" : "Argument", name, rawType, description, id],
      );
    }
  });

  afterAll(() => {
    db.run(`DELETE FROM cliref_fields WHERE id BETWEEN ${CR} AND ${CR + 99}`);
    db.run(`DELETE FROM cliref_entries WHERE id BETWEEN ${CR} AND ${CR + 99}`);
    db.run(`DELETE FROM cliref_pages WHERE id BETWEEN ${CR} AND ${CR + 99}`);
    db.run("DELETE FROM cliref_trees WHERE manual_version IN ('7.24', '7.26')");
    db.run(`DELETE FROM commands WHERE id IN (${CR}, ${CR + 1}, ${CR + 2}, ${CR + 3})`);
    db.run(`DELETE FROM properties WHERE id = ${CR}`);
  });

  test("unscoped: a name the manual lacks comes back from the overlay at medium, with no page to open", () => {
    expect(lookupProperty("show-at-login")).toEqual([{
      name: "show-at-login",
      type: "bool",
      default_val: null,
      description: "Show the note after login.",
      section: "Argument",
      section_anchor: null,
      page_title: "CLI Reference: /system/note",
      page_url: "https://manual.mikrotik.com/docs/cli-reference/system/note",
      page_id: null,
      confidence: "medium",
      source: "cli-reference",
    }]);
  });

  test("raw_type whitespace is collapsed for display", () => {
    expect(lookupProperty("note", "/system/note")[0].type).toBe("string (0..4096)");
  });

  test("unscoped: a name the manual documents stays manual-only", () => {
    const rows = lookupProperty("lease-time");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.source === "manual")).toBe(true);
  });

  test("scoped: the exact-menu overlay row leads at high, ahead of low manual rows", () => {
    const rows = lookupProperty("lease-time", "/ip/unlinked");
    expect(rows[0]).toMatchObject({
      source: "cli-reference", confidence: "high", description: "Overlay lease time.", page_id: null,
    });
    expect(rows.slice(1).every((row) => row.source === "manual" && row.confidence === "low")).toBe(true);
  });

  test("scoped: a described overlay row beats a medium manual row, which follows as a candidate (B-0025)", () => {
    const rows = lookupProperty("lease-time", "/ip/dhcp-server");
    expect(rows[0]).toMatchObject({ source: "cli-reference", confidence: "high", description: "Overlay DHCP lease time." });
    expect(rows[1]).toMatchObject({ source: "manual", confidence: "medium", page_title: "DHCP Server" });
  });

  test("scoped: a high manual row still wins over a described overlay row", () => {
    const rows = lookupProperty("pvid", "/interface/bridge/port");
    expect(rows[0]).toMatchObject({ source: "manual", confidence: "high" });
    expect(rows.some((row) => row.source === "cli-reference")).toBe(false);
  });

  test("scoped: a described read-only sibling does not carry a blank settable row past a medium manual row", () => {
    const rows = lookupProperty("chain", "/ip/firewall/filter");
    expect(rows[0]).toMatchObject({ source: "manual", confidence: "medium" });
  });

  test("scoped: whitespace-only overlay descriptions sort as blank, as JavaScript trims them", () => {
    expect(lookupProperty("ws-arg", "/ip/unlinked")[0].description).toBe("Described ws-arg.");
  });

  test("scoped: a blank overlay row never displaces a medium manual description", () => {
    const rows = lookupProperty("chain", "/ip/firewall/filter");
    expect(rows[0]).toMatchObject({ source: "manual", confidence: "medium", page_title: "Firewall Filter" });
    expect(rows.some((row) => row.source === "cli-reference")).toBe(false);
  });

  test("scoped: the overlay matches the exact menu only", () => {
    expect(lookupProperty("show-at-login", "/system/identity")).toEqual([]);
    expect(lookupProperty("show-at-login", "/system")).toEqual([]);
  });

  test("explainCommand annotates an overlay-only argument instead of warning unknown-arg", () => {
    const result = explainCommand("/system/note set show-at-login=yes");
    expect(result.args[0].property).toMatchObject({
      name: "show-at-login", source: "cli-reference", confidence: "high", page_id: null,
    });
    expect(result.warnings.filter((w) => w.kind === "unknown-arg")).toEqual([]);
  });

  test("explainCommand flags a blank overlay match as no-description but keeps the annotation", () => {
    const result = explainCommand("/system/note set note-color=red");
    expect(result.args[0].property).toMatchObject({ name: "note-color", source: "cli-reference", type: "enum" });
    expect(result.warnings).toEqual([{
      kind: "no-description",
      arg: "note-color",
      message: '"note-color" is listed as an argument of /system/note in MikroTik\'s CLI Reference (type: enum), so it exists at this menu. MikroTik has not published a description for it, and no menu-aligned manual page describes it. This is missing documentation, not a sign that the argument is invalid.',
      suggestion: "Use routeros_search or routeros_get_page for surrounding documentation if you need its meaning.",
    }]);
  });

  test("explainCommand raises no no-description warning when the overlay row is described", () => {
    const result = explainCommand("/system/note set show-at-login=yes");
    expect(result.warnings.filter((w) => w.kind === "no-description")).toEqual([]);
  });

  test("explainCommand does not accept a read-only field as a settable argument", () => {
    expect(lookupProperty("last-shown", "/system/note")[0]).toMatchObject({
      source: "cli-reference", section: "Read-only Argument",
    });
    const result = explainCommand("/system/note set last-shown=1d");
    expect(result.args[0].property).toBeUndefined();
    expect(result.warnings).toContainEqual(expect.objectContaining({
      kind: "unknown-arg",
      arg: "last-shown",
      message: "The CLI Reference documents \"last-shown\" for /system/note only as a read-only field, not as a settable argument.",
    }));
  });

  test("explainCommand reaches a root command's own entry (`/` + verb)", () => {
    const result = explainCommand("/ping ping-target=192.0.2.1");
    expect(result.canonical).toMatchObject({ path: "/", verb: "ping" });
    expect(result.args[0].property).toMatchObject({ name: "ping-target", page_title: "CLI Reference: /ping" });
  });

  test("explainCommand prefers a settable path/verb entry over a read-only menu field", () => {
    expect(lookupProperty("fetch-mode", "/tool")[0]).toMatchObject({ section: "Read-only Argument" });
    const result = explainCommand("/tool fetch fetch-mode=x");
    expect(result.args[0].property).toMatchObject({ description: "How fetch transfers.", page_title: "CLI Reference: /tool/fetch" });
    expect(result.warnings.filter((w) => w.kind === "unknown-arg")).toEqual([]);
  });

  test("explainCommand: a described path/verb entry beats a medium manual menu match", () => {
    expect(lookupProperty("action", "/tool")[0]).toMatchObject({ source: "manual", confidence: "medium" });
    const result = explainCommand("/tool fetch action=x");
    expect(result.args[0].property).toMatchObject({ source: "cli-reference", description: "Fetch's own action." });
  });

  test("a dotted name is retried as its last segment under the sub-menu it names", () => {
    expect(lookupProperty("display.color", "/system/note")[0]).toMatchObject({
      name: "color", source: "cli-reference", confidence: "high", page_title: "CLI Reference: /system/note/display",
    });
    const result = explainCommand("/system/note set display.color=red");
    expect(result.args[0].property).toMatchObject({ name: "color", description: "Display color of the note." });
    expect(result.warnings).toEqual([]);
  });

  test("a dotted name maps to a manual-only nested row too (the configuration.manager shape)", () => {
    const result = explainCommand("/system/note set look.shade=dark");
    expect(result.args[0].property).toMatchObject({
      name: "shade", source: "manual", confidence: "medium", description: "Manual-only nested shade.",
    });
    expect(result.warnings).toEqual([]);
  });

  test("a dotted name answered at its own menu is not remapped", () => {
    expect(lookupProperty("display.size", "/system/note")[0]).toMatchObject({ description: "Directly listed dotted name." });
  });

  test("a dotted name with no answer anywhere stays unknown-arg", () => {
    const result = explainCommand("/system/note set display.nothing=1");
    expect(result.args[0].property).toBeUndefined();
    expect(result.warnings.map((w) => w.kind)).toEqual(["unknown-arg"]);
  });

  test("explainCommand reaches a command's own entry at path/verb", () => {
    const result = explainCommand("/tool fetch fetch-target=x");
    expect(result.canonical).toMatchObject({ path: "/tool", verb: "fetch" });
    expect(result.args[0].property).toMatchObject({
      name: "fetch-target", source: "cli-reference", page_title: "CLI Reference: /tool/fetch",
    });
  });
});

// ---------------------------------------------------------------------------
// DB integration: lookupProperty confidence tiers (B-0024 step 4)
// ---------------------------------------------------------------------------

describe("lookupProperty confidence", () => {
  const tiers = (name: string, path?: string) =>
    lookupProperty(name, path).map((r) => [r.confidence, r.section] as const);

  test("grades an unlinked menu from the section, and orders best tier first (#131)", () => {
    // `/interface/bridge/port` has no linked page, so every row here comes from the global
    // fallback — which used to label all of them `low` in page-title order, putting the Apps
    // row first. The tier now comes from what each section says.
    expect(tiers("pvid", "/interface/bridge/port")).toEqual([
      ["high", "Bridge Port Settings"], // section names the menu exactly
      ["medium", "App Bridge Settings"], // names the parent menu
      ["medium", "Bridge Interface Setup"], // names the parent menu
      ["low", "Properties"], // names no menu at all
    ]);
  });

  test("a linked page is graded per-section, not wholesale", () => {
    // `/interface/bridge` links to page 92, and both of that page's rows were `high` pre-B-0024.
    // Only the section naming that exact menu still is — and the linked page takes the tie
    // against page 93's equally-`high` section despite sorting later by title.
    expect(tiers("pvid", "/interface/bridge")).toEqual([
      ["high", "Bridge Interface Setup"], // page 92 — linked
      ["high", "App Bridge Settings"], // page 93 — same tier, off-page
      ["medium", "Bridge Port Settings"], // names a descendant menu
    ]);
  });

  test("a menu that rejects the name demotes an otherwise exact section", () => {
    // `frob`'s section names /interface/bridge/port exactly, but the command tree only has it
    // under /ip/dhcp-server. Field existence may demote; it never promotes.
    expect(tiers("frob", "/interface/bridge/port")).toEqual([["medium", "Bridge Port Settings"]]);
  });

  test("a cited menu loses to the one the section actually documents", () => {
    // Section 95 names both menus; only /interface/bridge/vlan accepts its properties, so a
    // lookup scoped to the port menu gets `medium`, not the `high` a bare name-match would give.
    expect(tiers("vlan-ids", "/interface/bridge/port")).toEqual([["medium", "Bridge VLAN Table"]]);
    expect(tiers("vlan-ids", "/interface/bridge/vlan")).toEqual([["high", "Bridge VLAN Table"]]);
  });

  test("a mislinked page cannot suppress the section that names the menu", () => {
    // /interface/bridge/host is linked to page 93, which documents its own `vid`. Scoping the
    // candidate set to the link would return only that row — the correct "Static Entries"
    // section, which names the menu outright, would never be graded. This is the #131 mislink
    // failure mode the tier exists to survive, so the candidate set must span pages.
    expect(tiers("vid", "/interface/bridge/host")).toEqual([
      ["high", "Static Entries"], // page 92 — not the linked page
      ["medium", "Properties"], // page 93 — linked, but says nothing about the menu
    ]);
  });

  test("off-page rows must earn their place once the link contributes", () => {
    // `pvid`'s Apps row carries no path evidence. It survives here only because
    // /interface/bridge/port has no linked page at all, so the global match is the whole answer.
    expect(tiers("pvid", "/interface/bridge/port").map(([c]) => c)).toContain("low");
    // With a contributing link, unaligned off-page rows are dropped rather than padding the tail.
    expect(tiers("pvid", "/interface/bridge").map(([, s]) => s)).not.toContain("Properties");
  });

  test("explainCommand picks the linked page's row when two pages tie on tier", () => {
    // The regression this guards: grading is menu-level, so a name can be `high` on several
    // pages. explainCommand takes row [0], so a title-ordered tie made it describe
    // `/interface/ethernet name=ether2` as "Name of the bonding interface" on the release DB.
    const result = explainCommand("/interface/bridge set pvid=10", "7.22");
    expect(result.args[0].property?.confidence).toBe("high");
    expect(result.args[0].property?.description).toBe("Bridge-level PVID.");
    expect(result.args[0].property?.page_title).toBe("Bridging and Switching");
  });

  test("an unscoped lookup stays medium — there is no menu to align to", () => {
    expect(lookupProperty("pvid").every((r) => r.confidence === "medium")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// DB integration: explainCommand
// ---------------------------------------------------------------------------

describe("explainCommand", () => {
  test("omits unrelated low-confidence prose for a known argument without changing lookup (#147)", () => {
    const candidates = lookupProperty("action", "/ip/firewall/nat");
    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({ confidence: "low", page_title: "Firewall Filter" });
    expect(browseCommands("/ip/firewall/nat/add").map((arg) => arg.name)).toContain("action");

    const result = explainCommand("/ip/firewall/nat add action=masquerade");
    expect(result.canonical).toMatchObject({ path: "/ip/firewall/nat", verb: "add", confidence: "high" });
    expect(result.args).toEqual([{ raw: "action=masquerade", name: "action", value: "masquerade" }]);
    expect(result.warnings).toEqual([{
      kind: "unknown-arg", arg: "action",
      message: '"action" was not found for /ip/firewall/nat: rosetta matched no argument in MikroTik\'s CLI Reference and no menu-aligned manual property. This is a gap in what rosetta could match, not proof that the argument is invalid.',
      suggestion: 'Use routeros_command_tree path="/ip/firewall/nat" or routeros_get_page for the linked documentation to confirm available arguments.',
    }]);
    expect(lookupProperty("action", "/ip/firewall/nat")).toEqual(candidates);
  });

  test("preserves high-confidence property annotations and excludes lower-ranked candidates", () => {
    const result = explainCommand("/interface/bridge/port add pvid=10");
    expect(result.args[0].property).toMatchObject({
      name: "pvid", description: "Port VLAN ID.", page_title: "Bridging and Switching", confidence: "high",
    });
    expect(result.warnings).toEqual([]);
  });

  test("returns canonical command, known arg property, pages, changelog hits, and version check", () => {
    const result = explainCommand("/ip firewall filter add chain=forward action=drop", "7.22");

    expect(result.command).toBe("/ip firewall filter add chain=forward action=drop");
    expect(result.canonical).toEqual({
      path: "/ip/firewall/filter",
      verb: "add",
      args: ["chain=forward", "action=drop"],
      confidence: "high",
    });
    expect(result.confidence).toBe("high");
    expect(result.args.map((arg) => arg.name)).toEqual(["chain", "action"]);
    expect(result.args[0].property?.name).toBe("chain");
    // The canonicalizer is `high` on the command, but the *property* row is page-aligned only:
    // it sits above any heading, so nothing ties it to /ip/firewall/filter specifically. These
    // two confidences answer different questions and are allowed to disagree (B-0024 step 4).
    expect(result.args[0].property?.confidence).toBe("medium");
    expect(result.warnings).toEqual([]);
    expect(result.pages.some((page) => page.title === "Firewall Filter")).toBe(true);
    expect(result.changelog_hits.some((hit) => hit.category === "firewall")).toBe(true);
    expect(result.version_check?.versions).toContain("7.22");
  });

  test("warns for unknown args, absent target versions, and unused model context", () => {
    const result = explainCommand("/ip firewall filter add frobnicate=yes", "7.9", "hAP ax3");

    expect(result.canonical?.path).toBe("/ip/firewall/filter");
    expect(result.confidence).toBe("high");
    expect(result.args[0]).toMatchObject({ name: "frobnicate", value: "yes" });
    expect(result.args[0].property).toBeUndefined();
    expect(result.warnings.map((warning) => warning.kind)).toEqual(
      expect.arrayContaining([
        "unknown-arg",
        "command-not-in-version",
        "model-context-unused",
      ]),
    );
  });

  test("warns on low-confidence canonicalization", () => {
    const result = explainCommand("print");

    expect(result.canonical).toMatchObject({ path: "/", verb: "print", confidence: "low" });
    expect(result.confidence).toBe("low");
    expect(result.warnings.some((warning) => warning.kind === "low-confidence")).toBe(true);
  });

  test("warns when no primary command can be extracted", () => {
    const result = explainCommand("not a routeros command");

    expect(result.canonical).toBeNull();
    expect(result.confidence).toBe("none");
    expect(result.args).toEqual([]);
    expect(result.warnings.some((warning) => warning.kind === "no-command")).toBe(true);
  });

  describe("unrecognized verb (#277)", () => {
    const unknownCommand = (command: string) => {
      const result = explainCommand(command);
      const warning = result.warnings.find((w) => w.kind === "unknown-command");
      expect(result.warnings.map((w) => w.kind)).not.toContain("no-command");
      return { menu: result.canonical?.path, verb: result.canonical?.verb, token: warning?.command, args: result.canonical?.args };
    };

    test("reports the known menu, names the token, and looks everything up at that menu", () => {
      const result = explainCommand("/interface/bridge/port/ad 192.0.2.1/24 pvid=10", "7.22");
      expect(result.canonical).toEqual({
        path: "/interface/bridge/port", verb: "", args: ["192.0.2.1/24", "pvid=10"], confidence: "medium",
      });
      expect(result.args[0].property).toMatchObject({ name: "pvid", confidence: "high" });
      expect(result.version_check?.command_path).toBe("/interface/bridge/port");
      const warning = result.warnings.find((w) => w.kind === "unknown-command");
      expect(warning).toMatchObject({ command: "ad" });
      expect(warning?.message).toContain('"ad" is not a command or submenu of /interface/bridge/port');
      expect(warning?.suggestion).toContain('routeros_command_tree path="/interface/bridge/port"');
      expect(result.warnings.map((w) => w.kind)).not.toContain("unknown-arg");
      expect(JSON.stringify(result.warnings)).not.toContain("/interface/bridge/port/ad");
    });

    test("keeps the command when no argument has a key=value form", () => {
      expect(unknownCommand("/interface/bridge/monit bridge1 once")).toEqual({
        menu: "/interface/bridge", verb: "", token: "monit", args: ["bridge1", "once"],
      });
      expect(unknownCommand("/ip/firewall/filter/ad")).toEqual({
        menu: "/ip/firewall/filter", verb: "", token: "ad", args: [],
      });
    });

    test.each([
      ["relative path", "ip firewall filter ad foo chain=input"],
      ["path line, then command line", "/ip/firewall/filter\nad foo chain=input"],
      ["block", "/ip/firewall/filter { ad foo chain=input }"],
      ["subshell", ":put [/ip/firewall/filter/ad foo chain=input]"],
      ["first of several commands", "/ip/firewall/filter/ad foo chain=input; /ip/firewall/nat/print"],
    ])("%s", (_name, command) => {
      expect(unknownCommand(command)).toEqual({
        menu: "/ip/firewall/filter", verb: "", token: "ad", args: ["foo", "chain=input"],
      });
    });

    test("a known verb in the argument's subshell does not hide the unknown one", () => {
      expect(unknownCommand("/ip/firewall/filter/remove-x [find chain=input]")).toMatchObject({
        menu: "/ip/firewall/filter", token: "remove-x",
      });
    });

    test("a path whose first segment is unknown resolves to root, without a root version check", () => {
      expect(unknownCommand("/zzz/foo bar x=1")).toEqual({ menu: "/", verb: "", token: "zzz", args: ["foo", "bar", "x=1"] });
      const result = explainCommand("/zzz/foo bar x=1", "7.22");
      expect(result.version_check).toBeUndefined();
      expect(result.warnings.map((w) => w.kind)).not.toContain("command-not-in-version");
      expect(result.warnings.find((w) => w.kind === "unknown-command")?.suggestion).toContain('path=""');
    });

    test("a menu that only older versions have is still a known menu", () => {
      writeCommandVersions(db, "9.5", [], ["/ip/old-menu", "/ip/old-menu/print"]);
      try {
        expect(unknownCommand("/ip/old-menu/ad foo x=1")).toMatchObject({ menu: "/ip/old-menu", token: "ad" });
      } finally {
        writeCommandVersions(db, "9.5", [], []);
      }
    });

    // Anchors: what the parser already resolved stays as it was.
    test.each([
      ["known verb", "/ip/firewall/filter add chain=forward", { path: "/ip/firewall/filter", verb: "add", args: ["chain=forward"], confidence: "high" }],
      ["known verb, bare argument", "/ip/firewall/filter/enable foo", { path: "/ip/firewall/filter", verb: "enable", args: ["foo"], confidence: "high" }],
      ["verb that only its menu has", "/ip/x86-feature foo", { path: "/ip", verb: "x86-feature", args: ["foo"], confidence: "high" }],
      ["known verb under an unknown menu", "/ip/new-menu/add foo x=1", { path: "/ip/new-menu", verb: "add", args: ["foo", "x=1"], confidence: "high" }],
      ["known verb after an unknown menu line", "/ip/new-menu\nadd x=1", { path: "/ip/new-menu", verb: "add", args: ["x=1"], confidence: "medium" }],
      ["known verb in a subshell under an unknown menu", ":put [/ip/new-menu/get foo]", { path: "/ip/new-menu", verb: "get", args: ["foo"], confidence: "high" }],
      ["menu with arguments but no verb", "/ip/firewall/filter chain=input", { path: "/ip/firewall/filter", verb: "", args: ["chain=input"], confidence: "medium" }],
      ["bare menu", "/ip/firewall/filter", null],
      ["bare word", "hello", null],
    ])("unchanged: %s", (_name, command, canonical) => {
      const result = explainCommand(command);
      expect(result.canonical).toEqual(canonical as typeof result.canonical);
      expect(result.warnings.map((w) => w.kind)).not.toContain("unknown-command");
    });

    // The parser missed these verbs, but rosetta's data has them: read them right, without a warning.
    test("a command only an older version has is the verb, even with only key=value arguments", () => {
      const result = explainCommand("/ip/old-feature x=1");
      expect(result.canonical).toEqual({ path: "/ip", verb: "old-feature", args: ["x=1"], confidence: "medium" });
      expect(result.warnings.map((w) => w.kind)).not.toContain("no-command");
    });

    test("a root command (stored without a parent path) keeps its argument and its own version check", () => {
      db.run(`INSERT INTO commands (path, name, type, parent_path, ros_version) VALUES ('/ping-fix', 'ping-fix', 'cmd', NULL, '7.22')`);
      writeCommandVersions(db, "9.5", [], ["/ping-fix"]);
      try {
        const result = explainCommand("/ping-fix 192.0.2.1 count=3", "9.5");
        expect(result.canonical).toEqual({ path: "/", verb: "ping-fix", args: ["192.0.2.1", "count=3"], confidence: "medium" });
        expect(result.version_check?.versions).toEqual(["9.5"]);
        expect(result.warnings.map((w) => w.kind)).toEqual(["unknown-arg"]);
      } finally {
        db.run("DELETE FROM commands WHERE path = '/ping-fix'");
        writeCommandVersions(db, "9.5", [], []);
      }
    });

    test("a command only other tracked versions have is read as the verb", () => {
      const result = explainCommand("/ip/old-feature foo x=1");
      expect(result.canonical).toEqual({ path: "/ip", verb: "old-feature", args: ["foo", "x=1"], confidence: "medium" });
      expect(result.warnings.map((w) => w.kind)).not.toContain("unknown-command");
    });

    test("a menu and command only the CLI Reference has are known (hardware menus a CHR tree lacks)", () => {
      db.run("BEGIN");
      try {
        db.run(`INSERT INTO cliref_trees (manual_version, base_url, is_default, fetched_at, retained, llms_txt, llms_sha256, landing_markdown, landing_sha256)
          VALUES ('9.77', 'https://example.invalid/277', 0, 'now', 1, '', '', '', '')`);
        db.run(`INSERT INTO cliref_pages (id, manual_version, slug, url, toc_name, toc_group, source_markdown, source_sha256, source_order)
          VALUES (27700, '9.77', 'interface', 'https://example.invalid/277/interface', 'interface', 'interface', '', '', 0)`);
        db.run(`INSERT INTO cliref_entries (page_id, source_heading, source_path, source_type, heading_level, description_markdown, source_order, source_line, source_end_line)
          VALUES (27700, 'w60g-fix', 'interface/w60g-fix', 'Directory', 2, '', 0, 1, 1), (27700, 'align', 'interface/w60g-fix/align', 'Command', 3, '', 1, 2, 2)`);
        expect(explainCommand("/interface/w60g-fix/align radio1").canonical).toMatchObject({
          path: "/interface/w60g-fix", verb: "align", args: ["radio1"],
        });
        const keyed = explainCommand("/interface/w60g-fix/align radio=1");
        expect(keyed.canonical).toMatchObject({ path: "/interface/w60g-fix", verb: "align", args: ["radio=1"] });
        expect(keyed.warnings.map((w) => w.kind)).not.toContain("no-command");
        const result = explainCommand("/interface/w60g-fix/align-x radio1");
        expect(result.canonical?.path).toBe("/interface/w60g-fix");
        expect(result.warnings.find((w) => w.kind === "unknown-command")).toMatchObject({
          command: "align-x", suggestion: expect.stringContaining("routeros_search"),
        });
      } finally {
        db.run("ROLLBACK");
      }
    });

    test("without a command tree there is no menu to resolve, so the parse stands", () => {
      db.run("BEGIN");
      try {
        db.run("DELETE FROM commands");
        const result = explainCommand("/ip/firewall/filter/ad foo chain=input");
        expect(result.canonical?.path).toBe("/ip/firewall/filter/ad/foo");
        expect(result.warnings.map((w) => w.kind)).toContain("no-command");
        expect(result.warnings.map((w) => w.kind)).not.toContain("unknown-command");
      } finally {
        db.run("ROLLBACK");
      }
    });
  });
});

// ---------------------------------------------------------------------------
// DB integration: browseCommands
// ---------------------------------------------------------------------------

describe("browseCommands", () => {
  test("lists children of /ip", () => {
    const children = browseCommands("/ip");
    expect(children.length).toBeGreaterThan(0);
    const paths = children.map((c) => c.path);
    expect(paths).toContain("/ip/dhcp-server");
  });

  test("returns empty for unknown path", () => {
    expect(browseCommands("/unknown/path")).toHaveLength(0);
  });

  test("includes linked page title", () => {
    const children = browseCommands("/ip");
    const dhcp = children.find((c) => c.path === "/ip/dhcp-server");
    expect(dhcp?.page_title).toBe("DHCP Server");
  });

  test("arch param binds correctly — x86-only node gets NULL enrichment when arch=arm64", () => {
    // /ip/x86-feature has _arch='x86' in schema_nodes; browsing with arch='arm64'
    // should still return the command (LEFT JOIN from commands), but schema enrichment
    // (dir_role) should be NULL since the x86 schema_nodes row doesn't match arm64 filter.
    const children = browseCommands("/ip", "arm64");
    const x86Feature = children.find((c) => c.path === "/ip/x86-feature");
    expect(x86Feature).toBeDefined(); // command still in results (from commands table)
    expect(x86Feature?.dir_role).toBeNull(); // schema enrichment absent for other-arch node

    // dhcp-server (_arch=NULL = shared) still gets enrichment
    const dhcp = children.find((c) => c.path === "/ip/dhcp-server");
    expect(dhcp?.dir_role).toBe("list"); // schema enrichment present for shared node
  });

  test("arch param binds correctly — x86 filter enriches x86-only node", () => {
    const children = browseCommands("/ip", "x86");
    const x86Feature = children.find((c) => c.path === "/ip/x86-feature");
    expect(x86Feature).toBeDefined();
    // x86-feature has _arch='x86', matches the arch='x86' filter, so _arch is populated
    expect(x86Feature?._arch).toBe("x86");
  });
});

// ---------------------------------------------------------------------------
// DB integration: searchCallouts
// ---------------------------------------------------------------------------

describe("searchCallouts", () => {
  test("finds callout by content keyword", () => {
    const rows = searchCallouts("lease time");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].type).toBe("Note");
  });

  test("filters by type", () => {
    const notes = searchCallouts("lease", "Note");
    expect(notes.every((r) => r.type === "Note")).toBe(true);

    const warnings = searchCallouts("dhcp", "Warning");
    // no warning about dhcp in fixtures
    expect(Array.isArray(warnings)).toBe(true);
  });

  test("returns empty for stop-word-only query", () => {
    expect(searchCallouts("how the")).toHaveLength(0);
  });

  test("falls back to OR when AND returns nothing", () => {
    // "lease" is in Note, "routing" is in Warning — no callout has both
    // AND should fail, OR should find both
    const rows = searchCallouts("lease routing");
    expect(rows.length).toBeGreaterThan(0);
  });

  test("type-only browse returns callouts without query", () => {
    const notes = searchCallouts("", "Note");
    expect(notes.length).toBeGreaterThan(0);
    expect(notes.every((r) => r.type === "Note")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// DB integration: checkCommandVersions
// ---------------------------------------------------------------------------

describe("checkCommandVersions", () => {
  test("returns versions for known command path", () => {
    const res = checkCommandVersions("/ip/dhcp-server");
    expect(res.versions).toEqual(["7.9", "7.22"]);
    expect(res.first_seen).toBe("7.9");
    expect(res.last_seen).toBe("7.22");
  });

  test("returns empty versions for unknown command path", () => {
    const res = checkCommandVersions("/unknown/cmd");
    expect(res.versions).toHaveLength(0);
    expect(res.first_seen).toBeNull();
    expect(res.last_seen).toBeNull();
    expect(res.note).toContain("No version data found");
    // Every fixture version here is x86, so there is no arch the data could have missed.
    expect(res.note).not.toContain("extracted for");
  });

  test("includes command_path in response", () => {
    const res = checkCommandVersions("/ip/dhcp-server");
    expect(res.command_path).toBe("/ip/dhcp-server");
  });

  test("adds note when command exists at earliest tracked version", () => {
    // Our fixture only has version 7.22, which is the min. Expect note.
    const res = checkCommandVersions("/ip/dhcp-server");
    expect(res.note).toContain("earliest tracked version");
  });
});

// ---------------------------------------------------------------------------
// DB integration: diffCommandVersions
// ---------------------------------------------------------------------------

describe("diffCommandVersions", () => {
  test("detects added command paths", () => {
    // /ip/dhcp-server/lease only in 7.22
    const res = diffCommandVersions("7.9", "7.22");
    expect(res.added).toContain("/ip/dhcp-server/lease");
  });

  test("detects removed command paths", () => {
    // /ip/old-feature only in 7.9
    const res = diffCommandVersions("7.9", "7.22");
    expect(res.removed).toContain("/ip/old-feature");
  });

  test("does not report unchanged commands as added or removed", () => {
    const res = diffCommandVersions("7.9", "7.22");
    // /ip/dhcp-server is in both versions — should not appear in either list
    expect(res.added).not.toContain("/ip/dhcp-server");
    expect(res.removed).not.toContain("/ip/dhcp-server");
  });

  test("returns correct counts", () => {
    const res = diffCommandVersions("7.9", "7.22");
    expect(res.added_count).toBe(res.added.length);
    expect(res.removed_count).toBe(res.removed.length);
  });

  test("path_prefix scopes the diff to a subtree", () => {
    const res = diffCommandVersions("7.9", "7.22", "/ip");
    // /other/path is outside /ip prefix — should not appear
    expect(res.added).not.toContain("/other/path");
    expect(res.removed).not.toContain("/other/path");
    // Results should still include /ip subtree changes
    expect(res.removed).toContain("/ip/old-feature");
  });

  test("returns from_version and to_version in result", () => {
    const res = diffCommandVersions("7.9", "7.22");
    expect(res.from_version).toBe("7.9");
    expect(res.to_version).toBe("7.22");
  });

  test("returns path_prefix in result", () => {
    const res = diffCommandVersions("7.9", "7.22", "/ip/firewall");
    expect(res.path_prefix).toBe("/ip/firewall");
  });

  test("path_prefix null when not provided", () => {
    const res = diffCommandVersions("7.9", "7.22");
    expect(res.path_prefix).toBeNull();
  });

  test("adds note for untracked from_version", () => {
    const res = diffCommandVersions("7.1", "7.22");
    expect(res.note).toContain("7.1");
    expect(res.note).toContain("not in the tracked range");
  });

  test("adds note for untracked to_version", () => {
    const res = diffCommandVersions("7.9", "7.99");
    expect(res.note).toContain("7.99");
  });

  test("returns empty diff for same version", () => {
    const res = diffCommandVersions("7.22", "7.22");
    expect(res.added).toHaveLength(0);
    expect(res.removed).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// DB integration: arch coverage of command_versions (#91)
// ---------------------------------------------------------------------------

describe("command-version arch coverage (#91)", () => {
  // 9.2 and 9.4 are extracted for both arches, 9.3 for x86 only (a legacy inspect.json), like
  // 7.24rc3 between two dual-arch builds. The switch menu is arm64-only in the current tree.
  beforeAll(() => {
    db.run(`INSERT INTO ros_versions (version, arch, channel, extra_packages, extracted_at) VALUES
      ('9.2', 'x86', 'stable', 0, 'now'), ('9.2', 'arm64', 'stable', 0, 'now'),
      ('9.3', 'x86', 'stable', 0, 'now'),
      ('9.4', 'x86', 'stable', 0, 'now'), ('9.4', 'arm64', 'stable', 0, 'now')`);
    replaceVersionPaths(db, "9.2", ["/interface/ethernet/switch", "/system/gap-fixture", "/system/identity-fixture"]);
    replaceVersionPaths(db, "9.3", ["/system/identity-fixture"]);
    replaceVersionPaths(db, "9.4", ["/interface/ethernet/switch", "/system/gap-fixture", "/system/identity-fixture"]);
    db.run(`INSERT INTO schema_nodes (path, name, type, parent_path, dir_role, _arch)
      VALUES ('/interface/ethernet/switch', 'switch', 'dir', '/interface/ethernet', 'list', 'arm64')`);
  });
  afterAll(() => {
    for (const v of ["9.2", "9.3", "9.4"]) replaceVersionPaths(db, v, []);
    db.run(`DELETE FROM ros_versions WHERE version IN ('9.2', '9.3', '9.4')`);
    db.run(`DELETE FROM schema_nodes WHERE path = '/interface/ethernet/switch'`);
  });

  test("version check lists single-arch versions where an arm64-only path's absence proves nothing", () => {
    const res = checkCommandVersions("/interface/ethernet/switch");
    expect(res.versions).toEqual(["9.2", "9.4"]);
    // Before first_seen too: x86-only versions can never show an arm64-only path.
    expect(res.absent_in_single_arch_versions).toEqual(["7.9", "7.10.2", "7.22", "9.3"]);
    expect(res.note).toContain("on arm64 only");
    expect(res.note).toContain("Absent from 4 version(s) extracted for x86 only");
  });

  test("version check counts a single-arch gap inside the seen span for a path with no arch mark", () => {
    const res = checkCommandVersions("/system/gap-fixture");
    expect(res.absent_in_single_arch_versions).toEqual(["9.3"]);
    expect(res.note).toContain("extracted for x86 only (9.3)");
    expect(res.note).not.toContain("only, so versions");
  });

  test("version check stays quiet when the path has no single-arch gap", () => {
    const res = checkCommandVersions("/system/identity-fixture");
    expect(res.absent_in_single_arch_versions).toEqual([]);
    expect(res.note).toBeNull();
  });

  describe("path with no version data (#278)", () => {
    test("under a one-arch command, not just a menu, absence still proves nothing", () => {
      db.run("INSERT INTO schema_nodes (path, name, type, parent_path, _arch) VALUES ('/arm-only-cmd', 'arm-only-cmd', 'cmd', '/', 'arm64')");
      try {
        const res = checkCommandVersions("/arm-only-cmd/missing-arg");
        expect(res.absent_in_single_arch_versions).toEqual(["7.9", "7.10.2", "7.22", "9.3"]);
        expect(res.note).toContain("nearest known path, /arm-only-cmd, is on arm64 only");
      } finally {
        db.run("DELETE FROM schema_nodes WHERE path = '/arm-only-cmd'");
      }
    });

    test("under a one-arch menu, lists the versions that could not have shown it", () => {
      const res = checkCommandVersions("/interface/ethernet/switch/no-such/thing");
      expect(res.versions).toEqual([]);
      expect(res.absent_in_single_arch_versions).toEqual(["7.9", "7.10.2", "7.22", "9.3"]);
      expect(res.note).toContain("No version data found");
      expect(res.note).toContain("nearest known path, /interface/ethernet/switch, is on arm64 only");
      expect(res.note).toContain("4 version(s) extracted for x86 only (7.9, 7.10.2, 7.22, 9.3)");
      expect(res.note).toContain("absence there proves nothing");
      expect(res.note).toContain("2 version(s) extracted with arm64, from 9.2");
    });

    test.each([
      ["under a menu on every arch", "/ip/no-such-menu"],
      ["with no known ancestor", "/unknown/cmd"],
    ])("%s, names the x86-only versions in the note alone", (_name, path) => {
      const res = checkCommandVersions(path);
      expect(res.absent_in_single_arch_versions).toEqual([]);
      expect(res.note).toContain("No version data found");
      expect(res.note).toContain("4 version(s) were extracted for x86 only (7.9, 7.10.2, 7.22, 9.3)");
      expect(res.note).toContain("a command that exists only on another arch");
      expect(res.note).not.toContain("nearest known path");
    });

    test("explain carries the same caveat in version_check and command-not-in-version", () => {
      const result = explainCommand("/interface/ethernet/switch/no-such/print", "9.3");
      expect(result.version_check?.note).toContain("absence there proves nothing");
      const warning = result.warnings.find((w) => w.kind === "command-not-in-version");
      expect(warning?.suggestion).toContain(result.version_check?.note as string);
    });
  });

  test("diff reports each side's arches and warns when they differ", () => {
    const res = diffCommandVersions("9.3", "9.4");
    expect(res.from_arches).toEqual(["x86"]);
    expect(res.to_arches).toEqual(["arm64", "x86"]);
    expect(res.added).toContain("/interface/ethernet/switch");
    expect(res.note).toContain("9.3 was extracted for x86 and 9.4 for arm64+x86");
    expect(res.note).toContain("Pass arch");
  });

  test("diff adds no arch note when both sides cover the same arches", () => {
    const res = diffCommandVersions("9.2", "9.4");
    expect(res.to_arches).toEqual(res.from_arches);
    expect(res.note).toBeNull();
  });

  test("stats group command-data versions by arch coverage", () => {
    expect(getDbStats().command_version_arches).toEqual({
      x86: ["7.9", "7.10.2", "7.22", "9.3"],
      "arm64+x86": ["9.2", "9.4"],
    });
  });
});

// ---------------------------------------------------------------------------
// DB integration: searchDevices
// ---------------------------------------------------------------------------

describe("searchDevices", () => {
  test("exact match by product name", () => {
    const res = searchDevices("hAP ax3");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax3");
    expect(res.results[0].ram_mb).toBe(1024);
  });

  test("exact match by product code", () => {
    const res = searchDevices("CCR2216-1G-12XS-2XQ");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].license_level).toBe(6);
  });

  test("exact match is case-insensitive", () => {
    const res = searchDevices("hap ax3");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
  });

  test("FTS search finds devices by CPU", () => {
    const res = searchDevices("IPQ-6010");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].product_name).toBe("hAP ax3");
  });

  test("FTS search by architecture keyword", () => {
    const res = searchDevices("SMIPS");
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0].architecture).toBe("SMIPS");
  });

  test("filter by architecture", () => {
    const res = searchDevices("", { architecture: "ARM 64bit" });
    expect(res.mode).toBe("filter");
    expect(res.results.length).toBe(8); // hAP ax3 + CCR2216 + Chateau + hAP ax² + hAP ac³ + 3× RB5009
    expect(res.results.every((d) => d.architecture === "ARM 64bit")).toBe(true);
  });

  test("filter by min_ram_mb", () => {
    const res = searchDevices("", { min_ram_mb: 1024 });
    expect(res.mode).toBe("filter");
    expect(res.results.length).toBe(9); // +hAP ax²(1024) +3×RB5009(1024) — not hAP ac³(256)
    expect(res.results.every((d) => (d.ram_mb ?? 0) >= 1024)).toBe(true);
  });

  test("filter by license level", () => {
    const res = searchDevices("", { license_level: 6 });
    expect(res.mode).toBe("filter");
    expect(res.results).toHaveLength(3); // CCR2216 + RB1100AHx4 + RB1100AHx4 Dude
    expect(res.results.every((d) => d.license_level === 6)).toBe(true);
  });

  test("filter by has_poe", () => {
    const res = searchDevices("", { has_poe: true });
    expect(res.results).toHaveLength(4); // hAP ax3 + hAP ax² + RB5009UPr IN + RB5009UPr OUT
    expect(res.results.every((d) => d.poe_in != null || d.poe_out != null)).toBe(true);
  });

  test("filter by has_wireless", () => {
    const res = searchDevices("", { has_wireless: true });
    expect(res.results).toHaveLength(5); // hAP ax3 + hAP lite + Chateau LTE18 + hAP ax² + hAP ac³
  });

  test("filter by min_storage_mb", () => {
    const res = searchDevices("", { min_storage_mb: 128 });
    expect(res.mode).toBe("filter");
    expect(res.results.length).toBe(10); // +hAP ax²(128) +hAP ac³(128) +3×RB5009(1024)
    expect(res.results.every((d) => (d.storage_mb ?? 0) >= 128)).toBe(true);
  });

  test("filter by min_storage_mb excludes low-storage devices", () => {
    const res = searchDevices("", { min_storage_mb: 64 });
    expect(res.results.every((d) => (d.storage_mb ?? 0) >= 64)).toBe(true);
    // hAP lite has 16 MB, should be excluded
    expect(res.results.find((d) => d.product_name === "hAP lite")).toBeUndefined();
  });

  test("filter by has_lte", () => {
    const res = searchDevices("", { has_lte: true });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("Chateau LTE18 ax");
    expect(res.results[0].sim_slots).toBe(2);
  });

  test("combined FTS + filter", () => {
    const res = searchDevices("hAP", { has_wireless: true });
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results.every((d) => d.wireless_24_chains != null || d.wireless_5_chains != null)).toBe(true);
  });

  test("returns empty for no match", () => {
    const res = searchDevices("nonexistent-device-xyz");
    expect(res.results).toHaveLength(0);
  });

  test("LIKE match finds substring in product name", () => {
    const res = searchDevices("RB1100");
    expect(res.mode).toBe("like");
    expect(res.results.length).toBe(2);
    expect(res.results.every((d) => d.product_name.includes("RB1100"))).toBe(true);
  });

  test("LIKE match finds substring in product code", () => {
    const res = searchDevices("RB1100D");
    expect(res.mode).toBe("like");
    expect(res.results.length).toBeGreaterThanOrEqual(1);
    expect(res.results[0].product_code).toBe("RB1100Dx4");
  });

  test("LIKE match is case-insensitive", () => {
    const res = searchDevices("rb1100");
    expect(res.mode).toBe("like");
    expect(res.results.length).toBe(2);
  });

  test("natural language query finds device via LIKE", () => {
    // Simulates: "get me the specs for the routerboard model RB1100"
    // After stop word removal, extractTerms gets ["specs", "routerboard", "rb1100"]
    // LIKE matches on "RB1100" substring in product_name
    const res = searchDevices("RB1100");
    expect(res.results.length).toBe(2);
    expect(res.results.some((d) => d.product_name === "RB1100AHx4")).toBe(true);
    expect(res.results.some((d) => d.product_name === "RB1100AHx4 Dude Edition")).toBe(true);
  });

  test("returns empty with no query and no filters", () => {
    const res = searchDevices("");
    expect(res.results).toHaveLength(0);
  });

  test("exact match includes test_results", () => {
    const res = searchDevices("hAP ax3");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    const dev = res.results[0];
    const testResults = dev.test_results;
    expect(testResults).toBeDefined();
    expect(testResults?.length).toBe(3);
    expect(testResults?.some((t) => t.test_type === "ethernet")).toBe(true);
    expect(testResults?.some((t) => t.test_type === "ipsec")).toBe(true);
  });

  test("LIKE match with ≤5 results includes test_results", () => {
    const res = searchDevices("RB1100");
    expect(res.mode).toBe("like");
    expect(res.results.length).toBeLessThanOrEqual(5);
    // RB1100 devices have no test results, but the field should still be populated (empty array)
    expect(res.results.every((d) => Array.isArray(d.test_results))).toBe(true);
  });

  test("exact match includes product_url and block_diagram_url", () => {
    const res = searchDevices("hAP ax3");
    expect(res.results[0].product_url).toBe("https://mikrotik.com/product/hap_ax3");
    expect(res.results[0].block_diagram_url).toContain("cdn.mikrotik.com");
  });

  test("devices without product_url return null", () => {
    const res = searchDevices("CCR2216-1G-12XS-2XQ");
    expect(res.results[0].product_url).toBeNull();
    expect(res.results[0].block_diagram_url).toBeNull();
  });

  test("has_more is false when all results fit", () => {
    const res = searchDevices("", { architecture: "ARM 64bit" }, 50);
    expect(res.has_more).toBe(false);
  });

  test("has_more is true when results are truncated", () => {
    // We have multiple devices; limit to 1 with a broad filter
    const res = searchDevices("", { architecture: "ARM 64bit" }, 1);
    expect(res.results).toHaveLength(1);
    expect(res.has_more).toBe(true);
  });

  test("single FTS match attaches test_results", () => {
    // "hAP ax3" as FTS should find exactly one match and attach test results
    const res = searchDevices("hAP ax3");
    if (res.mode === "exact" || res.results.length === 1) {
      expect(res.results[0].test_results).toBeDefined();
    }
  });

  test("LIKE splits on dashes so rb1100-ahx4 finds RB1100AHx4 family via LIKE", () => {
    // Users may type model numbers with dashes as word separators
    const res = searchDevices("RB1100-AHx4");
    expect(res.mode).toBe("like");
    expect(res.results.length).toBeGreaterThanOrEqual(1);
    expect(res.results.every((d) => d.product_name.includes("RB1100"))).toBe(true);
  });

  test("concatenated spelling hapax3 → hAP ax3 via the collapsed alias row (#67)", () => {
    // Falls through exact (no such product_name) straight to the alias stage, where the
    // ETL-derived source='collapsed' row resolves it. (Replaced the old stage-2b LIKE over
    // devices.product_url, which no extractor populates — dead in production.)
    const res = searchDevices("hapax3");
    expect(res.mode).toBe("alias");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax3"); // fixture uses ASCII 3
  });

  test("separator variants resolve via the collapsed-key fallback probe (#67)", () => {
    // 'hap.ax3' is stored under NO raw alias key — normAliasKey misses, then
    // collapseAliasKey('hap.ax3') = 'hapax3' hits the collapsed row.
    for (const q of ["hap.ax3", "chateau-lte18-ax"]) {
      const res = searchDevices(q);
      expect(res.mode).toBe("alias");
      expect(res.results).toHaveLength(1);
    }
  });

  test("dash-split LIKE finds hap-ac3 → hAP ac³", () => {
    // Dash as separator: split → ['hap','ac3'] → LIKE '%hap%' AND '%ac3%'.
    // (hap-ax3 now resolves via the authoritative alias stage; see the overlay describe block.)
    const res = searchDevices("hap-ac3");
    expect(res.mode).toBe("like");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ac³");
  });

  test("underscore-split LIKE finds hap_ac3 → hAP ac³", () => {
    // Underscore-separated slug form with no device_aliases entry — exercises the LIKE path.
    // (hap_ax3 now resolves via the authoritative alias stage; see the overlay describe block.)
    const res = searchDevices("hap_ac3");
    expect(res.mode).toBe("like");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ac³");
  });

  // ── Unicode superscript normalization ──

  test("normalizeDeviceQuery converts superscripts to ASCII", () => {
    expect(normalizeDeviceQuery("hAP ax³")).toBe("hAP ax3");
    expect(normalizeDeviceQuery("hAP ax²")).toBe("hAP ax2");
    expect(normalizeDeviceQuery("hAP ac³")).toBe("hAP ac3");
    expect(normalizeDeviceQuery("no superscripts")).toBe("no superscripts");
  });

  test("exact match with Unicode query hAP ax³ finds ASCII-named hAP ax3", () => {
    // User pastes Unicode name, DB has ASCII variant
    const res = searchDevices("hAP ax\u00B3");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax3");
  });

  test("ASCII query hap ax2 finds Unicode-named hAP ax²", () => {
    // User types ASCII digits, DB has Unicode superscript
    const res = searchDevices("hap ax2");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax\u00B2");
  });

  test("ASCII query hap ac3 finds Unicode-named hAP ac³", () => {
    const res = searchDevices("hap ac3");
    expect(res.mode).toBe("exact");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ac\u00B3");
  });

  test("single-digit term preserved: hap ax 3 finds hAP ax3 (not 4 results)", () => {
    // Previously: digit '3' was filtered by length >= 2, leaving just 'hap' + 'ax'
    // which matched hAP ax S, hAP ax lite, hAP ax², hAP ax³ (broad).
    // Now: single digits kept when accompanied by longer terms.
    const res = searchDevices("hap ax 3");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax3");
  });

  // ── Multi-match disambiguation ──

  test("RB5009 family query returns all 3 variants with disambiguation note", () => {
    const res = searchDevices("RB5009");
    expect(res.mode).toBe("like");
    expect(res.results).toHaveLength(3);
    expect(res.results.every((d) => d.product_name.includes("RB5009"))).toBe(true);
    // Should include disambiguation note for multi-match
    expect(res.note).toBeDefined();
    expect(res.note).toContain("3 devices");
  });

  test("disambiguation note mentions PoE difference for RB5009 family", () => {
    const res = searchDevices("RB5009");
    expect(res.note).toBeDefined();
    // RB5009UG has no PoE, RB5009UPr has PoE → note should mention it
    expect(res.note).toContain("PoE");
  });

  test("disambiguation note mentions enclosure difference for RB5009 family", () => {
    const res = searchDevices("RB5009");
    expect(res.note).toBeDefined();
    // IN vs OUT enclosures
    expect(res.note).toContain("enclosure");
  });

  test("single LIKE match has no disambiguation note", () => {
    const res = searchDevices("CCR2216");
    expect(res.results).toHaveLength(1);
    expect(res.note).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// hardware_catalog overlay: alias resolution, enrichment, catalog fallback (#49)
// ---------------------------------------------------------------------------
describe("searchDevices — hardware overlay (#49)", () => {
  test("alias stage (hardware-link) resolves a code the matrix name misses", () => {
    // "hap_ax2" is not the product_name ("hAP ax²") or code — it resolves via device_aliases.
    const res = searchDevices("hap_ax2");
    expect(res.mode).toBe("alias");
    expect(res.matched_alias).toBe("hap_ax2");
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("hAP ax²");
  });

  test("alias stage (declared code) resolves to the canonical device", () => {
    const res = searchDevices("chateau_lte18");
    expect(res.mode).toBe("alias");
    expect(res.results[0].product_name).toBe("Chateau LTE18 ax");
  });

  test("enrichment: single result carries a hardware block with reconstructed URLs", () => {
    const res = searchDevices("chateau_lte18");
    const h = res.results[0].hardware;
    expect(h).toBeDefined();
    expect(h?.rosetta_device_id).toBe("chateau-lte18");
    expect(h?.category).toBe("LTE products");
    expect(h?.discontinued).toBe(false);
    expect(h?.product_page_url).toBe("https://mikrotik.com/product/chateau_lte18");
    expect(h?.hardware_page_url).toBe("https://manual.mikrotik.com/hardware/chateau-lte18");
    // genuine subnet deviation surfaced from specs_json (post-#48 filter)
    expect(h?.non_default_ips).toEqual(["192.168.188.1"]);
    // note steers away from page-fetching; no bogus MCP arg (the full record is already here)
    expect(h?.note).toContain("no need to fetch");
    expect(h?.note).not.toContain("rosetta_device_id=");
  });

  test("also_known_as excludes canonical name/code and slug/table artifacts", () => {
    const res = searchDevices("C53UiG+5HPaxD2HPaxD"); // exact → hAP ax3, still enriched
    const aka = res.results[0].hardware?.also_known_as ?? [];
    // 'hap_ax3' is a hardware-link name-like alias → kept
    expect(aka).toContain("hap_ax3");
    // 'hap-ax3' is a hardware-slug artifact → excluded; canonical code → excluded
    expect(aka).not.toContain("hap-ax3");
    expect(aka).not.toContain("c53uig+5hpaxd2hpaxd");
  });

  test("also_known_as: superscript canonical name does not leak (normalized exclusion)", () => {
    // hAP ax² has a matrix.csv alias 'hap ax2' == its own normalized name → must be excluded.
    const res = searchDevices("hap_ax2");
    const aka = res.results[0].hardware?.also_known_as ?? [];
    expect(aka).not.toContain("hap ax2");
    expect(aka).toContain("hap_ax2");
  });

  test("matched_alias is trimmed, not the raw padded input", () => {
    const res = searchDevices("  hap_ax2  ");
    expect(res.mode).toBe("alias");
    expect(res.matched_alias).toBe("hap_ax2");
  });

  test("classifier: common-word families are case-sensitive (no prose false-positives)", () => {
    expect(searchAll("the audience gave a big cheer", 5).classified.device).toBeUndefined();
    expect(searchAll("Audience LTE6 kit", 5).classified.device).toBe("Audience");
  });

  test("catalog fallback: accessory surfaces as a labeled thin row, not a device", () => {
    const res = searchDevices("GPeR");
    expect(res.results).toHaveLength(0);
    expect(res.catalog).toHaveLength(1);
    expect(res.catalog?.[0].kind).toBe("accessory");
    expect(res.catalog?.[0].rosetta_device_id).toBe("hw-gper");
    expect(res.catalog?.[0].note).toContain("Not in the RouterOS product matrix");
  });

  test("catalog kind: standalone -series slug → series", () => {
    const res = searchDevices("wAP 60G series");
    expect(res.catalog?.[0].kind).toBe("series");
  });

  test("catalog kind: discontinued non-accessory → discontinued", () => {
    const res = searchDevices("Zenith Legacy");
    expect(res.catalog?.[0].kind).toBe("discontinued");
  });

  test("pollution guard: a dropped cross-sell code resolves to nothing", () => {
    // qm_x was a mounting-bracket cross-sell alias dropped at ETL (#48). It must not
    // resolve to any device (least of all sxtsq-5-ax) via the read path.
    const res = searchDevices("qm_x");
    expect(res.results).toHaveLength(0);
    expect(res.catalog ?? []).toHaveLength(0);
  });

  test("classifier whole-input probe: a bare alias populates related.devices", () => {
    // "hap_ax2" is not matched by the device regexes (lowercase) — the searchAll alias
    // probe resolves it so related.devices still surfaces the device.
    const resp = searchAll("hap_ax2", 8);
    expect(resp.classified.device).toBeUndefined();
    const names = (resp.related.devices ?? []).map((d) => d.product_name);
    expect(names).toContain("hAP ax²");
  });

  test("whole-input probe resolves a concatenated spelling (#67)", () => {
    const resp = searchAll("hapax3", 8);
    expect(resp.classified.device).toBeUndefined();
    const names = (resp.related.devices ?? []).map((d) => d.product_name);
    expect(names).toContain("hAP ax3");
  });

  test("per-token probe: a device concatenation inside prose populates related.devices (#67)", () => {
    // Multi-token, so the whole-input probe never fires; 'hapax3' contains a digit,
    // so the per-token probe resolves it through the collapsed alias row.
    const resp = searchAll("hapax3 wifi settings", 8);
    expect(resp.classified.device).toBeUndefined();
    const names = (resp.related.devices ?? []).map((d) => d.product_name);
    expect(names).toContain("hAP ax3");
  });

  test("per-token probe skips bare-word tokens — no digit or code separator (#67)", () => {
    // 'gper' IS a stored alias, but inside prose a plain-letters token must stay
    // regex-gated (the Audience/KNOT/Cube class) — the guard keeps it unprobed.
    const resp = searchAll("gper wall mount", 8);
    expect(resp.related.devices ?? []).toHaveLength(0);
  });

  test("related.devices carries category + discontinued", () => {
    const resp = searchAll("Chateau", 8);
    const d = (resp.related.devices ?? [])[0];
    expect(d).toBeDefined();
    expect(d).toHaveProperty("category");
    expect(d).toHaveProperty("discontinued");
  });
});

// ---------------------------------------------------------------------------
// searchDeviceTests: cross-device test queries
// ---------------------------------------------------------------------------

describe("searchDeviceTests", () => {
  test("returns all test results with no filters", () => {
    const res = searchDeviceTests({});
    expect(res.results.length).toBe(4);
    expect(res.total).toBe(4);
  });

  test("filters by test_type", () => {
    const res = searchDeviceTests({ test_type: "ethernet" });
    expect(res.results.every((r) => r.test_type === "ethernet")).toBe(true);
    expect(res.results.length).toBe(3);
  });

  test("filters by test_type and mode", () => {
    const res = searchDeviceTests({ test_type: "ipsec", mode: "Single tunnel" });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].configuration).toBe("AES-128-CBC + SHA1");
  });

  test("configuration uses LIKE matching", () => {
    const res = searchDeviceTests({ configuration: "25 ip filter" });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].configuration).toBe("25 ip filter rules");
  });

  test("filters by packet_size", () => {
    const res = searchDeviceTests({ packet_size: 512 });
    expect(res.results.every((r) => r.packet_size === 512)).toBe(true);
  });

  test("filters by device name (substring match)", () => {
    const res = searchDeviceTests({ device: "hAP" });
    expect(res.results).toHaveLength(3);
    expect(res.results.every((r) => r.product_name.includes("hAP"))).toBe(true);
  });

  test("device filter combined with test_type", () => {
    const res = searchDeviceTests({ device: "hAP", test_type: "ethernet" });
    expect(res.results).toHaveLength(2);
    expect(res.results.every((r) => r.test_type === "ethernet")).toBe(true);
    expect(res.results.every((r) => r.product_name.includes("hAP"))).toBe(true);
  });

  test("device filter with no matches returns empty", () => {
    const res = searchDeviceTests({ device: "Audience" });
    expect(res.results).toHaveLength(0);
    expect(res.total).toBe(0);
  });

  test("device filter for RB5009 returns its test results", () => {
    const res = searchDeviceTests({ device: "RB5009" });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].product_name).toBe("RB5009UG+S+IN");
    expect(res.results[0].packet_size).toBe(1518);
  });

  test("sorts by mbps descending by default", () => {
    const res = searchDeviceTests({ test_type: "ethernet" });
    if (res.results.length >= 2) {
      const mbps = res.results.map((r) => r.throughput_mbps ?? 0);
      expect(mbps[0]).toBeGreaterThanOrEqual(mbps[1]);
    }
  });

  test("result shape has expected fields and no cpu fields", () => {
    const res = searchDeviceTests({ test_type: "ethernet" });
    const row = res.results[0];
    // Present: device identity + test data
    expect(row.product_name).toBeDefined();
    expect(row.product_code).toBeDefined();
    expect(row.architecture).toBeDefined();
    expect(row.test_type).toBeDefined();
    expect(row.mode).toBeDefined();
    expect(row.configuration).toBeDefined();
    expect(row.packet_size).toBeDefined();
    expect(row.throughput_mbps).toBeDefined();
    // Absent: cpu details (available via device_lookup)
    expect("cpu" in row).toBe(false);
    expect("cpu_cores" in row).toBe(false);
    expect("cpu_frequency" in row).toBe(false);
  });

  test("respects limit", () => {
    const res = searchDeviceTests({}, 1);
    expect(res.results).toHaveLength(1);
    expect(res.total).toBe(4);
  });

  test("prioritizes 512-byte rows when packet_size is unspecified", () => {
    // Fixtures: two 512B ethernet rows + one 1518B ethernet row (higher mbps) + one 1400B ipsec row.
    // Without 512B priority, the 1518B/19577 mbps row would lead. With priority, 512B rows lead.
    const res = searchDeviceTests({ test_type: "ethernet" });
    expect(res.results.length).toBeGreaterThanOrEqual(3);
    // All 512B rows must precede any non-512B row
    let sawNon512 = false;
    for (const row of res.results) {
      if (row.packet_size !== 512) sawNon512 = true;
      else if (sawNon512) {
        throw new Error(`512B row appeared after a non-512B row at packet_size=${row.packet_size}`);
      }
    }
    // Within the 512B bucket, mbps descending
    expect(res.results[0].packet_size).toBe(512);
    expect(res.results[0].throughput_mbps).toBe(9551.9);
  });

  test("explicit packet_size filter overrides 512B priority", () => {
    const res = searchDeviceTests({ packet_size: 1518 });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].packet_size).toBe(1518);
  });
});

describe("dataset CSV exports", () => {
  test("exports full device test results as CSV", () => {
    const csv = exportDeviceTestsCsv();
    const lines = csv.trim().split("\n");

    expect(lines[0]).toBe("product_name,product_code,architecture,cpu,cpu_cores,cpu_frequency,test_type,mode,configuration,packet_size,throughput_kpps,throughput_mbps,product_url");
    expect(lines).toHaveLength(5);
    expect(csv).toContain("hAP ax3");
    expect(csv).toContain("IPQ-6010");
    expect(csv).toContain("RB5009UG+S+IN");
    expect(csv).toContain("https://mikrotik.com/product/hap_ax3");
  });

  test("exports full device catalog as CSV", () => {
    const csv = exportDevicesCsv();
    const lines = csv.trim().split("\n");

    expect(lines[0]).toBe("product_name,product_code,architecture,cpu,cpu_cores,cpu_frequency,license_level,operating_system,ram,ram_mb,storage,storage_mb,dimensions,poe_in,poe_out,max_power_w,wireless_24_chains,wireless_5_chains,eth_fast,eth_gigabit,eth_2500,sfp_ports,sfp_plus_ports,eth_multigig,usb_ports,sim_slots,msrp_usd,product_url,block_diagram_url");
    expect(lines).toHaveLength(12); // header + 11 devices (6 original + 5 new fixtures)
    expect(csv).toContain("CCR2216-1G-12XS-2XQ");
    expect(csv).toContain("https://cdn.mikrotik.com/web-assets/product_files/hap_ax3_123.png");
    expect(lines[0].startsWith("id,")).toBe(false);
  });
});

describe("truncateDeviceTestResultsPrefer512", () => {
  test("keeps all 512B rows when truncating", () => {
    const rows = [
      { packet_size: 1518, id: "a" },
      { packet_size: 512, id: "b" },
      { packet_size: 64, id: "c" },
      { packet_size: 512, id: "d" },
    ];
    const res = truncateDeviceTestResultsPrefer512(rows, 2);

    expect(res.rows.map((r) => r.id)).toEqual(["b", "d"]);
    expect(res.omitted).toBe(2);
  });

  test("fills remaining slots with non-512 rows", () => {
    const rows = [
      { packet_size: 1518, id: "a" },
      { packet_size: 512, id: "b" },
      { packet_size: 64, id: "c" },
      { packet_size: 512, id: "d" },
    ];
    const res = truncateDeviceTestResultsPrefer512(rows, 3);

    expect(res.rows.map((r) => r.id)).toEqual(["b", "d", "a"]);
    expect(res.omitted).toBe(1);
  });

  test("returns all 512B rows even if they exceed maxRows", () => {
    const rows = [
      { packet_size: 512, id: "a" },
      { packet_size: 512, id: "b" },
      { packet_size: 1518, id: "c" },
      { packet_size: 512, id: "d" },
      { packet_size: 64, id: "e" },
    ];
    const res = truncateDeviceTestResultsPrefer512(rows, 2);

    expect(res.rows.map((r) => r.id)).toEqual(["a", "b", "d"]);
    expect(res.omitted).toBe(2);
  });
});

describe("getTestResultMeta", () => {
  test("returns distinct values", () => {
    const meta = getTestResultMeta();
    expect(meta.test_types).toContain("ethernet");
    expect(meta.test_types).toContain("ipsec");
    expect(meta.modes).toContain("Routing");
    expect(meta.packet_sizes).toContain(512);
  });
});

// ---------------------------------------------------------------------------
// Changelog Parser: parseChangelog
// ---------------------------------------------------------------------------

describe("parseChangelog", () => {
  test("parses header, regular and breaking entries", () => {
    const text = `What's new in 7.22 (2026-Mar-09 10:38):

!) certificate - added support for multiple ACME certificates
*) bgp - added BGP unnumbered support
*) bridge - added local and static MAC synchronization for MLAG`;

    const entries = parseChangelog(text);
    expect(entries).toHaveLength(3);
    expect(entries[0].version).toBe("7.22");
    expect(entries[0].released).toBe("2026-Mar-09 10:38");
    expect(entries[0].category).toBe("certificate");
    expect(entries[0].is_breaking).toBe(1);
    expect(entries[1].category).toBe("bgp");
    expect(entries[1].is_breaking).toBe(0);
    expect(entries[2].sort_order).toBe(2);
  });

  test("handles multi-line continuation", () => {
    const text = `What's new in 7.22 (2026-Mar-09 10:38):

*) bridge - added MLAG support per bridge interface (/interface/bridge/mlag menu is moved to
/interface/bridge; configuration is automatically updated after upgrade;
downgrading to an older version will result in MLAG configuration loss)`;

    const entries = parseChangelog(text);
    expect(entries).toHaveLength(1);
    expect(entries[0].description).toContain("MLAG configuration loss");
    expect(entries[0].description).toContain("added MLAG support");
  });

  test("extracts category correctly with comma-separated subsystems", () => {
    const text = `What's new in 7.22 (2026-Mar-09 10:38):

*) ike1,ike2 - improved netlink update handling`;

    const entries = parseChangelog(text);
    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe("ike1,ike2");
  });

  test("overrides version when expectedVersion is provided and header version differs", () => {
    const text = `What's new in 7.22 (2026-Mar-09 10:38):

*) bgp - some change`;

    const entries = parseChangelog(text, "7.22.1");
    // Header says 7.22, expectedVersion is 7.22.1 — since no entry has version 7.22.1,
    // the override applies
    expect(entries[0].version).toBe("7.22.1");
  });

  test("returns empty for non-changelog text", () => {
    const entries = parseChangelog("This is not a changelog.");
    expect(entries).toHaveLength(0);
  });

  test("handles entry without clear category separator", () => {
    const text = `What's new in 7.22 (2026-Mar-09 10:38):

*) fixed some general issue without a category separator`;

    const entries = parseChangelog(text);
    expect(entries).toHaveLength(1);
    expect(entries[0].category).toBe("other");
  });
});

// ---------------------------------------------------------------------------
// Changelog Search: searchChangelogs (DB integration)
// ---------------------------------------------------------------------------

describe("searchChangelogs", () => {
  test("FTS search finds entries by keyword", () => {
    const results = searchChangelogs("BGP");
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.category === "bgp")).toBe(true);
  });

  test("exact patch version stays exact", () => {
    const results = searchChangelogs("", { version: "7.22.1" });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.version).toBe("7.22.1");
    }
  });

  test("major.minor version filter preserves exact rows before patch fallback", () => {
    const results = searchChangelogs("", { version: "7.22" });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.version).toBe("7.22");
    }
    expect(results.some((r) => r.version === "7.22.1")).toBe(false);
  });

  test("major.minor version filter falls back to patch rows when exact rows are absent", () => {
    const results = searchChangelogs("", { version: "7.23" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.version === "7.23.1")).toBe(true);
  });

  test("generic major.minor version questions browse fallback patch rows", () => {
    const results = searchChangelogs("what changed in 7.23", { version: "7.23" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.version === "7.23.1")).toBe(true);
  });

  test("version range filter works (from_version exclusive, to_version inclusive)", () => {
    const results = searchChangelogs("", { fromVersion: "7.21", toVersion: "7.22.1" });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(["7.22", "7.22.1"]).toContain(r.version);
    }
    // Should not include 7.21 (from_version is exclusive)
    expect(results.some((r) => r.version === "7.21")).toBe(false);
  });

  test("category filter returns only that category", () => {
    const results = searchChangelogs("", { version: "7.22", category: "bgp" });
    expect(results.length).toBe(1);
    expect(results[0].category).toBe("bgp");
  });

  test("breaking_only filter returns only breaking entries", () => {
    const results = searchChangelogs("", { breakingOnly: true });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.is_breaking).toBe(1);
    }
  });

  test("FTS combined with version range", () => {
    // from_version is exclusive, so use 7.21 to include 7.22
    const results = searchChangelogs("MLAG", { fromVersion: "7.21", toVersion: "7.22" });
    expect(results.length).toBe(1);
    expect(results[0].category).toBe("bridge");
  });

  test("returns empty for non-matching query", () => {
    const results = searchChangelogs("nonexistent-feature-xyz");
    expect(results).toHaveLength(0);
  });

  test("returns empty for version with no data", () => {
    const results = searchChangelogs("", { version: "6.49" });
    expect(results).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Schema health: verify initDb creates all expected tables and triggers
// ---------------------------------------------------------------------------

describe("schema", () => {
  function tableNames(): string[] {
    const rows = db.prepare(
      "SELECT name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name"
    ).all() as { name: string }[];
    return rows.map((r) => r.name);
  }

  function triggerNames(): string[] {
    const rows = db.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'trigger' ORDER BY name"
    ).all() as { name: string }[];
    return rows.map((r) => r.name);
  }

  test("all core tables exist", () => {
    const names = tableNames();
    const expected = [
      "pages", "properties", "callouts", "sections",
      "page_tables", "page_table_rows", "page_table_cells",
      "commands", "command_path_sets", "command_version_sets", "ros_versions",
      "devices", "device_test_results", "changelogs", "schema_migrations",
      "videos", "video_segments",
      "skills", "skill_references",
    ];
    for (const table of expected) {
      expect(names).toContain(table);
    }
  });

  test("all FTS5 virtual tables exist", () => {
    const names = tableNames();
    const expected = ["pages_fts", "properties_fts", "callouts_fts", "devices_fts", "changelogs_fts", "videos_fts", "video_segments_fts", "skills_fts"];
    for (const fts of expected) {
      expect(names).toContain(fts);
    }
  });

  test("content-sync triggers exist for pages", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("pages_ai");
    expect(triggers).toContain("pages_ad");
    expect(triggers).toContain("pages_au");
  });

  test("content-sync triggers exist for properties", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("props_ai");
    expect(triggers).toContain("props_ad");
    expect(triggers).toContain("props_au");
  });

  test("content-sync triggers exist for callouts", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("callouts_ai");
    expect(triggers).toContain("callouts_ad");
    expect(triggers).toContain("callouts_au");
  });

  test("content-sync triggers exist for devices", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("devices_ai");
    expect(triggers).toContain("devices_ad");
    expect(triggers).toContain("devices_au");
  });

  test("content-sync triggers exist for changelogs", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("changelogs_ai");
    expect(triggers).toContain("changelogs_ad");
    expect(triggers).toContain("changelogs_au");
  });

  test("content-sync triggers exist for videos", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("videos_ai");
    expect(triggers).toContain("videos_ad");
    expect(triggers).toContain("videos_au");
  });

  test("content-sync triggers exist for video_segments", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("video_segs_ai");
    expect(triggers).toContain("video_segs_ad");
    expect(triggers).toContain("video_segs_au");
  });

  test("content-sync triggers exist for dude_pages", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("dude_pages_ai");
    expect(triggers).toContain("dude_pages_ad");
    expect(triggers).toContain("dude_pages_au");
  });

  test("content-sync triggers exist for skills", () => {
    const triggers = triggerNames();
    expect(triggers).toContain("skills_ai");
    expect(triggers).toContain("skills_ad");
    expect(triggers).toContain("skills_au");
  });

  test("PRAGMA user_version matches SCHEMA_VERSION", () => {
    const result = checkSchemaVersion();
    expect(result.ok).toBe(true);
    expect(result.actual).toBe(SCHEMA_VERSION);
    expect(result.expected).toBe(SCHEMA_VERSION);
  });

  test("db_meta table exists with key/value shape and read/write helpers work", async () => {
    const cols = db.prepare("PRAGMA table_info(db_meta)").all() as Array<{ name: string; type: string }>;
    const colNames = cols.map((c) => c.name);
    expect(colNames).toContain("key");
    expect(colNames).toContain("value");

    const { setDbMeta, getDbMeta, getAllDbMeta } = await import("./db.ts");
    setDbMeta("release_tag", "v0.0.0-test");
    setDbMeta("built_at", "2026-04-21T00:00:00Z");
    expect(getDbMeta("release_tag")).toBe("v0.0.0-test");
    expect(getDbMeta("missing_key")).toBeNull();
    // Upsert
    setDbMeta("release_tag", "v0.0.1-test");
    expect(getDbMeta("release_tag")).toBe("v0.0.1-test");
    const all = getAllDbMeta();
    expect(all.release_tag).toBe("v0.0.1-test");
    expect(all.built_at).toBe("2026-04-21T00:00:00Z");
  });
});

// ---------------------------------------------------------------------------
// getDbStats: version range uses semantic sort (not lexicographic)
// ---------------------------------------------------------------------------

describe("getCommandVersionRange", () => {
  // `9.1beta2` sorts after `9.1beta10` as text, so a comparator that drops the prerelease counter
  // ties them and reports whichever SQLite returned last: the older beta2.
  afterAll(() => {
    for (const v of ["9.1beta2", "9.1beta10"]) replaceVersionPaths(db, v, []);
  });

  test("orders prerelease counters numerically, so the newest beta is the maximum", () => {
    for (const v of ["9.1beta2", "9.1beta10"]) replaceVersionPaths(db, v, ["/ip"]);
    expect(getCommandVersionRange().max).toBe("9.1beta10");
  });
});

describe("getDbStats", () => {
  test("version range is semantically sorted (7.9 < 7.10.2 < 7.22)", () => {
    const stats = getDbStats();
    // Fixtures have 7.9, 7.10.2, 7.22 — lexicographic MIN would give "7.10.2", not "7.9"
    expect(stats.ros_version_min).toBe("7.9");
    expect(stats.ros_version_max).toBe("7.22");
  });

  test("reports each docs store's manual version from db_meta (#187)", () => {
    db.run("INSERT OR REPLACE INTO db_meta (key, value) VALUES ('docs_manual_version', '7.26')");
    try {
      expect(getDbStats().manual_version).toEqual({ docs: "7.26", cli_reference: null });
      // Distinct values, so a swapped or misspelled key mapping can't pass.
      db.run("INSERT OR REPLACE INTO db_meta (key, value) VALUES ('cliref_manual_version', '7.25')");
      expect(getDbStats().manual_version).toEqual({ docs: "7.26", cli_reference: "7.25" });
    } finally {
      db.run("DELETE FROM db_meta WHERE key IN ('docs_manual_version', 'cliref_manual_version')");
    }
  });

  test("includes skills count", () => {
    const stats = getDbStats();
    expect(stats).toHaveProperty("skills");
    expect(typeof stats.skills).toBe("number");
  });

  test("exposes a provenance block with a grounding verdict (#94)", () => {
    // A sibling test writes db_meta on the shared in-memory DB; clear it so this
    // test controls its own provenance state (verdict logic itself is unit-tested
    // in paths.test.ts — here we only assert getDbStats wires the block through).
    db.run("DELETE FROM db_meta");
    const stats = getDbStats();
    expect(stats).toHaveProperty("provenance");
    const p = stats.provenance;
    expect(p.schema_version_pragma).toBe(SCHEMA_VERSION);
    expect(p.code_schema_version).toBe(SCHEMA_VERSION);
    expect(p.grounding).toHaveProperty("status");
    expect(typeof p.grounding.ok).toBe("boolean");
    // No release_tag/source_commit stamped → a genuinely unstamped local build.
    expect(p.grounding.status).toBe("unstamped");
    expect(p.grounding.ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Skills: agent guides from tikoci/routeros-skills
// ---------------------------------------------------------------------------

describe("skills", () => {
  // Insert fixture data for skills tests
  beforeAll(() => {
    db.run("DELETE FROM skill_references");
    db.run("DELETE FROM skills");

    db.run(`INSERT INTO skills (name, description, content, source_repo, source_sha, source_url, word_count, extracted_at)
      VALUES ('routeros-test-skill', 'Test skill for unit tests', 'This is test content for the skill.', 'tikoci/routeros-skills', 'abc123', 'https://github.com/tikoci/routeros-skills/blob/abc123/routeros-test-skill/SKILL.md', 7, '2025-01-01T00:00:00Z')`);

    const row = db.prepare("SELECT id FROM skills WHERE name = 'routeros-test-skill'").get() as { id: number };

    db.run(`INSERT INTO skill_references (skill_id, path, filename, content, word_count)
      VALUES (${row.id}, 'references/test-ref.md', 'test-ref.md', 'Reference content here.', 3)`);
  });

  test("listSkills returns all skills", () => {
    const skills = listSkills();
    expect(skills.length).toBeGreaterThanOrEqual(1);
    const testSkill = skills.find(s => s.name === "routeros-test-skill");
    expect(testSkill).toBeDefined();
    if (!testSkill) throw new Error("Expected test skill to exist");
    expect(testSkill.description).toBe("Test skill for unit tests");
    expect(testSkill.word_count).toBe(7);
    expect(testSkill.ref_count).toBe(1);
  });

  test("getSkill returns full skill with provenance and references", () => {
    const skill = getSkill("routeros-test-skill");
    expect(skill).not.toBeNull();
    if (!skill) throw new Error("Expected skill details to exist");
    expect(skill.name).toBe("routeros-test-skill");
    expect(skill.content).toBe("This is test content for the skill.");
    expect(skill.provenance).toContain("PROVENANCE");
    expect(skill.provenance).toContain("tikoci/routeros-skills");
    expect(skill.source_sha).toBe("abc123");
    expect(skill.references).toHaveLength(1);
    expect(skill.references[0]?.filename).toBe("test-ref.md");
  });

  test("getSkill is case-insensitive", () => {
    const skill = getSkill("ROUTEROS-TEST-SKILL");
    expect(skill).not.toBeNull();
    if (!skill) throw new Error("Expected case-insensitive skill lookup to work");
    expect(skill.name).toBe("routeros-test-skill");
  });

  test("getSkill returns null for nonexistent skill", () => {
    const skill = getSkill("nonexistent-skill");
    expect(skill).toBeNull();
  });

  test("getSkillReference returns a specific reference file", () => {
    const ref = getSkillReference("routeros-test-skill", "test-ref.md");
    expect(ref).not.toBeNull();
    if (!ref) throw new Error("Expected skill reference to exist");
    expect(ref.content).toBe("Reference content here.");
    expect(ref.word_count).toBe(3);
  });

  test("getSkillReference returns null for nonexistent reference", () => {
    const ref = getSkillReference("routeros-test-skill", "nonexistent.md");
    expect(ref).toBeNull();
  });

  test("FTS5 indexes skill content via triggers", () => {
    const results = db.prepare(
      "SELECT rowid FROM skills_fts WHERE skills_fts MATCH 'test'"
    ).all();
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// parseVtt: WebVTT parsing (pure function, no DB)
// ---------------------------------------------------------------------------

describe("parseVtt", () => {
  const SIMPLE_VTT = `WEBVTT
Kind: captions
Language: en

00:00:01.000 --> 00:00:04.000
Hello and welcome to the VLAN tutorial.

00:00:04.000 --> 00:00:07.000
Hello and welcome to the VLAN tutorial. Today we will cover trunking.

00:00:07.000 --> 00:00:10.000
Today we will cover trunking. Let us begin.
`;

  test("parses cue start times correctly", () => {
    const cues = parseVtt(SIMPLE_VTT);
    expect(cues.length).toBeGreaterThan(0);
    expect(cues[0].start_s).toBe(1);
  });

  test("deduplicates overlapping auto-caption cues", () => {
    // Second cue text is suffix of third — only unique segments should survive
    const cues = parseVtt(SIMPLE_VTT);
    // All cue texts should be unique (no exact duplicates)
    const texts = cues.map((c) => c.text);
    const unique = new Set(texts);
    expect(unique.size).toBe(texts.length);
  });

  test("returns empty array for empty input", () => {
    expect(parseVtt("")).toEqual([]);
  });

  test("returns empty array for header-only VTT", () => {
    expect(parseVtt("WEBVTT\nKind: captions\n")).toEqual([]);
  });

  test("strips HTML tags from cue text", () => {
    const vtt = `WEBVTT\n\n00:00:01.000 --> 00:00:03.000\n<b>Bold text</b> and <i>italic</i>.\n`;
    const cues = parseVtt(vtt);
    expect(cues[0].text).not.toContain("<b>");
    expect(cues[0].text).toBe("Bold text and italic.");
  });

  test("drops malformed cue markup without leaking tag fragments", () => {
    const vtt = `WEBVTT\n\n00:00:01.000 --> 00:00:03.000\n<scr<script>ipt>alert</scr<script>ipt> safe text.\n`;
    const cues = parseVtt(vtt);
    expect(cues[0].text).toBe("safe text.");
  });

  test("recovers plain text after malformed cue markup", () => {
    const vtt = `WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nClick here<a h<a href='x'>ref='evil'>safe text.\n`;
    const cues = parseVtt(vtt);
    expect(cues[0].text).toBe("Click heresafe text.");
  });
});

// ---------------------------------------------------------------------------
// segmentTranscript: chapter grouping (pure function, no DB)
// ---------------------------------------------------------------------------

describe("segmentTranscript", () => {
  const cues = [
    { start_s: 0, text: "Introduction begins now." },
    { start_s: 10, text: "This covers the basics." },
    { start_s: 60, text: "Chapter two starts here." },
    { start_s: 90, text: "Configuration details follow." },
  ];

  test("single segment when no chapters provided", () => {
    const segments = segmentTranscript(cues);
    expect(segments).toHaveLength(1);
    expect(segments[0].chapter_title).toBeNull();
    expect(segments[0].start_s).toBe(0);
    expect(segments[0].end_s).toBeNull();
    expect(segments[0].transcript).toContain("Introduction begins now.");
  });

  test("splits by chapter boundaries", () => {
    const chapters = [
      { title: "Introduction", start_time: 0, end_time: 60 },
      { title: "Configuration", start_time: 60, end_time: 120 },
    ];
    const segments = segmentTranscript(cues, chapters);
    expect(segments).toHaveLength(2);
    expect(segments[0].chapter_title).toBe("Introduction");
    expect(segments[1].chapter_title).toBe("Configuration");
  });

  test("cues are assigned to correct chapters", () => {
    const chapters = [
      { title: "Introduction", start_time: 0, end_time: 60 },
      { title: "Configuration", start_time: 60, end_time: 120 },
    ];
    const segments = segmentTranscript(cues, chapters);
    expect(segments[0].transcript).toContain("Introduction begins now.");
    expect(segments[0].transcript).not.toContain("Chapter two");
    expect(segments[1].transcript).toContain("Chapter two starts here.");
  });

  test("chapter start_s and end_s are set correctly", () => {
    const chapters = [
      { title: "Intro", start_time: 0, end_time: 60 },
      { title: "Body", start_time: 60, end_time: 300 },
    ];
    const segments = segmentTranscript(cues, chapters);
    expect(segments[0].start_s).toBe(0);
    expect(segments[0].end_s).toBe(60); // next chapter start
    expect(segments[1].start_s).toBe(60);
    expect(segments[1].end_s).toBe(300);
  });
});

// ---------------------------------------------------------------------------
// searchVideos: FTS against video_segments_fts (integration, uses fixture DB)
// ---------------------------------------------------------------------------

describe("searchVideos", () => {
  test("finds segments matching query", () => {
    const results = searchVideos("VLAN trunking bridge");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe("RouterOS VLAN Tutorial");
  });

  test("returns video_id and url", () => {
    const results = searchVideos("VLAN");
    expect(results[0].video_id).toBe("abc123");
    expect(results[0].url).toContain("youtube.com");
  });

  test("returns chapter_title when available", () => {
    const results = searchVideos("vlan filtering bridge");
    const chapterResult = results.find((r) => r.chapter_title !== null);
    expect(chapterResult).toBeDefined();
  });

  test("returns null chapter_title for no-chapter video", () => {
    const results = searchVideos("BGP peering route reflection");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].chapter_title).toBeNull();
  });

  test("surfaces a changelog-titled video whose transcript never says 'changelog' (issue #89)", () => {
    // "changelog" and "7.23" appear only in the title; segment-only search buried this at #15.
    const results = searchVideos("changelog 7.23 routeros");
    expect(results[0].video_id).toBe("chg723");
    // Proves the hit came from the title, not the narration.
    expect(results[0].excerpt.toLowerCase()).toContain("changelog");
  });

  test("a video's multiple matching segments don't crowd out distinct videos (issue #89 dedup)", () => {
    // video 4 (perf-a) has 3 matching segments, video 5 (perf-b) has 1 — both transcript-only.
    const results = searchVideos("gigabit throughput tuning", 2);
    const ids = results.map((r) => r.video_id);
    expect(new Set(ids).size).toBe(ids.length); // each video appears at most once
    expect(ids).toContain("perf-b"); // not hidden behind perf-a's three segments
    expect(results.length).toBe(2);
  });

  test("returns empty array for empty query", () => {
    expect(searchVideos("")).toEqual([]);
  });

  test("respects limit parameter", () => {
    const results = searchVideos("RouterOS", 1);
    expect(results.length).toBeLessThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// searchDude: FTS against dude_pages_fts (integration, uses fixture DB)
// ---------------------------------------------------------------------------

describe("searchDude", () => {
  test("finds pages matching query", () => {
    const results = searchDude("probes SNMP");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe("Probes");
  });

  test("returns image_count for pages with images", () => {
    const results = searchDude("probes");
    expect(results[0].image_count).toBe(2);
  });

  test("returns version field", () => {
    const results = searchDude("probes");
    expect(results[0].version).toBe("v6");
  });

  test("finds v3 pages", () => {
    const results = searchDude("notifications email");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].version).toBe("v3");
  });

  test("AND→OR fallback finds results", () => {
    const results = searchDude("device discovery subnet ICMP");
    expect(results.length).toBeGreaterThan(0);
  });

  test("returns empty array for empty query", () => {
    expect(searchDude("")).toEqual([]);
  });

  test("respects limit parameter", () => {
    const results = searchDude("dude", 1);
    expect(results.length).toBeLessThanOrEqual(1);
  });

  test("searchPages adds a Dude-specific hint for explicit Dude queries", () => {
    const results = searchPages("the dude probes");
    expect(results.note).toContain("routeros_dude_search");
  });
});

// ---------------------------------------------------------------------------
// getDudePage: full page retrieval with images (integration, uses fixture DB)
// ---------------------------------------------------------------------------

describe("getDudePage", () => {
  test("returns page by ID with images", () => {
    const page = getDudePage(1);
    expect(page).not.toBeNull();
    expect(page?.title).toBe("Probes");
    expect(page?.images.length).toBe(2);
    expect(page?.images[0]?.filename).toBe("Dude-probes-all.JPG");
  });

  test("returns page by title", () => {
    const page = getDudePage("Probes");
    expect(page).not.toBeNull();
    expect(page?.id).toBe(1);
  });

  test("returns page by slug", () => {
    const page = getDudePage("Device_discovery");
    expect(page).not.toBeNull();
    expect(page?.title).toBe("Device Discovery");
    expect(page?.images.length).toBe(1);
  });

  test("returns null for non-existent page", () => {
    expect(getDudePage(999)).toBeNull();
    expect(getDudePage("NonExistent")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// KNOWN_TOPICS
// ---------------------------------------------------------------------------

describe("KNOWN_TOPICS", () => {
  test("contains core RouterOS subsystems", () => {
    expect(KNOWN_TOPICS.has("firewall")).toBe(true);
    expect(KNOWN_TOPICS.has("bridge")).toBe(true);
    expect(KNOWN_TOPICS.has("bgp")).toBe(true);
    expect(KNOWN_TOPICS.has("ospf")).toBe(true);
    expect(KNOWN_TOPICS.has("container")).toBe(true);
    expect(KNOWN_TOPICS.has("wifi")).toBe(true);
    expect(KNOWN_TOPICS.has("ipsec")).toBe(true);
    expect(KNOWN_TOPICS.has("dns")).toBe(true);
  });

  test("contains changelog-derived categories", () => {
    expect(KNOWN_TOPICS.has("winbox")).toBe(true);
    expect(KNOWN_TOPICS.has("hotspot")).toBe(true);
    expect(KNOWN_TOPICS.has("lte")).toBe(true);
    expect(KNOWN_TOPICS.has("wireguard")).toBe(true);
    expect(KNOWN_TOPICS.has("zerotier")).toBe(true);
  });

  test("contains top-level command paths", () => {
    expect(KNOWN_TOPICS.has("ip")).toBe(true);
    expect(KNOWN_TOPICS.has("system")).toBe(true);
    expect(KNOWN_TOPICS.has("interface")).toBe(true);
    expect(KNOWN_TOPICS.has("app")).toBe(true);
  });

  test("does not contain stop words", () => {
    expect(KNOWN_TOPICS.has("the")).toBe(false);
    expect(KNOWN_TOPICS.has("how")).toBe(false);
    expect(KNOWN_TOPICS.has("configure")).toBe(false);
  });

  test("has reasonable size (80-200 entries)", () => {
    expect(KNOWN_TOPICS.size).toBeGreaterThanOrEqual(80);
    expect(KNOWN_TOPICS.size).toBeLessThanOrEqual(200);
  });
});

// ---------------------------------------------------------------------------
// Glossary
// ---------------------------------------------------------------------------

describe("lookupGlossary", () => {
  test("finds exact term match", () => {
    const result = lookupGlossary("chr");
    expect(result).not.toBeNull();
    expect(result?.term).toBe("chr");
    expect(result?.definition).toContain("Cloud Hosted Router");
    expect(result?.category).toBe("product");
  });

  test("case-insensitive lookup", () => {
    const result = lookupGlossary("CHR");
    expect(result).not.toBeNull();
    expect(result?.term).toBe("chr");
  });

  test("finds term by alias", () => {
    const result = lookupGlossary("openvpn");
    expect(result).not.toBeNull();
    expect(result?.term).toBe("ovpn");
  });

  test("returns null for unknown term", () => {
    expect(lookupGlossary("nonexistentterm")).toBeNull();
  });

  test("returns null for empty input", () => {
    expect(lookupGlossary("")).toBeNull();
  });

  test("search_hint field is populated", () => {
    const result = lookupGlossary("capsman");
    expect(result).not.toBeNull();
    expect(result?.search_hint).toBeTruthy();
    expect(result?.search_hint).toContain("CAPsMAN");
  });
});

describe("listGlossary", () => {
  test("returns all entries when no category", () => {
    const entries = listGlossary();
    expect(entries.length).toBeGreaterThanOrEqual(40);
  });

  test("filters by category", () => {
    const products = listGlossary("product");
    expect(products.length).toBeGreaterThan(0);
    expect(products.every(e => e.category === "product")).toBe(true);
  });

  test("returns empty for non-existent category", () => {
    expect(listGlossary("nonexistent")).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// CLI Reference search (#271)
// ---------------------------------------------------------------------------

describe("searchAll cli_reference", () => {
  const ID = 27100;
  type Field = [name: string, description: string, kind?: "Read-only Argument"];
  const menus: Array<{ path: string; type?: string; version?: string; description?: string; fields?: Field[]; flags?: Array<[string, string]> }> = [
    {
      path: "orbit",
      description: "The [Orbit](./docs/vpn/elsewhere.md) overlay joins\nremote sites.",
      fields: [["moons", "List of moons the instance is connected to.", "Read-only Argument"], ["port", "UDP port. See [ports](/docs/ports)."], ["description-of-orbit", ""]],
      flags: [["quarantined", "The controller refused it."]],
    },
    { path: "orbit/renew", type: "Command", description: "Renew the orbit moons." },
    { path: "dude/ros/orbit", fields: [["moons", "List of moons the instance is connected to."]] },
    { path: "orbit", type: "Command", description: "Same path as the menu." },
    // One path, two entries: only the second has the field people ask for.
    { path: "orbit/port", description: "First entry.", fields: [["learn-limit", "Set a limit."]] },
    { path: "orbit/port", fields: [["ingress-rate", "Rate limit."]] },
    // Ranks above /orbit/server for "lease time", but its field is not the answer.
    { path: "orbit/pool", description: "Lease time, lease time.", fields: [["store-leases-disk", "How often leases are written."]] },
    { path: "orbit/server", description: "Hands out addresses to the clients of a network.", fields: [["lease-time", "How long a client keeps its address."]] },
    // "bridge" is only in the path and "vlan" only in a field; the other menu has both side by side.
    { path: "tint/bridge", fields: [["vlan-tint", ""], ["tint-vlan", ""], ["tint", ""], ["vlan", ""]] },
    { path: "probe/segment", fields: [["mark", "What this menu does with the frames of a network segment when a bridge VLAN gives them a tint, and what it does with all others."]] },
    { path: "probe/server", fields: [["lease-time", "How long all clients keep an address."], ["lease", "Kind of lease."]] },
    { path: "probe/server/lease", description: "One client.", fields: [["lease-time", "Overrides the lease time of the server for this client."]] },
    { path: "probe/dock", fields: [["relay", "Relay profile."], ["relay.lease-mode", "Mode."], ["dock", "Where."], ["dock-changes", "How often the setting changed.", "Read-only Argument"]] },
    // Has every word of "ingress-rate in / orbit / port", so only reading the path leads to /orbit/port.
    { path: "tint/orbit/port", description: "Ingress-rate of the orbit port. Ingress-rate, orbit, port.", fields: [["ingress-rate", "Ingress-rate, orbit, port."]] },
    { path: "orbit/dhcp-relay", fields: [["dhcp-relay-options", "Options."]] },
    { path: "orbit/legacy", version: "9.1", description: "Only the older tree has gyroscopes." },
  ];

  beforeAll(() => {
    db.run(`INSERT INTO cliref_trees (manual_version, base_url, is_default, fetched_at, retained, llms_txt, llms_sha256, landing_markdown, landing_sha256)
      VALUES ('9.2', 'https://example.invalid/', 1, 'x', 0, '', '', '', ''), ('9.1', 'https://example.invalid/9.1/', 0, 'x', 0, '', '', '', '')`);
    for (const [i, m] of menus.entries()) {
      const id = ID + i;
      const version = m.version ?? "9.2";
      db.run(
        `INSERT INTO cliref_pages (id,manual_version,slug,url,toc_name,toc_group,source_title,source_markdown,source_sha256,source_order)
         VALUES (?,?,?,?,'','','','','',?)`,
        [id, version, `${m.path}-${i}`, `https://example.invalid/${version}/${i}`, i],
      );
      db.run(
        `INSERT INTO cliref_entries (id,page_id,source_heading,source_path,source_type,heading_level,description_markdown,source_order,source_line,source_end_line)
         VALUES (?,?,'',?,?,1,?,0,1,1)`,
        [id, id, m.path, m.type ?? "Directory", m.description ?? ""],
      );
      for (const [n, [name, description, kind]] of (m.fields ?? []).entries()) {
        db.run(
          `INSERT INTO cliref_fields (entry_id,field_kind,name,raw_type,mandatory,unsettable,description_markdown,source_order,source_line)
           VALUES (?,?,?,'num',0,0,?,?,1)`,
          [id, kind ?? "Argument", name, description, n],
        );
      }
      for (const [n, [name, description]] of (m.flags ?? []).entries()) {
        db.run("INSERT INTO cliref_flags (entry_id,flag,name,description_markdown,source_order,source_line) VALUES (?,'Q',?,?,?,1)", [id, name, description, n]);
      }
    }
    rebuildClirefSearch();
  });

  afterAll(() => {
    const ids = `BETWEEN ${ID} AND ${ID + 99}`;
    db.run(`DELETE FROM cliref_flags WHERE entry_id ${ids}`);
    db.run(`DELETE FROM cliref_fields WHERE entry_id ${ids}`);
    db.run(`DELETE FROM cliref_entries WHERE id ${ids}`);
    db.run(`DELETE FROM cliref_pages WHERE id ${ids}`);
    db.run("DELETE FROM cliref_trees WHERE manual_version IN ('9.1', '9.2')");
    rebuildClirefSearch();
  });

  const paths = (query: string) => searchAll(query).cli_reference.map((m) => m.path);

  test("finds a menu by a field no manual page mentions, and shows that field", () => {
    const res = searchAll("orbit moons");
    // The menu leads its own command and The Dude's copy; the command sharing its path adds no second result.
    expect(res.cli_reference.map((m) => m.path)).toEqual(["/orbit", "/orbit/renew", "/dude/ros/orbit"]);
    expect(res.cli_reference[0]).toEqual({
      path: "/orbit",
      type: "Directory",
      url: "https://example.invalid/9.2/0",
      manual_version: "9.2",
      description: "The Orbit overlay joins remote sites.",
      matched_fields: [{ name: "moons", read_only: true, type: "num", description: "List of moons the instance is connected to." }],
    });
    expect(res.next_steps).toContain('routeros_lookup_property name="moons" command_path="/orbit" — full description of moons in /orbit');
    expect(res.note ?? "").not.toContain("Nothing matched");
  });

  test("words can be spread over the path, the description, fields and flags", () => {
    expect(paths("overlay udp quarantined")[0]).toBe("/orbit");
  });

  test("words that page search wants close together lead; menus with them in different columns fill the rest", () => {
    expect(paths("bridge vlan tint")).toEqual(["/probe/segment", "/tint/bridge"]);
    expect(searchCliReference("bridge vlan tint", 1).menus.map((m) => m.path)).toEqual(["/probe/segment"]);
  });

  test("link targets are not searchable text", () => {
    expect(paths("elsewhere")).toEqual([]);
  });

  test("a path in the question leads whatever its rank", () => {
    expect(paths("/orbit/renew").slice(0, 2)).toEqual(["/orbit/renew", "/orbit"]);
    expect(paths("/orbit renew")[0]).toBe("/orbit/renew");
    expect(paths("/orbit renew?")[0]).toBe("/orbit/renew");
    expect(paths("/orbit")[0]).toBe("/orbit");
    // The path ends where the documented menus do; the rest names a field.
    const { menus: found, best_field } = searchCliReference("/orbit port ingress-rate", 3, { command_path: "/orbit/port/ingress-rate" });
    expect(found[0]?.path).toBe("/orbit/port");
    expect(best_field).toEqual({ path: "/orbit/port", name: "ingress-rate" });
  });

  test("without a match on every word, two shared words are enough and one is not", () => {
    expect(paths("orbit moons unmatched")[0]).toBe("/orbit");
    expect(paths("moons unmatched words")).toEqual([]);
    expect(paths("moons moons unmatched")).toEqual([]);
  });

  test("a device question gets no loose matches, and version words match no menu", () => {
    expect(searchCliReference("orbit moons unmatched", 3, { device: "hAP" }).menus).toEqual([]);
    expect(searchCliReference("what changed in 9.2", 3, { version: "9.2" }).menus).toEqual([]);
    expect(searchCliReference("orbit moons changes in 9.2", 3, { version: "9.2" }).menus[0]?.path).toBe("/orbit");
  });

  test("a device only its alias identifies gets no loose matches either", () => {
    expect(searchAll("hapax3 orbit moons").classified.device).toBeUndefined();
    expect(paths("hapax3 orbit moons")).toEqual([]);
    // "hex- or string-encoded" is about no hEX, but a stray hyphen doesn't hide a model.
    db.run("INSERT INTO device_aliases (alias, rosetta_device_id, source) VALUES ('hex', 'hap-ax3', 'collapsed')");
    try {
      expect(searchAll("hex- or unmatched orbit moons").related.devices).toBeUndefined();
      expect(paths("hex- or unmatched orbit moons")[0]).toBe("/orbit");
      expect(paths("hex- unmatched orbit moons")).toEqual([]);
    } finally {
      db.run("DELETE FROM device_aliases WHERE alias = 'hex'");
    }
    expect(paths("gper- or unmatched orbit moons")).toEqual([]);
    expect(searchAll("hapax3- or unmatched orbit moons").related.devices?.[0]?.product_name).toBe("hAP ax3");
  });

  test("paths named anywhere in a question lead, and next_steps stays on them", () => {
    for (const q of ["What does ingress-rate do in /orbit/port?", "what does ingress-rate do in /orbit port", "ingress-rate (`/orbit/port`)", "10.0.0.0/24 and/or ingress-rate in /orbit/port"]) {
      const { menus: found, best_field } = searchCliReference(q);
      expect(found[0]?.path).toBe("/orbit/port");
      expect(best_field).toEqual({ path: "/orbit/port", name: "ingress-rate" });
    }
    // A path at the start stays first, whatever slashes follow; a slash on its own starts no path.
    const start = (q: string) => searchCliReference(q, 3, { command_path: "/orbit" });
    expect(start("orbit port set ingress-rate=1; /orbit/pool print").menus.map((m) => m.path).slice(0, 2)).toEqual(["/orbit/port", "/orbit/pool"]);
    expect(start("orbit / port / pool ingress-rate")).toMatchObject({ menus: [{ path: "/orbit/port" }], best_field: { path: "/orbit/port", name: "ingress-rate" } });
    // Spaces around the slashes, inside prose too; but punctuation or a new "/" ends a path.
    for (const q of ["ingress-rate in / orbit / port", "ingress-rate in orbit / port", "ingress-rate in orbit/port"]) {
      expect(searchCliReference(q).best_field).toEqual({ path: "/orbit/port", name: "ingress-rate" });
    }
    for (const q of ["Compare /orbit, /orbit/pool", "/orbit; /orbit/pool print", "/orbit /orbit/pool", "/orbit,/orbit/pool", "/orbit, port and /orbit/pool"]) {
      expect(paths(q).slice(0, 2)).toEqual(["/orbit", "/orbit/pool"]);
    }
    expect(paths("unmatched / orbit")).toEqual([]);
    expect(start("orbit moons in /orbit/pool").menus[0]?.path).toBe("/orbit/pool");
    expect(start("orbit moons").menus[0]?.path).toBe("/orbit");
    expect(paths("difference between /orbit/server and /orbit/pool").slice(0, 2)).toEqual(["/orbit/server", "/orbit/pool"]);
  });

  test("the field a question names wins over one that shares its words", () => {
    const best = (q: string) => searchCliReference(q, 3, { command_path: "/probe" }).best_field;
    // A dotted name, not the plain field it starts with.
    expect(best("What does relay.lease-mode do in /probe/dock?")).toEqual({ path: "/probe/dock", name: "relay.lease-mode" });
    expect(best("relay lease mode in /probe/dock")).toEqual({ path: "/probe/dock", name: "relay.lease-mode" });
    expect(best("What does relay do in /probe/dock?")).toEqual({ path: "/probe/dock", name: "relay" });
    // A field named like its menu.
    expect(best("How can I change the dock setting in /probe/dock?")).toEqual({ path: "/probe/dock", name: "dock" });
    for (const end of [".", "...", "!", ",", ":", ")"]) {
      expect(best(`The relay is up. In /probe/dock, explain the dock setting${end}`)).toEqual({ path: "/probe/dock", name: "dock" });
      expect(best(`The dock is up. In /probe/dock, explain relay.lease-mode${end}`)).toEqual({ path: "/probe/dock", name: "relay.lease-mode" });
    }
    expect(best("What does dock=moon2 do in /probe/dock?")).toEqual({ path: "/probe/dock", name: "dock" });
    // A field set in the question, not the menu of that name.
    expect(best("What does /probe/server lease=static mean?")).toEqual({ path: "/probe/server", name: "lease" });
    expect(best("What does the /probe/server lease field do?")).toEqual({ path: "/probe/server", name: "lease" });
    expect(best("/probe/server lease property")).toEqual({ path: "/probe/server", name: "lease" });
    // "lease time" is a field of the server, "lease print" a menu below it.
    expect(best("How do I set the default /probe/server lease time to 1h?")).toEqual({ path: "/probe/server", name: "lease-time" });
    expect(paths("/probe/server lease print")[0]).toBe("/probe/server/lease");
    expect(best("/probe/server/lease lease-time")).toEqual({ path: "/probe/server/lease", name: "lease-time" });
  });

  test("part of an IP address is not a RouterOS version", () => {
    const res = searchAll("orbit moons for 192.168.7.24/32");
    expect(res.classified.version).toBeUndefined();
    expect(res.note ?? "").not.toContain("cli_reference describes");
    expect(res.next_steps.join()).toContain('routeros_lookup_property name="moons"');
    expect(searchAll("orbit moons for 192.168.7.24/32 on RouterOS 7.24").note).toContain("can differ in 7.24.");
  });

  test("a slash that names no menu doesn't cost the suggested field", () => {
    // The classifier calls anything with a slash a path.
    expect(searchCliReference("orbit moons in KB/MB", 3, { command_path: "/orbit" }).best_field).toEqual({ path: "/orbit", name: "moons" });
    expect(searchCliReference("moons orbit KB/MB unmatched", 3, { command_path: "/moons" }).best_field).toEqual({ path: "/orbit", name: "moons" });
  });

  test("a menu's own name suggests no field to look up", () => {
    expect(searchCliReference("/orbit/dhcp-relay")).toMatchObject({ menus: [{ path: "/orbit/dhcp-relay", matched_fields: [] }] });
  });

  test("a very long path costs a bounded number of lookups and still finds its menu", () => {
    const long = `/orbit/port${"/x".repeat(5000)}`;
    const prepare = db.prepare.bind(db);
    let lookups = 0;
    const spy = spyOn(db, "prepare").mockImplementation(((sql: string) => {
      const stmt = prepare(sql);
      const get = stmt.get.bind(stmt);
      stmt.get = (...args: Parameters<typeof get>) => {
        lookups++;
        return get(...args);
      };
      return stmt;
    }) as typeof db.prepare);
    try {
      expect(searchCliReference(long, 3, { command_path: long }).menus[0]?.path).toBe("/orbit/port");
    } finally {
      spy.mockRestore();
    }
    expect(lookups).toBeGreaterThan(0);
    expect(lookups).toBeLessThan(20);
  });

  test("a model name on its own suggests no field to look up", () => {
    // `moons` stands in for "hex", which is both a model and a field.
    expect(searchCliReference("moons", 3, { device: "moons" })).toMatchObject({ menus: [{ path: "/orbit" }, {}, {}] });
    expect(searchCliReference("moons", 3, { device: "moons" }).best_field).toBeUndefined();
    expect(searchCliReference("moons").best_field?.name).toBe("moons");
    expect(searchCliReference("orbit moons", 3, { device: "moons" }).best_field?.name).toBe("moons");
  });

  test("a path with two entries shows the fields of both", () => {
    const [menu] = searchCliReference("/orbit/port set ingress-rate", 3, { command_path: "/orbit/port" }).menus;
    expect(menu.matched_fields.map((f) => f.name)).toEqual(["ingress-rate", "learn-limit"]);
  });

  test("next_steps looks up the best field of all menus found, not the first menu's", () => {
    const { menus: found, best_field } = searchCliReference("orbit lease time");
    expect(found.map((m) => m.path)).toEqual(["/orbit/pool", "/orbit/server"]);
    expect(found[0]?.matched_fields[0]?.name).toBe("store-leases-disk");
    expect(best_field).toEqual({ path: "/orbit/server", name: "lease-time" });
  });

  test("a named path is the only one next_steps looks a field up in", () => {
    const { menus: found, best_field } = searchCliReference("/orbit/renew moons", 3);
    expect(found.map((m) => m.path)).toContain("/orbit");
    expect(best_field).toBeUndefined();
  });

  test("a question about another RouterOS version gets a warning, not a lookup that ignores the version", () => {
    const other = searchAll("orbit moons 7.24");
    expect(other.cli_reference[0]?.path).toBe("/orbit");
    expect(other.next_steps.join()).not.toContain("routeros_lookup_property");
    expect(other.note).toContain("cli_reference describes RouterOS 9.2; menus, fields and values can differ in 7.24.");
    expect(searchAll("orbit moons").note ?? "").not.toContain("cli_reference describes");
  });

  test("a patch label on the tree or in the question is not another version", () => {
    const relabel = db.transaction((from: string, to: string) => {
      db.run("PRAGMA defer_foreign_keys = ON");
      db.run("UPDATE cliref_trees SET manual_version = ? WHERE manual_version = ?", [to, from]);
      db.run("UPDATE cliref_pages SET manual_version = ? WHERE manual_version = ?", [to, from]);
    });
    relabel("9.2", "7.26.1");
    try {
      for (const asked of ["7.26.1", "7.26", "7.26.3"]) {
        const same = searchAll(`orbit moons ${asked}`);
        expect(same.classified.version).toBe(asked);
        expect(same.cli_reference[0]?.manual_version).toBe("7.26.1");
        expect(same.note ?? "").not.toContain("cli_reference describes");
        expect(same.next_steps.join()).toContain('routeros_lookup_property name="moons"');
      }
      expect(searchAll("orbit moons 7.24").note).toContain("cli_reference describes RouterOS 7.26.1");
    } finally {
      relabel("7.26.1", "9.2");
    }
  });

  test("only the default tree is searched", () => {
    expect(paths("gyroscopes")).toEqual([]);
  });

  test("initDb() fills an index that is missing its documents", () => {
    db.run("DELETE FROM cliref_fts");
    expect(paths("orbit moons")).toEqual([]);
    initDb();
    expect(paths("orbit moons")[0]).toBe("/orbit");
  });
});

// ---------------------------------------------------------------------------
// searchAll — unified entrypoint behavior
// ---------------------------------------------------------------------------

describe("searchAll related block", () => {
  test("exposes command path confidence in classified output", () => {
    const res = searchAll("/ip/dhcp-server");
    expect(res.classified.command_path).toBe("/ip/dhcp-server");
    expect(res.classified.command_path_confidence).toBe("medium");
  });

  test("includes property lookup confidence in related properties", () => {
    const res = searchAll("lease-time");
    expect(res.related.properties?.length).toBeGreaterThan(0);
    expect(res.related.properties?.[0].confidence).toBe("medium");
  });

  test("includes changelogs for major.minor version questions backed only by patch rows", () => {
    const res = searchAll("what changed in 7.23");
    expect(res.classified.version).toBe("7.23");
    expect(res.related.changelogs?.length).toBeGreaterThan(0);
    expect(res.related.changelogs?.every((row) => row.version === "7.23.1")).toBe(true);
  });

  test("includes glossary when input matches a glossary term", () => {
    const res = searchAll("chr");
    expect(res.related).toBeDefined();
    expect(res.related?.glossary).toBeDefined();
    expect(res.related?.glossary?.term).toBe("chr");
  });

  test("does not include glossary for unknown terms", () => {
    const res = searchAll("nonexistentwidgetxyz");
    expect(res.related?.glossary).toBeUndefined();
  });

  test("scales callout cap with limit (hunger knob)", () => {
    // Compare cap behaviour at limit=8 (default) vs limit=30.
    // We don't assert exact counts — fixture data may not have many callouts —
    // but we assert that the higher-limit response doesn't artificially cap
    // BELOW what the lower-limit one returns.
    const small = searchAll("dhcp", 8);
    const big = searchAll("dhcp", 30);
    const smallCallouts = small.related?.callouts?.length ?? 0;
    const bigCallouts = big.related?.callouts?.length ?? 0;
    expect(bigCallouts).toBeGreaterThanOrEqual(smallCallouts);
  });
});
