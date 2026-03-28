import { spawnSync } from 'child_process';
import fs from 'fs';
const res = spawnSync('node', ['src/server.js']);
fs.writeFileSync('error_clean.txt', res.stderr.toString() || res.stdout.toString());
