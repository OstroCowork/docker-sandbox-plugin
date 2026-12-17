-- @up
CREATE TABLE IF NOT EXISTS plugin_docker_sandbox_plugin__config (
  id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- @down
DROP TABLE IF EXISTS plugin_docker_sandbox_plugin__config;
