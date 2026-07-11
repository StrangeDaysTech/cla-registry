#!/usr/bin/env node
// Enriquece los registros de firma con `cla_version` y `cla_sha256`, derivados del
// `manifest.json` de cada carpeta de repositorio. Idempotente: NUNCA sobrescribe un campo
// ya presente, de modo que cada firma conserva para siempre la versión bajo la que se otorgó.
//
// Uso: node scripts/enrich-signatures.mjs
// Salida: escribe los cla.json modificados in-place y lista los cambios. Exit 0 siempre que
// no haya error de parseo; exit 1 ante manifest/JSON inválido.

import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";

const ROOT = process.cwd();
const IGNORE = new Set([".git", ".github", "scripts", "node_modules"]);

/** Lista las carpetas de repositorio de primer nivel que tienen un manifest.json. */
function repoDirs() {
  return readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !IGNORE.has(d.name))
    .map((d) => d.name)
    .filter((name) => existsSync(join(ROOT, name, "manifest.json")));
}

/** Lee un JSON con mensaje de error claro. */
function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    throw new Error(`JSON inválido en ${path}: ${err.message}`);
  }
}

let changedFiles = 0;
let changedRecords = 0;

for (const repo of repoDirs()) {
  const manifestPath = join(ROOT, repo, "manifest.json");
  const manifest = readJson(manifestPath);
  const versions = Array.isArray(manifest.versions) ? manifest.versions : [];

  for (const v of versions) {
    if (!v.signatures_path || !v.version) continue;
    const sigPath = join(ROOT, repo, v.signatures_path);
    if (!existsSync(sigPath)) continue;

    const data = readJson(sigPath);
    const records = Array.isArray(data.signedContributors) ? data.signedContributors : [];
    let fileChanged = false;

    for (const rec of records) {
      if (rec.cla_version === undefined) {
        rec.cla_version = v.version;
        fileChanged = true;
        changedRecords++;
      }
      if (rec.cla_sha256 === undefined && v.sha256) {
        rec.cla_sha256 = v.sha256;
        fileChanged = true;
      }
    }

    if (fileChanged) {
      writeFileSync(sigPath, JSON.stringify(data, null, 2) + "\n");
      changedFiles++;
      console.log(`enriquecido: ${repo}/${v.signatures_path} (versión ${v.version})`);
    }
  }
}

console.log(
  changedFiles === 0
    ? "sin cambios: todas las firmas ya estaban enriquecidas."
    : `listo: ${changedRecords} registro(s) en ${changedFiles} archivo(s).`
);
