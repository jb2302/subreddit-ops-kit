# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-05

### Added
- Four modular Reddit AutoModerator rulebooks in `automod/` covering anti-spam and karma gates, support and outage triage, reputation and report-threshold holds, and community hygiene.
- Three complete starter packs in `automod/starter-packs/` for B2B SaaS, open-source projects, and ecommerce/DTC brand communities.
- Subreddit claim and launch playbooks in `claim-kit/` covering `r/redditrequest` eligibility checks, modmail outreach templates, revitalization plans, and a first-7-days launch SOP.
- Community governance templates in `governance/` covering sidebar rules, flair taxonomies with hex colors, pinned welcome threads, and 8 transparent mod response macros.
- Zero-dependency Node 20+ CLI tools in `scripts/` (`validate-automod.mjs`, `merge-automod.mjs`, and `test-scripts.mjs`) plus GitHub Actions CI workflow (`.github/workflows/validate.yml`).
- Single-file offline AutoModerator YAML Builder (`docs/index.html`) with live preview, customizable thresholds/keywords, clipboard copy, and `.yaml` download.
- Weekly moderation audit tracker (`templates/mod-audit-log.csv`).
