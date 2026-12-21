---
title: License, Citation, Third-Party Licenses & Contributing
description: pIES v2.0.0 versioning and roadmap policy, MPL-2.0 open-source license guide, BibTeX and plain-text citation (CITATION.cff), third-party open-source attributions, and feedback/contribution channels.
---

# License, Citation, Third-Party Licenses & Contributing

This page brings together pIES's versioning and roadmap policy, open-source license terms, academic and engineering citation templates, audited third-party component attributions, and feedback/contribution channels. Every section mirrors the authoritative governance files in the main repository: [`LICENSE`](https://github.com/ThermalEng/pIES/blob/master/LICENSE), [`NOTICE`](https://github.com/ThermalEng/pIES/blob/master/NOTICE), [`CITATION.cff`](https://github.com/ThermalEng/pIES/blob/master/CITATION.cff), [`THIRD_PARTY_LICENSES.md`](https://github.com/ThermalEng/pIES/blob/master/THIRD_PARTY_LICENSES.md), and [`CONTRIBUTING.md`](https://github.com/ThermalEng/pIES/blob/master/CONTRIBUTING.md).

---

## 1. Version & Roadmap Policy

Starting with the **`v2.0.0`** general public release, pIES follows Semantic Versioning (`MAJOR.MINOR.PATCH`) paired with a frozen public contract baseline:

- **Product Baseline & Contract Freeze**: `v2.0.0` freezes all **14 contract assets** (`contracts/schemas/`: 13 public JSON Schemas plus 1 platform engineering semantics file), along with CSV time-series headers, offline project packages (`ies.project-package`), and single-node ops archives (`ies.ops-backup`), at the `"1.0.0"` baseline. Minor (`2.x`) releases remain backward-compatible, and immutable calculation snapshots and sealed evidence remain readable permanently.
- **Authoritative Compatibility & Migration Policy**: See [**Public Contract Compatibility & Data Migration Policy**](/en/developer/compatibility-and-migration) for SemVer triggers, forward-only database migrations, `pies-ops` upgrade/rollback boundaries, and third-party `compatibility.pies` rules.
- **Changelog & Roadmap**:
  - [English Changelog (`manual/changelog/en-US/README.md`)](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/en-US/README.md) · [中文更新日志](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/README.md)
  - [English Roadmap (`manual/changelog/en-US/roadmap.md`)](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/en-US/roadmap.md) · [中文路线图](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/roadmap.md)
  - [GitHub Releases](https://github.com/ThermalEng/pIES/releases)

---

## 2. Open-Source License (MPL-2.0)

pIES is released under the **[Mozilla Public License 2.0 (MPL-2.0)](https://github.com/ThermalEng/pIES/blob/master/LICENSE)**. Practical takeaways for engineering teams and organizations:

| Scenario | Practical MPL-2.0 Terms |
| :--- | :--- |
| **Engineering consulting, research, teaching & internal commercial studies** | Completely free with no seat fees, commercial restrictions, or time limits; your calculation outputs, charts, and exported Excel reports belong to you |
| **Commercial integration & private deployment** | Permitted for on-premise enterprise use or integration into larger software stacks; separate new files, external plugins, and device models authored against public contracts may use their own licenses |
| **Modifying and distributing pIES source files** | If you modify MPL-2.0-covered source files and distribute the modified software, you must make the source code of those modified files available under MPL-2.0 and retain existing license and copyright notices |
| **Brand name & official Logo usage** | **Open-source licensing does not automatically grant trademark rights**; follow the brand policy before using the pIES name or official Logo on derivative products or hosted services |

::: info Attribution & Trademark Separation
- Official project attribution and origin details live in [`NOTICE`](https://github.com/ThermalEng/pIES/blob/master/NOTICE) (informational only; adds zero restrictions to MPL-2.0).
- For permitted nominative references and written Logo authorization rules, read [**Copyright, License & Trademark Policy**](/en/reference/trademarks).
:::

---

## 3. Citation Guide (`CITATION.cff`)

If you use pIES in academic papers, theses, feasibility studies, or technical reports, please cite it using the metadata from [`CITATION.cff`](https://github.com/ThermalEng/pIES/blob/master/CITATION.cff) (CFF `1.2.0`). You can also click **"Cite this repository"** in the right sidebar of [ThermalEng/pIES](https://github.com/ThermalEng/pIES) to copy formatted APA or BibTeX citations directly.

### BibTeX

```bibtex
@software{pies_contributors_2026_pies,
  author  = {{pIES Contributors}},
  title   = {{pIES: Integrated Energy System Planning \& Financial Workbench}},
  version = {2.0.0},
  year    = {2026},
  month   = dec,
  license = {MPL-2.0},
  url     = {https://pies.maopao.fun/},
  note    = {Source code: https://github.com/ThermalEng/pIES}
}
```

### Plain-Text Citation

- **APA-style**:
  `pIES Contributors. (2026). pIES: Integrated Energy System Planning & Financial Workbench (Version 2.0.0) [Computer software]. https://pies.maopao.fun/ (Source code: https://github.com/ThermalEng/pIES)`

---

## 4. Third-Party Open-Source Licenses & Attributions

pIES builds on established open-source libraries and container services. The summary below matches the audited direct runtime, build, plugin-runtime, and container dependencies documented in [`THIRD_PARTY_LICENSES.md`](https://github.com/ThermalEng/pIES/blob/master/THIRD_PARTY_LICENSES.md) (see that file for exact version specifiers and upstream links):

| Layer | Direct Components | License (SPDX) | Primary Role |
| :--- | :--- | :--- | :--- |
| **Python Backend & Services** | `fastapi`, `sqlalchemy`, `pydantic`, `pydantic-settings`, `redis`, `openpyxl`, `jsonschema`, `PyYAML` | `MIT` | API framework, ORM, schema/config validation, and Excel export |
| **Python Backend & Services** | `uvicorn`, `numpy`, `scipy`, `passlib`, `itsdangerous`, `httpx`, `authlib` | `BSD-3-Clause` (`numpy` includes bundled `0BSD`/`MIT`/`Zlib`/`CC0-1.0` components) | ASGI server, numerical computing, auth, and HTTP client |
| **Python Backend & Services** | `ijson` | `BSD-3-Clause AND ISC` | Streaming JSON parsing |
| **Python Backend & Services** | `python-multipart`, `bcrypt`, `docker` SDK | `Apache-2.0` | Multipart uploads, password hashing, and plugin container execution |
| **Python Backend & Services** | `psycopg` / `psycopg-binary` | `LGPL-3.0-only` | PostgreSQL database client library |
| **Python Backend & Services** | `email-validator` | `Unlicense` | Email address validation |
| **Plugin Base & Official Solver** | `highspy==1.16.1`, `PyYAML` | `MIT` | Official LP/MILP optimization solver (HiGHS) and YAML I/O |
| **Plugin Base & Official Solver** | `highspy-extras==1.16.1` | `Apache-2.0 AND BSD-3-Clause` | Additional HiGHS solver libraries |
| **Web Frontend (React + Vite)** | `react`, `react-dom`, `react-router-dom`, `@xyflow/react`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom` | `MIT` | Workbench UI, routing, visual multi-energy canvas, and build toolchain |
| **Web Frontend (React + Vite)** | `yaml` / `typescript` | `ISC` / `Apache-2.0` | YAML parsing and TypeScript compilation |
| **Container Runtime & Base Images** | `postgres:16-alpine` & `libpq5` | `PostgreSQL License` | Primary transactional database |
| **Container Runtime & Base Images** | `redis:7-alpine` (Redis 7.4.x) | `RSALv2 / SSPLv1` | Rebuildable runtime cache and ephemeral state service |
| **Container Runtime & Base Images** | `nginx:1.27-alpine` | `BSD-2-Clause` | Static frontend hosting and API reverse proxy |
| **Container Runtime & Base Images** | `python:3.12-slim` / `node:20-alpine` (build stage only) | `PSF-2.0` / `MIT` | Container runtime and frontend build base images |
| **Build, Dev & Test Tools (Non-Runtime)** | `setuptools>=77`, `pytest`, `ruff` / `pytest-asyncio`, `@playwright/test` | `MIT` / `Apache-2.0` | Python packaging build, unit tests, linting, and end-to-end browser verification |

::: info Compliance Notes & Brand Assets
- **`psycopg` / `psycopg-binary` (`LGPL-3.0-only`)**: Installed and imported as an unmodified external Python library; users may independently replace or upgrade it under LGPL-3.0 terms.
- **`Redis` (`RSALv2 / SSPLv1`)**: Invoked solely as an unmodified external container service over the Redis network protocol for rebuildable transient state; not modified, embedded, or redistributed in pIES source code.
- **Brand Assets & Fonts**: All official brand SVG graphics are original geometric works authored by pIES Contributors; the UI CSS references standard installed system font stacks (`Inter`, `Noto Sans SC`, `system-ui`, etc.) without bundling proprietary font binaries.
:::

---

## 5. Feedback & Contribution Entry Points

Whether you are an energy, HVAC, or electrical engineer reporting a modeling edge case, a researcher sharing a case study, or a developer building new device prototypes and plugins, you are welcome to participate through the channels below.

### Categorized Feedback (GitHub Issues)

Open the [**GitHub Issue Template Chooser**](https://github.com/ThermalEng/pIES/issues/new/choose) and select the category that best matches your topic:

| Category | Best For | Label | Direct Link |
| :--- | :--- | :--- | :--- |
| **Bug Report** | Installation failures, UI glitches, validation/solver errors, or unexpected exports (include pIES version, OS/Docker info, minimal repro steps, and redacted logs) | `bug` | [Open Bug Report →](https://github.com/ThermalEng/pIES/issues/new?template=bug_report.yml) |
| **Feature Request** | New equipment modeling capabilities, tax/tariff extensions, chart/report enhancements, or UX improvements | `enhancement` | [Open Feature Request →](https://github.com/ThermalEng/pIES/issues/new?template=feature_request.yml) |
| **Question & Modeling Case** | Deployment troubleshooting, multi-energy topology modeling advice, tariff/finance setup questions, or anonymized case studies | `question` | [Ask a Question →](https://github.com/ThermalEng/pIES/issues/new?template=question_and_case.yml) |

### Contributing Code, Documentation & Community Artifacts

- **Code & Documentation Pull Requests**: Read [**`CONTRIBUTING.md`**](https://github.com/ThermalEng/pIES/blob/master/CONTRIBUTING.md) for the Docker-first local development workflow, architecture boundaries, and [PR template](https://github.com/ThermalEng/pIES/blob/master/.github/PULL_REQUEST_TEMPLATE.md). Contributions submitted to `ThermalEng/pIES` are licensed under MPL-2.0 (Section 2.5).
- **Devices, Plugins & Regional Presets (`pIES-Market`)**: You do **not** need to modify pIES core source code to contribute new equipment models (`.device.yaml` / `.device.zip`), algorithm plugins (`.algorithm.zip`), or regional tariff/tax presets. Follow [**Device Models & Plugins**](/en/developer/models-and-plugins) and submit artifacts via [**ThermalEng/pIES-Market**](https://github.com/ThermalEng/pIES-Market) (browse the catalog at [pIES-Market](https://market.pies.maopao.fun/)) or through the in-app Extensions submission wizard once a submission gateway is configured.
- **Website Documentation & Tutorials**: Suggest improvements or typo fixes for this site via [**ThermalEng/pIES-Web**](https://github.com/ThermalEng/pIES-Web).

### Maintainer Contact & Private Security Reporting

- **Email**: [pies@team.maopao.fun](mailto:pies@team.maopao.fun) (security disclosures, written trademark/Logo permission, research collaboration, or general inquiries).
- **Responsible Disclosure**: Please report unpatched security vulnerabilities privately by email first rather than posting details in a public GitHub issue.

---

## Related Reading

- [**Copyright, License & Trademark Policy**](/en/reference/trademarks): Full `NOTICE` attribution and official Logo guidelines
- [**Public Contract Compatibility & Data Migration Policy**](/en/developer/compatibility-and-migration): `v2.0.0` SemVer guarantees, 14 frozen contract assets, and upgrade/rollback rules
- [**Device Models & Zero-SDK Plugins**](/en/developer/models-and-plugins): Author and publish reusable artifacts to `pIES-Market`
- [**Installation & Usage FAQ**](/en/faq/): Troubleshooting common setup, modeling, finance, and solver questions
