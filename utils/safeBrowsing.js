const axios = require('axios');

async function checkGoogleSafeBrowsing(targetUrl) {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey || apiKey === 'your_google_safe_browsing_api_key_here') {
    return { checked: false, malicious: false, matches: [] };
  }

  try {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;
    const payload = {
      client: {
        clientId: 'ethio-cyber-shield',
        clientVersion: '1.0.0'
      },
      threatInfo: {
        threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url: targetUrl }]
      }
    };

    const response = await axios.post(endpoint, payload, { timeout: 4000 });
    const matches = response.data && response.data.matches ? response.data.matches : [];
    return {
      checked: true,
      malicious: matches.length > 0,
      matches
    };
  } catch (err) {
    console.error('Safe Browsing API lookup skipped/failed:', err.message);
    return { checked: false, malicious: false, matches: [] };
  }
}

module.exports = { checkGoogleSafeBrowsing };
