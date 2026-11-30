#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Module from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const termuxTmpDir = '/data/data/com.termux/files/usr/tmp';
if (fs.existsSync(termuxTmpDir)) {
  try {
    // 1. esbuild binary copy
    const localEsbuild = path.join(__dirname, 'node_modules/@esbuild/android-arm64/bin/esbuild');
    const termuxEsbuild = path.join(termuxTmpDir, 'esbuild');
    if (fs.existsSync(localEsbuild)) {
      if (!fs.existsSync(termuxEsbuild)) {
        fs.copyFileSync(localEsbuild, termuxEsbuild);
        fs.chmodSync(termuxEsbuild, 0o755);
      }
      process.env.ESBUILD_BINARY_PATH = termuxEsbuild;
    }

    // 2. Rollup native .node library copy
    const localRollup = path.join(__dirname, 'node_modules/@rollup/rollup-android-arm64/rollup.android-arm64.node');
    const termuxRollup = path.join(termuxTmpDir, 'rollup.android-arm64.node');
    if (fs.existsSync(localRollup) && !fs.existsSync(termuxRollup)) {
      fs.copyFileSync(localRollup, termuxRollup);
      fs.chmodSync(termuxRollup, 0o755);
    }

    // Intercept native module load for Android dlopen permission
    const origLoad = Module._load;
    Module._load = function (request, parent, isMain) {
      if (
        request.includes('@rollup/rollup-android-arm64') ||
        request.endsWith('rollup.android-arm64.node')
      ) {
        return origLoad(termuxRollup, parent, isMain);
      }
      return origLoad(request, parent, isMain);
    };
  } catch (e) {
    // ignore
  }
}

// Dynamically run Vite in the same node process with the hook active
const args = process.argv.slice(2);
process.argv = [process.argv[0], path.join(__dirname, 'node_modules/vite/bin/vite.js'), ...args];
await import(path.join(__dirname, 'node_modules/vite/bin/vite.js'));
