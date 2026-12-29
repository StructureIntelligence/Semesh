# Semesh public repository rename audit

- Audit date: 2026-08-23
- Baseline: `origin/main@6ff58790b6d75bc05409378dc97a406d727b0c7a`
- Scope: all Git-tracked paths and text files
- Scan: case-insensitive `settle[[:space:]_-]?mesh` in paths and text

## Findings

- Paths: no matches.
- Text: seven matches on seven lines in `scripts/check-brand-language.sh`.
- Rename candidates: none. [PR #23](https://github.com/StructureIntelligence/Semesh/pull/23) renamed the product display name, plugin directories, skill names, machine manifest, and template defaults.
- Regression coverage: the negative fixtures and allow-marker contract at lines 60–69 of the brand check exercise rejection of the old brand, environment variable, and manifest defaults. [PR #24](https://github.com/StructureIntelligence/Semesh/pull/24) introduced those fixtures.
- Deferred findings: none in migrations, provider resources, secret names, or external persistent identities.

## Evidence

The brand, confirmation language, and money settlement checks passed, along with JavaScript syntax checks for four template entry points. This audit used tracked files without deploying or calling providers.
