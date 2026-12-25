// Asks for the clinic password and stores only its hash, in .env.local (never in Git).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { hashPassword, MIN_LENGTH } from "../src/lib/password.ts";

const KEY = "CLINIC_PASSWORD_HASH";
const file = new URL("../.env.local", import.meta.url);

function ask(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    let typed = "";
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    const onData = (data) => {
      for (const c of data) {
        if (c === "\u0003") { stdout.write("\nCancelled. Nothing was changed.\n"); process.exit(1); }
        if (c === "\r" || c === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          return resolve(typed);
        }
        if (c === "\u007f" || c === "\b") typed = [...typed].slice(0, -1).join("");
        else if (c >= " ") typed += c;
      }
    };
    stdin.on("data", onData);
  });
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!process.stdin.isTTY) stop("Run this in a terminal window.");
const password = await ask(`New clinic password (at least ${MIN_LENGTH} characters, hidden while typing): `);
if (password.length < MIN_LENGTH) stop(`Too short. Use at least ${MIN_LENGTH} characters. Nothing was changed.`);
if (password !== (await ask("Type it again: "))) stop("The two did not match. Nothing was changed.");

const other = existsSync(file)
  ? readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith(`${KEY}=`))
  : [];
writeFileSync(file, [...other, `${KEY}=${hashPassword(password)}`, ""].join("\n"), { mode: 0o600 });
console.log("Password saved. Restart the app to use it. Anyone already logged in must log in again.");
