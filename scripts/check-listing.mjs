#!/usr/bin/env node
// Listing guard for the public MCP distribution repository. No dependencies.
// Fails when an endpoint is not the production MCP host, when a file links outside
// the allowed public sites, or when a secret or literal Client ID appears.
// Usage: node scripts/check-listing.mjs [repository root]
import { readFile, readdir } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ENDPOINT = 'https://mcp.getpliant.com/mcp'

// Every link must start with one of these. Anything else fails, so a new link
// needs a reviewed change to this list.
const ALLOWED_LINKS = [
  'https://mcp.getpliant.com/',
  'https://www.getpliant.com/',
  'https://customer-api.getpliant.com/',
  'https://documents.getpliant.com/',
  'https://getpliant.com/.well-known/',
  'https://github.com/pliant-public/',
  'https://raw.githubusercontent.com/pliant-public/',
  'https://github.com/modelcontextprotocol/',
  'https://static.modelcontextprotocol.io/',
  'https://github.com/cursor/plugins/',
  'https://antigravity.google/',
  'https://glama.ai/',
  'https://learn.microsoft.com/',
  'https://forms.gle/',
]

// Local paths and hosts that must never appear in public files.
const LOCAL = [/\blocalhost\b|127\.0\.0\.1/i, /\/Users\//]

// Named patterns for the checks below.
const URL_VALUE_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i
const LINK_PATTERN = /https?:\/\/[^\s)"'`<>\]]+/g
const SERVER_FIELD_PATTERN = /^\.(mcpServers\.|remotes\[)/
const REMOTE_ENDPOINT_LINE_PATTERN = /^Remote endpoint: `([^`]+)`/m
const PULL_REQUEST_TARGET_PATTERN = /pull_request_target/
const PERMISSIONS_LINE_PATTERN = /^(\s*)permissions:\s*(.*?)\s*(?:#.*)?$/
const PERMISSION_ENTRY_PATTERN = /^(\s*)([A-Za-z-]+):\s*([A-Za-z-]+)\s*(?:#.*)?$/
const READ_ONLY_VALUES = ['read', 'none']
const ACTION_USE_PATTERN = /uses:\s*([^\s#]+)/g
const SHA_PIN_PATTERN = /@[0-9a-f]{40}$/


const SECRETS = [
  [/"(?:clientSecret|client_secret|CLIENT_SECRET|apiKey|api_key|Authorization|access_token|refresh_token)"\s*:/i, 'secret field in configuration'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/, 'GitHub token'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'API key'],
  [/\bBearer\s+[A-Za-z0-9._-]{20,}/, 'bearer token'],
  [/"(?:CLIENT_ID|clientId|client_id)"\s*:\s*"(?!\$\{)/, 'literal Client ID (use a user prompt variable)'],
]

const ALLOWED_FILE = /^(LICENSE|CODEOWNERS|.+\.(json|md|png|yml|mjs))$/

async function files(directory) {
  const out = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const path = join(directory, entry.name)
    if (entry.isSymbolicLink()) out.push({ path, symlink: true })
    else if (entry.isDirectory()) out.push(...await files(path))
    else out.push({ path })
  }
  return out
}

// Under mcpServers and remotes, every string URL counts as an endpoint, whatever its key.
// Only these keys may hold a documentation link instead (for example a prompt variable's help link).
const DOCUMENTATION_KEYS = ['link']

function endpointValues(value, trail = '') {
  const found = []
  if (Array.isArray(value)) value.forEach((item, i) => found.push(...endpointValues(item, `${trail}[${i}]`)))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) found.push(...endpointValues(item, `${trail}.${key}`))
  } else if (typeof value === 'string' && URL_VALUE_PATTERN.test(value)) {
    const key = trail.split('.').pop()
    if (!DOCUMENTATION_KEYS.includes(key)) found.push([trail, value])
  }
  return found
}

// Every permissions block, at workflow or job level, may grant only read or none.
// The workflow-level block must exist and grant contents: read.
export function permissionProblems(text) {
  const problems = []
  const lines = text.split(/\r?\n/)
  let topLevelContentsRead = false
  let topLevelFound = false
  lines.forEach((line, index) => {
    const header = line.match(PERMISSIONS_LINE_PATTERN)
    if (!header) return
    const indent = header[1].length
    if (indent === 0) topLevelFound = true
    if (header[2]) {
      // Inline form: only an empty mapping is read-only.
      if (header[2] !== '{}') problems.push(`permissions: ${header[2]} is not read-only (line ${index + 1})`)
      return
    }
    for (let next = index + 1; next < lines.length; next++) {
      if (!lines[next].trim() || lines[next].trim().startsWith('#')) continue
      const entry = lines[next].match(PERMISSION_ENTRY_PATTERN)
      if (!entry || entry[1].length <= indent) break
      if (!READ_ONLY_VALUES.includes(entry[3])) problems.push(`permission ${entry[2]}: ${entry[3]} is not read-only (line ${next + 1})`)
      if (indent === 0 && entry[2] === 'contents' && entry[3] === 'read') topLevelContentsRead = true
    }
  })
  if (!topLevelFound || !topLevelContentsRead) problems.push('default permissions must be contents: read')
  return problems
}

export async function checkListing(root) {
  const errors = []
  const self = fileURLToPath(import.meta.url)
  for (const { path, symlink } of await files(root)) {
    const name = relative(root, path)
    if (symlink) { errors.push(`${name}: symlinks are not allowed`); continue }
    if (!ALLOWED_FILE.test(name.split('/').pop())) { errors.push(`${name}: file type not allowed`); continue }
    if (name.endsWith('.png')) continue
    const text = await readFile(path, 'utf8')
    const isGuard = resolve(path) === resolve(self)

    if (!isGuard) {
      for (const pattern of LOCAL) if (pattern.test(text)) errors.push(`${name}: local reference ${pattern}`)
      for (const [pattern, label] of SECRETS) if (pattern.test(text)) errors.push(`${name}: ${label}`)
      for (const [link] of text.matchAll(LINK_PATTERN)) {
        if (!ALLOWED_LINKS.some(prefix => `${link}/`.startsWith(prefix))) errors.push(`${name}: link not allowed ${link}`)
      }
    }

    if (name === 'README.md') {
      const advertisedEndpoint = text.match(REMOTE_ENDPOINT_LINE_PATTERN)?.[1]
      if (advertisedEndpoint !== ENDPOINT) errors.push(`${name}: Remote endpoint must be ${ENDPOINT}`)
    }

    if (name.endsWith('.json')) {
      let data
      try { data = JSON.parse(text) } catch (error) { errors.push(`${name}: invalid JSON (${error.message})`); continue }
      for (const [field, url] of endpointValues(data)) {
        // Only server entries are endpoints. Author, icon and schema URLs are not.
        if (!SERVER_FIELD_PATTERN.test(field)) continue
        if (url !== ENDPOINT) errors.push(`${name}${field}: endpoint ${url} is not ${ENDPOINT}`)
      }
    }

    if (name.startsWith('.github/workflows/')) {
      if (PULL_REQUEST_TARGET_PATTERN.test(text)) errors.push(`${name}: pull_request_target is not allowed`)
      for (const problem of permissionProblems(text)) errors.push(`${name}: ${problem}`)
      for (const use of text.matchAll(ACTION_USE_PATTERN)) {
        if (!SHA_PIN_PATTERN.test(use[1])) errors.push(`${name}: action ${use[1]} is not pinned to a commit SHA`)
      }
    }
  }
  return errors
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), '..', '..'))
  const errors = await checkListing(root)
  for (const error of errors) console.error(`FAIL ${error}`)
  console.log(errors.length ? `${errors.length} problem(s)` : 'Listing check passed')
  process.exit(errors.length ? 1 : 0)
}
