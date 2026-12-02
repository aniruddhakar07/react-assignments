import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const viteEntry = path.join(PROJECT_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const backendEntry = path.join(__dirname, 'index.js');
const viteArgs = process.argv.slice(2);

const backendProc = spawn(process.execPath, [backendEntry], {
  cwd: PROJECT_ROOT,
  stdio: 'inherit',
});

const viteProc = spawn(process.execPath, [viteEntry, ...viteArgs], {
  cwd: PROJECT_ROOT,
  stdio: 'inherit',
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (!backendProc.killed) backendProc.kill();
  if (!viteProc.killed) viteProc.kill();
  process.exit(code);
}

backendProc.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`[OMDB-BACKEND] Exited with code ${code ?? 0}`);
    shutdown(code ?? 1);
  }
});

viteProc.on('exit', (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0);
  }
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
