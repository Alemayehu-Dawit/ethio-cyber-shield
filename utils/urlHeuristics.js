const ETHIO_BRAND_KEYWORDS = [
  'telebirr', 'cbebirr', 'ethiotelecom', 'ethio-telecom',
  'combanketh', 'cbe', 'awashbank', 'dashenbank', 'abyssinia',
  'mpesa', 'safaricom', 'insa', 'gov-et'
];

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.club', '.info', '.online', '.site',
  '.bid', '.win', '.vip', '.click', '.link', '.tk', '.ml', '.ga'
];

const URGENCY_WORDS = [
  'bonus', 'reward', 'verify', 'update', 'suspended', 'blocked',
  'urgent', 'claim', 'winner', 'gift', 'login', 'signin', 'confirm'
];

function analyzeUrlHeuristics(rawInput) {
  const flags = [];
  let score = 0;

  let normalizedUrl = rawInput.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = 'http://' + normalizedUrl;
  }

  let parsed;
  try {
    parsed = new URL(normalizedUrl);
  } catch (err) {
    return {
      valid: false,
      normalizedUrl,
      riskScore: 10,
      flags: ['Malformed or invalid URL syntax']
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullLower = normalizedUrl.toLowerCase();

  if (parsed.protocol !== 'https:') {
    score += 2.5;
    flags.push('Unencrypted HTTP connection (missing HTTPS/SSL)');
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    score += 4.0;
    flags.push('Raw IP address used instead of a registered domain name');
  }

  if (normalizedUrl.length > 75) {
    score += 1.5;
    flags.push('Unusually long URL (' + normalizedUrl.length + ' characters)');
  }

  if (normalizedUrl.includes('@')) {
    score += 3.5;
    flags.push('Contains "@" symbol, commonly used to obscure true destination');
  }

  const dotCount = (hostname.match(/\./g) || []).length;
  if (dotCount >= 3) {
    score += 1.5;
    flags.push('Multiple nested subdomains detected');
  }

  if (SUSPICIOUS_TLDS.some((tld) => hostname.endsWith(tld))) {
    score += 2.0;
    flags.push('High-risk top-level domain extension detected');
  }

  const matchedBrand = ETHIO_BRAND_KEYWORDS.find((kw) => hostname.includes(kw));
  const officialDomains = [
    'ethiotelecom.et',
    'combanketh.et',
    'awashbank.com',
    'dashenbanksc.com',
    'bankofabyssinia.com',
    'safaricom.et'
  ];
  const isOfficial = officialDomains.some(
    (d) => hostname === d || hostname.endsWith('.' + d)
  );

  if (matchedBrand && !isOfficial) {
    score += 4.0;
    flags.push(`Possible brand impersonation / typosquatting ("${matchedBrand}" on unofficial domain)`);
  }

  const matchedUrgency = URGENCY_WORDS.filter((w) => fullLower.includes(w));
  if (matchedUrgency.length > 0 && !isOfficial) {
    score += 1.5;
    flags.push(`Social engineering keywords in link: ${matchedUrgency.join(', ')}`);
  }

  return {
    valid: true,
    normalizedUrl,
    riskScore: Math.min(10, Number(score.toFixed(1))),
    flags
  };
}

module.exports = { analyzeUrlHeuristics };
