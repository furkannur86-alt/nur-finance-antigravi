// PreToolUse hook: blocks Write/Edit to .env files
// Prevents accidental secret exposure via AI edits

const fs = require("fs");

const input = fs.readFileSync(0, "utf-8");
let event;
try {
  event = JSON.parse(input);
} catch {
  process.exit(0);
}

const tool = event.tool_name;
if (tool !== "Write" && tool !== "Edit") {
  process.exit(0);
}

const filePath = (event.tool_input?.file_path || "").replace(/\\/g, "/");
const basename = filePath.split("/").pop() || "";

if (/^\.env($|\.)/.test(basename)) {
  const msg = JSON.stringify({
    decision: "block",
    reason: `BLOCKED: ${tool} to ${basename} — .env files are user-managed. Use .env.example for templates.`,
  });
  process.stdout.write(msg);
  process.exit(0);
}
