# Antigravity Tool Mapping

Skills often use Claude Code tool names. When you encounter these in a skill, use your Antigravity equivalent:

| Skill references | Antigravity equivalent |
|-----------------|----------------------|
| `Read` (file reading) | `view_file` |
| `Write` (file creation) | `write_to_file` |
| `Edit` (file editing) | `replace_file_content` / `multi_replace_file_content` |
| `Bash` (run commands) | `run_command` |
| `Grep` (search content) | `grep_search` |
| `Skill` tool (invoke) | Use `view_file` on the skill's `SKILL.md` |
| `WebSearch` | `search_web` |
| `WebFetch` | `read_url_content` |
| `Task` (dispatch) | No equivalent — use Antigravity Planning Mode |

## No subagent support for codegen

Antigravity does not support spawning independent codegen subagents. Skills that rely on subagent dispatch must be adapted to use the native Planning Mode (`implementation_plan.md` and `task.md` artifacts).

## Additional Antigravity tools

| Tool | Purpose |
|------|---------|
| `list_dir` | List files and subdirectories |
| `browser_subagent`| Interact with web pages or visual mockups |
| `generate_image` | Create images for UI designs or assets |
| `command_status` | Check background command output |
| `send_command_input` | Interact with running terminal processes |
