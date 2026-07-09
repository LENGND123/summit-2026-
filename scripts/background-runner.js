const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const localtunnel = require('localtunnel');

const logFile = path.join(__dirname, '../services.log');
const urlFile = path.join(__dirname, '../tunnel_url.txt');
const pidsFile = path.join(__dirname, '../services_pids.json');

function log(message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logFile, `[${timestamp}] [RUNNER] ${message}\n`);
}

// Clear old log file
try {
  fs.writeFileSync(logFile, '');
} catch (e) {}

log('Starting background services...');

(async () => {
  try {
    // 1. Spawning Vite dev server
    log('Spawning Vite dev server...');
    const viteCli = path.join(__dirname, '../node_modules/vite/bin/vite.js');
    const logStream = fs.openSync(logFile, 'a');

    const viteProcess = spawn('node', [viteCli], {
      detached: true,
      stdio: ['ignore', logStream, logStream]
    });

    viteProcess.unref();
    log(`Vite spawned with PID: ${viteProcess.pid}`);

    // 2. Starting localtunnel
    log('Connecting to localtunnel on port 5173...');
    const tunnel = await localtunnel({ port: 5173 });
    log(`Localtunnel connected successfully! URL: ${tunnel.url}`);

    // Write URL to file for start script to read
    fs.writeFileSync(urlFile, tunnel.url);

    // Save PIDs so they can be stopped later
    fs.writeFileSync(pidsFile, JSON.stringify({
      runnerPid: process.pid,
      vitePid: viteProcess.pid
    }, null, 2));
    log(`Saved process PIDs (runner: ${process.pid}, vite: ${viteProcess.pid}) to ${pidsFile}`);

    // Keep the runner process alive
    setInterval(() => {}, 1000);

    tunnel.on('close', () => {
      log('Localtunnel connection closed.');
      process.exit(0);
    });

    tunnel.on('error', (err) => {
      log(`Localtunnel error: ${err.message || err}`);
    });

  } catch (err) {
    log(`Critical error in background runner: ${err.stack || err}`);
    process.exit(1);
  }
})();
