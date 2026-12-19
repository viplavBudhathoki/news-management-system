import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const MYSQL_PORT = 3306;
const BACKEND_PORT = 8081;
const MYSQL_EXE = 'C:\\xampp\\mysql\\bin\\mysqld.exe';
const MYSQL_INI = 'C:\\xampp\\mysql\\bin\\my.ini';
const BACKEND_DIR = 'C:\\xampp\\htdocs\\news-management-system-api';
const BACKEND_JAR = path.join(BACKEND_DIR, 'target', 'news-backend-1.0.0.jar');
const DEFAULT_JAVA = 'C:\\Program Files\\Eclipse Adoptium\\jdk-25.0.3.9-hotspot\\bin\\java.exe';

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(port, timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortOpen(port)) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function resolveJavaBin() {
  if (process.env.JAVA_HOME) {
    const candidate = path.join(process.env.JAVA_HOME, 'bin', 'java.exe');
    if (fs.existsSync(candidate)) return candidate;
  }
  if (fs.existsSync(DEFAULT_JAVA)) return DEFAULT_JAVA;
  return 'java';
}

const spawnedChildren = [];
let shuttingDown = false;

function cleanup() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of spawnedChildren) {
    if (!child.killed) {
      try {
        child.kill();
      } catch {
        // Ignore already exited processes
      }
    }
  }
}

process.on('SIGINT', () => {
  cleanup();
  process.exit(0);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(0);
});

async function main() {
  // 1. Ensure MySQL (3306) is running
  if (await isPortOpen(MYSQL_PORT)) {
    console.log('[dev] MySQL already running on port 3306.');
  } else if (fs.existsSync(MYSQL_EXE) && fs.existsSync(MYSQL_INI)) {
    console.log('[dev] Starting XAMPP MySQL on port 3306...');
    const mysqlProc = spawn(MYSQL_EXE, [`--defaults-file=${MYSQL_INI}`, '--standalone'], {
      cwd: 'C:\\xampp\\mysql\\bin',
      detached: true,
      stdio: 'ignore',
    });
    mysqlProc.unref();
    const mysqlReady = await waitForPort(MYSQL_PORT, 15000);
    if (!mysqlReady) {
      console.error('[dev] MySQL did not start in time. Please start MySQL from XAMPP Control Panel.');
    } else {
      console.log('[dev] MySQL is ready.');
    }
  } else {
    console.warn('[dev] MySQL is not running on port 3306. Please start it from XAMPP.');
  }

  // 2. Ensure Spring Boot backend (8081) is running
  if (await isPortOpen(BACKEND_PORT)) {
    console.log('[dev] Spring Boot backend already running on http://localhost:8081.');
  } else if (fs.existsSync(BACKEND_JAR)) {
    const javaBin = resolveJavaBin();
    console.log('[dev] Starting Spring Boot backend on http://localhost:8081...');
    const backendProc = spawn(javaBin, ['-jar', BACKEND_JAR], {
      cwd: BACKEND_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    spawnedChildren.push(backendProc);

    backendProc.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      if (text.includes('Started NewsBackendApplication') || text.includes('ERROR')) {
        process.stdout.write(`[backend] ${text}`);
      }
    });
    backendProc.stderr.on('data', (chunk) => {
      process.stderr.write(`[backend] ${chunk.toString()}`);
    });
    backendProc.on('exit', (code) => {
      if (!shuttingDown && code !== 0) {
        console.error(`[backend] Exited unexpectedly with code ${code}`);
      }
    });

    const backendReady = await waitForPort(BACKEND_PORT, 30000);
    if (backendReady) {
      console.log('[dev] Spring Boot backend is ready on http://localhost:8081.');
    } else {
      console.warn('[dev] Backend is still starting in the background...');
    }
  } else {
    console.warn(`[dev] Backend JAR not found at ${BACKEND_JAR}`);
  }

  // 3. Start Vite dev server (5173)
  console.log('[dev] Starting Vite frontend on http://localhost:5173...');
  const viteEntry = path.join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
  const viteProc = spawn(process.execPath, [viteEntry], {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
  spawnedChildren.push(viteProc);

  viteProc.on('exit', (code) => {
    cleanup();
    process.exit(code ?? 0);
  });
}

main();
