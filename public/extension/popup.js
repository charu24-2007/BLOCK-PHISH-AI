// BlockPhish AI Popup Script v3.0
document.addEventListener('DOMContentLoaded', async () => {
  // Load settings
  const { autoScan = true, stats = { blocked: 0, scanned: 0, warned: 0 } } =
    await chrome.storage.local.get(['autoScan', 'stats']);

  document.getElementById('autoScan').checked = autoScan;
  document.getElementById('threatsBlocked').textContent = stats.blocked || 0;
  document.getElementById('sitesScanned').textContent = stats.scanned || 0;
  document.getElementById('protectionStatus').textContent = autoScan ? '🟢 Active' : '🔴 Disabled';

  // Auto-scan toggle
  document.getElementById('autoScan').addEventListener('change', async (e) => {
    await chrome.storage.local.set({ autoScan: e.target.checked });
    document.getElementById('protectionStatus').textContent = e.target.checked ? '🟢 Active' : '🔴 Disabled';
  });

  // Scan current page — always use the STORED local result for consistency
  document.getElementById('scanCurrent').addEventListener('click', async () => {
    const loading = document.getElementById('loading');
    const resultDiv = document.getElementById('result');

    loading.classList.add('show');
    resultDiv.classList.remove('show');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        showResult({
          threat: 'low', verdict: 'SKIPPED',
          reason: 'Cannot scan internal browser pages.',
          confidence: 0,
          riskScore: 0,
          nlp: { score: 0 }, visual: { score: 0 }, network: { score: 0 }
        });
        loading.classList.remove('show');
        return;
      }

      // ① First, check if we already have a stored result for this tab
      const stored = await chrome.storage.local.get(`analysis_${tab.id}`);
      const storedKey = `analysis_${tab.id}`;

      if (stored[storedKey] && stored[storedKey].url === tab.url) {
        // Use the EXISTING stored result — always consistent, no re-scan
        loading.classList.remove('show');
        showResult(stored[storedKey].result);
        return;
      }

      // ② No stored result yet — request from background (will use local heuristics)
      chrome.runtime.sendMessage({ action: 'analyzeCurrentPage' }, async (response) => {
        loading.classList.remove('show');

        if (response && response.success && response.result) {
          showResult(response.result);

          // Update stats
          const { stats: currentStats = { blocked: 0, scanned: 0, warned: 0 } } =
            await chrome.storage.local.get('stats');
          const newStats = {
            blocked: (currentStats.blocked || 0) + (response.result.threat === 'high' ? 1 : 0),
            warned:  (currentStats.warned  || 0) + (response.result.threat === 'medium' ? 1 : 0),
            scanned: (currentStats.scanned || 0) + 1
          };
          await chrome.storage.local.set({ stats: newStats });
          document.getElementById('threatsBlocked').textContent = newStats.blocked;
          document.getElementById('sitesScanned').textContent = newStats.scanned;

          // Save detection to history
          await saveDetection(tab.url, response.result);
        } else {
          showResult({
            threat: 'low', verdict: 'ERROR',
            reason: 'Analysis failed. Please try again.',
            confidence: 0, riskScore: 0,
            nlp: { score: 0 }, visual: { score: 0 }, network: { score: 0 }
          });
        }
      });
    } catch (error) {
      loading.classList.remove('show');
      showResult({
        threat: 'low', verdict: 'ERROR', reason: error.message,
        confidence: 0, riskScore: 0,
        nlp: { score: 0 }, visual: { score: 0 }, network: { score: 0 }
      });
    }
  });

  // View Dashboard — opens localhost:8080/dashboard
  document.getElementById('openDashboard').addEventListener('click', async () => {
    // Try localhost:8080 first, fallback to 8081, 3000
    const urls = [
      'http://localhost:8080/dashboard',
      'http://localhost:8081/dashboard',
      'http://localhost:3000/dashboard'
    ];
    chrome.tabs.create({ url: urls[0] });
  });

  // Show current page analysis on popup open
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && !tab.url.startsWith('chrome://')) {
    const stored = await chrome.storage.local.get(`analysis_${tab.id}`);
    const key = `analysis_${tab.id}`;
    if (stored[key] && stored[key].url === tab.url) {
      showResult(stored[key].result);
    }
  }
});

async function saveDetection(url, result) {
  const { detectionHistory = [] } = await chrome.storage.local.get('detectionHistory');
  const entry = {
    id: Date.now(),
    url,
    verdict: result.verdict,
    threat: result.threat,
    confidence: result.confidence,
    riskScore: result.riskScore || 0,
    reason: result.reason,
    nlp: result.nlp?.score || 0,
    visual: result.visual?.score || 0,
    network: result.network?.score || 0,
    timestamp: new Date().toISOString()
  };
  // Keep last 100 entries
  const updated = [entry, ...detectionHistory].slice(0, 100);
  await chrome.storage.local.set({ detectionHistory: updated });
}

function showResult(result) {
  const resultDiv = document.getElementById('result');
  const icons = { high: '🚨', medium: '⚠️', low: '✓' };
  const colors = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };

  const threat = result.threat || 'low';
  document.getElementById('resultIcon').textContent = icons[threat] || '✓';
  document.getElementById('resultTitle').textContent = result.verdict || 'SAFE';
  document.getElementById('resultConfidence').textContent =
    `Confidence: ${result.confidence || 0}%  |  Risk Score: ${result.riskScore || 0}/100`;
  document.getElementById('resultReason').textContent = result.reason || '';
  document.getElementById('resultScores').innerHTML = `
    <span>NLP: ${result.nlp?.score ?? 0}%</span>
    <span>Visual: ${result.visual?.score ?? 0}%</span>
    <span>Network: ${result.network?.score ?? 0}%</span>
  `;

  // Color the result card based on threat
  resultDiv.style.borderLeft = `4px solid ${colors[threat]}`;
  resultDiv.classList.add('show');
}
