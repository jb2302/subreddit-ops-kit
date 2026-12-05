# First 7 Days Launch SOP (Post-Claim or New Subreddit)

Follow this day-by-day checklist immediately after a `r/redditrequest` approval or after creating a new community.

---

## Day 1: Access, Security, and Cleanup

- [ ] **Check subreddit type:** In Mod Tools -> Community Settings, verify whether the subreddit is `Restricted` or `Private`. Switch to `Public` only after basic rules and AutoModerator are in place.
- [ ] **Verify mod permissions and 2FA:** Confirm all active moderators have 2FA enabled. Remove any inactive legacy bots or unknown third-party apps if you inherited an old sub.
- [ ] **Clear the backlog:** Review and clear the existing Modqueue, Unmoderated queue, and Spam folder so you start from a clean slate.

## Day 2: Governance and Visual Setup

- [ ] **Publish 6 clear sidebar rules:** Adapt a set from `governance/sidebar-rules-templates.md` with clear removal reasons configured in Mod Tools -> Rules.
- [ ] **Configure post and user flairs:** Set up 5 to 7 post flairs and optional team/contributor user flairs from `governance/post-flairs-and-user-flairs.md`.
- [ ] **Upload branding assets:** Add community icon (256x256), banner, and mobile header, plus a concise 1-sentence community description.

## Day 3: AutoModerator Deployment

- [ ] **Build your AutoModerator config:** Use `node scripts/merge-automod.mjs --modules 01,02,03,04 --sub YourSub --out automoderator.yaml` or `docs/index.html`.
- [ ] **Validate syntax:** Run `node scripts/validate-automod.mjs automoderator.yaml` before pasting into Mod Tools -> Automod (`wiki/config/automoderator`).
- [ ] **Test with a non-mod alt or test post** (optional) to verify flair stickies and modmail alerts fire as expected.

## Day 4: Seed High-Signal Reference Content

- [ ] **Publish the pinned welcome thread:** Use `governance/pinned-welcome-thread.md` and pin it to the top slot (`Sticky`).
- [ ] **Create 2 to 3 foundational threads:** Examples include a "Frequently Asked Questions" index, a "Tips & Workflows" discussion, or a release/changelog summary. Avoid posting 10 links in one day; keep it natural.

## Day 5: Open Submissions and Monitor Modqueue

- [ ] **Set Community Type to Public** (if it was Restricted).
- [ ] **Check Modqueue twice daily** for the first week to rescue any legitimate new-user posts caught by the karma/account-age filter.
- [ ] **Add helpful first-time posters** as Approved Users if needed, or adjust thresholds in `automoderator.yaml` if false positives are too high.

## Day 6 to 7: Engage and Log Baseline

- [ ] **Reply to every early thread** with helpful, specific answers (and transparent flair if you represent the brand).
- [ ] **Configure Removal Reason Macros:** Save the 8 macros from `governance/mod-response-macros.md` in Mod Tools -> Saved Responses / Removal Reasons.
- [ ] **Log Week 1 baseline** in `templates/mod-audit-log.csv` (subscribers, posts, modqueue items, response time).
