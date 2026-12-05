# Contributing to subreddit-ops-kit

Thank you for contributing to this open-source toolkit for subreddit operations, AutoModerator configuration, and community governance.

## Contribution Standards

- **Valid AutoModerator YAML:** All `.yaml` files in `automod/` must use valid Reddit AutoModerator syntax with `---` document separators, valid keys (`type`, `author`, `action`, `action_reason`, `modmail`, `comment`, etc.), and valid `{{placeholder}}` syntax.
- **Moderator Code of Conduct compliance:** Never submit rules that silently censor or shadow-remove honest user criticism, bug reports, or customer complaints. Use `action: filter` for human modqueue review when sensitive keywords match, and pair removals with transparent `comment:` or `modmail:` explanations where appropriate.
- **Zero-dependency tooling:** Keep `scripts/*.mjs` and `docs/index.html` free of external npm packages or CDN dependencies.

## Submitting Changes

1. Fork the repository and create a branch:
   ```bash
   git checkout -b feat/add-rule-module
   ```
2. Add or edit files in `automod/`, `claim-kit/`, `governance/`, or `scripts/`.
3. Run the automated validation and test suite:
   ```bash
   node scripts/test-scripts.mjs
   ```
4. Open a pull request explaining the use case and what was tested.
