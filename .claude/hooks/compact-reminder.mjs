// SessionStart hook (matcher "compact"), local level: after every compaction,
// re-inject the project's most important rules from CLAUDE.md.
// Claude Code adds a SessionStart hook's plain stdout to Claude's context.
// At most five short lines.

const lines = [
  "1. Menu (dishes, prices, availability) only from Supabase menu_items via getMenu() in lib/menu.ts; never hard-code it, no fallback menu.",
  "2. No keys in code; never read, show or edit .env.local; a Supabase secret key never goes anywhere in this project.",
  "3. Database changes: give the user the SQL for the SQL Editor and wait for their confirmation; never change the database through the Supabase MCP.",
  "4. Run npm run check after every change and fix what it reports; RTL with logical classes, prices as ₪32 inside dir=\"ltr\".",
  "5. Area and hours only from lib/stand.ts, never an address, phone or email the owner did not give; merge a PR only after check passes and the user writes \"תמזג\", never bypass the main ruleset.",
];

process.stdout.write(lines.join("\n") + "\n");
