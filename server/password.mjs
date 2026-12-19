// Sets the admin password. Reads it from standard input, so it never appears in the command itself.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { makeAuth } from "./auth.mjs";
let text = ""; for await (const part of process.stdin) text += part;
const password = text.replace(/\r?\n$/, "");
if (password.length < 10) { console.error("The password needs at least 10 characters."); process.exit(1); }
const dir = process.env.DATA || join(import.meta.dirname, "..", "data");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "auth.json"), JSON.stringify(await makeAuth(password)), { mode: 0o600 });
console.log("Password saved.");
