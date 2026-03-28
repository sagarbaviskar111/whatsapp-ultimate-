import { spawn } from 'child_process';
import fs from 'fs';
const child = spawn('node', ['src/server.js'], { stdio: ['ignore', 'pipe', 'pipe'] });
let errData = '';
child.stderr.on('data', (d) => { errData += d.toString(); });
child.on('close', () => {
  fs.writeFileSync('error.txt', errData);
  console.log('Saved to error.txt');
});
