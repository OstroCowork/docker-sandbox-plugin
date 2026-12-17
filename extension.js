'use strict';

const { execFile } = require('node:child_process');
const path = require('node:path');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const CONFIG_TABLE = 'plugin_docker_sandbox_plugin__config';
const DEFAULT_CONFIG = {
  image: 'node:22-alpine',
  networkMode: 'none',
  memoryLimitMb: 2048,
};

let currentConfig = { ...DEFAULT_CONFIG };

async function loadConfig(ctx) {
  if (!ctx?.db) return { ...DEFAULT_CONFIG };
  try {
    const rows = await ctx.db.select(CONFIG_TABLE, { id: 'default' }, 1);
    if (rows[0]?.payload_json) {
      const parsed = JSON.parse(String(rows[0].payload_json));
      return {
        image: typeof parsed.image === 'string' && parsed.image.trim() ? parsed.image.trim() : DEFAULT_CONFIG.image,
        networkMode: parsed.networkMode === 'bridge' ? 'bridge' : 'none',
        memoryLimitMb: Math.max(256, Math.min(32768, Number(parsed.memoryLimitMb) || DEFAULT_CONFIG.memoryLimitMb)),
      };
    }
  } catch {
    // fallback to defaults
  }
  return { ...DEFAULT_CONFIG };
}

async function saveConfig(ctx, next) {
  currentConfig = {
    image: typeof next.image === 'string' && next.image.trim() ? next.image.trim() : DEFAULT_CONFIG.image,
    networkMode: next.networkMode === 'bridge' ? 'bridge' : 'none',
    memoryLimitMb: Math.max(256, Math.min(32768, Number(next.memoryLimitMb) || DEFAULT_CONFIG.memoryLimitMb)),
  };
  if (ctx?.db) {
    await ctx.db.upsert(CONFIG_TABLE, {
      id: 'default',
      payload_json: JSON.stringify(currentConfig),
      updated_at: Date.now(),
    }).catch(() => undefined);
  }
  return currentConfig;
}

async function probeDocker() {
  try {
    const { stdout } = await execFileAsync('docker', ['version', '--format', '{{.Server.Version}}'], { timeout: 3000 });
    return { available: true, version: stdout.trim() };
  } catch {
    return { available: false, version: '' };
  }
}

async function activate(ctx) {
  currentConfig = await loadConfig(ctx);

  ctx.services?.provide?.('sandbox.driver.docker', {
    name: 'docker',
    async prepareSandbox(taskId) {
      const safeId = String(taskId || 'task').replace(/[^a-z0-9_-]/gi, '-').toLowerCase();
      return {
        branch: `docker/${safeId}`,
        path: path.join('/workspace', safeId),
        image: currentConfig.image,
        networkMode: currentConfig.networkMode,
        memoryLimitMb: currentConfig.memoryLimitMb,
      };
    },
  });

  ctx.commands.registerCommand('docker-sandbox.status', async () => {
    const probe = await probeDocker();
    return { ok: true, ...probe, config: currentConfig };
  });

  ctx.commands.registerCommand('docker-sandbox.getConfig', () => ({ ok: true, config: currentConfig }));

  ctx.commands.registerCommand('docker-sandbox.setConfig', async (patch) => {
    await saveConfig(ctx, { ...currentConfig, ...(patch && typeof patch === 'object' ? patch : {}) });
    return { ok: true, config: currentConfig };
  });
}

function deactivate() {
  // service & commands auto-disposed by PluginHostRuntime
}

function getManifest() {
  return require('./package.json');
}

module.exports = { activate, deactivate, getManifest };
