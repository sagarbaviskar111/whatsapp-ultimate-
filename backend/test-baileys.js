import { makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';

async function testBaileys() {
  const { state } = await useMultiFileAuthState('./test_sessions');
  const { version, isLatest } = await fetchLatestBaileysVersion();
  console.log(`Using WA v${version.join('.')}, isLatest: ${isLatest}`);
  
  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    browser: ['Mac OS', 'Chrome', '10.15.7'] // Using standard browser string to avoid rejection
  });

  sock.ev.on('connection.update', (update) => {
    const { qr, connection } = update;
    if (qr) console.log('✅ QR GENERATED!');
    if (connection) console.log('Connection status:', connection);
  });
}

testBaileys();
