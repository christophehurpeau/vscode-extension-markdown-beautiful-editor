import fs from "node:fs";
import path from "node:path";
import esbuild from "esbuild";

const production = process.argv.includes("--production");
const watch = process.argv.includes("--watch");
const integrationTests = process.argv.includes("--integration-tests");

const rootDir = import.meta.dirname;
const integrationTestsDir = path.join(rootDir, "src/test/integration");

/** @type {import('esbuild').Plugin} */
const esbuildProblemMatcherPlugin = {
  name: "esbuild-problem-matcher",
  setup(build) {
    build.onStart(() => {
      console.log("[watch] build started");
    });
    build.onEnd((result) => {
      for (const { text, location } of result.errors) {
        console.error(`✘ [ERROR] ${text}`);
        if (location) {
          console.error(
            `    ${location.file}:${location.line}:${location.column}:`,
          );
        }
      }
      console.log("[watch] build finished");
    });
  },
};

/** @type {import('esbuild').Plugin} */
const copyCssPlugin = {
  name: "copy-css",
  setup(build) {
    build.onEnd(() => {
      const srcDir = path.join(rootDir, "src", "styles");
      const distDir = path.join(rootDir, "dist");

      fs.mkdirSync(distDir, { recursive: true });
      if (!fs.existsSync(srcDir)) return;

      for (const file of fs.readdirSync(srcDir)) {
        if (!file.endsWith(".css")) continue;
        fs.copyFileSync(path.join(srcDir, file), path.join(distDir, file));
        console.log(`Copied ${file} to dist/`);
      }
    });
  },
};

/** @type {import('esbuild').BuildOptions} */
const sharedOptions = {
  bundle: true,
  minify: production,
  sourcemap: !production,
  sourcesContent: false,
  logLevel: "silent",
};

// package.json has "type": "module": the CommonJS bundles VS Code loads need
// the .cjs extension
/** @type {import('esbuild').BuildOptions} */
const extensionOptions = {
  ...sharedOptions,
  entryPoints: ["src/extension.ts"],
  format: "cjs",
  platform: "node",
  outfile: "dist/extension.cjs",
  external: ["vscode"],
  plugins: [esbuildProblemMatcherPlugin],
};

/** @type {import('esbuild').BuildOptions} */
const webviewOptions = {
  ...sharedOptions,
  entryPoints: ["src/webview/main.ts"],
  format: "iife",
  platform: "browser",
  outfile: "dist/webview.js",
  plugins: [esbuildProblemMatcherPlugin, copyCssPlugin],
};

// run by vscode-test inside the extension host, which provides mocha
/** @type {import('esbuild').BuildOptions} */
const integrationTestsOptions = {
  ...sharedOptions,
  entryPoints: fs
    .readdirSync(integrationTestsDir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => path.join(integrationTestsDir, file)),
  format: "cjs",
  platform: "node",
  outdir: "out/integration",
  outExtension: { ".js": ".cjs" },
  external: ["vscode"],
  plugins: [esbuildProblemMatcherPlugin],
};

// a development build leaves source maps behind, which a production build
// would otherwise ship in the .vsix
fs.rmSync(path.join(rootDir, "dist"), { recursive: true, force: true });
// vscode-test runs every bundle it finds: one left by a removed test would run
if (integrationTests) {
  fs.rmSync(path.join(rootDir, integrationTestsOptions.outdir), {
    recursive: true,
    force: true,
  });
}

const contexts = await Promise.all(
  [
    extensionOptions,
    webviewOptions,
    ...(integrationTests ? [integrationTestsOptions] : []),
  ].map((options) => esbuild.context(options)),
);

if (watch) {
  await Promise.all(contexts.map((context) => context.watch()));
} else {
  await Promise.all(contexts.map((context) => context.rebuild()));
  await Promise.all(contexts.map((context) => context.dispose()));
}
