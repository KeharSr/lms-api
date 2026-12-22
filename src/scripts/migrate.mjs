import "dotenv/config";
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

const child = spawn(npxCmd, ["node-pg-migrate", ...args], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
