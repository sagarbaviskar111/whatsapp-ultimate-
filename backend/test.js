const fs = require('fs');

async function check() {
  try {
    await import('./src/server.js');
  } catch (e) {
    fs.writeFileSync('out.txt', e.message);
  }
}
check();
