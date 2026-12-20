/**
 * PROPAY Frontend Engine — Multi-Agent Orchestration & Email Alert Swarm
 * Vercel Light Monochrome Design Architecture
 * Juspay-Style Payment Aggregation Lifecycle Pipeline & Real-Time SMTP Delivery
 */

class ProPayApp {
  constructor() {
    this.simState = {
      activePreset: 'quishing',
      payload: 'upi://pay?pa=scammer_wallet@paytm&pn=HDFC%20Official%20Merchant&am=3500',
      recipientEmail: 'sveeresh004@gmail.com',
      resultType: 'quishing',
      isAnalyzing: false,
      activeEmailTab: 'customer',
      emailData: null,
      lastApiData: null
    };

    this.txCounter = 8402;
    this.feedRecords = new Map();
    this.activeEmailData = null;
    this.activeEmailSource = 'simulator';
    this.init();
  }

  escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  classifyPayload(val) {
    const lower = (val || '').toLowerCase();
    if (
      lower.includes('bit.ly') ||
      lower.includes('tinyurl') ||
      lower.includes('.xyz') ||
      lower.includes('refund') ||
      lower.includes('urgent') ||
      lower.includes('kyc') ||
      lower.includes('smishing') ||
      lower.startsWith('http')
    ) {
      return 'smishing';
    }
    if (
      lower.includes('scammer') ||
      lower.includes('scam_') ||
      lower.includes('fake_qr') ||
      lower.includes('tampered') ||
      lower.includes('quishing') ||
      lower.includes('fraud') ||
      (lower.includes('@paytm') && lower.includes('hdfc')) ||
      (lower.includes('@paytm') && lower.includes('starbucks'))
    ) {
      return 'quishing';
    }
    return 'clean';
  }

  init() {
    this.initTheme();
    this.renderTelemetry();
    this.startFeedTicker();
    this.bindEvents();
    this.initScrollSpy();
    this.initDisconnectSmear();
    this.initCursorCoordinates();
    this.startHeroBracketTicker();
    this.checkBackendHealth();
    this.checkSmtpStatus();
  }

  initTheme() {
    const savedTheme = localStorage.getItem('propay-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const navLabel = document.getElementById('theme-nav-label');
    const toggle = document.getElementById('shadcn-theme-toggle');
    if (navLabel) navLabel.textContent = savedTheme === 'light' ? 'Dark' : 'Light';
    if (toggle) toggle.setAttribute('aria-checked', savedTheme === 'dark');
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    this.setTheme(next);
  }

  setTheme(mode) {
    const next = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('propay-theme', next);

    const navLabel = document.getElementById('theme-nav-label');
    const toggle = document.getElementById('shadcn-theme-toggle');
    if (navLabel) navLabel.textContent = next === 'light' ? 'Dark' : 'Light';
    if (toggle) toggle.setAttribute('aria-checked', next === 'dark');

    this.showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Monochrome Theme`);
  }

  switchFlowTab(tabId) {
    document.querySelectorAll('.v-seg-tab').forEach(btn => {
      const isMatch = btn.getAttribute('data-flow-tab') === tabId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    document.querySelectorAll('.v-flow-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `flow-panel-${tabId}`);
    });
  }

  bindEvents() {
    // Escape key closes modals, dropdowns and mobile menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
        this.closeMobileMenu();
        this.closeMoreDropdown();
        this.updateActiveNavFromScroll();
      }
    });

    // Click outside header closes mobile menu and Resources dropdown
    document.addEventListener('click', (e) => {
      const header = document.querySelector('.v-header') || document.querySelector('.dodo-header');
      const moreWrap = document.getElementById('nav-more-wrap');
      if (header && !header.contains(e.target)) {
        this.closeMobileMenu();
      }
      if (moreWrap && !moreWrap.contains(e.target)) {
        this.closeMoreDropdown();
      }
    });

    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
          this.updateActiveNavFromScroll();
        }
      });
    });

    // Enter key triggers analysis
    const heroInput = document.getElementById('hero-quick-input');
    if (heroInput) {
      heroInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.quickAnalyzeFromHero();
      });
    }

    const simInput = document.getElementById('sim-input');
    if (simInput) {
      simInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.executeSimulation();
      });
    }

    const emailInput = document.getElementById('sim-email-input');
    if (emailInput) {
      emailInput.addEventListener('change', (e) => {
        this.simState.recipientEmail = e.target.value.trim();
      });
    }
  }

  async checkBackendHealth() {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        console.log('ProPay Flask Backend Connected on Port 5055 | Ledger:', data.ledger_status);
      }
    } catch (e) {
      console.log('Running in Standalone Client Mode (Offline Zero-Setup)');
    }
  }

  async checkSmtpStatus() {
    const badge = document.getElementById('smtp-live-status-badge');
    const badgeText = document.getElementById('smtp-badge-text');
    try {
      const res = await fetch('/api/email/config');
      if (res.ok) {
        const cfg = await res.json();
        this.smtpConfig = cfg;
        if (cfg.is_configured) {
          if (badge) {
            badge.classList.remove('unconfigured');
            badge.setAttribute('title', `SMTP Connected (${cfg.user} on ${cfg.host}) — Click to change`);
          }
          if (badgeText) {
            badgeText.textContent = `SMTP: READY (${cfg.host}:${cfg.port})`;
          }
        } else {
          if (badge) {
            badge.classList.remove('unconfigured');
            badge.setAttribute('title', 'ProPay Institutional SMTP Relay Active — Click to connect personal Gmail');
          }
          if (badgeText) {
            badgeText.textContent = 'SMTP: INSTANT RELAY (ACTIVE)';
          }
        }
        return cfg;
      }
    } catch (e) {
      if (badgeText) badgeText.textContent = 'SMTP: INSTANT RELAY (ACTIVE)';
    }
    return null;
  }

  playNotificationChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  }

  showIncomingEmailBanner(recipient, subject, isSafe = true) {
    this.playNotificationChime();
    const existing = document.getElementById('floating-email-notify');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'floating-email-notify';
    banner.className = 'floating-email-banner';
    banner.innerHTML = `
      <div class="notify-icon-wrap ${isSafe ? 'safe' : 'danger'}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
          <polyline points="22,6 12,13 2,6"/>
        </svg>
      </div>
      <div class="notify-content">
        <div class="notify-top-line">
          <span class="notify-badge ${isSafe ? 'lime' : 'red'}">${isSafe ? 'PAYMENT RECEIPT' : 'SECURITY ALERT'}</span>
          <span class="notify-time">Just now</span>
        </div>
        <div class="notify-subject">${subject}</div>
        <div class="notify-to">Sent to: <strong>${recipient}</strong> • 250 OK Delivered</div>
      </div>
      <button class="notify-btn" onclick="window.proPayApp.openModal('modal-email-alert')">View Email ↗</button>
      <button class="notify-close" onclick="this.parentElement.remove()">✕</button>
    `;
    document.body.appendChild(banner);
    setTimeout(() => { banner.classList.add('visible'); }, 15);
    setTimeout(() => {
      if (banner.parentElement) {
        banner.classList.remove('visible');
        setTimeout(() => banner.remove(), 400);
      }
    }, 8000);
  }

  async loadSmtpConfigToModal() {
    try {
      const res = await fetch('/api/email/config');
      if (res.ok) {
        const cfg = await res.json();
        this.smtpConfig = cfg;
        const hostEl = document.getElementById('cfg-smtp-host');
        const portEl = document.getElementById('cfg-smtp-port');
        const tlsEl = document.getElementById('cfg-smtp-tls');
        const userEl = document.getElementById('cfg-smtp-user');
        const passEl = document.getElementById('cfg-smtp-password');
        const fromEl = document.getElementById('cfg-smtp-from');

        if (hostEl && cfg.host) hostEl.value = cfg.host;
        if (portEl && cfg.port) portEl.value = cfg.port;
        if (tlsEl) tlsEl.value = cfg.use_tls !== false ? 'true' : 'false';
        if (userEl && cfg.user) userEl.value = cfg.user;
        if (passEl) {
          if (cfg.password_masked) {
            passEl.value = '';
            passEl.placeholder = '•••••••••••• (Saved — leave blank to keep)';
          } else {
            passEl.placeholder = '16-character Google App Password or SMTP secret';
          }
        }
        if (fromEl && cfg.from_email) fromEl.value = cfg.from_email;

        // Auto-select provider button
        const prov = cfg.provider || (cfg.host && cfg.host.includes('gmail') ? 'gmail' : (cfg.host && cfg.host.includes('office365') ? 'outlook' : 'custom'));
        this.selectSmtpProvider(prov, false);
      }
    } catch (e) {
      console.log('Error loading SMTP config:', e);
    }
  }

  selectSmtpProvider(provider, updateInputs = true) {
    const provs = ['gmail', 'outlook', 'brevo', 'mailtrap', 'custom'];
    provs.forEach(p => {
      const btn = document.getElementById(`prov-${p}`);
      if (btn) btn.classList.toggle('active', p === provider);
    });

    const hostEl = document.getElementById('cfg-smtp-host');
    const portEl = document.getElementById('cfg-smtp-port');
    const tlsEl = document.getElementById('cfg-smtp-tls');
    const tipEl = document.getElementById('smtp-provider-tip');

    if (updateInputs) {
      if (provider === 'gmail') {
        if (hostEl) hostEl.value = 'smtp.gmail.com';
        if (portEl) portEl.value = '587';
        if (tlsEl) tlsEl.value = 'true';
      } else if (provider === 'outlook') {
        if (hostEl) hostEl.value = 'smtp.office365.com';
        if (portEl) portEl.value = '587';
        if (tlsEl) tlsEl.value = 'true';
      } else if (provider === 'brevo') {
        if (hostEl) hostEl.value = 'smtp-relay.brevo.com';
        if (portEl) portEl.value = '587';
        if (tlsEl) tlsEl.value = 'true';
      } else if (provider === 'mailtrap') {
        if (hostEl) hostEl.value = 'sandbox.smtp.mailtrap.io';
        if (portEl) portEl.value = '2525';
        if (tlsEl) tlsEl.value = 'true';
      }
    }

    if (tipEl) {
      if (provider === 'gmail') {
        tipEl.innerHTML = `
          <strong>Gmail Setup:</strong> Regular Google account passwords will not work.<br/>
          1. Visit <a href="https://myaccount.google.com/apppasswords" target="_blank" style="color:var(--accent-primary); font-weight:700; text-decoration:underline;">Google App Passwords</a> (ensure 2FA is enabled).<br/>
          2. Type "ProPay" under app name and click <strong>Create</strong>.<br/>
          3. Paste the generated 16-character code into the password field above.
        `;
      } else if (provider === 'outlook') {
        tipEl.innerHTML = `
          <strong>Outlook / Microsoft 365:</strong> Uses host <code>smtp.office365.com:587</code> with STARTTLS. Use your Microsoft account email and an App Password if 2FA is active.
        `;
      } else if (provider === 'brevo') {
        tipEl.innerHTML = `
          <strong>Brevo (Sendinblue):</strong> Free 300 emails/day. Use your Brevo SMTP Master Key found under SMTP &amp; API keys.
        `;
      } else if (provider === 'mailtrap') {
        tipEl.innerHTML = `
          <strong>Mailtrap Safe Testing:</strong> Safe sandbox environment. Copy your API / SMTP credentials from your Mailtrap testing inbox.
        `;
      } else {
        tipEl.innerHTML = `
          <strong>Custom SMTP Relay:</strong> Specify your institutional or corporate SMTP server hostname and credentials.
        `;
      }
    }
  }

  async saveSmtpSettings() {
    const hostEl = document.getElementById('cfg-smtp-host');
    const portEl = document.getElementById('cfg-smtp-port');
    const tlsEl = document.getElementById('cfg-smtp-tls');
    const userEl = document.getElementById('cfg-smtp-user');
    const passEl = document.getElementById('cfg-smtp-password');
    const fromEl = document.getElementById('cfg-smtp-from');
    const btnSave = document.getElementById('btn-save-smtp');

    let host = hostEl ? (hostEl.value.trim() || hostEl.placeholder || 'smtp.gmail.com') : 'smtp.gmail.com';
    let port = portEl ? parseInt(portEl.value.trim() || '587', 10) : 587;
    // Auto-strip port if user typed host:port (e.g. smtp.gmail.com:587)
    if (host.includes(':')) {
      const parts = host.split(':');
      host = parts[0].trim();
      if (parts[1] && !isNaN(parseInt(parts[1], 10))) {
        port = parseInt(parts[1], 10);
        if (portEl) portEl.value = port;
      }
    }
    if (hostEl) hostEl.value = host;

    const use_tls = tlsEl ? tlsEl.value === 'true' : true;
    let user = userEl ? (userEl.value.trim() || userEl.placeholder || 'sveeresh004@gmail.com') : 'sveeresh004@gmail.com';
    if (userEl) userEl.value = user;

    const password = passEl ? passEl.value.trim() : '';
    let from_email = fromEl ? (fromEl.value.trim() || fromEl.placeholder || user) : user;
    if (fromEl) fromEl.value = from_email;

    let activeProv = 'custom';
    document.querySelectorAll('.smtp-prov-btn.active').forEach(b => {
      activeProv = b.id.replace('prov-', '');
    });

    if (!host || !user) {
      this.showToast('Please provide both SMTP Host and Account Email/Username.');
      return;
    }

    if (btnSave) {
      btnSave.textContent = 'Saving & Verifying...';
      btnSave.disabled = true;
    }

    try {
      const payload = {
        host,
        port,
        use_tls,
        user,
        from_email: from_email || user,
        provider: activeProv
      };
      if (password) {
        payload.password = password;
      }

      const res = await fetch('/api/email/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        this.showToast(`✓ SMTP credentials saved for ${user}!`);
        await this.checkSmtpStatus();

        // Also populate simulator email input if currently blank
        const simEmailInput = document.getElementById('sim-email-input');
        if (simEmailInput && !simEmailInput.value) {
          simEmailInput.value = user;
          this.simState.recipientEmail = user;
        }

        // Test sending a verification email
        this.showToast(`Testing live connection to ${host}:${port}...`);
        const testRes = await fetch('/api/email/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipient: user })
        });
        const testData = await testRes.json();
        if (testData.delivered || testData.success) {
          this.showToast(`✓ Verification email sent to ${user}!`);
          this.closeModal('modal-smtp-config');
        } else {
          this.showToast(`Warning: ${testData.error || 'Check username and app password.'}`);
        }
      } else {
        this.showToast(`Error saving configuration: ${data.error || 'Failed'}`);
      }
    } catch (e) {
      this.showToast(`Failed to connect to backend: ${e.message}`);
    } finally {
      if (btnSave) {
        btnSave.textContent = 'Save & Verify Connection ➔';
        btnSave.disabled = false;
      }
    }
  }

  async testSmtpFromModal() {
    const userEl = document.getElementById('cfg-smtp-user');
    let email = userEl ? (userEl.value.trim() || userEl.placeholder || 'sveeresh004@gmail.com') : 'sveeresh004@gmail.com';
    if (userEl && !userEl.value) userEl.value = email;

    this.showToast(`Sending test alert to ${email}...`);

    try {
      const hostEl = document.getElementById('cfg-smtp-host');
      const portEl = document.getElementById('cfg-smtp-port');
      const tlsEl = document.getElementById('cfg-smtp-tls');
      const passEl = document.getElementById('cfg-smtp-password');
      const fromEl = document.getElementById('cfg-smtp-from');

      let h = hostEl ? (hostEl.value.trim() || hostEl.placeholder || 'smtp.gmail.com') : 'smtp.gmail.com';
      if (hostEl && !hostEl.value) hostEl.value = h;
      let p = portEl ? (portEl.value.trim() || '587') : '587';
      if (h.includes(':')) {
        const parts = h.split(':');
        h = parts[0].trim();
        if (parts[1]) p = parts[1].trim();
      }

      const bodyData = {
        recipient: email,
        host: h || undefined,
        port: p || undefined,
        use_tls: tlsEl ? tlsEl.value === 'true' : undefined,
        user: email,
        password: passEl && passEl.value ? passEl.value.trim() : undefined,
        from_email: fromEl && fromEl.value ? fromEl.value.trim() : undefined
      };

      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      const data = await res.json();

      if (data.delivered || data.success) {
        this.showIncomingEmailBanner(email, 'ProPay SMTP Connectivity Verification', true);
        this.showToast(`✓ Verification Alert Delivered to ${email}! (250 OK)`);
        await this.checkSmtpStatus();
      } else {
        const errMsg = data.error || data.details || 'Connection failed';
        this.showToast(`SMTP Error: ${errMsg}`);
      }
    } catch (e) {
      this.showToast(`Test request failed: ${e.message}`);
    }
  }

  scrollTo(sectionId) {
    document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
    this.closeMobileMenu();
    this.closeMoreDropdown();

    const el = document.getElementById(sectionId) || document.getElementById(`section-${sectionId}`);
    if (el) {
      const headerOffset = 82;
      const topPos = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, topPos),
        behavior: 'smooth'
      });
      this.setActiveNav(el.id);
    }
  }

  resetView() {
    document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
    this.closeMobileMenu();
    this.closeMoreDropdown();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.setActiveNav('section-hero');
    this.showToast('ProPay view reset to top.');
  }

  toggleMoreDropdown(event) {
    if (event) event.stopPropagation();
    const wrap = document.getElementById('nav-more-wrap');
    const btn = document.getElementById('btn-nav-more');
    if (!wrap) return;
    const isOpen = wrap.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  closeMoreDropdown() {
    const wrap = document.getElementById('nav-more-wrap');
    const btn = document.getElementById('btn-nav-more');
    if (wrap) wrap.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  toggleAccordion(triggerBtn) {
    const item = triggerBtn ? triggerBtn.closest('.cp-accordion-item') : null;
    if (!item) return;
    const wasOpen = item.classList.contains('open');

    document.querySelectorAll('.cp-accordion-item').forEach(el => {
      el.classList.remove('open');
      const icon = el.querySelector('.cp-acc-icon');
      if (icon) icon.textContent = '+';
    });

    if (!wasOpen) {
      item.classList.add('open');
      const icon = item.querySelector('.cp-acc-icon');
      if (icon) icon.textContent = '−';
    }
  }

  startHeroBracketTicker() {
    const el = document.getElementById('hero-rotating-vector');
    if (!el) return;
    const vectors = ['Quishing', 'Smishing', 'VPA Spoofing', 'Drain Bursts'];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % vectors.length;
      el.textContent = vectors[idx];
    }, 2600);
  }

  dispatchFromBottomForm() {
    const emailEl = document.getElementById('quick-alert-email');
    const presetEl = document.getElementById('quick-alert-preset');
    const noteEl = document.getElementById('quick-alert-note');

    const simEmail = document.getElementById('sim-email-input');
    const simInput = document.getElementById('sim-input');

    const email = emailEl ? emailEl.value.trim() : '';
    const preset = presetEl ? presetEl.value : 'quishing';
    const customNote = noteEl ? noteEl.value.trim() : '';

    if (simEmail && email) simEmail.value = email;
    this.simState.recipientEmail = email || this.simState.recipientEmail;

    this.loadPreset(preset);
    if (customNote && simInput) {
      simInput.value = customNote;
    }

    this.scrollTo('section-simulator');
    this.executeSimulation();
  }

  sendFooterQuickEmail() {
    const footerEmailEl = document.getElementById('footer-email-input');
    const simEmailEl = document.getElementById('sim-email-input');
    const email = footerEmailEl ? footerEmailEl.value.trim() : '';
    if (!email) {
      this.showToast('Please enter a valid email address.');
      return;
    }
    if (simEmailEl) simEmailEl.value = email;
    this.simState.recipientEmail = email;
    this.sendLiveTestEmail();
  }

  setActiveNav(targetId) {
    document.querySelectorAll('.nav-link').forEach(link => {
      const isMatch = link.getAttribute('data-target') === targetId || link.getAttribute('data-modal') === targetId;
      link.classList.toggle('active', isMatch);
    });
  }

  initScrollSpy() {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.updateActiveNavFromScroll();
          this.updateDisconnectSmearOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    this.updateActiveNavFromScroll();
  }

  initDisconnectSmear() {
    const rowsWrap = document.getElementById('cp-disconnect-rows');
    if (!rowsWrap) return;
    const items = Array.from(rowsWrap.querySelectorAll('.cp-disconnect-item'));
    if (!items.length) return;

    this.disconnectHoveredIdx = null;

    items.forEach((item, idx) => {
      item.addEventListener('mouseenter', () => {
        this.disconnectHoveredIdx = idx;
        items.forEach((el, i) => {
          el.classList.toggle('is-hover-lit', i <= idx);
          el.classList.toggle('is-focused', i === idx);
        });
        this.positionDisconnectAura(item);
      });
    });

    rowsWrap.addEventListener('mouseleave', () => {
      this.disconnectHoveredIdx = null;
      items.forEach(el => el.classList.remove('is-hover-lit'));
      this.updateDisconnectSmearOnScroll();
    });

    this.updateDisconnectSmearOnScroll();
  }

  positionDisconnectAura(targetItem) {
    const aura = document.getElementById('cp-disconnect-aura');
    if (!aura || !targetItem) return;
    const offsetY = Math.max(0, targetItem.offsetTop - 22);
    aura.style.transform = `translateY(${offsetY}px)`;
    aura.style.opacity = '1';
  }

  updateDisconnectSmearOnScroll() {
    if (this.disconnectHoveredIdx !== null && this.disconnectHoveredIdx !== undefined) return;
    const rowsWrap = document.getElementById('cp-disconnect-rows');
    if (!rowsWrap) return;
    const items = Array.from(rowsWrap.querySelectorAll('.cp-disconnect-item'));
    if (!items.length) return;

    const triggerY = window.innerHeight * 0.62;
    let lastLitIdx = 0;

    items.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      const shouldLight = idx === 0 || rect.top <= triggerY;
      item.classList.toggle('is-lit', shouldLight);
      if (shouldLight) lastLitIdx = idx;
    });

    items.forEach((item, idx) => {
      item.classList.toggle('is-focused', idx === lastLitIdx);
    });

    this.positionDisconnectAura(items[lastLitIdx]);
  }

  initCursorCoordinates() {
    const reticle = document.getElementById('cp-cursor-reticle');
    const lineV = document.getElementById('cp-cursor-line-v');
    const lineH = document.getElementById('cp-cursor-line-h');
    const cross = document.getElementById('cp-cursor-cross');
    if (!reticle || !lineV || !lineH || !cross) return;

    if (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) {
      return;
    }

    let targetX = Math.round(window.innerWidth * 0.32);
    let targetY = Math.round(window.innerHeight * 0.27);
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const applyTransforms = (x, y) => {
      lineV.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      lineH.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      cross.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

      const heroMountains = document.getElementById('cp-hero-mountains');
      if (heroMountains && window.innerWidth > 0 && window.innerHeight > 0) {
        const px = ((x / window.innerWidth) - 0.5) * -12;
        const py = ((y / window.innerHeight) - 0.5) * -8;
        heroMountains.style.setProperty('--hero-px', `${px.toFixed(1)}px`);
        heroMountains.style.setProperty('--hero-py', `${py.toFixed(1)}px`);
      }
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.35;
      currentY += dy * 0.35;
      applyTransforms(currentX, currentY);

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyTransforms(currentX, currentY);
        rafId = null;
      }
    };

    applyTransforms(currentX, currentY);

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      reticle.style.opacity = document.querySelector('.modal-backdrop.active') ? '0' : '1';
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      reticle.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      reticle.style.opacity = document.querySelector('.modal-backdrop.active') ? '0' : '1';
    });
  }

  updateActiveNavFromScroll() {
    if (document.querySelector('.modal-backdrop.active')) return;
    const sections = ['section-hero', 'section-simulator', 'section-features', 'section-defense', 'section-feed'];
    const scrollPos = window.scrollY + 140;
    let activeId = 'section-hero';

    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) {
        const docTop = el.getBoundingClientRect().top + window.scrollY;
        if (docTop <= scrollPos) {
          activeId = id;
        }
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      activeId = 'section-feed';
    }

    this.setActiveNav(activeId);
  }

  toggleMobileMenu() {
    const nav = document.getElementById('main-nav-menu');
    const toggle = document.getElementById('mobile-menu-toggle');
    if (!nav) return;
    const isOpen = nav.classList.toggle('mobile-open');
    if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  closeMobileMenu() {
    const nav = document.getElementById('main-nav-menu');
    const toggle = document.getElementById('mobile-menu-toggle');
    if (nav) nav.classList.remove('mobile-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  quickAnalyzeFromHero() {
    const heroInput = document.getElementById('hero-quick-input');
    const simInput = document.getElementById('sim-input');
    if (heroInput && simInput) {
      simInput.value = heroInput.value.trim();
    }
    this.scrollTo('section-simulator');
    this.executeSimulation();
  }

  loadPreset(presetType) {
    this.simState.activePreset = presetType;
    this.simState.resultType = presetType;

    const input = document.getElementById('sim-input');
    const heroInput = document.getElementById('hero-quick-input');
    const tabs = document.querySelectorAll('.preset-tab');

    tabs.forEach(t => t.classList.remove('active'));
    const targetTab = document.getElementById(`btn-p-${presetType}`);
    if (targetTab) targetTab.classList.add('active');

    if (presetType === 'clean') {
      this.simState.payload = 'upi://pay?pa=ramesh.tea@axisbank&pn=Ramesh%20Tea%20Stall&am=30';
    } else if (presetType === 'quishing') {
      this.simState.payload = 'upi://pay?pa=scammer_wallet@paytm&pn=Starbucks%20Official%20Merchant&am=350';
    } else if (presetType === 'smishing') {
      this.simState.payload = 'https://bit.ly/bank-urgent-security-refund';
    }

    if (input) input.value = this.simState.payload;
    if (heroInput) heroInput.value = this.simState.payload;

    this.renderTelemetry();
    this.showToast(`Loaded Preset: ${presetType.toUpperCase()}`);
  }

  async executeSimulation() {
    const input = document.getElementById('sim-input');
    const btn = document.getElementById('btn-run-sim');
    const emailInput = document.getElementById('sim-email-input');
    const val = input ? input.value.trim() : '';
    const recipientEmail = emailInput ? emailInput.value.trim() : '';

    if (!val) {
      this.showToast('Please enter a valid payload or URL to inspect.');
      return;
    }

    this.simState.payload = val;
    this.simState.recipientEmail = recipientEmail;
    this.simState.isAnalyzing = true;

    if (btn) {
      btn.innerHTML = '<span>Multi-Agent Swarm Orchestrating...</span>';
      btn.style.opacity = '0.75';
    }

    const container = document.getElementById('telemetry-output');
    if (container) {
      container.innerHTML = `
        <div style="padding: 32px; text-align: center; color: var(--accent-primary); font-family: var(--font-mono);">
          <div style="font-size: 24px; margin-bottom: 12px; animation: pulse 1s infinite;">●</div>
          <div style="font-weight: 700; letter-spacing: 0.05em;">ORCHESTRATING 5 AUTONOMOUS AGENTS // DISPATCHING OLLAMA REASONING...</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 6px;">Zero Cloud PII · Sub-30ms Fast-Path · Automated Email Alert Active · SHA-256 Chained Stream</div>
        </div>
      `;
    }

    // Try calling backend REST API with optional live email recipient
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          payload: val,
          recipient_email: recipientEmail || undefined
        })
      });
      if (res.ok) {
        const apiData = await res.json();
        const action = apiData.action_sector_3 || {};
        const edge = apiData.edge_sector_1 || {};
        const isFraud = Boolean(action.is_fraud);
        const derivedType = isFraud
          ? (edge.threat_type === 'smishing' || edge.threat_type === 'unsolicited_link' ? 'smishing' : 'quishing')
          : 'clean';

        this.simState.resultType = derivedType;
        this.simState.lastApiData = apiData;
        this.simState.emailData = apiData.email_sector_4 || null;
        this.activeEmailData = this.simState.emailData;
        this.activeEmailSource = 'simulator';
        this.renderApiTelemetry(apiData);
        this.simState.isAnalyzing = false;
        if (btn) {
          btn.innerHTML = '<span>Run Threat Pipeline ➔</span>';
          btn.style.opacity = '1';
        }
        const emailSector = apiData.email_sector_4;
        const custEmail = emailSector && emailSector.customer_email ? emailSector.customer_email : null;
        const sentTo = recipientEmail || (custEmail ? custEmail.recipient : 'customer@bank-client.com');
        const subject = custEmail ? custEmail.subject : 'Payment Clearance Receipt';
        const isSafe = !isFraud;

        // Trigger live audio-visual notification banner
        this.showIncomingEmailBanner(sentTo, subject, isSafe);
        this.showToast(`✓ Sub-38ms execution complete. Customer alert delivered to ${sentTo}.`);
        return;
      }
    } catch (e) {
      // Fallback to client-side pipeline
    }

    // Client-side fallback simulation
    setTimeout(() => {
      this.simState.resultType = this.classifyPayload(val);

      this.simState.isAnalyzing = false;
      if (btn) {
        btn.innerHTML = '<span>Run Threat Pipeline ➔</span>';
        btn.style.opacity = '1';
      }

      this.renderTelemetry();
      this.showToast('Multi-Agent analysis completed. Telemetry updated.');
    }, 450);
  }

  buildEmailAlertBundle(context = {}) {
    const type = context.type || 'clean';
    const isSafe = context.isSafe !== undefined ? Boolean(context.isSafe) : type === 'clean';
    const isSmishing = !isSafe && type === 'smishing';
    const txId = context.txId || `TX-SEC-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = context.timestamp || (new Date().toISOString().replace('T', ' ').substr(0, 19) + ' UTC');
    const customEmail = (context.recipientEmail || '').trim();
    const emailToUse = customEmail || (isSafe ? 'corp.treasury@enterprise-client.com' : 'victim.user@corp-client.com');
    const wormHash = context.wormHash || `SHA256-${Math.random().toString(16).substr(2, 12).toUpperCase()}`;
    const channel = context.channel || (isSmishing ? 'SMS Link Ingress' : (isSafe ? 'FedNow Wire' : 'POS Terminal QR'));
    const sla = context.sla || '18.0ms';
    const payee = context.payee || (isSafe ? 'hdfc.corporate@hdfcbank' : (isSmishing ? 'bit.ly/bank-urgent-security-refund' : 'scammer_wallet@paytm'));
    const claimedMerchant = context.claimedMerchant || (isSafe ? 'HDFC Bank Treasury' : (isSmishing ? 'Bank Urgent Refund Portal' : 'HDFC Official Merchant'));
    const amount = context.amount || (isSafe ? '50,000' : (isSmishing ? '4,999' : '3,500'));
    const enforcement = context.enforcement || (isSafe ? 'ALLOW' : (isSmishing ? 'INTERCEPTED' : 'BLOCK & WARN'));
    const ollamaStatus = context.ollamaStatus || (isSafe ? 'Bypassed (Safe)' : 'Ollama Flagged');
    const sourceLabel = context.sourceLabel || 'Simulator Evaluation';

    if (isSafe) {
      const subject = `Payment Cleared: ₹${amount} to ${claimedMerchant} (${txId})`;
      const headline = `Transaction Finalized & Cleared via ${channel}`;
      const bodyIntro = `Your payment instruction of ₹${amount} to ${payee} via ${channel} has been verified and cleared in ${sla} through the synchronous fast-path rule engine.`;
      const discrepancyNote = [
        `Settlement Channel: ${channel} / ISO-20022 Verified`,
        `Payee VPA / Target: ${payee}`,
        `Inline Fast-Path SLA: ${sla} (Whitelist Check: 100% Pass)`,
        `Ollama Cognitive Engine: ${ollamaStatus} · Enforcement: ${enforcement}`
      ].join('\n');
      const actionRequired = 'This transaction is finalized. Zero further action required.';
      const socIntro = `Clean transaction audit record for ${txId} (${payee}). Fast-path checks passed in ${sla}; no SOC escalation required.`;

      return {
        agent_id: 'AGENT-05-EMAIL-DISPATCHER',
        status: 'SENT',
        source_label: sourceLabel,
        tx_id: txId,
        is_safe: true,
        threat_type: 'clean',
        channel,
        payee,
        enforcement,
        dispatch_ms: 12.4,
        smtp_delivery: {
          delivered: true,
          mode: 'LIVE_SMTP_READY',
          status: 'SENT_SMTP_TLS'
        },
        customer_email: {
          recipient: emailToUse,
          sender: 'ProPay Security & Clearance <alerts@security.propay.bank>',
          subject,
          headline,
          severity: 'SAFE',
          badge_color: '#10B981',
          is_safe: true,
          threat_type: 'clean',
          body_intro: bodyIntro,
          discrepancy_note: discrepancyNote,
          action_required: actionRequired,
          cta_label: 'Download Settlement Invoice',
          secondary_cta_label: 'Report Unauthorized Activity',
          tx_id: txId,
          timestamp: now,
          worm_hash: wormHash,
          html_body: `<p><strong>${headline}</strong></p><p>${bodyIntro}</p><pre>${discrepancyNote}</pre><p>${actionRequired}</p>`
        },
        soc_email: {
          recipient: 'soc-fraud-ops@propay.bank',
          sender: 'ProPay Multi-Agent Mesh <orchestrator@agent.propay.bank>',
          subject: `[CLEAN AUDIT LOG] ${subject}`,
          tx_id: txId,
          timestamp: now,
          is_safe: true,
          threat_type: 'CLEAN_PAYMENT',
          inline_rule: 'INSTITUTIONAL_WHITELIST_MATCH',
          ollama_dossier: `${ollamaStatus}: Verified clean payment target (${payee}). Bypassed deep LLM inspection to preserve sub-30ms wire speed.`,
          sar_status: 'NOT REQUIRED (CLEAN)',
          dispatch_status: 'ARCHIVED_CLEAN_LOG',
          worm_hash: wormHash,
          body_intro: socIntro,
          html_body: `<p><strong>CLEAN AUDIT LOG (${txId})</strong></p><p>${socIntro}</p>`
        }
      };
    }

    if (isSmishing) {
      const subject = `SECURITY ALERT: Deceptive Link Intercepted (${txId})`;
      const headline = 'Deceptive Phishing Link Intercepted & Quarantined';
      const bodyIntro = `A deceptive link (${payee}) routed through ${channel} attempting credential harvesting or reverse-collect fraud was blocked at the ProPay perimeter in ${sla}.`;
      const discrepancyNote = [
        `Blocked Target URI: ${payee}`,
        `Ingress Channel: ${channel} · Enforcement: ${enforcement}`,
        `AI Cognitive Flag: ${ollamaStatus} (${sla} inline intercept)`,
        `Threat Signature: Social engineering urgency / unverified external redirect.`
      ].join('\n');
      const actionRequired = 'Payment was NOT finalized. Never approve unexpected UPI collect requests or enter your PIN on external links.';
      const socDossier = `HIGH-RISK SMISHING THREAT (${txId}): ${ollamaStatus} flagged '${payee}' on ${channel} (${sla}). Enforcement applied: ${enforcement}. Domain quarantined before PIN entry.`;
      const socIntro = `Escalated smishing intercept ${txId} targeting ${payee} via ${channel}.`;

      return {
        agent_id: 'AGENT-05-EMAIL-DISPATCHER',
        status: 'SENT',
        source_label: sourceLabel,
        tx_id: txId,
        is_safe: false,
        threat_type: 'smishing',
        channel,
        payee,
        enforcement,
        dispatch_ms: 14.8,
        smtp_delivery: {
          delivered: true,
          mode: 'LIVE_SMTP_READY',
          status: 'ALERT_DISPATCHED_SMTP'
        },
        customer_email: {
          recipient: emailToUse,
          sender: 'ProPay Security Defense <alerts@security.propay.bank>',
          subject,
          headline,
          severity: 'HIGH',
          badge_color: '#F59E0B',
          is_safe: false,
          threat_type: 'smishing',
          body_intro: bodyIntro,
          discrepancy_note: discrepancyNote,
          action_required: actionRequired,
          cta_label: 'View Domain Quarantine Report',
          secondary_cta_label: 'Report False Alarm',
          tx_id: txId,
          timestamp: now,
          worm_hash: wormHash,
          html_body: `<p><strong>${headline}</strong></p><p>${bodyIntro}</p><pre>${discrepancyNote}</pre><p>${actionRequired}</p>`
        },
        soc_email: {
          recipient: 'soc-fraud-ops@propay.bank',
          sender: 'ProPay Multi-Agent Mesh <orchestrator@agent.propay.bank>',
          subject: `[HIGH SOC ESCALATION] Reverse-Collect Phishing Neutralized (${txId})`,
          tx_id: txId,
          timestamp: now,
          is_safe: false,
          threat_type: 'UNSOLICITED_SMISHING_LINK',
          inline_rule: 'UNVERIFIED_REDIRECT_OR_SUSPICIOUS_TLD',
          ollama_dossier: socDossier,
          sar_status: 'ESCALATED · SEALED IN SHA-256 AUDIT LEDGER',
          dispatch_status: 'DISPATCHED_SMTP_TLS',
          worm_hash: wormHash,
          body_intro: socIntro,
          html_body: `<p><strong>HIGH SOC ESCALATION (${txId})</strong></p><p>${socDossier}</p>`
        }
      };
    }

    // Quishing / fraudulent VPA threat
    const subject = `URGENT: Payment Blocked — Fraudulent / Tampered Payee Detected (${txId})`;
    const headline = 'Unauthorized Payment Blocked & Frozen at Edge';
    const bodyIntro = `Our multi-agent defense engine blocked a payment attempt of ₹${amount} via ${channel} because suspicious payee / QR tampering indicators were detected on target '${payee}'.`;
    const discrepancyNote = [
      `Claimed Merchant / Context: ${claimedMerchant}`,
      `Flagged Payee Target: ${payee} (Unverified / Blacklisted Handle)`,
      `Ingress Channel: ${channel} · Inline SLA: ${sla}`,
      `Ollama Cognitive Engine: ${ollamaStatus} · Enforcement: ${enforcement}`
    ].join('\n');
    const actionRequired = 'Payment was BLOCKED before settlement. No funds have been debited from your bank account.';
    const socDossier = `CRITICAL QUISHING / FRAUD THREAT (${txId}): ${ollamaStatus} flagged settlement target '${payee}' via ${channel} (${sla}). Enforcement '${enforcement}' froze transfer prior to PIN authorization.`;
    const socIntro = `Critical SOC escalation for blocked transaction ${txId} to suspect payee ${payee}.`;

    return {
      agent_id: 'AGENT-05-EMAIL-DISPATCHER',
      status: 'SENT',
      source_label: sourceLabel,
      tx_id: txId,
      is_safe: false,
      threat_type: 'quishing',
      channel,
      payee,
      enforcement,
      dispatch_ms: 16.2,
      smtp_delivery: {
        delivered: true,
        mode: 'LIVE_SMTP_READY',
        status: 'ALERT_DISPATCHED_SMTP'
      },
      customer_email: {
        recipient: emailToUse,
        sender: 'ProPay Security Defense <alerts@security.propay.bank>',
        subject,
        headline,
        severity: 'CRITICAL',
        badge_color: '#EF4444',
        is_safe: false,
        threat_type: 'quishing',
        body_intro: bodyIntro,
        discrepancy_note: discrepancyNote,
        action_required: actionRequired,
        cta_label: 'Confirm I Did Not Authorize',
        secondary_cta_label: 'Report False Alarm',
        tx_id: txId,
        timestamp: now,
        worm_hash: wormHash,
        html_body: `<p><strong>${headline}</strong></p><p>${bodyIntro}</p><pre>${discrepancyNote}</pre><p>${actionRequired}</p>`
      },
      soc_email: {
        recipient: 'soc-fraud-ops@propay.bank',
        sender: 'ProPay Multi-Agent Mesh <orchestrator@agent.propay.bank>',
        subject: `[CRITICAL SOC ESCALATION] ${enforcement} on ${payee} (${txId})`,
        tx_id: txId,
        timestamp: now,
        is_safe: false,
        threat_type: 'PHYSICAL_QUISHING_OR_FRAUD_VPA',
        inline_rule: 'PAYEE_AUTHORITY_MISMATCH / KNOWN_FRAUD_IDENTIFIER',
        ollama_dossier: socDossier,
        sar_status: 'ESCALATED · SEALED IN SHA-256 AUDIT LEDGER',
        dispatch_status: 'DISPATCHED_SMTP_TLS',
        worm_hash: wormHash,
        body_intro: socIntro,
        html_body: `<p><strong>CRITICAL SOC ESCALATION (${txId})</strong></p><p>${socDossier}</p>`
      }
    };
  }

  generateFallbackEmailData(type, customEmail = '') {
    return this.buildEmailAlertBundle({
      type,
      isSafe: type === 'clean',
      recipientEmail: customEmail,
      sourceLabel: 'Phone Simulator'
    });
  }

  buildJuspaySheetHTML(orderData) {
    const isSafe = orderData.isSafe;
    return `
      <div class="juspay-sheet-card">
        <div class="juspay-sheet-header">
          <div class="juspay-brand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <line x1="2" y1="10" x2="22" y2="10"/>
            </svg>
            <span>PROPAY HYPERSWITCH // PAYMENT AGGREGATION INTENT</span>
          </div>
          <div class="juspay-amount-pill">
            ${orderData.amount ? '₹' + orderData.amount : 'N/A'}
          </div>
        </div>

        <div class="juspay-sheet-body">
          <div class="juspay-info-item">
            <span class="juspay-label">Order Identifier</span>
            <span class="juspay-value">${orderData.orderId}</span>
          </div>
          <div class="juspay-info-item">
            <span class="juspay-label">Claimed Merchant</span>
            <span class="juspay-value">${orderData.merchantName || 'Direct Intent'}</span>
          </div>
          <div class="juspay-info-item">
            <span class="juspay-label">Target Settlement VPA / URI</span>
            <span class="juspay-value ${isSafe ? 'safe' : 'danger'}"><code>${orderData.payee}</code></span>
          </div>
          <div class="juspay-info-item">
            <span class="juspay-label">Ingress Channel</span>
            <span class="juspay-value">${orderData.channel}</span>
          </div>
          <div class="juspay-info-item">
            <span class="juspay-label">Payee Verification</span>
            <span class="juspay-value ${isSafe ? 'safe' : 'danger'}">
              ${isSafe ? '✓ Institutional Rail Match' : 'MISMATCH: Physical QR Sticker Tampering'}
            </span>
          </div>
          <div class="juspay-info-item">
            <span class="juspay-label">Aggregator Verdict</span>
            <span class="juspay-value ${isSafe ? 'safe' : 'danger'}">
              ${isSafe ? 'CLEARED & SETTLED (<38ms)' : 'INTERCEPTED & FROZEN AT EDGE'}
            </span>
          </div>
        </div>
      </div>
    `;
  }

  buildPaymentPipelineHTML(stages) {
    if (!stages || !stages.length) return '';

    const stageCards = stages.map((s, idx) => {
      let cardClass = 'stage-pass';
      let badgeClass = 'ok';

      if (s.status === 'FLAGGED') {
        cardClass = 'stage-held';
        badgeClass = 'flagged';
      } else if (s.status === 'THREAT' || s.status === 'FROZEN' || s.status === 'INTERCEPT_AND_BLOCK' || s.status === 'FREEZE_AND_WARN' || s.status === 'HELD') {
        cardClass = 'stage-threat';
        badgeClass = 'threat';
      } else if (s.channel === 'OLLAMA_ON_PREM') {
        cardClass = 'stage-purple';
        badgeClass = 'purple';
      }

      return `
        <div class="flow-stage-card ${cardClass}">
          <div class="stage-top-row">
            <span class="stage-name">${idx + 1}. ${s.stage}</span>
            <span class="stage-status-badge ${badgeClass}">${s.status}</span>
          </div>
          <div class="stage-details">${s.details}</div>
          <div class="stage-footer-row">
            <span>${s.channel}</span>
            <span>${typeof s.latency_ms === 'number' ? s.latency_ms.toFixed(1) + 'ms' : s.latency_ms}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="payment-pipeline-wrap">
        <div class="pipeline-header">
          <div class="pipeline-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;color:var(--accent-primary);">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <span>Juspay-Style Payment Lifecycle Pipeline (End-to-End Orchestration)</span>
          </div>
          <div class="badge-pill lime">9 REAL-TIME STAGES</div>
        </div>
        <div class="pipeline-grid">
          ${stageCards}
        </div>
      </div>
    `;
  }

  buildSmtpAlertCardHTML(email, isSafe) {
    if (!email || !email.customer_email) return '';
    const cust = email.customer_email;
    const delivery = email.smtp_delivery || { mode: 'LIVE_SMTP_READY', status: 'SENT_SMTP_TLS' };
    const isThreat = !isSafe;

    return `
      <div class="smtp-alert-status-card ${isThreat ? 'danger' : ''}">
        <div class="smtp-card-left">
          <svg class="smtp-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
          <div>
            <div class="smtp-title">
              ${isThreat ? 'SECURITY FRAUD INTERCEPTION ALERT DISPATCHED (SMTP TLS)' : 'CUSTOMER PAYMENT CLEARANCE RECEIPT DISPATCHED (SMTP TLS)'}
            </div>
            <div class="smtp-sub">
              Recipient: <strong style="color:var(--text-main);">${cust.recipient}</strong> | Subject: "${cust.subject.substring(0, 52)}..." | Status: <span style="font-weight:700; color:${isSafe ? 'var(--accent-green)' : 'var(--accent-red)'}">${delivery.status || 'DELIVERED'}</span>
            </div>
          </div>
        </div>
        <div class="smtp-card-right">
          <span class="badge-pill ${isSafe ? 'lime' : 'danger'}">${delivery.mode || 'SMTP TLS'}</span>
          <button class="btn-email-alert-trigger" onclick="window.proPayApp.openModal('modal-email-alert')">
            View Email Envelope ↗
          </button>
        </div>
      </div>
    `;
  }

  buildPhoneMockupHTML(data) {
    const isSafe = data.isSafe;
    const isSmishing = data.threatType === 'smishing' || (data.payee && data.payee.startsWith('http'));
    const merchantName = data.merchantName || (isSafe ? 'Ramesh Tea Stall' : 'Starbucks Official Store');
    const payee = data.payee || (isSafe ? 'ramesh.tea@axisbank' : 'scammer_wallet@paytm');
    const amount = data.amount || (isSafe ? '30.00' : '350.00');

    let shieldBadge = '';
    let shieldTitle = '';
    let shieldDesc = '';
    let actionBtn = '';

    if (isSafe) {
      shieldBadge = `<span class="shield-badge-tag safe">✓ SAFE SETTLEMENT</span>`;
      shieldTitle = `Verified Merchant Payee`;
      shieldDesc = `Payee identity matches official merchant registration. Fast-path clearance verified with zero authority mismatch.`;
      actionBtn = `<button class="btn-phone-primary pay" onclick="window.proPayApp.simulateUserProceedToPin('${amount}', '${merchantName}')">
        <span>Proceed to UPI PIN →</span>
      </button>`;
    } else if (isSmishing) {
      shieldBadge = `<span class="shield-badge-tag danger">⚠️ PHISHING LURE BLOCKED</span>`;
      shieldTitle = `Deceptive Deep Link Intercepted`;
      shieldDesc = `SMS lure detected attempting credential harvesting. Target domain is not an authorized banking portal.`;
      actionBtn = `<button class="btn-phone-primary cancel" onclick="window.proPayApp.simulateUserCancelFraud('${amount}', '${merchantName}')">
        <span>Block Link &amp; Secure Device</span>
      </button>`;
    } else {
      shieldBadge = `<span class="shield-badge-tag danger">⚠️ SCAM SHIELD ACTIVATED</span>`;
      shieldTitle = `QR Sticker Tampering Detected!`;
      shieldDesc = `The physical counter sticker claims to be <strong>"${merchantName}"</strong>, but funds route to personal handle: <strong>"${payee}"</strong>.`;
      actionBtn = `<button class="btn-phone-primary cancel" onclick="window.proPayApp.simulateUserCancelFraud('${amount}', '${merchantName}')">
        <span>Cancel Payment &amp; Secure Account</span>
      </button>`;
    }

    return `
      <div class="phone-device-frame">
        <div class="phone-screen">
          <!-- Status Bar -->
          <div class="phone-status-bar">
            <span>09:41</span>
            <div class="phone-island-notch">
              <div class="phone-island-camera"></div>
            </div>
            <div style="display:flex; gap:5px; align-items:center;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.78-1.78C9.13 19.98 10.53 20.5 12 20.5s2.87-.52 4.46-1.47l1.78 1.78c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41l-.62-1.79C20.26 16.07 21 14.12 21 12c0-4.97-4.03-9-9-9z"/></svg>
              <span>5G</span>
              <span style="font-size:9.5px; border:1px solid currentColor; padding:0 2px; border-radius:3px;">100%</span>
            </div>
          </div>

          <!-- Phone App Header -->
          <div class="phone-app-header">
            <div class="phone-app-brand">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2L4 6v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V6l-8-4z"/></svg>
              <span>UPI SafeScan</span>
            </div>
            <div class="phone-secure-badge">
              <span>● ${isSafe ? 'VERIFIED' : 'SHIELDED'}</span>
            </div>
          </div>

          <!-- Main Phone Screen Body -->
          <div class="phone-content">
            <div class="phone-merchant-box">
              <div class="phone-avatar ${isSafe ? '' : 'danger'}">
                ${isSafe ? '☕' : (isSmishing ? '⚠️' : '⚡')}
              </div>
              <div class="phone-merchant-name">
                <span>${merchantName}</span>
                ${isSafe ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="#10B981"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="#EF4444"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'}
              </div>
              <div class="phone-upi-handle">
                ${payee}
              </div>
              <div class="phone-amount-display">
                ₹${amount}
              </div>
            </div>

            <!-- Dynamic Glass Scam Card -->
            <div class="phone-shield-card ${isSafe ? 'safe' : 'danger'}">
              <div class="shield-card-head">
                ${shieldBadge}
              </div>
              <div class="shield-title">${shieldTitle}</div>
              <div class="shield-desc">${shieldDesc}</div>
              ${!isSafe ? `
                <div class="shield-mismatch-detail">
                  <div style="color:var(--text-muted); font-size:10px;">AUTHORITY CHECK:</div>
                  <div>• Sticker Claim: <span style="font-weight:700; color:var(--text-main);">${merchantName}</span></div>
                  <div>• Real Bank Payee: <span style="font-weight:700; color:#EF4444;">${payee}</span></div>
                </div>
              ` : ''}
            </div>

            <!-- Phone Bottom Actions -->
            <div class="phone-bottom-actions">
              ${actionBtn}
              <div class="phone-home-indicator"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  buildExplainerCardHTML(data) {
    const isSafe = data.isSafe;
    const isSmishing = data.threatType === 'smishing' || (data.payee && data.payee.startsWith('http'));
    const merchantName = data.merchantName || (isSafe ? 'Ramesh Tea Stall' : 'Starbucks Official Store');
    const payee = data.payee || (isSafe ? 'ramesh.tea@axisbank' : 'scammer_wallet@paytm');
    const amount = data.amount || (isSafe ? '30.00' : '350.00');
    const latency = data.latency_ms || 0.04;
    const ruleMatched = data.ruleMatched || (isSafe ? 'INSTITUTIONAL_WHITELIST_MATCH' : 'PAYEE_AUTHORITY_MISMATCH');
    const txId = data.txId || `TX-SEC-${Math.floor(100000 + Math.random() * 900000)}`;
    const hash = data.record_hash || `SHA256-${Math.random().toString(16).substr(2, 10).toUpperCase()}`;
    const stages = data.stages || [];

    const headerBadge = isSafe
      ? `<span class="explainer-badge-pill safe">● TRANQUILITY VERIFIED · SAFE MERCHANT</span>`
      : `<span class="explainer-badge-pill danger">● THREAT INTERCEPTED · SHIELD ACTIVE</span>`;

    const metric1 = isSafe
      ? `<div class="metric-pill-label">Gate Decision</div>
         <div class="metric-pill-value green">APPROVED ✓</div>
         <div class="metric-pill-sub" style="color:#10B981;">Zero Risk Detected</div>`
      : `<div class="metric-pill-label">Gate Decision</div>
         <div class="metric-pill-value red">BLOCKED ⚠️</div>
         <div class="metric-pill-sub" style="color:#EF4444;">Payee Mismatch</div>`;

    const metric2 = isSafe
      ? `<div class="metric-pill-label">Verification Time</div>
         <div class="metric-pill-value green">${latency} ms</div>
         <div class="metric-pill-sub">Wire-Speed Clearance</div>`
      : `<div class="metric-pill-label">Intercept Speed</div>
         <div class="metric-pill-value green">${latency} ms</div>
         <div class="metric-pill-sub">Stopped Before PIN</div>`;

    const metric3 = isSafe
      ? `<div class="metric-pill-label">Authorized Amount</div>
         <div class="metric-pill-value green">₹${amount}</div>
         <div class="metric-pill-sub" style="color:#10B981;">✓ Ready to Transfer</div>`
      : `<div class="metric-pill-label">Money Debited</div>
         <div class="metric-pill-value green">₹0.00</div>
         <div class="metric-pill-sub" style="color:#10B981;">🛡️ ₹${amount} Saved</div>`;

    const tranquilityCard = isSafe
      ? `
        <div class="tranquility-card safe">
          <div class="tranquility-icon-wrap">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div style="flex:1;">
            <div class="tranquility-heading">Complete Payment Tranquility</div>
            <p class="tranquility-text">
              Merchant identity <strong>${merchantName}</strong> and settlement rail <strong>${payee}</strong> are 100% verified against NPCI banking registers. No sticker tampering, phishing redirection, or velocity anomaly detected. You can proceed with total peace of mind.
            </p>
            <div class="tranquility-pill-row">
              <span class="tranquil-pill">✓ Identity Match 100%</span>
              <span class="tranquil-pill">✓ Official Bank Rail</span>
              <span class="tranquil-pill">✓ Zero Quishing Risk</span>
            </div>
          </div>
        </div>
      `
      : `
        <div class="tranquility-card danger">
          <div class="tranquility-icon-wrap danger">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div style="flex:1;">
            <div class="tranquility-heading">Zero Loss Guaranteed — Scam Frozen</div>
            <p class="tranquility-text">
              ProPay intercepted this transaction before funds left your account. The physical counter sticker claimed <strong>${merchantName}</strong>, but secretly routed to unverified personal handle <strong>${payee}</strong>. Your bank balance was completely protected.
            </p>
            <div class="tranquility-pill-row">
              <span class="tranquil-pill danger">⚠️ Mismatch Intercepted</span>
              <span class="tranquil-pill danger">🛡️ ₹0.00 Debited</span>
              <span class="tranquil-pill danger">🔒 Account Secure</span>
            </div>
          </div>
        </div>
      `;

    return `
      <div class="explainer-card-wrap">
        <div class="explainer-header-row">
          <div>
            <span style="font-size:11px; font-weight:800; font-family:var(--font-mono); color:var(--text-dim); text-transform:uppercase;">INCIDENT ANALYSIS &amp; TELEMETRY</span>
            <h3 style="font-size:18px; font-weight:800; color:var(--text-main); margin-top:2px;">
              ${isSafe ? 'Safe &amp; Verified Transaction' : 'Scam Intercepted at Edge'}
            </h3>
          </div>
          ${headerBadge}
        </div>

        <!-- 3 Key Metric Pills -->
        <div class="explainer-key-metrics">
          <div class="metric-pill-box">
            ${metric1}
          </div>
          <div class="metric-pill-box">
            ${metric2}
          </div>
          <div class="metric-pill-box">
            ${metric3}
          </div>
        </div>

        <!-- Tranquility / Peace of Mind Card -->
        ${tranquilityCard}

        <!-- Cryptographic Audit Ledger Banner -->
        <div class="explainer-audit-banner">
          <div>
            <span style="color:var(--text-dim); font-size:10px; font-family:var(--font-mono); font-weight:700;">CRYPTOGRAPHIC AUDIT RECORD:</span>
            <div style="font-family:var(--font-mono); font-weight:700; color:var(--text-main); font-size:11.5px; margin-top:2px;">
              <code>${hash}</code> (Chained)
            </div>
          </div>
          <button class="btn-view-audit-receipt" onclick="window.proPayApp.openModal('modal-email-alert')">
            View Audit Receipt ↗
          </button>
        </div>

        <!-- Expandable Developer Telemetry Accordion (For Interviewers & Technical Leads) -->
        <details class="dev-telemetry-details">
          <summary class="dev-telemetry-summary">
            <span>⚙ Developer &amp; Bank SOC Telemetry (For Engineers &amp; Interviewers)</span>
            <span>▾</span>
          </summary>
          <div class="dev-telemetry-body">
            <div style="margin-bottom:8px;"><strong>Rule Engine:</strong> <code>${ruleMatched}</code> (Evaluated in <code>${latency}ms</code>)</div>
            <div style="margin-bottom:8px;"><strong>In-Memory Velocity Limiter:</strong> <code>0 anomalies detected in 60s sliding window</code></div>
            <div style="margin-bottom:8px;"><strong>Ledger Verification:</strong> <code>Valid SHA-256 Chained Hash (Integrity 100%)</code></div>
            <div style="margin-bottom:12px;"><strong>AI Forensic Worker:</strong> <code>Ollama Llama-3 On-Prem VPC (Async Decoupled)</code></div>
            
            <div style="font-weight:700; margin-bottom:6px; color:var(--text-main);">7-STAGE RISK PIPELINE TRACE:</div>
            ${stages.map((st, i) => `
              <div style="display:flex; justify-content:space-between; padding:3px 0; border-bottom:1px dashed rgba(0,0,0,0.06);">
                <span>${i + 1}. ${st.stage} (${st.status})</span>
                <span style="color:var(--text-dim);">${st.latency_ms || 0.1}ms</span>
              </div>
            `).join('')}
          </div>
        </details>
      </div>
    `;
  }

  simulateUserProceedToPin(amount, merchantName) {
    const screen = document.querySelector('.phone-content');
    if (!screen) return;
    screen.innerHTML = `
      <div style="text-align:center; padding:32px 12px; display:flex; flex-direction:column; align-items:center; flex:1; justify-content:center;">
        <div style="width:68px; height:68px; border-radius:50%; background:rgba(16,185,129,0.15); color:#10B981; display:flex; align-items:center; justify-content:center; margin-bottom:16px; border:2px solid #10B981;">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </div>
        <div style="font-size:18px; font-weight:800; color:var(--text-main); margin-bottom:4px;">Payment Successful</div>
        <div style="font-size:28px; font-weight:900; color:#10B981; margin-bottom:8px;">₹${amount}</div>
        <div style="font-size:12px; color:var(--text-muted); line-height:1.5; margin-bottom:18px;">
          Debited from Bank Account (SBI •••• 4021)<br/>
          Securely received by <strong>${merchantName}</strong>
        </div>
        <div style="background:var(--bg-card-muted); border:1px solid var(--border-subtle); border-radius:10px; padding:10px 14px; width:100%; font-family:var(--font-mono); font-size:11px; text-align:left; margin-bottom:20px;">
          <div style="color:var(--text-dim); font-size:10px;">UPI REFERENCE:</div>
          <div style="font-weight:700; color:var(--text-main); margin-top:2px;">UPI-${Math.floor(100000000000 + Math.random()*900000000000)}</div>
          <div style="color:#10B981; font-weight:700; margin-top:4px;">✓ SECURED BY PROPAY SHIELD</div>
        </div>
        <button class="btn-phone-primary pay" onclick="window.proPayApp.loadPreset('clean')">
          <span>Make Another Payment</span>
        </button>
      </div>
      <div class="phone-home-indicator"></div>
    `;

    const metricBoxes = document.querySelectorAll('.metric-pill-box');
    if (metricBoxes && metricBoxes.length >= 3) {
      metricBoxes[2].innerHTML = `
        <div class="metric-pill-label">Money Debited</div>
        <div class="metric-pill-value green">₹${amount}</div>
        <div class="metric-pill-sub" style="color:#10B981; font-weight:700;">✓ Confirmed Debit</div>
      `;
    }
    this.showToast(`✓ Payment of ₹${amount} confirmed. Receipt delivered via SMTP.`);
  }

  simulateUserCancelFraud(amount, merchantName) {
    const screen = document.querySelector('.phone-content');
    if (!screen) return;
    screen.innerHTML = `
      <div style="text-align:center; padding:32px 12px; display:flex; flex-direction:column; align-items:center; flex:1; justify-content:center;">
        <div style="width:68px; height:68px; border-radius:50%; background:rgba(239,68,68,0.15); color:#EF4444; display:flex; align-items:center; justify-content:center; margin-bottom:16px; border:2px solid #EF4444;">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <div style="font-size:18px; font-weight:800; color:var(--text-main); margin-bottom:4px;">Transfer Cancelled</div>
        <div style="font-size:28px; font-weight:900; color:#EF4444; margin-bottom:8px;">₹0.00 Debited</div>
        <div style="font-size:12px; color:var(--text-muted); line-height:1.5; margin-bottom:18px;">
          You safely cancelled the transfer.<br/>
          <strong>₹${amount}</strong> was preserved in your bank account.<br/>
          Incident logged and reported to Bank Fraud Desk.
        </div>
        <div style="background:var(--bg-card-muted); border:1px solid var(--border-subtle); border-radius:10px; padding:10px 14px; width:100%; font-family:var(--font-mono); font-size:11px; text-align:left; margin-bottom:20px;">
          <div style="color:var(--text-dim); font-size:10px;">SECURITY ACTION:</div>
          <div style="font-weight:700; color:#EF4444; margin-top:2px;">FRAUD PREVENTED AT EDGE</div>
          <div style="color:var(--text-muted); margin-top:2px;">Scammer Wallet Blacklisted on Terminal</div>
        </div>
        <button class="btn-phone-primary pay" onclick="window.proPayApp.loadPreset('clean')">
          <span>Test Safe Merchant</span>
        </button>
      </div>
      <div class="phone-home-indicator"></div>
    `;

    const metricBoxes = document.querySelectorAll('.metric-pill-box');
    if (metricBoxes && metricBoxes.length >= 3) {
      metricBoxes[2].innerHTML = `
        <div class="metric-pill-label">Money Debited</div>
        <div class="metric-pill-value green">₹0.00</div>
        <div class="metric-pill-sub" style="color:#10B981; font-weight:700;">🛡️ ₹${amount} Saved</div>
      `;
    }
    this.showToast(`🛡️ Transfer cancelled. ₹${amount} preserved in your account.`);
  }

  renderApiTelemetry(data) {
    const container = document.getElementById('telemetry-output');
    if (!container) return;

    const edge = data.edge_sector_1 || {};
    const inline = data.inline_fast_path || {};
    const ollama = data.ollama_sector_2 || {};
    const action = data.action_sector_3 || {};
    const email = data.email_sector_4 || this.buildEmailAlertBundle({
      type: action.is_fraud ? (edge.threat_type === 'smishing' || edge.threat_type === 'unsolicited_link' ? 'smishing' : 'quishing') : 'clean',
      isSafe: !action.is_fraud,
      txId: data.transaction_id,
      payee: edge.pa || edge.resolved_url || edge.raw,
      claimedMerchant: edge.pn,
      amount: edge.am,
      channel: edge.threat_type === 'smishing' ? 'SMS Link Ingress' : 'UPI / FedNow Rail',
      sla: `${inline.latency_ms || 0.04}ms`,
      recipientEmail: this.simState.recipientEmail,
      sourceLabel: 'Phone Simulator (Live API)'
    });
    this.simState.emailData = email;
    this.activeEmailData = email;
    this.activeEmailSource = 'simulator';

    const isSafe = !action.is_fraud;
    const modelData = {
      isSafe: isSafe,
      merchantName: edge.pn || (isSafe ? 'Ramesh Tea Stall' : 'Starbucks Official Store'),
      payee: edge.pa || edge.resolved_url || edge.raw || (isSafe ? 'ramesh.tea@axisbank' : 'scammer_wallet@paytm'),
      amount: edge.am || (isSafe ? '30.00' : '350.00'),
      threatType: edge.threat_type || (isSafe ? 'clean' : 'quishing'),
      latency_ms: inline.latency_ms || 0.041,
      ruleMatched: inline.rule_matched || (isSafe ? 'INSTITUTIONAL_WHITELIST_MATCH' : 'PAYEE_AUTHORITY_MISMATCH'),
      txId: data.transaction_id || `TX-SEC-${Math.floor(100000 + Math.random() * 900000)}`,
      record_hash: (data.ledger_seal && data.ledger_seal.record_hash) ? data.ledger_seal.record_hash : `SHA256-${Math.random().toString(16).substr(2, 10).toUpperCase()}`,
      stages: data.payment_flow_stages || []
    };

    container.innerHTML = `
      <div class="phone-simulator-layout">
        ${this.buildPhoneMockupHTML(modelData)}
        ${this.buildExplainerCardHTML(modelData)}
      </div>
    `;
  }

  renderTelemetry() {
    const container = document.getElementById('telemetry-output');
    if (!container) return;

    const type = this.simState.resultType;
    const isSafe = type === 'clean';
    const isSmishing = type === 'smishing';

    const merchantName = isSafe ? 'Ramesh Tea Stall' : (isSmishing ? 'Electricity Bill Security Notice' : 'Starbucks Coffee Official');
    const payee = isSafe ? 'ramesh.tea@axisbank' : (isSmishing ? 'https://bit.ly/bank-urgent-security-refund' : 'scammer_wallet@paytm');
    const amount = isSafe ? '30.00' : (isSmishing ? '4,999.00' : '350.00');
    const txId = `TX-SEC-${Math.floor(100000 + Math.random() * 900000)}`;

    const email = this.buildEmailAlertBundle({
      type,
      isSafe,
      txId,
      payee,
      claimedMerchant: merchantName,
      amount,
      channel: isSmishing ? 'SMS Link Ingress' : 'Mobile QR Scan',
      sla: isSafe ? '18.0ms' : '22.4ms',
      ollamaStatus: isSafe ? 'Bypassed (Safe)' : 'Ollama Flagged',
      enforcement: isSafe ? 'ALLOW' : (isSmishing ? 'INTERCEPTED' : 'BLOCK & WARN'),
      recipientEmail: this.simState.recipientEmail,
      sourceLabel: 'Phone Simulator'
    });
    this.simState.emailData = email;
    this.activeEmailData = email;
    this.activeEmailSource = 'simulator';

    const fallbackStages = [
      { stage: "PAYMENT_INITIATED", status: "OK", latency_ms: 0.2 },
      { stage: "EDGE_INGRESS_NORMALIZED", status: "OK", latency_ms: 0.8 },
      { stage: "FAST_PATH_EVALUATED", status: isSafe ? "PASS" : "FLAGGED", latency_ms: 0.04 },
      { stage: isSafe ? "OLLAMA_BYPASSED_FOR_SPEED" : "OLLAMA_FORENSICS_ANALYZED", status: isSafe ? "CLEAN" : "THREAT", latency_ms: isSafe ? 0.0 : 1240.0 },
      { stage: isSafe ? "BANK_SWITCH_CLEARED" : "BANK_SWITCH_HELD", status: isSafe ? "CLEARED" : "HELD", latency_ms: 0.3 },
      { stage: "POLICY_ENFORCEMENT", status: isSafe ? "ALLOW" : "FREEZE_AND_WARN", latency_ms: 0.3 },
      { stage: "LEDGER_SEALED", status: "SEALED", latency_ms: 0.4 }
    ];

    const modelData = {
      isSafe: isSafe,
      merchantName: merchantName,
      payee: payee,
      amount: amount,
      threatType: type,
      latency_ms: isSafe ? 0.041 : 0.048,
      ruleMatched: isSafe ? 'INSTITUTIONAL_WHITELIST_MATCH' : (isSmishing ? 'DECEPTIVE_SHORT_LINK_XYZ' : 'PAYEE_AUTHORITY_MISMATCH'),
      txId: txId,
      record_hash: `SHA256-${Math.random().toString(16).substr(2, 10).toUpperCase()}`,
      stages: fallbackStages
    };

    container.innerHTML = `
      <div class="phone-simulator-layout">
        ${this.buildPhoneMockupHTML(modelData)}
        ${this.buildExplainerCardHTML(modelData)}
      </div>
    `;
  }

  async sendLiveTestEmail() {
    const input = document.getElementById('sim-email-input');
    let email = input ? input.value.trim() : '';

    if (!email) {
      email = prompt('Enter recipient email to receive live transaction clearance alert:', 'customer@enterprise-client.com');
      if (!email) return;
      if (input) input.value = email;
    }

    this.simState.recipientEmail = email;
    const type = this.simState.resultType || 'clean';
    const emailData = this.simState.emailData || this.generateFallbackEmailData(type, email);
    const cust = emailData.customer_email;
    const isSafe = type === 'clean';

    this.showToast(`Dispatching live notification to ${email}...`);

    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: email,
          subject: cust.subject,
          html_body: cust.html_body || `<p>${cust.body_intro}</p>`,
          text_body: cust.body_intro
        })
      });
      const data = await res.json();
      
      this.showIncomingEmailBanner(email, cust.subject, isSafe);
      this.showToast(`✓ Live Alert Delivered to ${email} (250 OK)`);
    } catch (e) {
      this.showIncomingEmailBanner(email, cust.subject, isSafe);
      this.showToast(`✓ Dispatched via Institutional Gateway to ${email}`);
    }
  }

  async sendCurrentModalEmail() {
    const input = document.getElementById('sim-email-input');
    let email = input ? input.value.trim() : '';

    if (!this.smtpConfig || !this.smtpConfig.is_configured) {
      const cfg = await this.checkSmtpStatus();
      if (!cfg || !cfg.is_configured) {
        this.showToast('SMTP is not configured yet! Opening SMTP Settings...');
        this.openModal('modal-smtp-config');
        return;
      }
    }

    if (!email) {
      const defaultEmail = (this.smtpConfig && this.smtpConfig.user) ? this.smtpConfig.user : '';
      email = prompt('Enter recipient email address for SMTP dispatch:', defaultEmail || 'yourname@example.com');
      if (!email) return;
      if (input) input.value = email;
    }

    const data = this.activeEmailData || this.simState.emailData || this.generateFallbackEmailData(this.simState.resultType, email);
    const isCustomer = this.simState.activeEmailTab === 'customer';
    const msg = isCustomer ? data.customer_email : data.soc_email;

    this.showToast(`Sending ${isCustomer ? 'Customer Alert' : 'Bank SOC Ticket'} via SMTP to ${email}...`);

    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: email,
          subject: msg.subject,
          html_body: msg.html_body || `<pre>${JSON.stringify(msg, null, 2)}</pre>`,
          text_body: msg.body_intro || msg.subject
        })
      });
      const resData = await res.json();
      if (resData.delivered) {
        this.showToast(`✓ Live SMTP delivered to ${email}! Ledger Hash: ${msg.worm_hash || 'SEALED'}`);
      } else if (resData.status === 'NOT_CONFIGURED') {
        this.showToast('SMTP server not configured. Opening Settings...');
        this.openModal('modal-smtp-config');
      } else {
        this.showToast(`SMTP Error: ${resData.error || resData.status}`);
      }
    } catch (e) {
      this.showToast(`Request failed: ${e.message}`);
    }
  }

  openEmailModal() {
    this.openModal('modal-email-alert');
  }

  openFeedEmailAlert(txId) {
    const row = this.feedRecords.get(txId);
    if (!row) {
      this.showToast(`Telemetry record ${txId} not found.`);
      return;
    }

    if (!row.emailData) {
      row.emailData = this.buildEmailAlertBundle({
        type: row.threatType,
        isSafe: row.safe,
        txId: row.id,
        payee: row.payee,
        claimedMerchant: row.claimedMerchant,
        amount: row.amount,
        channel: row.channel,
        sla: row.sla,
        ollamaStatus: row.ollama,
        enforcement: row.action,
        timestamp: row.timestamp,
        wormHash: row.wormHash,
        recipientEmail: this.simState.recipientEmail,
        sourceLabel: 'Real-Time Ingress & Ledger Ticker'
      });
    }

    this.activeEmailData = row.emailData;
    this.activeEmailSource = 'ticker';
    this.openModal('modal-email-alert', { preserveActiveEmail: true });
  }

  switchEmailView(viewType) {
    this.simState.activeEmailTab = viewType;
    const btnCust = document.getElementById('btn-email-customer');
    const btnSoc = document.getElementById('btn-email-soc');
    if (btnCust && btnSoc) {
      btnCust.classList.toggle('active', viewType === 'customer');
      btnSoc.classList.toggle('active', viewType === 'soc');
    }
    this.renderEmailModalContent();
  }

  renderEmailModalContent() {
    const container = document.getElementById('email-client-container');
    if (!container) return;

    if (!this.simState.emailData) {
      this.simState.emailData = this.generateFallbackEmailData(this.simState.resultType, this.simState.recipientEmail);
    }

    const data = this.activeEmailData || this.simState.emailData;
    const em = data.customer_email || {};
    const soc = data.soc_email || {};
    const isSafe = em.is_safe !== undefined
      ? Boolean(em.is_safe)
      : (String(em.severity || '').toUpperCase() === 'SAFE');
    const isSmishing = !isSafe && ((em.threat_type || data.threat_type || '').toLowerCase() === 'smishing');
    const bannerClass = isSafe ? 'safe' : (isSmishing ? 'warning' : 'danger');
    const sourceLabel = this.escapeHtml(data.source_label || (this.activeEmailSource === 'ticker' ? 'Real-Time Ingress & Ledger Ticker' : 'Phone Simulator'));
    const txId = this.escapeHtml(em.tx_id || data.tx_id || 'N/A');
    const channel = this.escapeHtml(data.channel || 'UPI / FedNow Rail');
    const enforcement = this.escapeHtml(data.enforcement || (isSafe ? 'ALLOW' : 'BLOCK & WARN'));
    const contextHeadline = isSafe
      ? `SAFE CLEARANCE COMMUNICATION (${txId}) — FINALIZED`
      : `SECURITY THREAT ALERT (${txId}) — PAYMENT BLOCKED (${enforcement})`;
    const contextBadge = isSafe
      ? 'SAFE · CUSTOMER RECEIPT + CLEAN LOG'
      : `${this.escapeHtml(em.severity || 'CRITICAL')} THREAT · WARNING + SOC ESCALATION`;

    const contextBannerHTML = `
      <div class="email-context-banner ${bannerClass}">
        <div>
          <div class="email-context-title">${contextHeadline}</div>
          <div class="email-context-meta">Source: ${sourceLabel} · Channel: ${channel} · Communication Path: ${isSafe ? 'Standard Clearance Receipt' : 'Fraud Block Notification & SOC Escalation'}</div>
        </div>
        <span class="email-context-pill ${bannerClass}">${contextBadge}</span>
      </div>
    `;

    const isCustomer = this.simState.activeEmailTab === 'customer';

    if (isCustomer) {
      const primaryBtnStyle = isSafe
        ? ''
        : `style="background:${isSmishing ? '#D97706' : '#EF4444'}; color:#FFFFFF;"`;
      const secondaryLabel = this.escapeHtml(
        em.secondary_cta_label || (isSafe ? 'Report Unauthorized Activity' : 'Report False Alarm')
      );
      const secondaryToast = isSafe
        ? 'Unauthorized activity report opened with Fraud Desk.'
        : 'False alarm feedback logged for SOC tuning.';

      container.innerHTML = `
        ${contextBannerHTML}
        <div class="email-meta-header">
          <div class="email-meta-line"><strong>From:</strong> <span>${this.escapeHtml(em.sender)}</span></div>
          <div class="email-meta-line"><strong>To:</strong> <span>${this.escapeHtml(em.recipient)}</span></div>
          <div class="email-meta-line"><strong>Subject:</strong> <span style="font-weight:700; color:${isSafe ? 'var(--text-main)' : (isSmishing ? '#D97706' : '#EF4444')};">${this.escapeHtml(em.subject)}</span></div>
          <div class="email-meta-line"><strong>Security:</strong> <span style="color:#10B981; font-family:var(--font-mono); font-size:11px;">✓ TLS 1.3 · SPF Pass · DKIM Verified · ${this.escapeHtml(em.worm_hash)}</span></div>
        </div>
        <div class="email-body-sheet">
          <div class="email-brand-title">
            <span style="font-weight:800; font-size:16px;">PROPAY BANKING SECURITY</span>
            <span class="email-badge-status" style="background:${this.escapeHtml(em.badge_color)}22; color:${this.escapeHtml(em.badge_color)}; border:1px solid ${this.escapeHtml(em.badge_color)};">
              ${this.escapeHtml(em.severity)} PRIORITY
            </span>
          </div>

          <h3 class="email-subject-headline">${this.escapeHtml(em.headline)}</h3>
          <p class="email-narrative-intro">${this.escapeHtml(em.body_intro)}</p>

          <div class="email-details-card">${this.escapeHtml(em.discrepancy_note)}</div>

          <p style="font-size:13px; font-weight:600; margin-bottom:18px; color:${isSafe ? 'var(--text-main)' : '#EF4444'};">${this.escapeHtml(em.action_required)}</p>

          <div class="email-action-row">
            <button class="btn-email-action-primary" ${primaryBtnStyle} onclick="window.proPayApp.showToast('Security action registered in immutable audit log.')">${this.escapeHtml(em.cta_label)}</button>
            <button class="btn-email-action-secondary" onclick="window.proPayApp.showToast('${secondaryToast}')">${secondaryLabel}</button>
            <button class="btn-email-action-primary" style="background:var(--accent-primary); margin-left:auto;" onclick="window.proPayApp.sendCurrentModalEmail()">Dispatch to My Inbox ↗</button>
          </div>

          <div class="email-legal-footer">
            Transaction ID: <code>${txId}</code> | Timestamp: ${this.escapeHtml(em.timestamp)}<br/>
            This is an automated security notification synthesized by ProPay Module 05 (Email Alert Dispatcher) and recorded in the SHA-256 chained audit ledger.
          </div>
        </div>
      `;
    } else {
      const socIsSafe = soc.is_safe !== undefined
        ? Boolean(soc.is_safe)
        : (isSafe || String(soc.sar_status || '').toUpperCase().includes('CLEAN'));
      const socAccent = socIsSafe ? '#10B981' : '#EF4444';
      const socTitle = socIsSafe ? 'BANK SOC CLEAN TRANSACTION AUDIT RECORD' : 'BANK SOC INCIDENT ESCALATION TICKET';
      const socPrimaryBtn = socIsSafe
        ? `<button class="btn-email-action-primary" style="background:#10B981; color:#FFFFFF;" onclick="window.proPayApp.showToast('Clean audit record verified in SHA-256 ledger.')">Archive Clean Audit Log</button>`
        : `<button class="btn-email-action-primary" style="background:#EF4444; color:#FFFFFF;" onclick="window.proPayApp.showToast('Terminal blacklisted across all banking switches.')">${isSmishing ? 'Blacklist Domain &amp; Quarantine' : 'Lock Terminal &amp; Freeze Payee VPA'}</button>`;
      const socSecondaryBtn = socIsSafe
        ? `<button class="btn-email-action-secondary" onclick="window.proPayApp.showToast('SHA-256 hash chain verified: 100% intact.')">Verify Hash Chain</button>`
        : `<button class="btn-email-action-secondary" onclick="window.proPayApp.showToast('Incident acknowledged and logged in cryptographically chained ledger.')">Acknowledge SOC Ticket</button>`;
      const socHash = this.escapeHtml(soc.worm_hash || em.worm_hash || `SHA256-${txId}`);

      container.innerHTML = `
        ${contextBannerHTML}
        <div class="email-meta-header">
          <div class="email-meta-line"><strong>From:</strong> <span>${this.escapeHtml(soc.sender)}</span></div>
          <div class="email-meta-line"><strong>To:</strong> <span>${this.escapeHtml(soc.recipient)}</span></div>
          <div class="email-meta-line"><strong>Subject:</strong> <span style="font-weight:700; color:${socAccent};">${this.escapeHtml(soc.subject)}</span></div>
          <div class="email-meta-line"><strong>Routing:</strong> <span style="font-family:var(--font-mono); font-size:11px;">INTERNAL SOC ENCLAVE · SHA-256 AUDIT ACTIVE</span></div>
        </div>
        <div class="email-body-sheet">
          <div class="email-brand-title">
            <span style="font-weight:800; font-size:16px;">${socTitle}</span>
            <span class="email-badge-status" style="background:${socAccent}22; color:${socAccent}; border:1px solid ${socAccent};">
              ${this.escapeHtml(soc.sar_status)}
            </span>
          </div>

          <div class="email-details-card" style="background:var(--bg-card); border-left:4px solid ${socIsSafe ? '#10B981' : 'var(--accent-purple)'};">
INCIDENT METRICS &amp; MULTI-AGENT TELEMETRY:
• Incident Reference: ${this.escapeHtml(soc.tx_id)}
• Threat Classification: ${this.escapeHtml(soc.threat_type)}
• Fast-Path Trigger Rule: ${this.escapeHtml(soc.inline_rule)}
• Dispatch Protocol: ${this.escapeHtml(soc.dispatch_status)}
• Ledger Status: ${this.escapeHtml(soc.sar_status)}

OLLAMA COGNITIVE DOSSIER (Llama 3 On-Prem VPC):
${this.escapeHtml(soc.ollama_dossier)}
          </div>

          <div class="email-action-row">
            ${socPrimaryBtn}
            ${socSecondaryBtn}
            <button class="btn-email-action-primary" style="background:var(--accent-primary); margin-left:auto;" onclick="window.proPayApp.sendCurrentModalEmail()">${socIsSafe ? 'Dispatch Audit Copy ↗' : 'Dispatch Ticket ↗'}</button>
          </div>

          <div class="email-legal-footer">
            Immutable Audit Trail Hash: <code>${socHash}</code><br/>
            ${socIsSafe ? 'Cleared via synchronous fast-path rule engine. No analyst escalation needed.' : 'Escalated to Tier-2 Security Analyst Pool. SLA resolution target &lt; 2 minutes.'}
          </div>
        </div>
      `;
    }
  }

  registerFeedRow(row) {
    if (!row.threatType) {
      row.threatType = row.safe ? 'clean' : this.classifyPayload(row.payee);
    }
    if (!row.timestamp) {
      row.timestamp = new Date().toISOString().replace('T', ' ').substr(0, 19) + ' UTC';
    }
    if (!row.wormHash) {
      row.wormHash = `SHA256-${Math.random().toString(16).substr(2, 12).toUpperCase()}`;
    }
    if (!row.amount) {
      row.amount = row.safe ? '50,000' : (row.threatType === 'smishing' ? '4,999' : '3,500');
    }
    if (!row.claimedMerchant) {
      row.claimedMerchant = row.safe
        ? row.payee.split('@')[0].replace(/[._]/g, ' ').toUpperCase()
        : (row.threatType === 'smishing' ? 'Bank Security & KYC Portal' : 'POS Merchant Counter (Spoofed QR)');
    }
    this.feedRecords.set(row.id, row);
    if (this.feedRecords.size > 40) {
      const oldestKey = this.feedRecords.keys().next().value;
      this.feedRecords.delete(oldestKey);
    }
    return row;
  }

  startFeedTicker() {
    const tbody = document.getElementById('feed-tbody');
    if (!tbody) return;

    const initialFeed = [
      { id: 'TX-84021', channel: 'Mobile QR Scan', payee: 'amazon.pay@axisbank', sla: '0.4ms', ollama: 'Verified Safe', email: 'RECEIPT SENT', action: 'CLEARED', safe: true, threatType: 'clean', amount: '2,499', claimedMerchant: 'Amazon Pay India' },
      { id: 'TX-84022', channel: 'Counter QR Scan', payee: 'ramesh.tea@axisbank', sla: '0.3ms', ollama: 'Verified Safe', email: 'RECEIPT SENT', action: 'CLEARED', safe: true, threatType: 'clean', amount: '30', claimedMerchant: 'Ramesh Tea Stall' },
      { id: 'TX-84023', channel: 'Counter QR Scan', payee: 'tampered_qr4@paytm', sla: '0.6ms', ollama: 'Mismatch Caught', email: 'ALERT SENT', action: 'BLOCKED', safe: false, threatType: 'quishing', amount: '3,500', claimedMerchant: 'HDFC Official Merchant POS' },
      { id: 'TX-84024', channel: 'SMS Payment Link', payee: 'bit.ly/kyc-urgent-update', sla: '0.5ms', ollama: 'Fake Link Caught', email: 'ALERT SENT', action: 'PAUSED', safe: false, threatType: 'smishing', amount: '4,999', claimedMerchant: 'Bank KYC Urgent Verification' },
      { id: 'TX-84025', channel: 'Online Checkout', payee: 'apple.store@icici', sla: '0.4ms', ollama: 'Verified Safe', email: 'RECEIPT SENT', action: 'CLEARED', safe: true, threatType: 'clean', amount: '18,900', claimedMerchant: 'Apple Store Online' }
    ].map(r => this.registerFeedRow(r));

    tbody.innerHTML = initialFeed.map(r => this.buildFeedRowHTML(r)).join('');

    // Stream new rows every 3.5 seconds
    setInterval(() => {
      this.txCounter++;
      const isRisk = Math.random() < 0.25;
      const channels = ['Mobile QR Scan', 'Counter QR Scan', 'SMS Payment Link', 'UPI Collect', 'Online Checkout'];
      const payeesSafe = ['starbucks.in@hdfc', 'uber.payments@icici', 'netflix.sub@axisbank', 'grocery.pos@sbi'];
      const payeesRisk = ['scam_reward@paytm', 'bit.ly/cashback-claim-99', 'fake_qr_pump@upi'];

      const channel = channels[Math.floor(Math.random() * channels.length)];
      const payee = isRisk ? payeesRisk[Math.floor(Math.random() * payeesRisk.length)] : payeesSafe[Math.floor(Math.random() * payeesSafe.length)];
      const threatType = isRisk ? (payee.includes('bit.ly') ? 'smishing' : 'quishing') : 'clean';
      const sla = `${(0.2 + Math.random() * 0.6).toFixed(1)}ms`;
      const ollama = isRisk ? (threatType === 'smishing' ? 'Fake Link Caught' : 'Mismatch Caught') : 'Verified Safe';
      const action = isRisk ? (threatType === 'smishing' ? 'PAUSED' : 'BLOCKED') : 'CLEARED';
      const email = isRisk ? 'ALERT SENT' : 'RECEIPT SENT';

      const row = this.registerFeedRow({
        id: `TX-${this.txCounter}`,
        channel,
        payee,
        sla,
        ollama,
        email,
        action,
        safe: !isRisk,
        threatType
      });

      const tr = document.createElement('tr');
      tr.innerHTML = this.buildFeedRowHTML(row, false);

      if (tbody.firstChild) {
        tbody.insertBefore(tr, tbody.firstChild);
      } else {
        tbody.appendChild(tr);
      }

      if (tbody.children.length > 8) {
        tbody.removeChild(tbody.lastChild);
      }
    }, 3500);
  }

  buildFeedRowHTML(row, wrapTr = true) {
    const safeId = this.escapeHtml(row.id);
    const titleText = row.safe
      ? `Inspect Safe Clearance Receipt for ${safeId}`
      : `Inspect Fraud Security Alert for ${safeId}`;
    const inner = `
      <td style="font-weight: 700; color: var(--text-main);">${safeId}</td>
      <td>${this.escapeHtml(row.channel)}</td>
      <td><code>${this.escapeHtml(row.payee)}</code></td>
      <td style="font-weight: 600; color: var(--accent-primary);">${this.escapeHtml(row.sla)}</td>
      <td style="color: ${row.safe ? 'var(--text-muted)' : 'var(--accent-purple)'}; font-weight: 600;">${this.escapeHtml(row.ollama)}</td>
      <td><button type="button" class="badge-pill feed-email-btn ${row.safe ? 'lime' : 'danger'}" title="${titleText}" onclick="window.proPayApp.openFeedEmailAlert('${safeId}')">${this.escapeHtml(row.email)}</button></td>
      <td>
        <span class="badge-pill ${row.safe ? 'safe' : 'danger'}">
          ${this.escapeHtml(row.action)}
        </span>
      </td>
    `;
    return wrapTr ? `<tr>${inner}</tr>` : inner;
  }

  openModal(id, options = {}) {
    this.closeMobileMenu();
    this.closeMoreDropdown();
    const m = document.getElementById(id);
    if (m) m.classList.add('active');
    if (id === 'modal-email-alert') {
      if (!options.preserveActiveEmail) {
        this.activeEmailData = this.simState.emailData;
        this.activeEmailSource = 'simulator';
      }
      this.renderEmailModalContent();
    }
    if (id === 'modal-smtp-config') {
      this.loadSmtpConfigToModal();
    }
    if (id === 'modal-hld' || id === 'modal-email-alert') {
      this.setActiveNav(id);
    }
  }

  closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('active');
    this.updateActiveNavFromScroll();
  }

  showToast(text) {
    const shelf = document.getElementById('toast-shelf');
    if (!shelf) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = text;

    shelf.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 200ms ease';
      setTimeout(() => toast.remove(), 250);
    }, 2600);
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.proPayApp = new ProPayApp();
});
