import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { launchArguments } from './launch-process.mjs';
import { listAppProcesses } from './processes.mjs';

const run = promisify(execFile);
// Builds before 2.33 enable the loopback debugging port by themselves; 2.33 removed that switch.
const FIRST_UNDEBUGGED = [2, 33, 0];

export function needsDebugRelaunch(version) {
  const parts = String(version).split('.').map(Number);
  if (parts.length < 2 || parts.some(part => !Number.isInteger(part))) return false;
  for (let index = 0; index < FIRST_UNDEBUGGED.length; index++) {
    const value = parts[index] ?? 0;
    if (value !== FIRST_UNDEBUGGED[index]) return value > FIRST_UNDEBUGGED[index];
  }
  return true;
}

export function parseElapsed(value) {
  const match = String(value).trim().match(/^(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+)$/);
  if (!match) return null;
  const [days, hours, minutes, seconds] = match.slice(1).map(part => Number(part ?? 0));
  return (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000;
}

export async function inspectMainProcess(appPath) {
  const mainPath = path.join(await realpath(appPath), 'Contents/MacOS/Antigravity');
  const main = (await listAppProcesses(appPath)).find(item => item.path === mainPath
    || item.path === path.join(path.resolve(appPath), 'Contents/MacOS/Antigravity'));
  if (!main) return null;
  const { stdout } = await run('/bin/ps', ['-ww', '-o', 'etime=,args=', '-p', String(main.pid)]);
  const [elapsed, ...args] = stdout.trim().split(/\s+/);
  const ageMs = parseElapsed(elapsed);
  if (ageMs === null) return null;
  return { pid: main.pid, ageMs, debugging: args.some(arg => arg.startsWith('--remote-debugging-port')) };
}

async function quitApp(appPath, pid, { timeout = 15000 } = {}) {
  process.kill(pid, 'SIGTERM');
  const deadline = Date.now() + timeout;
  while ((await listAppProcesses(appPath)).length) {
    if (Date.now() > deadline) throw new Error('Antigravity 未能及时退出，请手动重新打开。');
    await new Promise(resolve => setTimeout(resolve, 200));
  }
}

async function openApp(appPath, { userDataPath } = {}) {
  await run('/usr/bin/open', ['-a', appPath, '--args', ...launchArguments(0, { userDataPath })]);
}

// Restarts a freshly opened 2.33+ app once with a loopback debugging port so the watcher can attach.
export function createColdStartRelauncher(appPath, { validate, workDir, userDataPath,
  maxAgeMs = 15000, settleMs = 60000, inspect = inspectMainProcess, quit = quitApp,
  open = openApp, now = Date.now } = {}) {
  const handled = new Set();
  let relaunchedAt = -Infinity;
  return async function check() {
    const main = await inspect(appPath);
    if (!main || main.debugging || handled.has(main.pid)) return null;
    handled.add(main.pid);
    if (main.ageMs > maxAgeMs || now() - relaunchedAt < settleMs) {
      throw new Error('Antigravity 未开放汉化通道。请完全退出后重新打开，或使用“Antigravity 中文”启动入口。');
    }
    const app = await validate(appPath, { workDir });
    if (!needsDebugRelaunch(app.version)) return null;
    await quit(appPath, main.pid);
    relaunchedAt = now();
    await open(appPath, { userDataPath });
    return 'relaunched';
  };
}
