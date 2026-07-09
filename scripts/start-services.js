const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const pidsFile = path.join(__dirname, '../services_pids.json');
const urlFile = path.join(__dirname, '../tunnel_url.txt');
const runnerScript = path.join(__dirname, 'background-runner.js');

async function main() {
  console.log('Stopping any running background services first...');
  try {
    // Run stop-services.js first using require to perform inline cleanup
    require('./stop-services.js');
  } catch (e) {
    // Catch errors (e.g. if already required or other errors)
  }
  
  // Wait a moment for ports/processes to fully clear
  await new Promise(resolve => setTimeout(resolve, 1500));

  console.log('Starting Vite and localtunnel in the background...');
  
  if (fs.existsSync(urlFile)) {
    try {
      fs.unlinkSync(urlFile);
    } catch (e) {}
  }

  // Spawn the background runner as detached
  const runner = spawn('node', [runnerScript], {
    detached: true,
    stdio: 'ignore'
  });
  
  runner.unref();

  console.log('Waiting for localtunnel to connect and generate URL...');
  
  // Poll for the URL file
  let attempts = 0;
  const maxAttempts = 30; // 15 seconds max wait
  const interval = 500;
  
  const checkUrl = setInterval(() => {
    attempts++;
    if (fs.existsSync(urlFile)) {
      clearInterval(checkUrl);
      const url = fs.readFileSync(urlFile, 'utf8').trim();
      console.log('\n==================================================');
      console.log('🚀 Services started successfully in the background!');
      console.log(`🔗 LocalTunnel URL: ${url}/Summit-2026/`);
      console.log('==================================================\n');
      console.log('These services are running in the background and will stay alive even if you close Antigravity.');
      console.log('To stop the services, run: npm run stop');
      process.exit(0);
    }
    
    process.stdout.write('.');
    
    if (attempts >= maxAttempts) {
      clearInterval(checkUrl);
      console.log('\n❌ Timeout waiting for localtunnel to start.');
      console.log('Please check "services.log" in the root directory for errors.');
      process.exit(1);
    }
  }, interval);
}

main();
