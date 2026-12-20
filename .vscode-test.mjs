import os from "node:os";
import path from "node:path";
// oxlint-disable-next-line import/named -- the package re-exports its CommonJS build, which the rule cannot read
import { defineConfig } from "@vscode/test-cli";

export default defineConfig({
  files: "out/integration/**/*.integration.cjs",
  // VS Code's IPC socket lives in the user data dir and its path must stay under 103 characters:
  // the default one, inside the repository's .vscode-test, exceeds it in deep checkouts.
  launchArgs: [`--user-data-dir=${path.join(os.tmpdir(), "vscode-test-mbe")}`],
  mocha: {
    timeout: 20_000,
    ui: "tdd",
  },
});
