---
title: "Chapter 3: Data Preparation"
description: pIES User Guide Chapter 3—inserting Data Generators and running topological DAG regeneration, uploading canonical step CSVs, column-level binding in System Modeling, and dimension-aware profile inspection.
---

# Chapter 3: Data Preparation

Open **Inputs → Data** in the workbench sidebar to download device-data or price-series templates, upload prepared CSVs, inspect prototype seed files, or compose **Data Generators** into a reproducible pipeline that publishes immutable dataset versions.

Before uploading or generating data, keep two core concepts in mind (full definitions live in the [Bilingual Glossary](/en/reference/glossary)):

- **Data Generator DAG**: Chains official or custom `data_generator` plugins in a **directed acyclic graph (DAG)** by column dependencies. Clicking **Regenerate All** executes generators in deterministic topological order inside isolated containers and publishes immutable dataset versions, keeping optimization inputs fixed and reproducible.
- **Canonical Step CSV**: Timezone-free CSVs indexed by contiguous `step = 0, 1, 2, ...` (`ies.device-data@1.0.0` uniformly covers both device inputs and price series; `ies.price-series` has been merged and retired), aligned strictly with your project's immutable **4-Field Project Baseline** (`resolution`, `start_year`, `operation_years`, `scenario_mode`).

<figure class="pies-figure">
  <img src="/images/diagrams/b06-scratch-dag-en.svg" alt="Data Generator DAG and canonical step CSV flow diagram showing locked 4-field baseline, generator dependency topology, CSV validation, and System Modeling port binding" />
  <figcaption>Figure 3-1: End-to-end flow from Data Generator DAG recipes and canonical step CSV uploads to column-level bindings in System Modeling.</figcaption>
</figure>

---

## Generate Data Series and Regenerate All

1. **① Generate data series**: Click **Generate data series**, enter a dataset name, and pick an enabled `data_generator` plugin (the bundled official suite includes 7 generators: `ies.data_generator.sample_load@2.0.0`, `ies.data_generator.tou_tariff@3.0.0` [custom 30-min periods &amp; negative prices], `ies.data_generator.monthly_tou@2.0.0`, `ies.data_generator.naive@2.0.0` [cycle repeat with optional day/week/year growth], `ies.data_generator.seasonal_joint@2.0.0`, cross-resolution resampler `ies.data_generator.resample@2.0.0`, and equal-length multi-column formula synthesizer `ies.data_generator.formula@1.0.0`).
   - Configure scalar parameters and upstream dataset column references (you may reference both uploaded source datasets and static declared output columns of not-yet-run upstream generators; self and downstream dependents are excluded automatically to block cycles). Saving persists the recipe only without launching containers immediately.
2. **② Regenerate All**: Whenever any generator reports **Not generated** or **Stale** (because an upstream dependency changed), click **Regenerate All** in the top right to launch an asynchronous whole-DAG regeneration run. Generators execute in topological order inside network-isolated containers and publish new immutable versions atomically; if any node fails, previously published versions remain untouched.
3. **③ Verify status &amp; quality badges**: Once complete, verify in the dataset table that generator datasets show **Up to date** (uploaded source CSVs show **Source**) and pass diagnostics with **Good quality**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-02-data-generators.png" alt="Historical screenshot of Data Management page showing callout 1 on Generate data series (legacy label Insert Data Generator), callout 2 on Regenerate All, and callout 3 on Up to date and Good quality dataset badges" />
  <figcaption>Figure 3-2: Authoring and regenerating Data Generators (① Generate data series [legacy label: Insert Data Generator], ② Regenerate All, ③ Up to date &amp; Good quality statuses).</figcaption>
</figure>

::: warning Downstream Dependency Delete Guard (`409 DATA-DAG-002`)
Datasets referenced by downstream generator recipes or by the latest Calculation Config (evaluator/algorithm dynamic factor bindings) cannot be deleted directly (rejected with `409 DATA-DAG-002`). Update or remove those downstream generator or **Calc Config** references first before deleting the dataset.
:::

---

## Upload a Canonical Step CSV Series

To import measured weather, campus load, or utility tariff curves directly (see [Public Contracts &amp; File Formats](/en/developer/contracts) for full CSV schemas):

1. **Choose the right file contract**: Use `ies.device-data@1.0.0` uniformly for both device inputs and energy price series (declare price columns with currency/rate units such as `CNY/kWh` or `CNY/m³`; download templates directly from the page).
2. **Preserve headers &amp; contiguous steps**: Keep `# schema`, `# schema_version`, `# resolution`, `# source_mode`, and `# unit` metadata at the top of the file (`# source_mode` allows only `data_full` or `data_raw`; `data_repeat` is retired); index rows strictly from `step = 0` incrementing by `1` on each line, matching column names to model predefined interfaces.
3. **Upload &amp; document provenance**: Click **Upload Data**, enter a dataset name, pick your CSV file, and optionally add a license and **Source and conversion notes** (meter source, raw units, or conversion method).
4. **Check validation results**: Fix any structural errors (missing rows, step gaps, invalid units) before re-uploading. Standard timestamped CSVs without pIES headers must be converted into canonical `step` format externally prior to upload.

---

## Referencing and Reusing Datasets in System Modeling

Once uploaded or generated, datasets are bound directly by column inside **System Modeling** on each target device. One dataset (device series or price series) can be reused simultaneously across multiple devices or ports, and both **Data** and the **Versions** dialog dynamically list every referencing device and interface/port.

- **Quick add (`+`) from System Modeling**: Click the **`+`** button beside any predefined-interface or time-series tariff dropdown in the **System Modeling** inspector to either **Upload full-horizon data** or **Generate data series** (saving a generator automatically runs it and refreshes the dropdown on completion).
- **Resolution-mismatched datasets**: Datasets uploaded or imported at another resolution are preserved in **Data** at their original resolution without automatic binding (starting in `r4`, device prototypes no longer bundle sample CSVs). By default, **Hide resolution-mismatched data** is checked; uncheck it (or click **Show all data** when all rows are hidden) to inspect those series and their **Mismatch** warning badge.
- **Device predefined interface series**: In **System Modeling**, open the device's **Physical &amp; Data** tab and select both a **dataset version** and a specific **`column`** under **Predefined Interface Bindings** (`ies.device-data` removes `# device_id` coupling, so any multi-column dataset with matching resolution and units can be shared across multiple devices).
  - `data_full`: The only data mode permitted for direct binding to device interfaces, time-series tariffs, or evaluator/algorithm dynamic factors; must match the exact full Gregorian operating-horizon step count (including leap-year Feb 29 alignment and multi-year escalation);
  - `data_raw`: Serves strictly as upstream input to data generators and cannot be bound directly to device ports or evaluator/algorithm dynamic factors in Calculation Config;
  - *(`data_repeat` is retired: upload typical-day, week, or year raw measurements as `data_raw` and expand them into `data_full` via a Data Generator before binding.)*
- **Energy price series**: After an `ies.device-data@1.0.0` file with price column(s) passes validation, return to **System Modeling**, open an **`existing` device** (including virtual boundary devices) under the **Economics** tab, and select the target dataset version and price column from the dropdown under `energy_tariffs` (persisted as `dataset_version_id` with optional `column`, replacing retired `pricing.ref`):
  - **`time_series`**: Supports `data_full` only (exact full operating-horizon step count), including negative spot prices;
  - **Monthly typical-day TOU expansion (`ies.data_generator.monthly_tou@2.0.0`)**: Retired `monthly_daily` pricing is replaced by this official generator. When tariffs vary across calendar months `"1"`–`"12"` using single-day TOU curves (`24` / `48` / `96` points for `1h` / `30min` / `15min`, leap-year Feb 29 reusing month `"2"`, automatic compatible-unit conversion such as `CNY/kWh` and `CNY/MWh`, and optional annual escalation), run `ies.data_generator.monthly_tou@2.0.0` in **Data** to produce a `data_full` price series and bind it via `time_series` in System Modeling.

---

## Inspect Quality Summary and Original Step Profiles

Click **Data preview** on any dataset row to inspect quality diagnostics and waveforms:

1. **① Dimension-aware summary grid**: Power profiles integrate energy (`kWh`) over each step and compute load factor; temperature profiles report extrema and diurnal range; price profiles report peak-to-valley spread. Equivalent full-load hours appear automatically when an enabled device model declares that column as a capacity factor (recomputed if the model is updated or disabled); per-step energy columns sum directly. Zero fractions and maximum flat-stretch lengths help flag stuck meters or gaps.
2. **② Column, representative window &amp; raw-step chart**: Pick a dataset version and column, then jump directly via **First week**, **Peak day**, **Peak week**, **Valley week**, or any custom start `step` at native resolution. Calendar-aligned full-horizon series render by Gregorian month (including leap years), 365-day repeating baselines render across 12 months, and relative historical series plot at their original steps.

<figure class="pies-figure">
  <img src="/images/en-v2/b07-03-data-profile-preview.png" alt="Data preview dialog showing callout 1 on dimension-aware summary grid (min/max/mean, integrated kWh, load factor) and callout 2 on column/window selectors and native-resolution profile chart" />
  <figcaption>Figure 3-3: Data preview diagnostics (① dimension-aware KPI grid, ② representative window selectors &amp; raw-step chart).</figcaption>
</figure>

Next: [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration).
