// PostToolUse hook: runs tsc --noEmit after Write/Edit to .ts/.tsx files
// Exits non-zero if type errors are found, signaling the AI to fix them

const { execSync } = require("child_process");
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

const filePath = (event.tool_input?.file_path || "");
if (!/\.tsx?$/.test(filePath)) {
  process.exit(0);
}

try {
  execSync("npx tsc --noEmit", {
    cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(),
    stdio: "pipe",
    timeout: 60_000,
  });
} catch (err) {
  const stderr = err.stderr ? err.stderr.toString() : "";
  const stdout = err.stdout ? err.stdout.toString() : "";
  const output = (stdout + "\n" + stderr).trim();
  const lines = output.split("\n").slice(0, 15).join("\n");
  process.stderr.write(`tsc --noEmit failed after ${tool} on ${filePath}:\n${lines}\n`);
  process.exit(1);
}
