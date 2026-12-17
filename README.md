# Docker Container Sandbox Driver (`docker-sandbox-plugin`)

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./package.json)
[![Version: v1.0.0](https://img.shields.io/badge/Version-v1.0.0-brightgreen.svg)](./CHANGELOG.md)
[![Type: plugins](https://img.shields.io/badge/Type-plugins-purple.svg)](./package.json)
[![Category: sandboxing](https://img.shields.io/badge/Category-sandboxing-informational.svg)](./package.json)
[![Marketplace](https://img.shields.io/badge/Marketplace-Ostro%20Cowork-orange.svg)](https://marketplace.ostrojs.com/plugins/docker-sandbox-plugin)
[![Team: @OstroCowork/plugins](https://img.shields.io/badge/Team-%40OstroCowork%2Fplugins-181717.svg?logo=github)](https://github.com/orgs/OstroCowork/teams/plugins)

> Pluggable Docker container sandbox driver for Ostro Cowork `SandboxManager` (provides `sandbox.driver.docker` alongside Core `local` & `worktree` drivers).

---

## Overview & Features

`docker-sandbox-plugin` is an official optional plugin (`audience: "system_only"`, `publisherTier: "official_optional"`, `removable: true`) that provides a Docker container sandbox strategy without bloating Core with container-runtime dependencies.

### Real Features (from Source)
- **Pluggable Sandbox Strategy (`sandbox.driver.docker`)**: Registers the `docker` driver via `ctx.services.provide('sandbox.driver.docker', ...)` exposing `prepareSandbox(taskId)`, which sanitizes task IDs into `docker/<safeId>` branch identifiers and returns active `image`, `networkMode`, and `memoryLimitMb` settings.
- **Docker Daemon Availability Probe**: Executes `docker version --format '{{.Server.Version}}'` (3-second timeout via `node:child_process` `execFile`) to report Docker daemon availability and server version in `docker-sandbox.status`.
- **Validated Configuration Persistence**: Sanitizes and clamps configuration (`networkMode` strictly `'none'` or `'bridge'`; `memoryLimitMb` clamped to `256`–`32768`) and persists JSON config in `plugin_docker_sandbox_plugin__config`.

---

## Architecture & Files

| File | Purpose |
| :--- | :--- |
| [`package.json`](./package.json) | Manifest declaring `sandboxing` category, `shell` & `db.plugin_table` permissions, 3 commands, and `settingsSchema`. |
| [`extension.js`](./extension.js) | Main backend module providing `sandbox.driver.docker`, Docker CLI version probe, config validation/persistence, and `docker-sandbox.*` commands. |
| [`migrations/001_docker_sandbox_config.sql`](./migrations/001_docker_sandbox_config.sql) | SQL migration (`@up` / `@down`) creating and dropping `plugin_docker_sandbox_plugin__config`. |
| [`README.md`](./README.md) | Plugin documentation. |
| [`CHANGELOG.md`](./CHANGELOG.md) | Version `1.0.0` baseline changelog. |

---

## Contributed Slots, Settings Menu & Commands

| Contribution Type | Identifier / Slot | Details |
| :--- | :--- | :--- |
| **UI Views / Tray / Right Section** | *None* | Headless driver plugin (`tray: false`, `rightSection: false`). |
| **Provided Service** | `sandbox.driver.docker` | `{ name: 'docker', prepareSandbox(taskId) }` — supplies container sandbox parameters to Core `SandboxManager`. |
| **Command** | `docker-sandbox.status` | Probes local Docker daemon (`available`, `version`) and returns current `config`. |
| **Command** | `docker-sandbox.getConfig` | Returns `{ ok: true, config }` from memory/SQLite. |
| **Command** | `docker-sandbox.setConfig` | `(patch) => Promise<{ ok: true, config }>` — validates, clamps, and persists config updates to SQLite. |

---

## Permissions & Database Schema

- **Permissions (`package.json`)**: `shell`, `db.plugin_table`
- **Governance**: `audience: "system_only"`, `publisherTier: "official_optional"`, `trustStatus: "verified_official"`, `removable: true`

### Database Schema (`migrations/001_docker_sandbox_config.sql`)

Table: **`plugin_docker_sandbox_plugin__config`** (auto-dropped on uninstall via `-- @down`)

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Configuration record key (`'default'`). |
| `payload_json` | `TEXT` | `NOT NULL` | JSON object containing `image`, `networkMode`, and `memoryLimitMb`. |
| `updated_at` | `INTEGER` | `NOT NULL` | Epoch millisecond timestamp of last update. |

---

## Configuration

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `image` | `string` | `"node:22-alpine"` | OCI image used when provisioning isolated Docker task sandboxes. Scope: `global`. |
| `networkMode` | `enum` (`none`, `bridge`) | `"none"` | Default Docker network isolation mode for sandboxed containers. Scope: `global`. |
| `memoryLimitMb` | `number` | `2048` | Maximum memory allocated per sandbox container (`min: 256`, `max: 32768`). Scope: `global`. |

---

## Installation & Copyright

Install via Ostro Cowork deep link:

```text
ostro-cowork://install?type=plugins&slug=docker-sandbox-plugin&repo=https://github.com/OstroCowork/docker-sandbox-plugin
```

- **Marketplace**: [https://marketplace.ostrojs.com/plugins/docker-sandbox-plugin](https://marketplace.ostrojs.com/plugins/docker-sandbox-plugin)
- **Repository**: [https://github.com/OstroCowork/docker-sandbox-plugin](https://github.com/OstroCowork/docker-sandbox-plugin)

Copyright © 2026 Amar Kumar Singh (OstroJS / Ostro Cowork) — Apache-2.0
