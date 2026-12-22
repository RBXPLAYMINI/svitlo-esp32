const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN || '9058082506:AAG55iBDeOs11MaXb-aR152ZoPwF-RV2m4o';
const CHAT_ID = process.env.CHAT_ID || '8821404868';

const TIMEOUT_MS = 3 * 60 * 1000;
let lastPing = Date.now();
let lastOffTime = null;
let isLightOn = null;

async function sendTelegram(text) {
  if (!BOT_TOKEN || !CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT_ID, text })
  }).catch((e) => console.error('TG error:', e));
}

function formatDuration(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} хв`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h} год ${m} хв`;
}

app.get('/ping', async (req, res) => {
  const now = Date.now();
  lastPing = now;

  if (isLightOn === false || isLightOn === null) {
    let extra = '';
    if (lastOffTime) {
      extra = ` (не було ${formatDuration(now - lastOffTime)})`;
    }
    isLightOn = true;
    lastOffTime = null;
    await sendTelegram(`💡 Світло включилося${extra}.`);
  }
  res.send('OK');
});

setInterval(async () => {
  const now = Date.now();
  if (isLightOn === true && now - lastPing > TIMEOUT_MS) {
    isLightOn = false;
    lastOffTime = lastPing;
    await sendTelegram('❌ Світло виключилося.');
  }
}, 30000);

app.listen(PORT, () => console.log(`Listening on ${PORT}`));
