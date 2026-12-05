const { performScan } = require('./scannerController');

function extractUrls(text) {
  const matches = text.match(/(https?:\/\/[^\s]+|(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/gi);
  return matches ? [...new Set(matches)] : [];
}

function showSmsChecker(req, res) {
  res.render('sms-checker', {
    title: 'SMS & Telegram Scam Analyzer',
    messageText: '',
    analysis: null,
    error: null
  });
}

async function analyzeSms(req, res) {
  const messageText = (req.body.message_text || '').trim();
  if (!messageText) {
    return res.render('sms-checker', {
      title: 'SMS & Telegram Scam Analyzer',
      messageText: '',
      analysis: null,
      error: 'Please paste an SMS, Telegram, or WhatsApp message to analyze.'
    });
  }

  let score = 0;
  const flags = [];
  const lower = messageText.toLowerCase();

  // 1. PIN / OTP / Password harvesting (English & Amharic)
  if (/(pin|otp|verification code|password|passcode|ሚስጥር ቁጥር|ፒን|ኮድ)/i.test(messageText)) {
    score += 4.0;
    flags.push('Requests a PIN, OTP, or secret verification code — real banks & Telebirr NEVER ask for these.');
  }

  // 2. Prize / Lottery / Free Birr lures
  if (/(won|winner|prize|lottery|congratulations|free birr|bonus|reward|ዕጣ|ሽልማት|አሸንፈዋል|ነጻ ብር|ቦነስ)/i.test(messageText)) {
    score += 2.5;
    flags.push('Uses unexpected prize, lottery (ዕጣ), or free money bonus bait.');
  }

  // 3. Account suspension / urgency pressure
  if (/(suspend|blocked|deactivate|expire|within 24 hours|immediately|urgent|ይዘጋል|ታግዷል|በአስቸኳይ)/i.test(messageText)) {
    score += 2.0;
    flags.push('Creates artificial urgency or threatens account suspension to rush your decision.');
  }

  // 4. Financial brand impersonation
  if (/(telebirr|cbe|cbebirr|awash|dashen|abyssinia|ቴሌብር|ሲቢኢ|ንግድ ባንክ|አዋሽ|ዳሽን)/i.test(messageText)) {
    score += 1.0;
    flags.push('References a mobile wallet or Ethiopian bank — verify via official USSD (*127# / *889#) or official app.');
  }

  // 5. Asks user to call a personal mobile number instead of an official 3/4-digit shortcode
  if (/(call|dial|ደውሉ|ይደውሉ).*(\+?2519\d{8}|09\d{8}|07\d{8})/i.test(messageText)) {
    score += 3.0;
    flags.push('Instructs you to call a standard 10-digit personal mobile number instead of an official bank shortcode.');
  }

  // 6. Embedded URL check
  const urls = extractUrls(messageText);
  let urlScan = null;
  if (urls.length > 0) {
    try {
      const userId = req.session && req.session.user ? req.session.user.id : null;
      urlScan = await performScan(urls[0], userId);
      score = Math.max(score + 1.5, urlScan.riskScore);
      flags.push(`Contains embedded link (${urlScan.targetUrl}) rated ${urlScan.verdict} (${urlScan.riskScore}/10).`);
    } catch {
      score += 1.5;
      flags.push('Contains an unverified external web link.');
    }
  }

  const finalScore = Math.min(10, Number(score.toFixed(1)));
  let verdict = 'Low Risk Message';
  let badgeClass = 'success';
  let advice = 'No common scam patterns detected, but never share your PIN or OTP with anyone.';

  if (finalScore >= 6.0) {
    verdict = 'High Risk Scam Alert';
    badgeClass = 'danger';
    advice = 'Do NOT reply, call the number, click any link, or share your PIN/OTP. Delete and report this message.';
  } else if (finalScore >= 2.5) {
    verdict = 'Suspicious Message';
    badgeClass = 'warning';
    advice = 'Treat with caution. Independently confirm with your bank or Ethio telecom before acting.';
  }

  return res.render('sms-checker', {
    title: 'SMS & Telegram Scam Analyzer',
    messageText,
    analysis: {
      riskScore: finalScore,
      verdict,
      badgeClass,
      advice,
      flags,
      urlScan
    },
    error: null
  });
}

module.exports = { showSmsChecker, analyzeSms };
