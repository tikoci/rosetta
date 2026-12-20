/**
 * Anchor tests for the device matcher in assess-hardware.ts.
 *
 * These lock the naming-surface fixes from the 2026-07-11 maintainer review (P1–P4 +
 * shared-base guard) plus the three PR #37 review fixes (canonNoRev model-suffix collision,
 * own-slug collision guard, and its title-agreement escape hatch). See
 * briefings/B-0018-product-naming-three-source-map.md. They document *current* behavior so the
 * matcher can be refactored safely — each test names the pattern and the real device behind it.
 */
import { describe, expect, test } from "bun:test";
import {
  type Classification,
  canon,
  canonForms,
  canonNoRev,
  classify,
  computeSharedSubCodes,
  extractSidebarCategory,
  isBogusProductToken,
  isCategoryIndexPage,
  isHardwarePageSlug,
  isPlaceholderCell,
  type MatrixRow,
  type PageInfo,
  parsePage,
  resolveCrossPageClaims,
  suppressLinkOnlyClaims,
} from "./assess-hardware.ts";

// ── Test builders ──

function row(name: string, code: string): MatrixRow {
  const subCodes = code.split("&").map((c) => c.trim()).filter(Boolean);
  return { name, code, subCodes, nameSlug: "", codeSlugs: [] }; // slugs unused by classify()
}

function page(slug: string, opts: Partial<PageInfo> = {}): PageInfo {
  return {
    slug,
    url: `https://manual.mikrotik.com/hardware/${slug}`,
    title: slug,
    wordCount: 0,
    tableCount: 0,
    headings: [],
    productLinks: [],
    nonDefaultIps: [],
    isSeries: slug.endsWith("-series"),
    bodyText: "",
    category: null,
    categoryMembers: [],
    tableModelCodes: [],
    regulatoryIds: [],
    ...opts,
  };
}

function classifyIn(p: PageInfo, rows: MatrixRow[]) {
  return classify(p, rows, computeSharedSubCodes(rows));
}

// ── P2: canonical form collapses naming-surface variance ──

describe("canon() — the one identity rule (P2)", () => {
  test("collapses +/plus/_/-/case onto one key", () => {
    // The three surfaces for CCR2004-16G-2S+ that the review flagged as "looks different".
    expect(canon("CCR2004-16G-2S+")).toBe("ccr200416g2splus");
    expect(canon("ccr2004_16g_2splus")).toBe("ccr200416g2splus");
    expect(canon("CCR2004-16G-2SplusRM")).toBe("ccr200416g2splusrm"); // RM variant stays distinct
  });

  test("& becomes 'and' so full compound codes have a stable key", () => {
    expect(canon("ATLGM&EG18-EA")).toBe("atlgmandeg18ea");
  });

  test("canonNoRev drops a trailing revision or www order-suffix", () => {
    // RBGroove52HPnr2 == RBGroove52HPn; RBcAPL-2nD-307 == RBcAPL-2nD (confirmed same device).
    expect(canonNoRev("RBGroove52HPnr2")).toBe(canon("RBGroove52HPn"));
    expect(canonNoRev("RBcAPL-2nD-307")).toBe(canon("RBcAPL-2nD"));
  });

  test("canonForms yields exact then no-rev, de-duplicated", () => {
    expect(canonForms("RB750Gr3")).toEqual(["rb750gr3", "rb750g"]);
    expect(canonForms("cAP")).toEqual(["cap"]); // no rev suffix -> single form
  });
});

// ── P4: bogus accessory/broken link tokens are never a device identity ──

describe("bogus product tokens (P4)", () => {
  test("known accessory/broken stand-ins are flagged", () => {
    for (const t of ["qm_x", "acsmaufl", "mant_lte_5o", "acrpsma", "lora_antenna_kit"]) {
      expect(isBogusProductToken(t)).toBe(true);
      expect(isBogusProductToken(t.toUpperCase())).toBe(true);
    }
    expect(isBogusProductToken("RBcAP2nD")).toBe(false);
  });

  test("a page whose only link is bogus does not bind that device", () => {
    // sxtsq-5axd links only qm_x; must not match anything via that link.
    const rows = [row("SXTsq 5 ax", "SXTsq-5axD"), row("Wrong Device", "qm-x")];
    const c = classifyIn(page("sxtsq-5axd", { productLinks: ["qm_x"] }), rows);
    // Resolves to SXTsq 5 ax by its OWN slug, never to the bogus token.
    expect(c.matchedMatrixNames).toEqual(["SXTsq 5 ax"]);
    expect(c.cause).toBe("matched-by-slug");
  });
});

// ── P1: the full &-compound code slug is tried ──

describe("compound &-code full-slug match (P1)", () => {
  test("ATLGM&EG18-EA resolves to the atlgm-and-eg18-ea page it was silently missing", () => {
    const rows = [row("ATL LTE18 kit", "ATLGM&EG18-EA")];
    const c = classifyIn(page("atlgm-and-eg18-ea"), rows);
    expect(c.matchedMatrixNames).toEqual(["ATL LTE18 kit"]);
  });
});

// ── P3: own-page slug outranks a regulatory-table Model column ──

describe("slug outranks table (P3)", () => {
  test("a page matched by both its own slug and its table reports matched-by-slug", () => {
    // RB4011: page slug == code slug AND the FCC table lists the same code. Slug must win.
    const rows = [row("RB4011iGS+5HacQ2HnD-IN", "RB4011iGS+5HacQ2HnD-IN")];
    const c = classifyIn(
      page("rb4011igs-plus-5hacq2hnd-in", { tableModelCodes: ["RB4011iGS+5HacQ2HnD-IN"] }),
      rows,
    );
    expect(c.cause).toBe("matched-by-slug");
  });

  test("a table-only match is reported and tracked separately", () => {
    // sxtsa-series has no product link and no own-slug match; only its FCC table resolves it.
    const rows = [row("SXT SA5 ac", "RBSXTG-5HPacD-SAr2")];
    const c = classifyIn(page("sxtsa-series", { tableModelCodes: ["RBSXTG-5HPacD-SAr2"] }), rows);
    expect(c.cause).toBe("matched-by-table");
    expect(c.tableOnlyNames).toEqual(["SXT SA5 ac"]);
  });
});

// ── Cross-link guard: a kit page's link to its base board does not claim the base ──

describe("link-only claims (KNOT kits, PR #154)", () => {
  const rows = [row("KNOT", "RB924i-2nD-BT5&BG77r2")];

  test("a claim made only through a link token is tracked separately from own-slug claims", () => {
    const kit = classifyIn(page("knot-lr8-kit", { title: "KNOT LR8 kit", productLinks: ["knot_lr8", "knot"] }), rows);
    expect(kit.matchedMatrixNames).toEqual(["KNOT"]);
    expect(kit.linkOnlyNames).toEqual(["KNOT"]);
    expect(kit.ownNames).toEqual([]);

    const base = classifyIn(page("knot", { title: "KNOT", productLinks: ["knot"] }), rows);
    expect(base.ownNames).toEqual(["KNOT"]);
    expect(base.linkOnlyNames).toEqual([]);
  });

  test("a link-only claim is dropped when another page owns the row", () => {
    const kit = classifyIn(page("knot-lr8-kit", { title: "KNOT LR8 kit", productLinks: ["knot_lr8", "knot"] }), rows);
    const base = classifyIn(page("knot", { title: "KNOT", productLinks: ["knot"] }), rows);
    suppressLinkOnlyClaims([kit, base]);
    expect(kit.matchedMatrixNames).toEqual([]);
    expect(kit.cause).toBe("unmatched");
    expect(base.matchedMatrixNames).toEqual(["KNOT"]);
  });

  test("a link-only claim survives when no page owns the row", () => {
    // Many device pages carry only a product link; without an owning page the link is the identity.
    const kit = classifyIn(page("knot-lr8-kit", { title: "KNOT LR8 kit", productLinks: ["knot_lr8", "knot"] }), rows);
    suppressLinkOnlyClaims([kit]);
    expect(kit.matchedMatrixNames).toEqual(["KNOT"]);
  });
});

// ── Shared-base guard: the &-base does not bind sibling variants ──

describe("shared-base guard (Chateau LTE family)", () => {
  const chateau = [
    row("Chateau LTE6-US", "D53G-5HacD2HnD-TC&EG06-A"),
    row("Chateau LTE12 (2025)", "D53G-5HacD2HnD-TC&EG120K-EA"),
  ];

  test("the shared base D53G-5HacD2HnD-TC is detected as shared", () => {
    expect(computeSharedSubCodes(chateau).has(canon("D53G-5HacD2HnD-TC"))).toBe(true);
  });

  test("chateau-lte6-us binds only LTE6-US, not LTE12, via its full table code", () => {
    // The FCC table lists the FULL code D53G-5HacD2HnD-TC&EG06-A; the &EG06-A vs &EG120K-EA
    // module suffix is the discriminator, so only LTE6-US matches.
    const c = classifyIn(page("chateau-lte6-us", { tableModelCodes: ["D53G-5HacD2HnD-TC&EG06-A"] }), chateau);
    expect(c.matchedMatrixNames).toEqual(["Chateau LTE6-US"]);
  });
});

// ── canonNoRev only strips true metadata, not model suffixes (PR #37 review :173) ──

describe("canonNoRev preserves model designators", () => {
  test("R11e-LR8 / -LR9 / -LR2 stay distinct (uppercase-R model suffixes are not revisions)", () => {
    // The old form lowercased first, so r\d+$/\d{3}$ collapsed all three to "r11el" and bound
    // r11e-lr8/lr9 to "wAP LR2 kit". Model designators use an uppercase R and must survive.
    const forms = [canonNoRev("R11e-LR8"), canonNoRev("R11e-LR9"), canonNoRev("R11e-LR2")];
    expect(new Set(forms).size).toBe(3);
    expect(forms).toEqual(["r11elr8", "r11elr9", "r11elr2"]);
  });

  test("a lowercase-r revision or separator+3-digit packaging suffix is still stripped", () => {
    expect(canonNoRev("RB750r2")).toBe("rb750"); // lowercase r2 revision dropped, model number kept
    expect(canonNoRev("RB750")).toBe("rb750"); // no separator before digits -> kept whole (not "rb")
    expect(canonNoRev("RBcAPL-2nD-307")).toBe(canon("RBcAPL-2nD")); // -307 packaging suffix dropped
  });
});

// ── An own-slug match must be corroborated or title-agreeing (PR #37 review :457) ──

describe("own-slug collision guard", () => {
  const haps = [row("hAP ax2", "C52iG-5HaxD2HaxD-TC"), row("hAP ax3", "C53UiG+5HPaxD2HPaxD")];

  test("a page titled hAP ax³ linking hap_ax3 does not also claim hAP ax2 via its slug", () => {
    // /hardware/hap-ax-2 canon-collides with the matrix name "hAP ax2", but the page IS hAP ax³.
    const c = classifyIn(page("hap-ax-2", { title: "hAP ax³", productLinks: ["hap_ax3"] }), haps);
    expect(c.matchedMatrixNames).toEqual(["hAP ax3"]);
  });

  test("but an own-slug match the page TITLE agrees with survives a mislinked product code", () => {
    // /hardware/hap-ac-lite-tc is titled "hAP ac lite TC" and its slug names that device, but it
    // erroneously links the non-TC RB952Ui-5ac2nD; the title clause keeps the correct TC match.
    const rows = [row("hAP ac lite", "RB952Ui-5ac2nD"), row("hAP ac lite TC", "RB952Ui-5ac2nD-TC")];
    const c = classifyIn(
      page("hap-ac-lite-tc", { title: "hAP ac lite TC", productLinks: ["RB952Ui-5ac2nD"] }),
      rows,
    );
    expect(c.matchedMatrixNames).toContain("hAP ac lite TC");
  });
});

// ── productLinks are sorted at parse time so DOM reorders don't churn the artifact (PR #228) ──

describe("productLinks sort order", () => {
  test("parsePage emits productLinks sorted regardless of DOM order", () => {
    // cube-lite60's links flipped order upstream between runs with no set change; sorting
    // (mirroring the slugs / category-members sorts) keeps the artifact diff to real changes.
    const html = `<html><body><article><h1>Cube Lite60</h1>
      <a href="https://mikrotik.com/product/qm_x">QuickMount X</a>
      <a href="https://mikrotik.com/product/cube_lite60">Cube Lite60</a>
    </article></body></html>`;
    const p = parsePage("cube-lite60", "https://manual.mikrotik.com/hardware/cube-lite60", html);
    expect(p.productLinks).toEqual(["cube_lite60", "qm_x"]);
  });
});

describe("extractSidebarCategory: expanded sidebar category", () => {
  const members = `<ul class=menu__list><li class="theme-doc-sidebar-item-link menu__list-item"><a class="menu__link menu__link--active" aria-current=page tabindex=0 href=/hardware/apa-1/><span title=APA-1 class=linkLabel_WmDU>APA-1</span></a><li class="theme-doc-sidebar-item-link menu__list-item"><a class=menu__link tabindex=0 href=/hardware/ftc11xg/><span title=FTC11XG class=linkLabel_WmDU>FTC11XG</span></a></ul>`;
  const collapsed = `<li class="theme-doc-sidebar-item-category menu__list-item menu__list-item--collapsed"><div class=menu__list-item-collapsible><a class="categoryLink_byQd menu__link menu__link--sublist" href=/hardware/quick-guides/><span title="Quick Guides" class=categoryLinkLabel_W154>Quick Guides</span></a><button aria-label="Expand sidebar category 'Quick Guides'" aria-expanded=false type=button class="clean-btn menu__caret"></button></div>`;

  test("caret-button form (manual.mikrotik.com since Dec 2026)", () => {
    const html = `<div class="theme-doc-sidebar-container"><nav>${collapsed}<li class="theme-doc-sidebar-item-category menu__list-item"><div class=menu__list-item-collapsible><a class="categoryLink_byQd menu__link menu__link--sublist menu__link--active" href=/hardware/accessories/><span title=Accessories class=categoryLinkLabel_W154>Accessories</span></a><button aria-label="Collapse sidebar category 'Accessories'" aria-expanded=true type=button class="clean-btn menu__caret"></button></div>${members}</nav></div>`;
    expect(extractSidebarCategory(html)).toEqual({
      name: "Accessories",
      slug: "accessories",
      members: [
        { slug: "apa-1", title: "APA-1" },
        { slug: "ftc11xg", title: "FTC11XG" },
      ],
    });
  });

  test("aria-expanded on the category link (pre-Dec 2026 form)", () => {
    const html = `<div class="theme-doc-sidebar-container"><nav><a class="menu__link menu__link--sublist" aria-expanded=true href=/hardware/60-ghz-products/><span title="60 GHz products">60 GHz products</span></a>${members}</nav></div>`;
    expect(extractSidebarCategory(html)?.name).toBe("60 GHz products");
    expect(extractSidebarCategory(html)?.members.map((m) => m.slug)).toEqual(["apa-1", "ftc11xg"]);
  });

  test("a category's own landing page is recognized as its index, a member page is not", () => {
    const html = (active: string) => `<div class="theme-doc-sidebar-container"><nav><a class="menu__link menu__link--sublist" href=/hardware/${active}/><span title=Accessories class=categoryLinkLabel_W154>Accessories</span></a><button aria-label="Collapse sidebar category 'Accessories'" aria-expanded=true type=button></button></div>${members}</nav></div>`;
    expect(isCategoryIndexPage("accessories", html("accessories"))).toBe(true);
    expect(isCategoryIndexPage("apa-1", html("accessories"))).toBe(false);
  });

  test("no expanded category returns null", () => {
    expect(extractSidebarCategory(`<div class="theme-doc-sidebar-container"><nav>${collapsed}</nav></div>`)).toBeNull();
  });
});

describe("sitemap scope: hardware page slugs", () => {
  test("flat device slugs are in scope", () => {
    expect(isHardwarePageSlug("ltap-lte12-ax")).toBe(true);
    expect(isHardwarePageSlug("quick-guide-hap-ax")).toBe(true);
  });
  test("Docusaurus tag index and tag listings are not (sitemap since Nov 2026)", () => {
    expect(isHardwarePageSlug("tags")).toBe(false);
    expect(isHardwarePageSlug("tags/lora")).toBe(false);
    expect(isHardwarePageSlug("")).toBe(false);
  });
});

describe("resolveCrossPageClaims: document pages", () => {
  const mkClassification = (over: Partial<Classification> & { slug: string }): Classification => ({
    cause: "unmatched",
    matchedMatrixNames: [],
    tableOnlyNames: [],
    linkOnlyNames: [],
    ownNames: [],
    ...over,
  });

  test("a Quick Guide's code claim does not suppress the device page's table claim", () => {
    // The device page lists its own model only in its regulatory table (a table-only claim);
    // the quick guide links the product by code. Without the document rule, the guide's
    // stronger claim would strip the device page's claim and orphan the row.
    const pages = [
      { category: "IoT products", title: "TG-LR82" },
      { category: "Quick Guides", title: "Quick Guide - TG-LR82" },
    ];
    const device = mkClassification({ slug: "tg-lr82", cause: "matched-by-table", matchedMatrixNames: ["TG-LR82"], tableOnlyNames: ["TG-LR82"] });
    const guide = mkClassification({ slug: "quick-guide-tg-lr82", cause: "matched-by-code", matchedMatrixNames: ["TG-LR82"] });
    resolveCrossPageClaims(pages, [device, guide]);
    expect(device.matchedMatrixNames).toEqual(["TG-LR82"]);
    expect(device.cause).toBe("matched-by-table");
    expect(guide.matchedMatrixNames).toEqual([]);
    expect(guide.cause).toBe("unmatched");
  });

  test("a device page's code claim still suppresses another page's table-only claim", () => {
    const pages = [
      { category: "LTE products", title: "Chateau LTE7" },
      { category: "LTE products", title: "Chateau LTE6 US" },
    ];
    const owner = mkClassification({ slug: "chateau-lte7", cause: "matched-by-code", matchedMatrixNames: ["Chateau LTE7"] });
    const lister = mkClassification({ slug: "chateau-lte6-us", cause: "matched-by-table", matchedMatrixNames: ["Chateau LTE7"], tableOnlyNames: ["Chateau LTE7"] });
    resolveCrossPageClaims(pages, [owner, lister]);
    expect(owner.matchedMatrixNames).toEqual(["Chateau LTE7"]);
    expect(lister.matchedMatrixNames).toEqual([]);
    expect(lister.cause).toBe("unmatched");
  });
});

describe("placeholder cells in Model / regulatory tables", () => {
  // The December 2026 cAP ax page added a "---" row to its FCC ID table; it reached the
  // catalog as a cAP ax alias and an FCC ID until placeholders were filtered.
  const capAx = `<article><h1>cAP ax</h1><table><thead><tr><th>Model</th><th>FCC ID</th></tr></thead>
    <tbody><tr><td>cAPGi-5HaxD2HaxD</td><td>TV7CPG52X</td></tr><tr><td>---</td><td>---</td></tr>
    <tr><td>cAPGi-5HaxD2HaxD-US</td><td>—</td></tr></tbody></table></article>`;

  test("punctuation-only rows add no model code and no regulatory ID", () => {
    const p = parsePage("cap-ax", "https://manual.mikrotik.com/hardware/cap-ax", capAx);
    expect(p.tableModelCodes).toEqual(["cAPGi-5HaxD2HaxD", "cAPGi-5HaxD2HaxD-US"]);
    expect(p.regulatoryIds).toEqual([{ model: "cAPGi-5HaxD2HaxD", type: "FCC ID", id: "TV7CPG52X" }]);
  });

  test("isPlaceholderCell: empty, none and punctuation only; real codes pass", () => {
    for (const v of [undefined, "", "-", "---", "—", "None", " - "]) expect(isPlaceholderCell(v)).toBe(true);
    for (const v of ["TV7CPG52X", "RB5009UG+S+IN", "7442A-CPG52X"]) expect(isPlaceholderCell(v)).toBe(false);
  });
});
