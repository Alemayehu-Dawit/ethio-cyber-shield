const pool = require('../config/db');
const safeBrowsingMod = require('../utils/safeBrowsing');

const SHORTENER_HOSTS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl',
  'is.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 'shorturl.at'
];

const OFFICIAL_TARGETS = [
  { brand: 'Ethio telecom / Telebirr', domain: 'ethiotelecom.et', root: 'ethiotelecom' },
  { brand: 'Commercial Bank of Ethiopia', domain: 'combanketh.et', root: 'combanketh' },
  { brand: 'Awash Bank', domain: 'awashbank.com', root: 'awashbank' },
  { brand: 'Dashen Bank', domain: 'dashenbanksc.com', root: 'dashenbank' },
  { brand: 'Bank of Abyssinia', domain: 'bankofabyssinia.com', root: 'bankofabyssinia' },
  { brand: 'Telebirr', domain: 'telebirr.et', root: 'telebirr' }
];

function normalizeUrl(rawInput) {
  let trimmed = (rawInput || '').trim();
  while (trimmed.startsWith('<') && trimmed.endsWith('>')) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  const splitBracket = trimmed.split('](');
  if (splitBracket.length > 1) {
    trimmed = splitBracket[0];
    const bracketEnd = trimmed.indexOf(']');
    if (trimmed.startsWith('[') && bracketEnd !== -1) {
      trimmed = trimmed.slice(bracketEnd + 1);
    }
  }
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  const hasScheme = lower.startsWith('http://') || lower.startsWith('https://');
  const withProtocol = hasScheme ? trimmed : 'http://' + trimmed;
  try {
    return new URL(withProtocol);
  } catch {
    return null;
  }
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function detectLookalikeDomain(hostname) {
  const labels = hostname.split('.');
  if (labels.some((part) => part.startsWith('xn--'))) {
    return 'Uses Internationalized Punycode (xn--) encoding — often used for homograph character spoofing';
  }
  const sld = labels.length >= 2 ? labels[labels.length - 2] : hostname;
  for (const target of OFFICIAL_TARGETS) {
    const isExactOfficial = hostname === target.domain || hostname.endsWith('.' + target.domain);
    if (isExactOfficial) return null;
    const dist = levenshtein(sld, target.root);
    if (dist > 0 && dist <= 2 && sld.length >= 6) {
      return `Lookalike / typosquatting domain ("${sld}") closely mimics ${target.brand} (${target.domain})`;
    }
  }
  return null;
}

async function runSafeBrowsing(targetUrl) {
  try {
    const fn =
      typeof safeBrowsingMod === 'function'
        ? safeBrowsingMod
        : safeBrowsingMod.checkSafeBrowsing ||
          safeBrowsingMod.checkUrl ||
          safeBrowsingMod.scanUrl ||
          safeBrowsingMod.lookupUrl;
    if (typeof fn !== 'function') return { checked: false, threatTypes: [] };
    const res = await fn(targetUrl);
    if (!res) return { checked: false, threatTypes: [] };
    if (Array.isArray(res)) return { checked: true, threatTypes: res };
    if (Array.isArray(res.matches) && res.matches.length > 0) {
      return {
        checked: true,
        threatTypes: res.matches.map((m) => m.threatType || 'THREAT')
      };
    }
    return {
      checked: Boolean(res.checked !== undefined ? res.checked : true),
      threatTypes: Array.isArray(res.threatTypes) ? res.threatTypes : []
    };
  } catch {
    return { checked: false, threatTypes: [] };
  }
}

async function unrollRedirect(targetHref, hostname) {
  if (!SHORTENER_HOSTS.includes(hostname)) {
    return { finalHref: targetHref, expanded: false };
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(targetHref, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal
    });
    clearTimeout(timeout);
    const location = resp.headers.get('location');
    if (location) {
      const resolved = new URL(location, targetHref).href;
      return { finalHref: resolved, expanded: resolved !== targetHref };
    }
  } catch {
    // Ignore redirect unroll timeout
  }
  return { finalHref: targetHref, expanded: false };
}

async function performScan(rawUrl, userId = null) {
  const initialParsed = normalizeUrl(rawUrl);
  if (!initialParsed) {
    throw new Error('Please enter a valid web address (e.g., https://example.com).');
  }

  let score = 0;
  const flags = [];
  const initialHost = initialParsed.hostname.toLowerCase();

  if (SHORTENER_HOSTS.includes(initialHost)) {
    score += 2.0;
    flags.push(`Uses URL shortener (${initialHost}) which hides the real destination`);
  }

  const unrolled = await unrollRedirect(initialParsed.href, initialHost);
  const parsed = normalizeUrl(unrolled.finalHref) || initialParsed;
  const hostname = parsed.hostname.toLowerCase();
  const fullUrlLower = parsed.href.toLowerCase();

  if (unrolled.expanded) {
    flags.push(`Expanded shortened link destination: ${parsed.href}`);
  }

  const lookalikeWarning = detectLookalikeDomain(hostname);
  if (lookalikeWarning) {
    score += 4.0;
    flags.push(lookalikeWarning);
  }

  if (parsed.protocol === 'http:') {
    score += 1.5;
    flags.push('Unencrypted HTTP connection (no TLS/HTTPS)');
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score += 3.0;
    flags.push('Uses a raw IP address instead of a registered domain name');
  }

  if (parsed.href.length > 75) {
    score += 1.0;
    flags.push('Unusually long URL often used to disguise the true destination');
  }

  if (parsed.href.includes('@')) {
    score += 2.5;
    flags.push('Contains "@" symbol which can mislead browsers about the real host');
  }

  if (hostname.split('.').length > 3) {
    score += 1.5;
    flags.push('Multiple nested subdomains detected');
  }

  const riskyTlds = ['.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.click', '.loan', '.work', '.buzz'];
  if (riskyTlds.some((tld) => hostname.endsWith(tld))) {
    score += 2.0;
    flags.push('Domain uses a high-risk top-level extension commonly abused in phishing');
  }

  const ethioBrands = ['telebirr', 'cbebirr', 'combanketh', 'ethiotelecom', 'awashbank', 'dashenbank', 'abyssinia'];
  const officialHosts = ['ethiotelecom.et', 'combanketh.et', 'awashbank.com', 'dashenbanksc.com', 'bankofabyssinia.com', 'telebirr.et'];
  const mentionsBrand = ethioBrands.some((brand) => fullUrlLower.includes(brand));
  const isOfficialDomain = officialHosts.some((official) => hostname === official || hostname.endsWith('.' + official));

  if (mentionsBrand && !isOfficialDomain) {
    score += 3.5;
    flags.push('References a major Ethiopian telecom/bank brand on an unofficial domain');
  }

  const urgencyTerms = ['verify', 'urgent', 'suspend', 'bonus', 'prize', 'winner', 'login-update', 'pin', 'otp', 'free-birr'];
  if (urgencyTerms.some((term) => fullUrlLower.includes(term))) {
    score += 1.5;
    flags.push('Contains high-pressure or reward lure keywords in the link');
  }

  try {
    const [communityMatches] = await pool.query(
      "SELECT title FROM threat_reports WHERE status = 'verified' AND scanned_url LIKE ? LIMIT 1",
      [`%${hostname}%`]
    );
    if (communityMatches.length > 0) {
      score += 4.5;
      flags.push(`Matched verified community scam alert: "${communityMatches[0].title}"`);
    }
  } catch {
    // Ignore if optional community lookup fails
  }

  const safeBrowsing = await runSafeBrowsing(parsed.href);
  if (safeBrowsing.threatTypes.length > 0) {
    score = Math.max(score + 5.0, 9.0);
    flags.push(`Google Safe Browsing threat match: ${safeBrowsing.threatTypes.join(', ')}`);
  }

  const finalScore = Math.min(10, Number(score.toFixed(1)));
  let verdict = 'Low Risk';
  let badgeClass = 'success';
  let guidance = 'No obvious red flags found, though you should always double-check the sender before entering credentials.';

  if (finalScore >= 6.0) {
    verdict = 'High Risk / Likely Phishing';
    badgeClass = 'danger';
    guidance = 'Do NOT open this link or enter your password, PIN, or OTP code.';
  } else if (finalScore >= 2.5) {
    verdict = 'Suspicious';
    badgeClass = 'warning';
    guidance = 'Proceed with caution. Verify the website directly through official channels before interacting.';
  }

  const flagSummary = flags.length > 0 ? flags.join('; ') : 'No suspicious indicators detected';

  await pool.query(
    'INSERT INTO url_scans (user_id, target_url, risk_score, flags) VALUES (?, ?, ?, ?)',
    [userId, parsed.href, finalScore, flagSummary]
  );

  return {
    targetUrl: parsed.href,
    riskScore: finalScore,
    verdict,
    badgeClass,
    guidance,
    flags,
    safeBrowsingChecked: safeBrowsing.checked
  };
}

async function showScanner(req, res) {
  try {
    const [recentScans] = await pool.query(
      'SELECT target_url, risk_score, flags, scanned_at FROM url_scans ORDER BY scanned_at DESC LIMIT 10'
    );
    res.render('scanner', {
      title: 'URL Threat Scanner',
      result: null,
      error: null,
      recentScans
    });
  } catch (err) {
    console.error('Scanner page error:', err);
    res.render('scanner', {
      title: 'URL Threat Scanner',
      result: null,
      error: 'Could not load recent scan history.',
      recentScans: []
    });
  }
}

async function handleScan(req, res) {
  try {
    const userId = req.session && req.session.user ? req.session.user.id : null;
    const result = await performScan(req.body.url, userId);
    const [recentScans] = await pool.query(
      'SELECT target_url, risk_score, flags, scanned_at FROM url_scans ORDER BY scanned_at DESC LIMIT 10'
    );
    res.render('scanner', {
      title: 'URL Threat Scanner',
      result,
      error: null,
      recentScans
    });
  } catch (err) {
    const [recentScans] = await pool
      .query('SELECT target_url, risk_score, flags, scanned_at FROM url_scans ORDER BY scanned_at DESC LIMIT 10')
      .catch(() => [[]]);
    res.render('scanner', {
      title: 'URL Threat Scanner',
      result: null,
      error: err.message || 'Unable to scan URL.',
      recentScans
    });
  }
}

module.exports = { performScan, showScanner, handleScan };
