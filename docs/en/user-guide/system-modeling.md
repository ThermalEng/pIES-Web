---
title: "Chapter 2: System Modeling"
description: pIES User Guide Chapter 2—the System Modeling canvas, Device Palette & Copy-on-Drop, unlocking Advanced Ports & Equations, device-bound economics (existing vs. new), Extensions catalog, and port wiring rules.
---

# Chapter 2: System Modeling

On **System Modeling**, you assemble multi-energy networks visually across electricity, heat, cooling, and gas, then configure technical parameters, dataset bindings, and **device-bound economics** directly in the right-hand inspector.

Before dragging your first device, keep three core modeling principles in mind (full definitions live in the [Bilingual Glossary](/en/reference/glossary)):

- **Self-Contained Prototypes &amp; Copy-on-Drop**: Every library prototype bundles parameters, ports, equations, optional default economics, and optional seed CSVs. Dropping one onto the canvas performs a deep **Copy-on-Drop**, insulating your project from future catalog updates or removals.
- **Existing vs. New Asset Dichotomy (`existing` vs. `new`)**: `existing` devices (including utility grid/fuel boundaries) carry energy tariffs and optional demand charges only; `new` devices carry multi-category construction CAPEX and maintenance only—preventing double counting.
- **Color-Coded Energy Carriers**: Canvas wires and dispatch curves use uniform physical colors across <span class="pies-carrier pies-carrier--elec">Electricity</span>, <span class="pies-carrier pies-carrier--heat">Heat</span>, <span class="pies-carrier pies-carrier--cool">Cooling</span>, and <span class="pies-carrier pies-carrier--gas">Gas</span>.

<figure class="pies-figure">
  <img src="/images/diagrams/pies-multi-energy-carriers-en.svg" alt="pIES four energy carriers (Electricity, Heat, Cooling, Gas) and existing vs. new asset economic dichotomy diagram" />
  <figcaption>Figure 2-1: Color-coded physical energy carriers and the strict existing vs. new asset economic split.</figcaption>
</figure>

---

## Before You Begin, Loading, and Conflict Handling

- **Autosave indicator**: Watch the project currency and autosave indicator in the workbench header. Canvas edits autosave to your working draft and reflect real HTTP responses. If a save fails, keep the page open, verify server connectivity, and retry; if concurrent edits across windows cause a conflict, choose whether to reload the latest server revision as prompted.
- **Read-only loading &amp; safe refresh**: Opening the page or clicking **Refresh** puts the canvas in a temporary read-only loading state. If loading fails, pIES displays an explicit error banner and a **Retry** button rather than showing a blank canvas. Always wait until the header reads **Saved** / **Autosaved** before manually refreshing so recent edits are preserved.

---

## Adding, Configuring, and Unlocking Device Properties

1. Open **Inputs → System Modeling** in the left workbench sidebar.
2. **① Drag prototypes from Device Palette**: The collapsible left palette groups devices under six engineering categories (*Generation*, *Conversion*, *Storage*, *Boundary / Grids*, *Loads*, *Network*). Click **+ Browse device library…** at the bottom to open the full drawer, filter prototypes, toggle **Pin** or **In palette**, or click **Clone to canvas**; pinned items automatically populate a **Pinned** group at the top of the palette.
   - *Resolution mismatch handling*: During Copy-on-Drop, compatible bundled seed CSVs are automatically imported into **Data** and bound to matching interfaces. **When resolutions differ, pIES never silently resamples**: the seed CSV is still imported into **Data** at its native resolution, the device slot remains **unbound** with an `unbound_notices` banner, inspector dropdowns list only resolution-matching series, and the seed list marks it as **Imported (mismatch, cannot bind)**.
3. Click any device node on the canvas to open the right-hand **Device properties** inspector. Its top header shows the instance name, `asset_origin`, read-only cloned prototype badge, **Duplicate node**, and **Save to Library**, followed by three tabs:
   - **Physical &amp; Data tab**: Enter technical parameters within displayed units and bounds, and bind both a dataset version and a specific `column` under **Predefined Interface Bindings** (multiple devices can share one multi-column dataset). Parameters marked eligible for optimization can later be picked as decision variables in **Planning Config**.
   - **Economics tab (`economics`)**: Configure energy tariffs, demand charges, construction CAPEX, and maintenance in one place (pure loads or zero-cost pipes may omit `economics`). Supports Form and YAML modes and keeps unsaved drafts when switching tabs.
   - **② Advanced: Ports &amp; Equations tab**: Displays the node's self-contained `interfaces` and `equations` **locked read-only** by default to guard against accidental topology or physics edits. Click **Unlock Editing** to customize ports or equations for this individual project node without altering the global library (ports that still carry canvas connections must be disconnected before modification or removal).

<figure class="pies-figure">
  <img src="/images/en/b07-02-modeling-palette.png" alt="System Modeling screen showing callout 1 on left tiered Device Palette with Pinned and Browse device library button, and callout 2 on right Advanced: Ports & Equations tab with lock guard and Unlock Editing button" />
  <figcaption>Figure 2-2: Device Palette and read-only guard on Advanced: Ports &amp; Equations (① tiered palette, ② lock warning &amp; Unlock Editing).</figcaption>
</figure>

---

## Device-Bound Economic Configuration (`economics`)

The **Economics** tab provides **Form** and **YAML** dual-mode editing (the YAML editor accepts pasted JSON, and switching views preserves valid fields and exact decimal strings; see [Public Contracts &amp; File Formats](/en/developer/contracts) for full schema rules). Fields split strictly by `asset_origin`:

### 1. Existing and Virtual Boundary Devices (`asset_origin: existing`)

Existing devices accept **only per-port energy tariffs (`energy_tariffs`) and optional monthly maximum-used-capacity charges (`max_capacity_charge`), and forbid `construction` or `maintenance`**. External utility boundaries without physical capital investment (public grid, municipal gas, district heat) are modeled as virtual `existing` boundary devices such as `ies.device.grid_connection`.

`energy_tariffs` is configured per **unidirectional non-negative time-series interface** (`in` or `out` with effective lower bound ≥ 0; forbids `bidirectional`, `predefined`, `blind`, and scalar properties):

- **Connected ports &amp; automatic transaction direction**: Form view lists **only ports currently connected on the canvas** and derives transaction direction from physical port direction (device `out` port supplying the campus → `purchase`; device `in` port absorbing from the campus → `sale`, while underlying YAML preserves `direction` for specialized contracts). Select an `operating` `tax_category` from `EffectiveFinanceConfig` and set port aggregation (`integrate_positive` for power ports; `sum_positive` for per-step energy or volume ports).
- **Four pricing modes (`pricing`)**:
  1. **`constant`**: Applies one signed scalar `{value, unit}` uniformly across the operating horizon (e.g., flat gas, heat, or feed-in tariff).
  2. **`time_series`**: Picks an `ies.price-series` dataset uploaded in **Data** directly from the dropdown (no manual hex `price_object_id` needed in Form view; switch to YAML view for manual refs), supporting `data_repeat` (complete 1-day, 1-week, or 365-day non-leap cycles) or `data_full` (exact full operating-horizon steps), including negative spot prices.
  3. **`monthly_daily`**: Binds one full single-day price curve per calendar month `"1"`–`"12"` (`24`/`48`/`96` points for `1h`/`30min`/`15min`; months can share a `price_object_id`, leap-year Feb 29 reuses month `"2"`, and compatible units across months such as `CNY/kWh` and `CNY/MWh` unify automatically during materialization).
  4. **`monthly_tiered`**: Bills cumulative port flow across tiers resetting at each Gregorian calendar month end (at least 2 tiers, strictly positive increasing `up_to`, final tier `up_to: null`, signed marginal `price`). Convex tiers (non-decreasing purchase or non-increasing sale) use a zero-binary continuous piecewise-linear envelope when monotonicity certification holds.
- **Signed monthly settlement for negative prices**: Negative spot prices offset linearly with sign within the same calendar month along the port's declared `direction` (`purchase` or `sale`) without flipping per-step direction, before computing VAT and income tax under `tax_category`.
- **Optional maximum-used-capacity charge (`max_capacity_charge`)**: Available on power-dimensioned (`kW`) unidirectional non-negative ports to set a monthly peak power `rate` (e.g., `33 CNY/kW`) and optional `tax_category` (defaults to the port's `operating` category).

::: warning Performance Warning on Non-Convex Tiered Tariffs
In `monthly_tiered`, **decreasing purchase tiers (lower marginal price at higher consumption) or increasing sale tiers are non-convex**, weaken LP relaxations, and **severely slow general-purpose MILP solvers**. Prefer convex tiers or TOU series whenever possible, or keep problem size bounded / use a specialized solver when non-convex billing is strictly required.
:::

### 2. New Devices (`asset_origin: new`)

New devices accept **only multi-category construction costs (`construction[]`) and composable maintenance costs (`maintenance[]`), and forbid `energy_tariffs`**:

- **Multi-category construction (`construction[]`)**: Splits one new device across additive accounting entries (e.g., `equipment`, `civil_works`, `demolition`). Each entry specifies a unique `id`, a `kind: capital` `tax_category` (governing construction input VAT, straight-line depreciation lifetime, residual ratio, and terminal salvage recovery), optional non-negative `fixed` cost, and `0..N` `linear[]` factors (`{property, unit_cost}`, automatically scaling when `property` is a planning decision variable). Each entry generates an independent capitalized asset `construction:<instance_id>:<id>`.
- **Composable maintenance (`maintenance[]`)**: Combines any number of three additive maintenance forms, each with a unique `id` and independent `tax_category`:
  1. **`annual_constant`**: Optional scalar `property` × annual `unit_cost` (or a flat annual fee when `property` is omitted) across operating years `1..N`; binds an `operating` category only (`fixed_om`).
  2. **`annual_series`**: Optional scalar `property` × sparse or dense operating-year `schedule` (`"1"`..`"N"`, e.g., `"10"` and `"20"` for battery cell replacement) mapped to `maintenance`; binds either `operating` (expensed in occurrence year) or `capital` (forming asset `maintenance:<instance_id>:<id>:op_year_<j>`, depreciated straight-line from operating year `j + 1`).
  3. **`interface_flow`**: Cumulative unidirectional non-negative port flow (`integrate_positive` or `sum_positive`) × constant `unit_cost`; binds an `operating` category only (`variable_om`).
- **Optional construction gating &amp; composite/retrofit patterns**: When a `new` device belongs to a `mode: optional` construction unit in **Planning Config**, unbuilt selection (`z = 0`) automatically zeros all `construction[]` and `maintenance[]` costs and enforces zero flow on connected external ports. For expansion + grid supply, wire a `new` transformer in series with a virtual `existing` grid node; for retrofits replacing old assets, remove the old device on the retrofit canvas, add demolition inside the new asset's `construction[]` (or a zero-port `new` demolition node), and select `difference` comparison against the baseline task at submission.

1. **①** Confirm canvas connections are wired cleanly (`existing` boundaries expose tariffs only on connected ports).
2. **②** Before filling tax categories under **Economics**, reference a Regional Tax Profile under **Setup → Finance** so the `tax_category` dropdown populates. Then open **Economics** on each device (shown for `battery` below), enter tariffs, demand charges, CAPEX, or maintenance, and click **Save economics**.

<figure class="pies-figure">
  <img src="/images/en/b06-03-modeling-economics.png" alt="System Modeling canvas showing callout 1 on wired multi-energy topology and callout 2 on Economics tab and Save economics button" />
  <figcaption>Figure 2-3: Device-bound economics workflow (① wired topology, ② Economics inspector tab &amp; Save economics).</figcaption>
</figure>

---

## Device-Specific Modeling Notes

### Using "Capacity-normalized Electric Output"

When you already have a normalized power generation curve rather than solar irradiance data, choose **Capacity-normalized Electric Output** (`ies.device.power_curve`, distinct from **PV**):

1. In **Data**, upload or generate a curve dataset (`unit_output` column, unit declared as `1`, representing per-unit output in kW/kW).
2. Drop the device onto the canvas and enter `installed_capacity_kw` (`kW`) under **Physical &amp; Data** (or promote it to a decision variable in **Planning Config**).
3. Under **Predefined Interface Bindings**, set `unit_output` to `data_repeat` (day/week/year cycle) and bind the dataset version.

*(Note: If raw generation measurements are absolute `kW` from an existing plant, divide by that plant's installed capacity into `0..1` per-unit values before uploading. To declare inverter AC clipping or curtailment relations, unlock **Advanced: Ports &amp; Equations** on the node.)*

### Planning Battery Storage Capacity

The built-in **Battery storage** prototype (`ies.device.battery`) allows **both** `capacity_kwh` (`kWh`) and `rated_power_kw` (`kW`) to be co-optimized in **Planning Config**. Initial stored energy scales proportionally with optimized capacity via `initial_soc`. pIES makes no implicit storage-duration or terminal-SOC assumptions—declare them explicitly under **Named constraints** in **Planning Config** (e.g., `bat_energy == 2 h * bat_power`).

---

## Duplicating Nodes, Saving Prototypes, and Extensions (`/custom`)

1. **In-canvas duplication &amp; zero global lock-in**: Click **Duplicate node** in the inspector to clone parameters, equations, and economics cleanly. Thanks to Copy-on-Drop, future prototype upgrades or removals never affect existing projects.
2. **Save to Library**: Click **Save to Library** to turn a customized node (including custom equations, optional `economics`, and bound seed CSV) into a reusable prototype (`user.<public_namespace>.device.<slug>`, category, and `generic`/`specialized` tier).
3. **Global Extensions (`/custom`)**: Governed by the **Plan B single active version policy** (one active artifact per ID):
   - **① Top tabs &amp; sub-views**: Switch between **My Creations / Drafts** (static YAML/ZIP validation, `.device.yaml` / `.device.zip` import/export, `.algorithm.zip` upload, build/approval diagnostics, and public gateway submission via email OTP when enabled) and **Market &amp; Installed** (admins also see **Sources &amp; Approval**), toggling between **Device Models** and **Algorithm Plugins**.
   - **② Multi-dimensional filters**: Filter by `category`, `tier`, `carrier`, default `has_economics`, install state (**Remote**, **Local (Uninstalled)**, **Local (Installed)**), and bundled seed data.
   - **③ Prototype card actions**: Toggle **Pin** and **In palette** directly on cards or open **Details** for full port equations, economics summary, and downloadable seed CSVs (installation activates once admin approval—if enabled—and container build checks pass).

<figure class="pies-figure">
  <img src="/images/en/b11-01-extensions-market.png" alt="Extensions Market & Installed screen showing callout 1 on top tabs and Device Models / Algorithm Plugins switcher, callout 2 on multi-dimensional filter bar, and callout 3 on official prototype cards with Pin, In palette, and Details actions" />
  <figcaption>Figure 2-4: Global Extensions → Market &amp; Installed (① tabs &amp; sub-views, ② filter bar, ③ prototype cards &amp; actions).</figcaption>
</figure>

4. **Official Engineering Reference Models (`pIES-Market` `ies.device.*`)** (see [Device Models &amp; Zero-SDK Plugins](/en/developer/models-and-plugins) for authoring details):
   - `ies.device.chp`: Gas CHP unit (`gas_in` `m³/h` → `electric_out` + `heat_out` `kW`);
   - `ies.device.thermal_storage`: Thermal / chilled-water storage tank (bidirectional `heat` port and `stored_energy` with initial-SOC ratio);
   - `ies.device.absorption_chiller`: Heat-driven absorption chiller (`heat_in` + `electricity_in` → `cool_out` `kW`);
   - `ies.device.wind_turbine`: Wind turbine (`electric_out` `kW` driven by `predefined` wind capacity factor).

---

## Connecting Ports and Network Boundaries

1. **Wire &amp; disconnect**: Drag from a source output port to a target input port to connect; click any edge to inspect its carrier or click **Disconnect**.
2. **Selection focus &amp; edge emphasis**: Selecting a device node highlights all attached incoming and outgoing edges (thicker carrier stroke, soft glow halo, directional source-to-target flow pulse, and accented label pill raised above unrelated edges while staying beneath nodes) and dims unrelated edges. Clicking one edge highlights only that wire; clicking empty canvas restores defaults (with reduced motion enabled, flow pulses pause while bold strokes and glows remain).
3. **Compatibility rules**: Connected ports must share the same energy carrier and follow output-to-input (or compatible bidirectional) flow. Self-loops, duplicate edges, and wiring predefined resource ports (irradiance, loads) are disallowed.
4. **Unconnected port rule**: Different ports on the same device never bridge implicitly, and any connectable port left unwired defaults to **zero flow (closed boundary)**—no free external energy is ever supplied. Explicit source/sink boundary devices are required for utility purchases, fuel supply, or exports.

---

## Editing, Deletion, and Canvas Validation

- **Sequential saving &amp; delete confirmation**: Rapid edits or renames queue sequentially and refresh after **Saved** completes. Deleting a device requires a second confirmation click within **3 seconds** and removes attached edges.
- **Toolbar Validate vs. Full Validation**: Clicking **Validate** on the canvas toolbar catches immediate topology and binding mistakes, but always run full preflight checks under **Execution → Validation** before submitting a calculation task.

Next: [Chapter 3: Data Preparation](/en/user-guide/data-preparation).
