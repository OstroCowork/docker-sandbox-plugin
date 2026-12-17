# Changelog

## 1.0.0
- Initial baseline release of `docker-sandbox-plugin` (`Docker Container Sandbox Driver`).
- Provisions isolated SQLite config table `plugin_docker_sandbox_plugin__config` (`migrations/001_docker_sandbox_config.sql`) for `image`, `networkMode`, and `memoryLimitMb`.
- Registers `sandbox.driver.docker` service with `prepareSandbox(taskId)`, Docker daemon version probing, and `docker-sandbox.status` / `docker-sandbox.getConfig` / `docker-sandbox.setConfig` commands.
