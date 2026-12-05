# Post Flairs and User Flairs Taxonomy

Well-structured flairs help users filter threads, allow AutoModerator to trigger targeted sticky prompts, and signal official team members transparently.

---

## Recommended Post Flairs

| Flair Text | CSS Class | Background Hex | Text Color | Usage Rule |
|---|---|---|---|---|
| `Question` | `question` | `#2563EB` | Light (`#FFFFFF`) | General usage, configuration, or "how do I" questions. |
| `Bug / Issue` | `bug` | `#DC2626` | Light (`#FFFFFF`) | Reproducible bugs, crashes, or unexpected errors (triggers triage sticky). |
| `Feature Request` | `feature-request` | `#7C3AED` | Light (`#FFFFFF`) | Product ideas, workflow gaps, and roadmap suggestions. |
| `Workflow / Tip` | `workflow` | `#059669` | Light (`#FFFFFF`) | Guides, templates, and community-shared best practices. |
| `Showcase` | `showcase` | `#D97706` | Light (`#FFFFFF`) | User-built integrations, setups, or projects (requires context). |
| `Release Notes` | `release` | `#0F766E` | Light (`#FFFFFF`) | Mod-only or official changelog announcements. |
| `Resolved` | `resolved` | `#475569` | Light (`#FFFFFF`) | Applied once a question or bug has a confirmed answer. |

### Flair Configuration Tips

1. **Enable user-selectable post flairs** in Mod Tools -> Post Flair, except for `Release Notes` (mark that one `Mod Only`).
2. **Require post flair** for new submissions once the community exceeds ~500 members so the feed stays organized.
3. **Keep flair names short** (1 to 2 words) so they do not wrap awkwardly on mobile Reddit clients.

---

## Recommended User Flairs

| User Flair Text | Who Gets It | Hex Color | Purpose |
|---|---|---|---|
| `Official Team` | Verified company/product employees | `#1D4ED8` | Transparent affiliation on every comment and post. |
| `Maintainer` | Core OSS repository maintainers | `#047857` | Signals authoritative technical answers. |
| `Community Helper` | Top contributors nominated by mods | `#B45309` | Recognizes helpful peers without granting mod powers. |
| `Verified Customer` | Optional opt-in flair (never required) | `#334155` | Adds context in product/DTC communities. |

**Moderation rule:** Never grant `Official Team` or `Maintainer` user flair without verifying the user's identity via an official domain email, GitHub commit/org membership, or internal company channel.
