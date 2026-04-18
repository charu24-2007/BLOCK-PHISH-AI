// BlockPhish AI Background Service Worker v3.0
// Strategy: Local heuristics run INSTANTLY → page never hangs.
// Cloud AI runs asynchronously AFTER to upgrade the score if different.

const API_URL = 'https://giucniweqsloezqppsac.supabase.co/functions/v1/analyze-phishing';
const API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpdWNuaXdlcXNsb2V6cXBwc2FjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4Nzc0MDEsImV4cCI6MjA3NTQ1MzQwMX0.k5CpKWu6IKyUNUBJEjVlcCvk-kwXdxk7klJXG7aJ4FY';

// ── Trusted domains (always safe, zero analysis) ──────────────────────────────
const TRUSTED_DOMAINS = new Set([
  'google.com','youtube.com','facebook.com','instagram.com','twitter.com',
  'x.com','linkedin.com','microsoft.com','apple.com','amazon.com','github.com',
  'stackoverflow.com','wikipedia.org','reddit.com','netflix.com','gmail.com',
  'outlook.com','yahoo.com','bing.com','duckduckgo.com','cloudflare.com',
  'npmjs.com','nodejs.org','reactjs.org','mozilla.org','openai.com',
  'notion.so','figma.com','slack.com','discord.com','zoom.us','dropbox.com',
  'skillrack.com','w3schools.com','geeksforgeeks.org','leetcode.com',
  'coursera.org','udemy.com','khanacademy.org','medium.com','dev.to',
  'vercel.app','netlify.app','railway.app','heroku.com','supabase.com',
  'stripe.com','paypal.com','shopify.com','wordpress.com','wix.com'
]);

// ── Pure local heuristic – runs synchronously, zero network I/O ───────────────
function localAnalyze(url) {
  let risk = 0;
  const issues = [];
  let hostname = '';

  try { hostname = new URL(url).hostname.toLowerCase(); } catch { return null; }

  const domain = hostname.replace(/^www\./, '');
  const rootDomain = domain.split('.').slice(-2).join('.');

  // ① Whitelist check → instant SAFE
  if (TRUSTED_DOMAINS.has(rootDomain)) {
    return makeResult('low','SAFE', 98, 'Verified trusted website.', 2, 0, 2, [], [], [], 2);
  }

  // ② Punycode/Homograph (+50)
  if (hostname.includes('xn--')) {
    risk += 50; issues.push('Punycode/homograph spoofing');
  }

  // ③ Suspicious TLDs (+30)
  const badTLDs = ['.xyz','.tk','.ml','.ga','.cf','.gq','.top','.click',
    '.download','.pw','.cc','.su','.stream','.loan','.work','.party',
    '.win','.racing','.date','.review','.faith','.zip','.mov'];
  if (badTLDs.some(t => hostname.endsWith(t))) {
    risk += 30; issues.push('Suspicious domain extension');
  }

  // ④ Brand impersonation (domain has brand name but isn't the root) (+45)
  const brands = ['paypal','amazon','google','facebook','microsoft','apple','netflix',
    'instagram','twitter','ebay','wellsfargo','chase','bankofamerica','citibank',
    'hsbc','irs','fedex','dhl','ups','whatsapp','telegram','binance','coinbase'];
  if (brands.some(b => domain.includes(b) && !TRUSTED_DOMAINS.has(rootDomain))) {
    risk += 45; issues.push('Brand impersonation detected');
  }

  // ⑤ IP as hostname (+40)
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    risk += 40; issues.push('IP address used as domain');
  }

  // ⑥ Phishing keywords in URL (+8 each, max 3)
  const phishKW = ['login','signin','verify','secure','account','update','confirm',
    'banking','wallet','authenticate','password','suspended','alert','validate',
    'credential','recover','helpdesk','support-center'];
  const hits = phishKW.filter(k => url.toLowerCase().includes(k));
  if (hits.length >= 2) {
    const add = Math.min(3, hits.length) * 8;
    risk += add; issues.push('Phishing keywords in URL');
  }

  // ⑦ Excessive subdomains (+15 per extra)
  const subCount = hostname.split('.').length - 2;
  if (subCount >= 3) {
    risk += 15 * (subCount - 2); issues.push('Excessive subdomain nesting');
  }

  // ⑧ Lots of hyphens (+8 per hyphen over 2)
  const hyphens = (domain.match(/-/g) || []).length;
  if (hyphens >= 3) {
    risk += 8 * hyphens; issues.push('Obfuscated domain (many hyphens)');
  }

  // ⑨ Very long domain (+15)
  if (domain.length > 35) {
    risk += 15; issues.push('Unusually long domain');
  }

  // ⑩ URL shorteners (+25)
  const shorteners = ['bit.ly','tinyurl.com','t.co','goo.gl','ow.ly','is.gd',
    'buf.ly','adf.ly','rb.gy','cutt.ly','shorturl.at'];
  if (shorteners.some(s => hostname.includes(s))) {
    risk += 25; issues.push('URL shortener used');
  }

  risk = Math.min(100, Math.round(risk));

  let threat, verdict, confidence;
  if (risk >= 60)      { threat = 'high';   verdict = 'BLOCKED';    confidence = Math.min(99, 60 + risk * 0.35); }
  else if (risk >= 28) { threat = 'medium'; verdict = 'SUSPICIOUS'; confidence = Math.min(90, 50 + risk * 0.55); }
  else                 { threat = 'low';    verdict = 'SAFE';       confidence = Math.max(78, 95 - risk); }

  const nlp  = Math.round(risk * 0.65);
  const vis  = Math.round(risk * 0.35);
  const net  = Math.round(risk * 0.50);

  return makeResult(threat, verdict, Math.round(confidence), 
    issues.length ? issues.join('; ') : 'No obvious threats detected.',
    nlp, vis, net,
    issues.slice(0,2), issues.slice(2,3), issues.slice(3,4), risk);
}

function makeResult(threat, verdict, confidence, reason, nlpS, visS, netS, nlpI, visI, netI, riskScore) {
  return { threat, verdict, confidence, reason, riskScore,
    nlp: { score: nlpS, issues: nlpI },
    visual: { score: visS, issues: visI },
    network: { score: netS, issues: netI }
  };
}

// ── Cloud analysis (fire-and-forget, called AFTER page loads) ─────────────────
async function tryCloudAnalysis(url, tabId, existingResult) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const resp = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'apikey': API_KEY
      },
      body: JSON.stringify({ url, emailContent: '' }),
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!resp.ok) return;

    const cloudResult = await resp.json();
    if (!cloudResult || !cloudResult.threat) return;

    // Only upgrade if cloud gives a HIGHER threat level
    const threatRank = { high: 3, medium: 2, low: 1 };
    if ((threatRank[cloudResult.threat] || 1) >= (threatRank[existingResult.threat] || 1)) {
      cloudResult.riskScore = cloudResult.confidence || existingResult.riskScore;
      await chrome.storage.local.set({
        [`analysis_${tabId}`]: { url, result: cloudResult, timestamp: Date.now() }
      });
    }
  } catch {
    // Cloud API unreachable – silently keep local result
  }
}

// ── Notification ──────────────────────────────────────────────────────────────
function notify(title, message) {
  chrome.notifications.create({
    type: 'basic', iconUrl: 'icon48.png', title, message, priority: 2
  });
}

// ── Main Tab Listener: LOCAL first (instant), cloud later (async) ─────────────
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return;

  const url = tab.url;
  if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') ||
      url.startsWith('about:')    || url.startsWith('file://')) return;

  const { autoScan = true } = await chrome.storage.local.get('autoScan');
  if (!autoScan) return;

  // ① Run local heuristics IMMEDIATELY — no network, instant result
  const localResult = localAnalyze(url);
  if (!localResult) return;

  // ② Store immediately so content.js can render badge/overlay NOW
  await chrome.storage.local.set({
    [`analysis_${tabId}`]: { url, result: localResult, timestamp: Date.now() }
  });

  // ③ Fire browser notification for high-risk sites
  if (localResult.threat === 'high') {
    notify('🚨 BLOCKED — Dangerous Site!', localResult.reason);
  }

  // ④ Update stats
  const { stats = { blocked: 0, scanned: 0 } } = await chrome.storage.local.get('stats');
  await chrome.storage.local.set({
    stats: {
      blocked: stats.blocked + (localResult.threat === 'high' ? 1 : 0),
      scanned: stats.scanned + 1
    }
  });

  // ⑤ Local-only auto-scan complete. No cloud calls during auto-scan
  //    (Cloud is only used when user manually clicks Scan in popup)
});

// ── Message Listener ──────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyzeCurrentPage') {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        // Try cloud first for manual scan, fallback to local
        let result;
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 8000);
          const resp = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}`, 'apikey': API_KEY },
            body: JSON.stringify({ url: tabs[0].url, emailContent: '' }),
            signal: controller.signal
          });
          clearTimeout(timeout);
          if (resp.ok) result = await resp.json();
        } catch {}
        if (!result || !result.threat) {
          result = localAnalyze(tabs[0].url) || makeResult('low','SAFE',90,'Could not analyze.',0,0,0,[],[],[],0);
        }
        sendResponse({ success: true, result });
      }
    });
    return true;
  }
  if (request.action === 'analyzeLinkHover') {
    const result = localAnalyze(request.url);
    sendResponse({ success: true, result });
    return true;
  }
});

console.log('BlockPhish AI v3.0 — instant local engine active');
