# subreddit-ops-kit

An open-source toolkit for launching an owned brand subreddit, hardening an existing community against spam, or claiming an abandoned subreddit via `r/redditrequest`. Includes modular Reddit AutoModerator YAML configs, vertical starter packs, `r/redditrequest` claim templates, community governance playbooks, an offline AutoModerator YAML Builder, and zero-dependency Node 20+ validation and merge CLIs.

Built for B2B SaaS founders, community managers, developer relations teams, and brand operators.

---

## Repository Structure

| Path | Description |
|---|---|
| `automod/01-anti-spam-and-karma.yaml` | Account age, karma gates, URL shortener blocks, and domain spam filters |
| `automod/02-support-and-triage.yaml` | Incident/outage alerts, bug reproduction prompts, and flair stickies |
| `automod/03-reputation-and-reports.yaml` | Report-threshold modqueue holds and sensitive claim alerts (filter, never silent censorship) |
| `automod/04-community-hygiene.yaml` | Link-only self-promo limits, title formatting checks, and showcase reminders |
| `automod/starter-packs/` | Complete ready-to-paste AutoMod configs for B2B SaaS, open-source projects, and ecommerce brands |
| `claim-kit/` | `r/redditrequest` eligibility checklist, modmail outreach templates, revitalization plans, and 7-day launch SOP |
| `governance/` | 6-rule sidebar templates, post/user flair taxonomies with hex codes, pinned welcome thread, and 8 mod macros |
| `docs/index.html` | Single-file, offline AutoModerator YAML Builder for GitHub Pages |
| `scripts/validate-automod.mjs` | Zero-dependency Node 20+ AutoModerator YAML syntax and compliance validator |
| `scripts/merge-automod.mjs` | Zero-dependency Node 20+ CLI to merge selected modules into one `automoderator.yaml` |
| `scripts/test-scripts.mjs` | Automated test suite validating all YAML files and CLI behavior |
| `templates/mod-audit-log.csv` | Weekly moderation and community health tracker (10 columns, 4 example rows) |

---

## Quick Start

### Option 1: Offline Browser Builder (GitHub Pages)

Open [`docs/index.html`](docs/index.html) directly in any modern browser (works completely offline with zero external CDN dependencies) or enable GitHub Pages on `/docs` in your fork.

Toggle modules, customize account-age/karma thresholds and urgent keywords, preview the combined AutoModerator YAML live, copy it, or download `automoderator.yaml`.

### Option 2: Node 20+ CLI (Validate and Merge)

Requires Node.js 20 or newer with zero `npm install` needed:

```bash
# Validate all AutoModerator YAML files in automod/
node scripts/validate-automod.mjs automod/

# Merge selected modules for your subreddit
node scripts/merge-automod.mjs --modules 01,02,03,04 --sub AcmeCRM --out automoderator.yaml

# Validate the merged output before pasting into Reddit Mod Tools
node scripts/validate-automod.mjs automoderator.yaml
```

Run the automated test suite:

```bash
node scripts/test-scripts.mjs
```

---

## Moderator Code of Conduct and Transparency

Every AutoModerator rule and governance template in this repository is designed to align with Reddit's Moderator Code of Conduct:

- **No silent censorship:** Reputation, competitor comparison, and complaint keywords default to `action: filter` (routing to the human modqueue) or `action: report`, never silent `action: remove`.
- **Transparent removals:** Removals for spam, shorteners, or off-topic posts pair `action_reason:` with clear `comment:` explanations and appeals via modmail.
- **Honest `r/redditrequest` expectations:** Claim templates focus on real community stewardship and never promise or guarantee request approval.

---

## Maintainer

Maintained by [JB2302](https://jb2302.com/).

- [JB2302 Home](https://jb2302.com/)
- [Subreddit Claim](https://jb2302.com/subreddit-claim/)
- [Reddit Community Management](https://jb2302.com/reddit-community-management/)
- [Reddit Compliance and Ethics](https://jb2302.com/blog/reddit-compliance-and-ethics/)
