const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, '../services.log');
const pidsFile = path.join(__dirname, '../services_pids.json');
const urlFile = path.join(__dirname, '../tunnel_url.txt');

function log(message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logFile, `[${timestamp}] [STOP] ${message}\n`);
}

log('Stopping background services...');

if (fs.existsSync(pidsFile)) {
  try {
    const pids = JSON.parse(fs.readFileSync(pidsFile, 'utf8'));
    
    if (pids.vitePid) {
      log(`Killing Vite process (PID: ${pids.vitePid})...`);
      try {
        process.kill(pids.vitePid, 'SIGKILL');
        log('Vite process killed.');
      } catch (e) {
        log(`Vite process (PID: ${pids.vitePid}) not found or could not be killed: ${e.message}`);
      }
    }
    
    if (pids.runnerPid) {
      log(`Killing background runner process (PID: ${pids.runnerPid})...`);
      try {
        process.kill(pids.runnerPid, 'SIGKILL');
        log('Background runner process killed.');
      } catch (e) {
        log(`Background runner process (PID: ${pids.runnerPid}) not found or could not be killed: ${e.message}`);
      }
    }
    
  } catch (err) {
    log(`Error parsing PIDs file: ${err.message}`);
  }
  
  try {
    fs.unlinkSync(pidsFile);
  } catch (e) {}
} else {
  log('No services_pids.json found. Services might not be running.');
}

if (fs.existsSync(urlFile)) {
  try {
    fs.unlinkSync(urlFile);
  } catch (e) {}
}

console.log('Background services stopped successfully.');
