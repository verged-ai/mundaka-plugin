# Mundaka plugin

This repository holds the Mundaka plugin for AI assistants and the files that package it.

- `plugin/` is the plugin: its manifest, one skill and one remote MCP server (`https://mundaka.verged.ai/mcp/open`). The Claude directory reads this folder only. Its own README says what the plugin does and what it sends where.
- `tools/build-chatgpt.mjs` and `listing/listing.json` are packaging only. A maintainer runs the script by hand to write the ChatGPT package `dist/mundaka-chatgpt.zip` (not committed). It reads files of this repository and sends nothing over the network.
- `assets/` holds the Mundaka icon.

Mundaka is a product of Verged (verged.ai) and is not a service of any public authority.

License: MIT, see [LICENSE](LICENSE).
