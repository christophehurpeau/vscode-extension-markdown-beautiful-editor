import os from 'node:os';
import path from 'node:path';
import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
    files: 'out/test/integration/**/*.test.js',
    // VS Code's IPC socket lives in the user data dir and its path must stay under 103 characters:
    // the default one, inside the repository's .vscode-test, exceeds it in deep checkouts.
    launchArgs: [`--user-data-dir=${path.join(os.tmpdir(), 'vscode-test-mbe')}`],
    mocha: {
        timeout: 20000,
        ui: 'tdd',
    },
});
