#!/usr/bin/env node
// setup.js — cross-platform install script.
// Called by "npm run setup" OR automatically after "npm install" via postinstall.
// Uses Node's child_process.execSync with { cwd } instead of shell `cd` commands
// so it works on Windows cmd, PowerShell, and Unix shells equally.

const { execSync } = require("child_process");
const { join } = require("path");
const root = __dirname;
const opts = (cwd) => ({ cwd, stdio: "inherit", shell: process.platform === "win32" });

function run(cmd, cwd) {
  console.log(`\n> ${cmd}  [${cwd}]`);
  execSync(cmd, opts(cwd));
}

try {
  // 1. Install server dependencies
  run("npm install", join(root, "server"));

  // 2. Set up the database (generate prisma client + push schema + seed)
  run("npm run db:setup", join(root, "server"));

  // 3. Install client dependencies
  run("npm install", join(root, "client"));

  console.log("\n✅ Setup complete. Run: npm run dev\n");
} catch (e) {
  console.error("\n❌ Setup failed:", e.message);
  process.exit(1);
}
