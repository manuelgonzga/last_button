const https = require('https');
https.get('https://dfgbhijjhconorwqlaam.supabase.co/rest/v1/?apikey=sb_publishable_6srMSORJ_4DQPrEUxPAP-A_uvoxbNJG', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      const rpcs = Object.keys(json.paths).filter(p => p.startsWith('/rpc'));
      console.log(rpcs.join('\n'));
    } catch(e) {
      console.error(e);
    }
  });
});
