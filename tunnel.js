const localtunnel = require('localtunnel');

(async () => {
  try {
    const tunnel = await localtunnel({ port: 5173 });
    console.log('your url is:', tunnel.url);
    
    // Keep process alive
    setInterval(() => {}, 1000);
    
    tunnel.on('close', () => {
      console.log('tunnel closed');
      process.exit(0);
    });
    
    tunnel.on('error', (err) => {
      console.error('tunnel error:', err);
    });
  } catch (err) {
    console.error('failed to start tunnel:', err);
  }
})();
