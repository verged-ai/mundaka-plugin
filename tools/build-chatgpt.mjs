#!/usr/bin/env node
// Builds dist/mundaka-chatgpt.zip, the ChatGPT package of Mundaka in OpenAI's
// Agent Plugins format (MUN-Chore-270).
//
// Packaging only: nothing the plugin loads runs or reads this file. It needs
// Node 22 or later and no dependency. Run it from the repository root:
//
//   node tools/build-chatgpt.mjs
//
// It reads every text from listing/listing.json and the skill from
// plugin/skills/mundaka/SKILL.md, the file the Claude bundle carries, so both
// packages carry the same skill and the same texts. Entries are written with a
// fixed timestamp in a fixed order, so the same sources give the same ZIP.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'mundaka-chatgpt.zip');
const listing = JSON.parse(readFileSync(join(root, 'listing', 'listing.json'), 'utf8'));
const c = listing.chatgpt;

// Limits from OpenAI's "Submit plugins" page, checked before anything is written.
const problems = [];
const max = (label, value, limit) => {
  if ([...value].length > limit) problems.push(`${label} has ${[...value].length} characters, limit ${limit}`);
};
max('displayName', c.displayName, 30);
max('shortDescription', c.shortDescription, 30);
max('longDescription', c.longDescription, 4000);
max('developerName', c.developerName, 80);
max('description', listing.description, 4000);
for (const [locale, t] of Object.entries(c.translations)) {
  max(`${locale} subtitle`, t.subtitle, 30);
  max(`${locale} description`, t.description, 4000);
}
if (c.defaultPrompt.length > 3) problems.push(`defaultPrompt has ${c.defaultPrompt.length} prompts, limit 3`);
if (new Set(c.defaultPrompt).size !== c.defaultPrompt.length) problems.push('defaultPrompt repeats a prompt');
c.defaultPrompt.forEach((p, i) => max(`defaultPrompt[${i}]`, p, 128));
if (c.keywords.length > 25) problems.push(`keywords has ${c.keywords.length} entries, limit 25`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(listing.name) || listing.name.length > 64) problems.push(`name '${listing.name}' is not lowercase kebab-case of at most 64 characters`);
for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
  if (!/^https:\/\//.test(c[key]) || c[key].length > 1024) problems.push(`${key} is not an https URL of at most 1024 characters`);
}
const { positive, negative } = c.testCases;
if (positive.length !== 5) problems.push(`${positive.length} positive test cases, exactly 5 required`);
if (negative.length !== 3) problems.push(`${negative.length} negative test cases, exactly 3 required`);
for (const t of positive) {
  for (const f of ['description', 'prompt', 'tools_triggered', 'expected_behavior']) if (!t[f]) problems.push(`positive case lacks ${f}`);
}
for (const t of negative) {
  for (const f of ['description', 'prompt']) if (!t[f]) problems.push(`negative case lacks ${f}`);
}
if (problems.length) {
  console.error(`refused, nothing written:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

const logo = `./${listing.logo}`;

const plugin = {
  $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
  name: listing.name,
  version: listing.version,
  description: listing.description,
  author: listing.author,
  homepage: listing.homepage,
  repository: listing.repository,
  license: listing.license,
  keywords: c.keywords,
  extensions: {
    'com.openai': {
      interface: {
        displayName: c.displayName,
        shortDescription: c.shortDescription,
        longDescription: c.longDescription,
        developerName: c.developerName,
        category: c.category,
        capabilities: [],
        websiteURL: c.websiteURL,
        supportURL: c.supportURL,
        privacyPolicyURL: c.privacyPolicyURL,
        termsOfServiceURL: c.termsOfServiceURL,
        defaultPrompt: c.defaultPrompt,
        logo,
      },
      review: {
        test_cases: { positive, negative },
      },
      publication: {
        countries: c.countries,
        release_notes: c.releaseNotes,
        translations: c.translations,
      },
    },
  },
};

const mcp = {
  $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
  mcpServers: {
    [listing.mcpServer.name]: { type: 'streamable-http', url: listing.mcpServer.url },
  },
};

const json = (o) => Buffer.from(`${JSON.stringify(o, null, 2)}\n`, 'utf8');
const entries = [
  ['plugin.json', json(plugin)],
  ['mcp.json', json(mcp)],
  [listing.skill, readFileSync(join(root, "plugin", listing.skill))],
  [listing.logo, readFileSync(join(root, listing.logo))],
];

// Minimal ZIP writer: deflate, UTF-8 names, fixed DOS timestamp 2026-01-01 00:00.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const locals = [];
const centrals = [];
let offset = 0;
for (const [name, data] of entries) {
  const nameBuf = Buffer.from(name, 'utf8');
  const packed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(8, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(packed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, nameBuf, packed);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(packed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE(0, 30);
  central.writeUInt32LE(0, 34);
  central.writeUInt32LE(0, 38);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, nameBuf);
  offset += 30 + nameBuf.length + packed.length;
}
const centralSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([...locals, ...centrals, end]));
console.log(`wrote ${out}`);
for (const [name, data] of entries) console.log(`  ${name} (${data.length} bytes)`);
