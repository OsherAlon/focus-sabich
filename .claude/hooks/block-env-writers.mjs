// PreToolUse hook (Bash, PowerShell): blocks terminal commands that write .env.local on their own,
// even though the file's name never appears in the command text.
// Vercel CLI does this: `vercel link` adds VERCEL_OIDC_TOKEN to .env.local after every link,
// `vercel env pull` writes .env.local by default, `vercel integration add` pulls variables into it,
// and any vercel command that links an unlinked folder pulls variables into it too.
import { existsSync } from "node:fs";
import { join } from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const data = JSON.parse(raw || "{}");
const command = data.tool_input?.command;
if (typeof command !== "string") process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR || data.cwd || process.cwd();
const linked = existsSync(join(projectDir, ".vercel", "project.json"));

// Every Vercel CLI call in the command: vercel, vc, npx/pnpm dlx/bunx vercel, and their arguments.
const calls = [...command.matchAll(/(?:^|[\s;&|(`$])(?:npx\s+(?:-y\s+|--yes\s+)?|pnpm\s+dlx\s+|bunx\s+|yarn\s+dlx\s+)?(?:vercel|vc)(?:@[^\s;&|)`]+)?(?=\s|$|[;&|)`])((?:\s+[^\s;&|)`]+)*)/g)];

// Commands that never link a folder or write env files.
const readOnly = new Set(["whoami", "login", "logout", "help", "--help", "-h", "--version", "-v",
  "ls", "list", "inspect", "logs", "project", "projects", "teams", "switch", "api", "domains", "dns", "certs", "alias"]);

for (const [, rest] of calls) {
  const args = rest.trim().split(/\s+/).filter(Boolean);
  const words = args.filter((a) => !a.startsWith("-"));
  const sub = words[0] ?? "";
  const reason =
    sub === "link" ? "vercel link כותבת אסימון (VERCEL_OIDC_TOKEN) לתוך .env.local." :
    sub === "env" && words[1] === "pull" ? "vercel env pull כותבת לתוך .env.local." :
    (sub === "integration" && words[1] === "add") || sub === "install" || sub === "i"
      ? "התקנת אינטגרציה של Vercel מושכת משתנים לתוך .env.local." :
    !linked && !readOnly.has(sub || args[0] || "")
      ? "הפרויקט לא מקושר ל-Vercel, והקישור האוטומטי של הפקודה מושך משתנים לתוך .env.local." :
    null;
  if (reason) {
    console.error(`חסום: ${reason} אף פקודה לא נוגעת ב-.env.local. הגדרות Vercel משנים בלי לקשר מחדש (vercel env add, vercel api).`);
    process.exit(2);
  }
}
process.exit(0);
