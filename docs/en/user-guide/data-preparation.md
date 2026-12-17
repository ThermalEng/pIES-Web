---
title: "Chapter 3: Data Preparation"
description: pIES User Guide Chapter 3—inserting Data Generators and running topological DAG regeneration, uploading canonical step CSVs, column-level binding in System Modeling, and dimension-aware profile inspection.
---

# Chapter 3: Data Preparation

Open **Inputs → Data** in the workbench sidebar to download device-data or price-series templates, upload prepared CSVs, inspect prototype seed files, or compose **Data Generators** into a reproducible pipeline that materializes immutable dataset versions.

Before uploading or generating data, keep two core concepts in mind (full definitions live in the [Bilingual Glossary](/en/reference/glossary)):

- **Data Generator DAG**: Chains official or custom `data_generator` plugins in a **directed acyclic graph (DAG)** by column dependencies. Clicking **Regenerate All** executes generators in deterministic topological order inside isolated containers and publishes immutable dataset versions—never silently mutating data at solve time.
- **Canonical Step CSV**: Timezone-free CSVs indexed by contiguous `step = 0, 1, 2, ...` (`ies.device-data` for device inputs and `ies.price-series` for prices), aligned strictly with your project's immutable **4-Field Project Baseline** (`resolution`, `start_year`, `operation_years`, `scenario_mode`).

<figure class="pies-figure">
  <img src="/images/diagrams/b06-scratch-dag-en.svg" alt="Data Generator DAG and canonical step CSV flow diagram showing locked 4-field baseline, generator dependency topology, CSV validation, and System Modeling port binding" />
  <figcaption>Figure 3-1: End-to-end flow from Data Generator DAG recipes and canonical step CSV uploads to column-level bindings in System Modeling.</figcaption>
</figure>

---

## Insert Data Generators and Regenerate All

1. **① Insert Data Generator**: Click **Insert Data Generator**, enter a dataset name, and pick an enabled `data_generator` plugin (the bundled official suite includes 5 generators: `ies.data_generator.sample_load@1.0.0`, `ies.data_generator.tou_tariff@1.0.0`, `ies.data_generator.naive@1.0.0`, `ies.data_generator.seasonal_joint@1.0.0`, and cross-resolution resampler `ies.data_generator.resample@1.0.0`).
   - Configure scalar parameters and upstream dataset column references (you may reference both uploaded source datasets and static declared output columns of not-yet-run upstream generators; self and downstream dependents are excluded automatically to block cycles). Saving persists the recipe only without launching containers immediately.
2. **② Regenerate All**: Whenever any generator reports **Not generated** or **Stale** (because an upstream dependency changed), click **Regenerate All** in the top right to launch an asynchronous whole-DAG regeneration run. Generators execute in topological order inside network-isolated containers and publish new immutable versions atomically; if any node fails, previously published versions remain untouched.
3. **③ Verify status &amp; quality badges**: Once complete, verify in the dataset table that generator datasets show **Up to date** (uploaded source CSVs show **Source**) and pass diagnostics with **Good quality**.

<figure class="pies-figure">
  <img src="/images/en/b06-02-data-generators.png" alt="Data Management page showing callout 1 on Insert Data Generator, callout 2 on Regenerate All, and callout 3 on Up to date and Good quality dataset badges" />
  <figcaption>Figure 3-2: Authoring and regenerating Data Generators (① Insert Data Generator, ② Regenerate All, ③ Up to date &amp; Good quality statuses).</figcaption>
</figure>

::: warning Downstream Dependency Delete Guard (`409 DATA-DAG-002`)
Datasets referenced by downstream generator recipes cannot be deleted directly (rejected with `409 DATA-DAG-002`). Update or remove downstream references first before deleting the upstream dataset.
:::

---

## Upload a Canonical Step CSV Series

To import measured weather, campus load, or utility tariff curves directly (see [Public Contracts &amp; File Formats](/en/developer/contracts) for full CSV schemas):

1. **Choose the right file contract**: Use `ies.device-data` for device inputs and `ies.price-series` for prices (download templates directly from the page).
2. **Preserve headers &amp; contiguous steps**: Keep `# schema`, `# schema_version`, `# resolution`, `# source_mode`, and `# unit` metadata at the top of the file; index rows strictly from `step = 0` incrementing by `1` on each line, matching column names to model predefined interfaces.
3. **Upload &amp; document provenance**: Click **Upload Data**, enter a dataset name, pick your CSV file, and optionally add a license and **Source and conversion notes** (meter source, raw units, or conversion method).
4. **Check validation results**: Fix any structural errors (missing rows, step gaps, invalid units) before re-uploading. Legacy timestamped CSVs lacking schema headers must be converted into canonical `step` format externally prior to upload.

---

## Referencing and Reusing Datasets in System Modeling

Datasets do not require a separate manual "Bind to project" step on the Data page—**device references inside System Modeling are the single source of truth**. One dataset (device series or price series) can be reused simultaneously across multiple devices or ports, and both **Data** and the **Versions** dialog dynamically list every referencing device and interface/port.

- **Resolution-mismatched prototype seed data**: Seed CSVs imported alongside dropped prototypes that differ from the project resolution remain in **Data** at their original resolution without automatic binding. By default, **Hide resolution-mismatched data** is checked; uncheck it (or click **Show all data** when all rows are hidden) to inspect those series and their **Mismatch** warning badge.
- **Device predefined interface series**: In **System Modeling**, open the device's **Physical &amp; Data** tab and select both a **dataset version** and a specific **`column`** under **Predefined Interface Bindings** (`ies.device-data` decouples `# device_id`, letting any compatible resolution/unit multi-column dataset be shared across devices; auto-imported prototype seed CSVs carry source category `prototype_seed`).
  - `data_repeat`: Accepts only exact **1-day, 1-week, or 365-day (non-leap)** modulo repeating cycles (`24` / `168` / `8,760` steps at `1h`, `48` / `336` / `17,520` at `30min`, `96` / `672` / `35,040` at `15min`);
  - `data_full`: Must match the exact full Gregorian operating-horizon step count (use a data generator emitting `data_full` for leap-year Feb 29 alignment or multi-year growth);
  - `data_raw`: Serves strictly as upstream input to data generators and cannot be bound directly to device ports.
- **Energy price series**: After a price CSV passes validation, return to **System Modeling**, open an **`existing` device** (including virtual boundary devices) under the **Economics** tab, and select the price series directly from the dropdown under `energy_tariffs` (no manual hex `price_object_id` needed in Form view; switch to YAML view for manual refs; prices are **not** entered on the **Finance** page):
  - **`time_series`**: Supports `data_repeat` (exact 1-day, 1-week, or 365-day cycles) or `data_full` (full operating horizon), including negative spot prices;
  - **`monthly_daily`**: Binds one full single-day curve per calendar month `"1"`–`"12"` (`24`/`48`/`96` points for `1h`/`30min`/`15min`; multiple months may reuse one `price_object_id`, leap-year Feb 29 reuses month `"2"`, and compatible price units mixed across months—such as `CNY/kWh` and `CNY/MWh`—are normalized automatically during materialization).

---

## Inspect Quality Summary and Original Step Profiles

Click **Data preview** on any dataset row to inspect quality diagnostics and waveforms:

1. **① Dimension-aware summary grid**: Power profiles integrate energy (`kWh`) over each step and compute load factor; temperature profiles report extrema and diurnal range; price profiles report peak-to-valley spread. Equivalent full-load hours appear automatically when an enabled device model declares that column as a capacity factor (recomputed if the model is updated or disabled); per-step energy columns sum directly. Zero fractions and maximum flat-stretch lengths help flag stuck meters or gaps.
2. **② Column, representative window &amp; raw-step chart**: Pick a dataset version and column, then jump directly via **First week**, **Peak day**, **Peak week**, **Valley week**, or any custom start `step` at native resolution. Calendar-aligned full-horizon series render by Gregorian month (including leap years), 365-day repeating baselines render across 12 months, and relative historical series plot at their original steps.

<figure class="pies-figure">
  <img src="/images/en/b07-03-data-profile-preview.png" alt="Data preview dialog showing callout 1 on dimension-aware summary grid (min/max/mean, integrated kWh, load factor) and callout 2 on column/window selectors and native-resolution profile chart" />
  <figcaption>Figure 3-3: Data preview diagnostics (① dimension-aware KPI grid, ② representative window selectors &amp; raw-step chart).</figcaption>
</figure>

Next: [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration).
