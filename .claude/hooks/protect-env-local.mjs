// PreToolUse hook: blocks every tool call that would read, search, edit or show .env.local.
// .env.example stays allowed. git check-ignore and git status are allowed on their own.
let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw || "{}").tool_input ?? {};

// The secrets file by name, or a wildcard that would catch it (.env*, .env.l*).
const touchesSecrets = (text) =>
  typeof text === "string" && (/\.env\.local/.test(text) || /\.env(\.l[^\s/]*)?\*/.test(text));

const command = input.command; // Bash and PowerShell
const onlyGitCheck = /^\s*git\s+(check-ignore|status)\b[^;&|`$()<>]*$/.test(command ?? "");
const fields = [command, input.file_path, input.path, input.notebook_path, input.glob, input.pattern];

if (!onlyGitCheck && fields.some(touchesSecrets)) {
  console.error("חסום: .env.local הוא קובץ הסודות של הפרויקט. אסור לקרוא, לחפש, לשנות או להציג אותו, גם לא דרך הטרמינל.");
  process.exit(2);
}
process.exit(0);
