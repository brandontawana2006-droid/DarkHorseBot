// Fake web port so Render is happy
const http = require('http');
http.createServer((req,res)=>{res.end('DarkHorseBot is Alive 🐎');}).listen(process.env.PORT || 3000);
const http = require('http');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ logger: pino({level:'silent'}), auth: state, printQRInTerminal: true });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) start();
    }
    if (connection === 'open') console.log('DarkHorseBot Connected ✅');
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const from = m.key.remoteJid;

    const reply = async (t) => await sock.sendMessage(from, { text: t });

    if (text === '.menu' || text === '.allmenu') {
      await reply(`🐎 *DARKHORSEBOT MENU* 🐎\n\n📥 .song [name]\n📥 .video [name]\n🎨 .sticker\n🤖 .ai [question]\n😂 .joke\n👥 .tagall\n⚙️ .ping\n👑 .owner\n\n— DarkHorseBot by Branwayne70`);
    }
    if (text === '.ping') await reply('Pong! 🐎 DarkHorseBot is alive!');
    if (text === '.owner') await reply('Owner: Branwayne70\nDarkHorseBot');
    if (text.startsWith('.ai ')) await reply('🤖 DarkHorseBot AI: ' + text.replace('.ai ','') + ' — I got you, ask me more!');
    if (text === '.joke') await reply('Why did the horse cross the road? To get to the Dark side 😂🐎');
    if (text.startsWith('.song ')) await reply('🎵 Song: ' + text.replace('.song ','') + '\nPlaying soon in DarkHorseBot... (downloader coming next)');
  });

  // Pair Code - user will type their number in Render logs
  // To get pair code, we will add it in next step
  console.log('DarkHorseBot Starting...');
}
start();
