---
title: "Chapter 1: Projects and Access"
description: pIES User Guide Chapter 1—filtering the project list, workbench header indicators, archiving and deletion, lightweight project cloning, .zip package sharing, and immutable version restoration.
---

# Chapter 1: Projects and Access

This chapter explains how to organize projects in **Project Workspace**, spin up variant scenarios via lightweight cloning, transfer complete studies with `.zip` project packages, and snapshot or restore immutable project versions.

---

## Project List and Workbench Header

On **Project Workspace**, the **Projects** list displays projects under your account ordered by most recent update, with filter tabs at the top for **All**, **Active**, and **Archived**.

- **Owner-only access**: Each project is strictly private to its owner. To collaborate across teammates, export a `.zip` project package and share it for others to import.
- **Workbench header**: Inside any project, the top header consistently displays the **project name**, **current version**, **settlement currency**, and **autosave status**, paired with the four-group navigation sidebar on the left.

---

## Archiving and Deleting Projects

- **Archive / Unarchive**: Sets a finished project to read-only while preserving all versions, tasks, and sealed results. Click **Archive** in a project row or project settings and confirm. To resume editing later, switch to **Archived** and click **Unarchive**.
- **Delete project**: Permanent and irreversible. Always export a `.zip` project package or Excel report before deleting. Click **Delete project**, type/verify the exact project name in the confirmation dialog, and confirm.

::: warning Deletion Is Permanent
Deleting a project permanently removes its working draft, dataset bindings, historical tasks, and sealed evidence. Prefer **Archive** or export a `.zip` project package whenever you may need an audit trail later.
:::

---

## Lightweight Project Clone

To branch a new scenario from an existing project (for example, testing alternative tariffs or equipment costs) without exporting and re-importing a full `.zip` package, use **Project Clone** directly in the workbench:

- **Entry points**: Click **Clone** in a project row on the **Projects** page (choose **Clone** to refresh the list or **Clone &amp; open** to jump straight into the copy), or click **Clone project** in the workbench top header to clone and open immediately.
- **Naming**: The dialog pre-fills a default copy name; leaving it unchanged delegates naming to the server, which enforces the `200`-character limit and appends an incrementing suffix on duplicates. You may also enter any custom unique name.
- **What is copied**: The current editable working state—system topology, canvas layout, project-local custom device models, current finance/planning/calculation configurations, and current dataset version references (underlying immutable data files are referenced without physical duplication).
- **What stays excluded &amp; independence**: **Historical tasks, historical project versions, and sealed result evidence are not copied.** The cloned project belongs to you with **Active** status and edits independently of the source. Owners can also clone an **Archived** project into a fresh editable project.

---

## Project Package Sharing and Import

A portable project package (`.zip`) transfers a self-contained project—including models, working draft, historical versions, datasets with generator provenance, and sealed read-only evidence (excluding user accounts and credentials)—to another user or instance:

1. **Export**: As project owner, open **Outputs → Exports** in the workbench and click **Export full project package** to download the `.zip` archive.
2. **① Upload proposal &amp; confirm import**: On **Project Workspace**, the recipient clicks **Import project package** and chooses the `.zip` file. pIES parses the archive and shows a proposal preview (original project name, currency, and staged object counts). Confirming creates an independent project owned by the importer without overwriting any existing project (if confirmation succeeds on the server while refreshing the list times out, click refresh rather than confirming twice).
3. **② Open and manage from the project list**: Once imported, click the new row in the **Projects** list to open its workbench, or use row actions to clone, archive, or delete it.

<figure class="pies-figure">
  <img src="/images/en/b05-01-projects-import.png" alt="Project Workspace screen showing callout 1 on Import project package button and callout 2 on project list row" />
  <figcaption>Figure 1-1: Importing and managing projects in Project Workspace (① Import project package button, ② project list entry).</figcaption>
</figure>

::: tip Missing Device Models or Plugins During Import?
If import warns that required device prototypes or plugins are missing in your environment, open **Extensions** (`/custom`) from the top navigation bar, install and enable the listed artifact IDs and versions, and select the `.zip` package again. The official offline suite installs automatically at first cold start and is enabled by default for new users.
:::

### Offline Starter Project Packages

Both official demo packages ship with device-bound economics, a regional generic Finance Profile, a Calculation Config, and hourly data—ready to import via **Import project package** (or clone for sensitivity runs):

| Starter Package | Included Devices | Scenario &amp; Companion Tutorial |
| :--- | :--- | :--- |
| [**`campus-heat-pump.zip`**](/downloads/campus-heat-pump.zip) | Grid connection, electric load, air-source heat pump | Demonstrates heat-pump sizing and total-cost minimization (fixed + variable O&amp;M); see [Two Starter Case Tutorials](/en/tutorials/basic-cases) |
| [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) | PV, grid connection, gas supply, gas boiler, heat load | Demonstrates PV sizing and after-tax NPV evaluation; see [Quick Start](/en/getting-started/quick-start) |

<!-- TODO(v2.0.0): Verify official GitHub Release download URLs for starter packages once v2.0.0 is tagged -->

For a quick trial run on either demo package, submit with `Construction period = 0` yr, `Operating years = 1` yr (inherited), `Evaluation years = 1` yr, `Discount rate = 0.08` (`8%`), and `Construction payments = [{"t":0,"ratio":1}]` (routine O&amp;M and periodic overhauls live directly on `new` devices and are not entered at task submission).

---

## Project Versions and Historical Restore

The workbench continuously autosaves your working draft, **but autosave does not create permanent versions**. Use **Outputs → Versions** in the left sidebar whenever you want to freeze a milestone or roll back changes:

1. **① Create version**: Click **Create version** in the top right (note the exact button label is **Create version** rather than *Save version*), enter a version name and optional description, and freeze the current draft as an immutable version (`manual_save`). Submitting a calculation task also freezes a snapshot version automatically.
2. **② Inspect &amp; restore history**: The immutable history list below displays both manually saved versions and task-submission snapshots. Click any row to view its creation timestamp, reason, 4-field baseline, and currency metadata. Clicking **Restore this version** inside the details view creates a **new version** (leaving all prior versions, tasks, and sealed results untouched) and resets your editable draft plus finance and planning configuration pointers to that snapshot.

<figure class="pies-figure">
  <img src="/images/en/b07-01-versions-history.png" alt="Versions page showing callout 1 on Create version button and callout 2 on immutable version history list" />
  <figcaption>Figure 1-2: Managing immutable snapshots on the Versions page (① Create version button, ② immutable version history list).</figcaption>
</figure>

::: info Restoring Versions vs. Applying an Optimization Scheme
- **Undo unsealed draft edits**: If you edited the draft after your latest version and want a clean rollback, click **Restore this version** on that snapshot (not available on archived projects).
- **Adopt optimal solved capacities**: To write solved planning capacities back into the workspace as a derived version, use **Apply scheme** on the **Results** page; see [Chapter 6: Results and Exports](/en/user-guide/results-and-exports).
:::

Next: [Chapter 2: System Modeling](/en/user-guide/system-modeling).
