#!/usr/bin/env node
// dev.js — cross-platform dev runner.
// Spawns the server and client in parallel without relying on `concurrently`
// or shell `cd` commands. Works on Windows cmd, PowerShell, and Unix.

const { spawn } = require("child_process");
const { join } = require("path");
const root = __dirname;

const isWin = process.platform === "win32";
const spawnOpts = (cwd, env) => ({ cwd, env, shell: isWin, stdio: "pipe" });
const isFresh = process.argv.includes("--fresh");

function color(text, code) {
  return `\x1b[${code}m${text}\x1b[0m`;
}

function start(label, colorCode, cwd, env) {
  const prefix = color(`[${label}] `, colorCode);
  const child = spawn("npm", ["run", "dev"], spawnOpts(cwd, env || process.env));
  child.stdout.on("data", (d) =>
    process.stdout.write(prefix + d.toString().replace(/\n(?!$)/g, `\n${prefix}`))
  );
  child.stderr.on("data", (d) =>
    process.stderr.write(prefix + d.toString().replace(/\n(?!$)/g, `\n${prefix}`))
  );
  child.on("close", (code) => {
    if (code !== 0 && code !== null)
      console.error(color(`[${label}] exited with code ${code}`, 31));
  });
  return child;
}

const serverEnv = isFresh ? { ...process.env, DEV_FRESH_PUZZLES: "1" } : process.env;

const server = start("server", 34, join(root, "server"), serverEnv);
const client = start("client", 35, join(root, "client"));

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log(
  color("\n🎮 Daily Duel starting...\n", 36) +
  "   Server → http://localhost:4000\n" +
  "   Client → http://localhost:5173\n"
);
