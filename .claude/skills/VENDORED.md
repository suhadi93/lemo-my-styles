# Vendored helper skills

Copied from upstream (all MIT; each folder keeps its `LICENSE`). They are project skills:
Claude Code loads them in any session opened in this repo. How they plug into film-making:
`../../CLAUDE.md`.

| Folder | Upstream | Commit | Local changes |
|---|---|---|---|
| `humanizer/` | github.com/blader/humanizer (`skills/humanizer`) | a7d8ee0 | none |
| `last30days/` | github.com/mvanhorn/last30days-skill (`skills/last30days`) | 2f6d243 | dropped `assets/` (14 MB of demo images, not used by the skill) |
| `ponytail/`, `ponytail-review/` | github.com/DietrichGebert/ponytail (`skills/…`) | 5cc6136 | added `disable-model-invocation: true`: runs only via `/ponytail` or `/ponytail-review`. The plugin's always-on hooks are not installed. |
| `ui-ux-pro-max/` | github.com/nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max`) | dc79809 | symlinks resolved to files |

Not installed: `morluto/rea` (a reverse-engineering MCP server plus native disassemblers; it belongs
on a desktop machine: `npx rea-agents setup`).

## Update

```sh
git clone --depth 1 https://github.com/<owner>/<repo> /tmp/up
# copy the folder listed above over the local one, re-apply the local changes, update the commit here
```
