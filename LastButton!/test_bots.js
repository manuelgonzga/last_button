const https = require('https');
https.get('https://dfgbhijjhconorwqlaam.supabase.co/rest/v1/bot_players?select=*&apikey=sb_publishable_6srMSORJ_4DQPrEUxPAP-A_uvoxbNJG&limit=5', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log("bot_players:", data));
});
