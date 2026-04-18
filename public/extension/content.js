// BlockPhish AI Content Script v2.0
(function () {
  'use strict';

  // Inject global styles once
  if (!document.getElementById('blockphish-styles')) {
    const style = document.createElement('style');
    style.id = 'blockphish-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

      #blockphish-risk-badge * { box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; }
      #blockphish-block-overlay * { box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; }

      @keyframes zp-slide-in {
        from { transform: translateX(120%) scale(0.9); opacity: 0; }
        to   { transform: translateX(0) scale(1);     opacity: 1; }
      }
      @keyframes zp-slide-out {
        from { transform: translateX(0) scale(1);     opacity: 1; }
        to   { transform: translateX(120%) scale(0.9); opacity: 0; }
      }
      @keyframes zp-fade-in {
        from { opacity: 0; transform: scale(0.97); }
        to   { opacity: 1; transform: scale(1); }
      }
      @keyframes zp-pulse-ring {
        0%   { transform: scale(1);   opacity: 0.6; }
        50%  { transform: scale(1.18); opacity: 0.2; }
        100% { transform: scale(1);   opacity: 0.6; }
      }
      @keyframes zp-spin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }
      @keyframes zp-shake {
        0%,100% { transform: translateX(0); }
        20%     { transform: translateX(-8px); }
        40%     { transform: translateX(8px); }
        60%     { transform: translateX(-5px); }
        80%     { transform: translateX(5px); }
      }
      @keyframes zp-score-fill {
        from { stroke-dashoffset: 226; }
        to   { stroke-dashoffset: var(--target-offset); }
      }

      #blockphish-risk-badge {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 2147483646;
        animation: zp-slide-in 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards;
        cursor: pointer;
        user-select: none;
      }
      #blockphish-risk-badge.zp-hiding {
        animation: zp-slide-out 0.3s ease-in forwards;
      }

      .zp-badge-card {
        background: rgba(15, 15, 20, 0.92);
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 16px;
        padding: 14px 16px;
        min-width: 220px;
        box-shadow:
          0 8px 32px rgba(0,0,0,0.4),
          0 2px 8px rgba(0,0,0,0.2),
          inset 0 1px 0 rgba(255,255,255,0.06);
      }

      .zp-badge-card.zp-safe   { border-color: rgba(16,185,129,0.3); }
      .zp-badge-card.zp-warn   { border-color: rgba(245,158,11,0.3); }
      .zp-badge-card.zp-danger { border-color: rgba(239,68,68,0.3); animation: zp-shake 0.5s ease 0.4s; }

      .zp-badge-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;
      }

      .zp-shield-icon {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        flex-shrink: 0;
        position: relative;
      }
      .zp-shield-icon.zp-safe   { background: rgba(16,185,129,0.15); color: #10B981; }
      .zp-shield-icon.zp-warn   { background: rgba(245,158,11,0.15); color: #F59E0B; }
      .zp-shield-icon.zp-danger { background: rgba(239,68,68,0.15);  color: #EF4444; }

      .zp-pulse-ring {
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        animation: zp-pulse-ring 2s ease-in-out infinite;
      }
      .zp-safe .zp-pulse-ring   { border: 2px solid #10B981; }
      .zp-warn .zp-pulse-ring   { border: 2px solid #F59E0B; }
      .zp-danger .zp-pulse-ring { border: 2px solid #EF4444; }

      .zp-badge-title {
        flex: 1;
      }
      .zp-brand {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(255,255,255,0.4);
        margin-bottom: 2px;
      }
      .zp-verdict {
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.02em;
      }
      .zp-safe .zp-verdict   { color: #10B981; }
      .zp-warn .zp-verdict   { color: #F59E0B; }
      .zp-danger .zp-verdict { color: #EF4444; }

      .zp-close-btn {
        background: rgba(255,255,255,0.06);
        border: none;
        color: rgba(255,255,255,0.4);
        width: 22px;
        height: 22px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        cursor: pointer;
        line-height: 1;
        flex-shrink: 0;
        transition: background 0.2s, color 0.2s;
      }
      .zp-close-btn:hover { background: rgba(255,255,255,0.15); color: white; }

      /* Score ring row */
      .zp-score-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .zp-ring-wrap {
        position: relative;
        width: 56px;
        height: 56px;
        flex-shrink: 0;
      }
      .zp-ring-wrap svg {
        transform: rotate(-90deg);
      }
      .zp-ring-number {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .zp-ring-num {
        font-size: 14px;
        font-weight: 800;
        color: white;
        line-height: 1;
      }
      .zp-ring-label {
        font-size: 8px;
        font-weight: 600;
        color: rgba(255,255,255,0.4);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .zp-score-details {
        flex: 1;
      }
      .zp-score-bar-row {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }
      .zp-score-bar-row:last-child { margin-bottom: 0; }
      .zp-bar-label {
        font-size: 10px;
        color: rgba(255,255,255,0.5);
        width: 42px;
        flex-shrink: 0;
      }
      .zp-bar-track {
        flex: 1;
        height: 4px;
        background: rgba(255,255,255,0.08);
        border-radius: 4px;
        overflow: hidden;
      }
      .zp-bar-fill {
        height: 100%;
        border-radius: 4px;
        transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
      }
      .zp-safe-fill   { background: linear-gradient(90deg, #10B981, #34D399); }
      .zp-warn-fill   { background: linear-gradient(90deg, #F59E0B, #FCD34D); }
      .zp-danger-fill { background: linear-gradient(90deg, #EF4444, #F87171); }

      .zp-bar-pct {
        font-size: 10px;
        font-weight: 600;
        color: rgba(255,255,255,0.6);
        width: 24px;
        text-align: right;
        flex-shrink: 0;
      }

      .zp-reason {
        font-size: 11px;
        color: rgba(255,255,255,0.5);
        margin-top: 8px;
        line-height: 1.4;
        border-top: 1px solid rgba(255,255,255,0.06);
        padding-top: 8px;
      }

      /* ── Block Overlay ────────────────────────── */
      #blockphish-block-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        animation: zp-fade-in 0.3s ease forwards;
        overflow: auto;
      }
      .zp-overlay-bg {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(ellipse at 30% 20%, rgba(220,38,38,0.5) 0%, transparent 60%),
          radial-gradient(ellipse at 70% 80%, rgba(153,27,27,0.4) 0%, transparent 60%),
          #0a0a0f;
      }
      .zp-overlay-card {
        position: relative;
        background: rgba(15, 10, 10, 0.88);
        backdrop-filter: blur(40px);
        -webkit-backdrop-filter: blur(40px);
        border: 1px solid rgba(239,68,68,0.25);
        border-radius: 24px;
        padding: 48px 40px 40px;
        max-width: 580px;
        width: 100%;
        box-shadow:
          0 0 0 1px rgba(239,68,68,0.1),
          0 24px 80px rgba(0,0,0,0.7),
          0 0 60px rgba(220,38,38,0.15);
        text-align: center;
      }

      .zp-alert-icon-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        margin-bottom: 24px;
      }
      .zp-alert-ring {
        position: absolute;
        inset: -8px;
        border-radius: 50%;
        border: 2px solid rgba(239,68,68,0.4);
        animation: zp-pulse-ring 2s ease-in-out infinite;
      }
      .zp-alert-ring-2 {
        position: absolute;
        inset: -18px;
        border-radius: 50%;
        border: 1px solid rgba(239,68,68,0.15);
        animation: zp-pulse-ring 2s ease-in-out 0.5s infinite;
      }
      .zp-alert-circle {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(239,68,68,0.25), rgba(220,38,38,0.1));
        border: 2px solid rgba(239,68,68,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 36px;
      }

      .zp-block-title {
        font-size: 26px;
        font-weight: 800;
        color: #EF4444;
        margin: 0 0 8px 0;
        letter-spacing: -0.02em;
      }
      .zp-block-subtitle {
        font-size: 14px;
        color: rgba(255,255,255,0.5);
        margin: 0 0 28px 0;
      }

      .zp-threat-box {
        background: rgba(239,68,68,0.08);
        border: 1px solid rgba(239,68,68,0.2);
        border-radius: 12px;
        padding: 16px 20px;
        margin-bottom: 20px;
        text-align: left;
      }
      .zp-threat-label {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: rgba(239,68,68,0.7);
        margin-bottom: 6px;
      }
      .zp-threat-text {
        font-size: 14px;
        color: rgba(255,255,255,0.8);
        line-height: 1.5;
        font-weight: 500;
      }

      .zp-meta-row {
        display: flex;
        gap: 12px;
        margin-bottom: 28px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .zp-meta-chip {
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 8px;
        padding: 6px 12px;
        font-size: 11px;
        color: rgba(255,255,255,0.5);
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .zp-meta-chip span { color: rgba(255,255,255,0.8); font-weight: 600; }

      .zp-score-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(239,68,68,0.12);
        border: 1px solid rgba(239,68,68,0.25);
        border-radius: 20px;
        padding: 4px 12px 4px 6px;
        margin-bottom: 28px;
      }
      .zp-score-dot {
        width: 8px; height: 8px;
        border-radius: 50%;
        background: #EF4444;
        animation: zp-pulse-ring 1.5s ease-in-out infinite;
      }
      .zp-score-pill-text {
        font-size: 12px;
        font-weight: 700;
        color: #EF4444;
      }

      .zp-url-box {
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 8px;
        padding: 10px 16px;
        margin-bottom: 28px;
        font-size: 12px;
        color: rgba(255,255,255,0.35);
        word-break: break-all;
        text-align: left;
        font-family: monospace;
      }

      .zp-btn-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }
      .zp-btn-back {
        flex: 1;
        padding: 14px 24px;
        background: linear-gradient(135deg, #EF4444, #DC2626);
        color: white;
        border: none;
        border-radius: 12px;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 4px 20px rgba(239,68,68,0.35);
        transition: transform 0.15s, box-shadow 0.15s;
        letter-spacing: 0.01em;
      }
      .zp-btn-back:hover {
        transform: translateY(-1px);
        box-shadow: 0 8px 28px rgba(239,68,68,0.5);
      }
      .zp-btn-proceed {
        padding: 14px 20px;
        background: transparent;
        color: rgba(255,255,255,0.35);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 12px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: border-color 0.2s, color 0.2s;
        white-space: nowrap;
      }
      .zp-btn-proceed:hover {
        border-color: rgba(255,255,255,0.2);
        color: rgba(255,255,255,0.6);
      }

      .zp-footer-note {
        margin-top: 20px;
        font-size: 11px;
        color: rgba(255,255,255,0.2);
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // ─── Risk Badge (bottom-right for ALL sites) ─────────────────────────────
  function createRiskBadge(result) {
    const old = document.getElementById('blockphish-risk-badge');
    if (old) old.remove();

    const threat = result.threat || 'low';
    const riskScore = result.riskScore ?? result.confidence ?? (threat === 'high' ? 85 : threat === 'medium' ? 50 : 10);
    const nlpScore  = result.nlp?.score  ?? 0;
    const visScore  = result.visual?.score ?? 0;
    const netScore  = result.network?.score ?? 0;
    const verdict   = result.verdict || (threat === 'high' ? 'BLOCKED' : threat === 'medium' ? 'SUSPICIOUS' : 'SAFE');
    const reason    = result.reason || '';

    const cls = threat === 'high' ? 'zp-danger' : threat === 'medium' ? 'zp-warn' : 'zp-safe';
    const accentColor = threat === 'high' ? '#EF4444' : threat === 'medium' ? '#F59E0B' : '#10B981';
    const fillClass = threat === 'high' ? 'zp-danger-fill' : threat === 'medium' ? 'zp-warn-fill' : 'zp-safe-fill';
    const icons = { high: '🚨', medium: '⚠️', low: '🛡️' };

    // SVG ring: circumference = 2π×36 ≈ 226
    const circ = 226;
    const offset = circ - (riskScore / 100) * circ;

    const badge = document.createElement('div');
    badge.id = 'blockphish-risk-badge';
    badge.innerHTML = `
      <div class="zp-badge-card ${cls}">
        <div class="zp-badge-header">
          <div class="zp-shield-icon ${cls}">
            <span class="zp-pulse-ring"></span>
            ${icons[threat]}
          </div>
          <div class="zp-badge-title">
            <div class="zp-brand">BlockPhish AI</div>
            <div class="zp-verdict ${cls}">${verdict}</div>
          </div>
          <button class="zp-close-btn" id="zp-close">✕</button>
        </div>

        <div class="zp-score-row">
          <div class="zp-ring-wrap">
            <svg width="56" height="56" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="6"/>
              <circle cx="36" cy="36" r="30" fill="none"
                stroke="${accentColor}" stroke-width="6"
                stroke-linecap="round"
                stroke-dasharray="${circ}"
                stroke-dashoffset="${offset}"
                style="transition: stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1);"
              />
            </svg>
            <div class="zp-ring-number">
              <div class="zp-ring-num" style="color:${accentColor}">${riskScore}</div>
              <div class="zp-ring-label">RISK</div>
            </div>
          </div>

          <div class="zp-score-details">
            <div class="zp-score-bar-row">
              <div class="zp-bar-label">NLP</div>
              <div class="zp-bar-track"><div class="zp-bar-fill ${fillClass}" style="width:${nlpScore}%"></div></div>
              <div class="zp-bar-pct">${nlpScore}</div>
            </div>
            <div class="zp-score-bar-row">
              <div class="zp-bar-label">Visual</div>
              <div class="zp-bar-track"><div class="zp-bar-fill ${fillClass}" style="width:${visScore}%"></div></div>
              <div class="zp-bar-pct">${visScore}</div>
            </div>
            <div class="zp-score-bar-row">
              <div class="zp-bar-label">Network</div>
              <div class="zp-bar-track"><div class="zp-bar-fill ${fillClass}" style="width:${netScore}%"></div></div>
              <div class="zp-bar-pct">${netScore}</div>
            </div>
          </div>
        </div>

        ${reason ? `<div class="zp-reason">${reason.slice(0, 90)}${reason.length > 90 ? '…' : ''}</div>` : ''}
      </div>
    `;

    document.documentElement.appendChild(badge);

    badge.querySelector('#zp-close').addEventListener('click', (e) => {
      e.stopPropagation();
      badge.classList.add('zp-hiding');
      setTimeout(() => badge.remove(), 300);
    });

    // Auto-dismiss safe sites after 7 seconds
    if (threat === 'low') {
      setTimeout(() => {
        if (badge.parentElement) {
          badge.classList.add('zp-hiding');
          setTimeout(() => badge.remove(), 300);
        }
      }, 7000);
    }
  }

  // ─── Block Overlay (high threat only) ────────────────────────────────────
  function createBlockOverlay(result) {
    const old = document.getElementById('blockphish-block-overlay');
    if (old) old.remove();

    const riskScore = result.riskScore ?? result.confidence ?? 85;
    const reason    = result.reason || 'Dangerous website detected.';
    const currentUrl = window.location.href;

    const overlay = document.createElement('div');
    overlay.id = 'blockphish-block-overlay';
    overlay.innerHTML = `
      <div class="zp-overlay-bg"></div>
      <div class="zp-overlay-card">

        <div class="zp-alert-icon-wrap">
          <div class="zp-alert-ring"></div>
          <div class="zp-alert-ring-2"></div>
          <div class="zp-alert-circle">🛑</div>
        </div>

        <div class="zp-score-pill">
          <div class="zp-score-dot"></div>
          <div class="zp-score-pill-text">Risk Score: ${riskScore}/100 — CRITICAL</div>
        </div>

        <h1 class="zp-block-title">Website Blocked</h1>
        <p class="zp-block-subtitle">BlockPhish AI has intercepted this dangerous website to protect you.</p>

        <div class="zp-threat-box">
          <div class="zp-threat-label">⚡ Threat Detected</div>
          <div class="zp-threat-text">${reason}</div>
        </div>

        <div class="zp-meta-row">
          <div class="zp-meta-chip">🔍 Confidence: <span>${result.confidence || riskScore}%</span></div>
          <div class="zp-meta-chip">🧠 NLP: <span>${result.nlp?.score ?? 0}%</span></div>
          <div class="zp-meta-chip">👁️ Visual: <span>${result.visual?.score ?? 0}%</span></div>
          <div class="zp-meta-chip">🌐 Network: <span>${result.network?.score ?? 0}%</span></div>
        </div>

        <div class="zp-url-box">${currentUrl}</div>

        <div class="zp-btn-row">
          <button class="zp-btn-back" id="zp-go-back">← Go Back to Safety</button>
          <button class="zp-btn-proceed" id="zp-proceed">Proceed Anyway</button>
        </div>

        <div class="zp-footer-note">Protected by BlockPhish AI Triple-Engine • blockphishai.com</div>
      </div>
    `;

    document.documentElement.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    overlay.querySelector('#zp-go-back').onclick = () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'https://www.google.com';
      }
    };

    overlay.querySelector('#zp-proceed').onclick = () => {
      overlay.remove();
      document.body.style.overflow = '';
    };
  }

  // ─── Main handler ──────────────────────────────────────────────────────────
  function handleAnalysis(analysis) {
    if (!analysis || !analysis.result) return;
    const result = analysis.result;

    if (result.threat === 'high') {
      createBlockOverlay(result);
      createRiskBadge(result); // also show badge info on top of overlay
    } else {
      createRiskBadge(result);
    }
  }

  // ─── Check storage on load ─────────────────────────────────────────────────
  chrome.storage.local.get(null, (data) => {
    for (let key in data) {
      if (key.startsWith('analysis_')) {
        const analysis = data[key];
        if (analysis && analysis.url === window.location.href) {
          handleAnalysis(analysis);
          break;
        }
      }
    }
  });

  // ─── React to new analysis in real-time ────────────────────────────────────
  chrome.storage.onChanged.addListener((changes) => {
    for (let key in changes) {
      if (key.startsWith('analysis_')) {
        const analysis = changes[key].newValue;
        if (analysis && analysis.url === window.location.href) {
          handleAnalysis(analysis);
        }
      }
    }
  });

})();
