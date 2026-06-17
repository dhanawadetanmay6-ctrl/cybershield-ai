// ============================================
// CYBERSHIELD AI — SIMPLIFIED 3-MODULE APP
// Dashboard + Threat Analyzer + URL Scanner
// ============================================

const API_BASE = window.location.origin + '/api/v1';

// ============================================
// APP INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

async function initializeApp() {
  initScrollAnimations();
  initMouseParallax();
  initLandingPage();
  initSidebar();
  initNavigation();
  initAnalyzer();
  initURLScanner();
  initCharts();
  initQuickActions();

  // Load landing page stats with animated counters
  await loadLandingStats();
}

// ============================================
// SCROLL ANIMATIONS (Intersection Observer)
// ============================================

let scrollObserver = null;

function initScrollAnimations() {
  // Disconnect existing observer if any
  if (scrollObserver) {
    scrollObserver.disconnect();
  }

  scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('animated');
          }, parseInt(delay));
          scrollObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  document.querySelectorAll('[data-animate]').forEach((el) => {
    // Reset animation state for re-observation
    el.classList.remove('animated');
    scrollObserver.observe(el);
  });
}

// Re-trigger animations for a specific container (used on page switch)
function refreshAnimations(container) {
  if (!scrollObserver) return;
  const elements = container.querySelectorAll('[data-animate]');
  elements.forEach((el) => {
    el.classList.remove('animated');
    scrollObserver.observe(el);
  });
}

// ============================================
// MOUSE PARALLAX EFFECT
// ============================================

function initMouseParallax() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const heroContent = hero.querySelector('[data-parallax="hero"]');
  const heroPreview = hero.querySelector('[data-parallax="preview"]');

  let ticking = false;

  document.addEventListener('mousemove', (e) => {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      if (heroContent) {
        heroContent.style.transform = `translate(${x * -8}px, ${y * -6}px)`;
      }
      if (heroPreview) {
        heroPreview.style.transform = `translate(${x * 12}px, ${y * 10}px)`;
      }

      ticking = false;
    });
  });
}

// ============================================
// ANIMATED COUNTER
// ============================================

function animateCounter(element, target, duration = 1200, suffix = '') {
  if (!element) return;

  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * easeOut);

    element.textContent = current.toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ============================================
// LANDING PAGE
// ============================================

function initLandingPage() {
  const enterBtn = document.getElementById('enterDashboardBtn');
  const navEnterBtn = document.getElementById('navEnterBtn');
  const landingPage = document.getElementById('landingPage');
  const dashboardApp = document.getElementById('dashboardApp');
  const heroAnalyze = document.querySelector('.hero-btn[data-action="analyze"]');
  const heroScan = document.querySelector('.hero-btn[data-action="scan"]');

  function enterDashboard(targetPage) {
    if (landingPage) {
      landingPage.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      landingPage.style.opacity = '0';
      landingPage.style.transform = 'translateY(-20px)';
      setTimeout(() => {
        landingPage.style.display = 'none';
      }, 500);
    }

    if (dashboardApp) {
      dashboardApp.style.display = 'flex';
      setTimeout(() => {
        dashboardApp.classList.add('active');
      }, 50);
    }

    loadDashboardData();

    if (targetPage) {
      const navLink = document.querySelector(`.nav-link[data-page="${targetPage}"]`);
      if (navLink) navLink.click();
    }
  }

  if (enterBtn) enterBtn.addEventListener('click', () => enterDashboard('dashboard'));
  if (navEnterBtn) navEnterBtn.addEventListener('click', () => enterDashboard('dashboard'));
  if (heroAnalyze) heroAnalyze.addEventListener('click', () => enterDashboard('analyzer'));
  if (heroScan) heroScan.addEventListener('click', () => enterDashboard('url-scanner'));
}

async function loadLandingStats() {
  try {
    const response = await fetch(`${API_BASE}/dashboard`);
    const result = await response.json();

    if (result.status === 'success' && result.data) {
      const stats = result.data.stats || {};

      const totalEl = document.getElementById('landingTotalScans');
      const threatsEl = document.getElementById('landingThreats');
      const safeEl = document.getElementById('landingSafe');
      const scoreEl = document.getElementById('landingSecurityScore');

      // Animate counters
      animateCounter(totalEl, stats.totalScans || 0, 1500);
      animateCounter(threatsEl, stats.threatsDetected || 0, 1500);
      animateCounter(safeEl, stats.safeMessages || 0, 1500);

      const threatRate = stats.threatRate || 0;
      const securityScore = stats.totalScans > 0 ? Math.max(0, 100 - threatRate) : 100;
      animateCounter(scoreEl, Math.round(securityScore), 1500, '%');
    }
  } catch (error) {
    console.error('Failed to load landing stats:', error);
  }
}

// ============================================
// SIDEBAR
// ============================================

function initSidebar() {
  const backBtn = document.getElementById('sidebarBack');
  const landingPage = document.getElementById('landingPage');
  const dashboardApp = document.getElementById('dashboardApp');

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (dashboardApp) {
        dashboardApp.classList.remove('active');
        setTimeout(() => {
          dashboardApp.style.display = 'none';
        }, 500);
      }

      if (landingPage) {
        landingPage.style.display = 'flex';
        setTimeout(() => {
          landingPage.style.opacity = '1';
          landingPage.style.transform = 'translateY(0)';
        }, 50);
        loadLandingStats();
      }
    });
  }
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const pages = document.querySelectorAll('.page');
  const pageTitle = document.getElementById('pageTitle');
  const pageSubtitle = document.getElementById('pageSubtitle');

  const pageInfo = {
    dashboard: { title: 'Dashboard', subtitle: 'Real-time threat intelligence' },
    analyzer: { title: 'Threat Analyzer', subtitle: 'AI-powered message analysis' },
    'url-scanner': { title: 'URL Scanner', subtitle: 'Malicious URL detection' },
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();

      const pageName = link.dataset.page;
      if (!pageName) return;

      // Update active nav
      document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
      link.closest('.nav-item').classList.add('active');

      // Show page with transition
      pages.forEach((page) => page.classList.remove('active'));
      const targetPage = document.getElementById(`${pageName}-page`);
      if (targetPage) {
        targetPage.style.opacity = '0';
        targetPage.style.transform = 'translateY(12px)';
        targetPage.classList.add('active');

        requestAnimationFrame(() => {
          targetPage.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          targetPage.style.opacity = '1';
          targetPage.style.transform = 'translateY(0)';
        });
      }

      // Update header
      const info = pageInfo[pageName] || { title: 'CyberShield AI', subtitle: '' };
      if (pageTitle) pageTitle.textContent = info.title;
      if (pageSubtitle) pageSubtitle.textContent = info.subtitle;

      // Special page loads
      if (pageName === 'dashboard') loadDashboardData();

      // Refresh animations for the newly visible page
      const targetPageEl = document.getElementById(`${pageName}-page`);
      if (targetPageEl) {
        refreshAnimations(targetPageEl);
      }

      // Mobile: close sidebar
      if (window.innerWidth <= 768) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.remove('open');
      }
    });
  });

  // Handle internal links
  document.querySelectorAll('a[data-page]').forEach((link) => {
    if (!link.classList.contains('nav-link')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const pageName = link.dataset.page;
        const navLink = document.querySelector(`.nav-link[data-page="${pageName}"]`);
        if (navLink) navLink.click();
      });
    }
  });
}

// ============================================
// QUICK ACTIONS
// ============================================

function initQuickActions() {
  document.querySelectorAll('.quick-action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pageName = btn.dataset.page;
      if (pageName) {
        const navLink = document.querySelector(`.nav-link[data-page="${pageName}"]`);
        if (navLink) navLink.click();
      }
    });
  });
}

// ============================================
// DASHBOARD DATA
// ============================================

async function loadDashboardData() {
  try {
    const response = await fetch(`${API_BASE}/dashboard`);
    const result = await response.json();

    if (result.status === 'success' && result.data) {
      const data = result.data;

      // Update stat cards with animation
      const totalEl = document.getElementById('totalScans');
      const threatsEl = document.getElementById('threatsDetected');
      const safeEl = document.getElementById('safeMessages');
      const healthEl = document.getElementById('securityHealthScore');
      const healthLabelEl = document.getElementById('securityHealthLabel');
      const healthTrendEl = document.getElementById('securityHealthTrend');

      animateCounter(totalEl, data.stats.totalScans || 0, 800);
      animateCounter(threatsEl, data.stats.threatsDetected || 0, 800);
      animateCounter(safeEl, data.stats.safeMessages || 0, 800);

      // Security Health Score
      const threatRate = data.stats.threatRate || 0;
      const healthScore = data.stats.totalScans > 0 ? Math.max(0, 100 - threatRate) : 100;
      const healthInfo = getHealthInfo(healthScore);

      animateCounter(healthEl, Math.round(healthScore), 800);
      if (healthLabelEl) healthLabelEl.textContent = healthInfo.label;
      if (healthTrendEl) {
        healthTrendEl.className = `stat-trend ${healthInfo.trendClass}`;
        healthTrendEl.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${healthInfo.trendSvg}
          </svg>
          <span>${healthInfo.status}</span>
        `;
      }

      // Update header badge
      const badge = document.getElementById('headerBadge');
      if (badge) badge.textContent = data.stats.threatsDetected || 0;

      // Update charts
      updateThreatDistributionChart(data.distribution);
      updateScanActivityChart(data.activity);

      // Update recent analysis panel
      updateRecentAnalysis(data.recentScans);

      // Update high risk alerts
      updateHighRiskAlerts(data.recentScans);

      // Update latest scan
      updateLatestScan(data.recentScans);
    }
  } catch (error) {
    console.error('Failed to load dashboard data:', error);
  }
}

// ============================================
// SECURITY HEALTH SCORE
// ============================================

function getHealthInfo(score) {
  if (score >= 95) {
    return {
      label: 'Security Health',
      status: 'Excellent',
      trendClass: '',
      trendSvg: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>'
    };
  }
  if (score >= 80) {
    return {
      label: 'Security Health',
      status: 'Good',
      trendClass: '',
      trendSvg: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>'
    };
  }
  if (score >= 60) {
    return {
      label: 'Security Health',
      status: 'Warning',
      trendClass: 'trend-down',
      trendSvg: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>'
    };
  }
  return {
    label: 'Security Health',
    status: 'Critical',
    trendClass: 'trend-down',
    trendSvg: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>'
  };
}

// ============================================
// RECENT ANALYSIS PANEL
// ============================================

function updateRecentAnalysis(scans) {
  const tbody = document.getElementById('recentThreatsBody');
  if (!tbody) return;

  if (!scans || scans.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No analysis yet</td></tr>';
    return;
  }

  const recent = scans.slice(-5).reverse();

  tbody.innerHTML = recent.map((scan) => {
    const time = new Date(scan.timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const severity = getSeverityClass(scan.riskScore || 0);
    const severityLabel = getSeverityLabel(scan.riskScore || 0);
    const threatType = scan.threatType || 'Safe';
    const riskScore = scan.riskScore ?? 0;

    return `
      <tr>
        <td>${time}</td>
        <td>${threatType}</td>
        <td>${riskScore}</td>
        <td><span class="severity-badge ${severity}">${severityLabel}</span></td>
      </tr>
    `;
  }).join('');
}

// ============================================
// HIGH RISK ALERTS PANEL
// ============================================

function updateHighRiskAlerts(scans) {
  const container = document.getElementById('highRiskAlerts');
  const badge = document.getElementById('highRiskBadge');
  if (!container) return;

  if (!scans || scans.length === 0) {
    container.innerHTML = '<div class="empty-state">No high-risk alerts</div>';
    if (badge) badge.textContent = '0';
    return;
  }

  const highRisk = scans.filter((s) => (s.riskScore || 0) >= 60).slice(-5).reverse();

  if (badge) badge.textContent = highRisk.length;

  if (highRisk.length === 0) {
    container.innerHTML = '<div class="empty-state">No high-risk alerts</div>';
    return;
  }

  container.innerHTML = highRisk.map((scan) => {
    const threatType = scan.threatType || 'Unknown';
    const scanType = scan.type || 'scan';
    const date = new Date(scan.timestamp).toLocaleDateString();
    const score = scan.riskScore || 0;

    return `
    <div class="alert-item">
      <div class="alert-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <div class="alert-info">
        <div class="alert-name">${threatType}</div>
        <div class="alert-meta">${scanType} · ${date}</div>
      </div>
      <div class="alert-score">${score}</div>
    </div>
  `;
  }).join('');
}

// ============================================
// LATEST SCAN CARD
// ============================================

function updateLatestScan(scans) {
  const card = document.getElementById('latestScanCard');
  if (!card || !scans || scans.length === 0) {
    if (card) card.style.display = 'none';
    return;
  }

  const latest = scans[scans.length - 1];

  card.style.display = 'block';
  card.style.opacity = '0';
  card.style.transform = 'translateY(10px)';

  requestAnimationFrame(() => {
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  });

  const timeEl = document.getElementById('latestScanTime');
  const badgeEl = document.getElementById('latestThreatBadge');
  const scoreEl = document.getElementById('latestRiskScore');
  const severityEl = document.getElementById('latestSeverity');
  const typeEl = document.getElementById('latestThreatType');
  const explanationEl = document.getElementById('latestExplanation');

  if (timeEl) {
    timeEl.textContent = new Date(latest.timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  if (badgeEl) {
    const threatType = (latest.threatType || 'safe').toLowerCase().replace(/\s+/g, '-');
    badgeEl.className = `threat-badge ${threatType}`;
    badgeEl.textContent = latest.threatType || 'Safe';
  }

  if (scoreEl) {
    const targetScore = latest.riskScore ?? 0;
    animateCounter(scoreEl, targetScore, 800);
  }

  if (severityEl) {
    severityEl.textContent = getSeverityLabel(latest.riskScore || 0);
  }

  if (typeEl) typeEl.textContent = latest.threatType || 'None';

  if (explanationEl) {
    explanationEl.textContent = latest.explanation || 'No detailed analysis available.';
  }
}

// ============================================
// CHARTS
// ============================================

let threatDistChart = null;
let scanActivityChart = null;

function initCharts() {
  if (typeof Chart !== 'undefined') {
    Chart.defaults.color = '#a1a1aa';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.05)';
    Chart.defaults.font.family = "'JetBrains Mono', monospace";
  }
}

function updateThreatDistributionChart(distribution) {
  const ctx = document.getElementById('threatDistributionChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (!distribution || distribution.length === 0) {
    distribution = [{ name: 'No Data', value: 1 }];
  }

  const labels = distribution.map((d) => d.name || d.type);
  const dataCounts = distribution.map((d) => d.value || d.count);

  const colorMap = {
    Phishing: '#ef4444',
    Scam: '#f97316',
    'Social Engineering': '#a855f7',
    Suspicious: '#00d4ff',
    Safe: '#22c55e',
    Unknown: '#71717a',
    'No Data': '#71717a',
  };

  const colors = labels.map((l) => colorMap[l] || '#00d4ff');

  if (threatDistChart) threatDistChart.destroy();

  threatDistChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: dataCounts,
          backgroundColor: colors,
          borderColor: 'rgba(10, 10, 15, 0.8)',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 12,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { size: 11 },
            color: '#a1a1aa',
          },
        },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 15, 0.95)',
          titleColor: '#fafafa',
          bodyColor: '#a1a1aa',
          borderColor: 'rgba(0, 212, 255, 0.2)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 6,
        },
      },
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 1000,
        easing: 'easeOutQuart',
      },
    },
  });
}

function updateScanActivityChart(activity) {
  const ctx = document.getElementById('scanActivityChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (!activity || activity.length === 0) {
    activity = [
      { date: 'Mon', scans: 0 },
      { date: 'Tue', scans: 0 },
      { date: 'Wed', scans: 0 },
      { date: 'Thu', scans: 0 },
      { date: 'Fri', scans: 0 },
      { date: 'Sat', scans: 0 },
      { date: 'Sun', scans: 0 },
    ];
  }

  const labels = activity.map((a) => a.date);
  const data = activity.map((a) => a.scans);

  if (scanActivityChart) scanActivityChart.destroy();

  scanActivityChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Scans',
          data,
          borderColor: '#00d4ff',
          backgroundColor: 'rgba(0, 212, 255, 0.08)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#00d4ff',
          pointBorderColor: '#0a0a0f',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 15, 0.95)',
          titleColor: '#fafafa',
          bodyColor: '#a1a1aa',
          borderColor: 'rgba(0, 212, 255, 0.2)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 6,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#71717a', font: { size: 11 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255, 255, 255, 0.03)' },
          ticks: { color: '#71717a', font: { size: 11 }, stepSize: 1 },
        },
      },
      animation: {
        duration: 1000,
        easing: 'easeOutQuart',
      },
    },
  });
}

// ============================================
// THREAT ANALYZER
// ============================================

function initAnalyzer() {
  const form = document.getElementById('analyzerForm');
  const typeBtns = document.querySelectorAll('.type-btn');
  const resultCard = document.getElementById('analyzerResult');

  if (!form) return;

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      typeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const content = document.getElementById('messageContent').value.trim();
    const sender = document.getElementById('messageSender').value.trim();
    const type = document.querySelector('.type-btn.active')?.dataset.type || 'sms';
    const btn = document.getElementById('analyzeBtn');
    const btnText = btn.querySelector('.analyze-btn-text');
    const btnLoading = btn.querySelector('.analyze-btn-loading');

    if (!content) {
      alert('Please enter message content');
      return;
    }

    btn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';

    try {
      const response = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, content, sender: sender || undefined }),
      });

      const result = await response.json();

      if (result.status === 'success') {
        displayAnalyzerResult(result.data);
        if (resultCard) {
          resultCard.style.display = 'block';
          resultCard.style.opacity = '0';
          resultCard.style.transform = 'translateY(10px)';
          requestAnimationFrame(() => {
            resultCard.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            resultCard.style.opacity = '1';
            resultCard.style.transform = 'translateY(0)';
          });
        }
        await loadDashboardData();
      } else {
        alert(result.message || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Failed to analyze message. Please try again.');
    } finally {
      btn.disabled = false;
      btnText.style.display = 'block';
      btnLoading.style.display = 'none';
    }
  });
}

function displayAnalyzerResult(data) {
  const result = data.result || {};
  const timestamp = new Date(data.timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const tsEl = document.getElementById('resultTimestamp');
  if (tsEl) tsEl.textContent = timestamp;

  const score = result.riskScore ?? 0;
  const ringProgress = document.getElementById('riskRingProgress');
  if (ringProgress) {
    const circumference = 2 * Math.PI * 54;
    // Start from empty (full offset) and animate to target
    ringProgress.style.strokeDashoffset = circumference;
    
    let color = '#22c55e';
    if (score >= 80) color = '#ef4444';
    else if (score >= 60) color = '#f97316';
    else if (score >= 40) color = '#a855f7';
    else if (score >= 20) color = '#00d4ff';
    ringProgress.style.stroke = color;
    
    // Animate ring after a brief delay to let card entrance animation start
    setTimeout(() => {
      const offset = circumference - (score / 100) * circumference;
      ringProgress.style.strokeDashoffset = offset;
    }, 300);
  }

  const scoreEl = document.getElementById('riskScoreValue');
  if (scoreEl) {
    animateCounter(scoreEl, score, 800);
  }

  const badgeEl = document.getElementById('riskBadge');
  if (badgeEl) {
    badgeEl.className = `risk-badge ${getSeverityClass(score)}`;
    badgeEl.textContent = result.threatType || 'Safe';
    badgeEl.style.background = getBadgeBackground(score);
    badgeEl.style.color = getBadgeColor(score);
    badgeEl.style.border = `1px solid ${getBadgeBorder(score)}`;
  }

  const severityEl = document.getElementById('riskSeverity');
  if (severityEl) severityEl.textContent = getSeverityLabel(score);

  const assessmentEl = document.getElementById('threatAssessment');
  if (assessmentEl) assessmentEl.textContent = result.explanation || 'No threats detected.';

  const indicatorsEl = document.getElementById('indicatorsList');
  if (indicatorsEl) {
    const indicators = result.indicators || [];
    if (indicators.length > 0) {
      indicatorsEl.innerHTML = indicators.map((ind) => `
        <div class="indicator-item">${ind}</div>
      `).join('');
    } else {
      indicatorsEl.innerHTML = '<div class="indicator-item">No indicators detected</div>';
    }
  }

  const recsEl = document.getElementById('recommendationsList');
  if (recsEl) {
    const recs = result.recommendations || [];
    if (recs.length > 0) {
      recsEl.innerHTML = recs.map((rec) => `
        <div class="recommendation-item">${rec}</div>
      `).join('');
    } else {
      recsEl.innerHTML = '<div class="recommendation-item">No specific recommendations</div>';
    }
  }
}

// ============================================
// URL SCANNER
// ============================================

function initURLScanner() {
  const form = document.getElementById('urlForm');
  const resultCard = document.getElementById('urlResult');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const url = document.getElementById('urlInput').value.trim();
    const btn = document.getElementById('urlScanBtn');
    const btnText = btn.querySelector('.analyze-btn-text');
    const btnLoading = btn.querySelector('.analyze-btn-loading');

    if (!url) {
      alert('Please enter a URL');
      return;
    }

    btn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';

    try {
      const response = await fetch(`${API_BASE}/url/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const result = await response.json();

      if (result.status === 'success') {
        displayURLResult(result.data);
        if (resultCard) {
          resultCard.style.display = 'block';
          resultCard.style.opacity = '0';
          resultCard.style.transform = 'translateY(10px)';
          requestAnimationFrame(() => {
            resultCard.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            resultCard.style.opacity = '1';
            resultCard.style.transform = 'translateY(0)';
          });
        }
        await loadDashboardData();
      } else {
        alert(result.message || 'URL scan failed');
      }
    } catch (error) {
      console.error('URL scan error:', error);
      alert('Failed to scan URL. Please try again.');
    } finally {
      btn.disabled = false;
      btnText.style.display = 'block';
      btnLoading.style.display = 'none';
    }
  });
}

function displayURLResult(data) {
  const result = data.result || {};
  const timestamp = new Date(data.timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const tsEl = document.getElementById('urlResultTimestamp');
  if (tsEl) tsEl.textContent = timestamp;

  const score = result.riskScore ?? 0;

  const ringProgress = document.getElementById('urlRiskRingProgress');
  if (ringProgress) {
    const circumference = 2 * Math.PI * 54;
    // Start from empty (full offset) and animate to target
    ringProgress.style.strokeDashoffset = circumference;

    let color = '#22c55e';
    if (score >= 80) color = '#ef4444';
    else if (score >= 60) color = '#f97316';
    else if (score >= 40) color = '#a855f7';
    else if (score >= 20) color = '#00d4ff';
    ringProgress.style.stroke = color;

    // Animate ring after a brief delay to let card entrance animation start
    setTimeout(() => {
      const offset = circumference - (score / 100) * circumference;
      ringProgress.style.strokeDashoffset = offset;
    }, 300);
  }

  const scoreEl = document.getElementById('urlRiskScoreValue');
  if (scoreEl) {
    animateCounter(scoreEl, score, 800);
  }

  const badgeEl = document.getElementById('urlRiskBadge');
  if (badgeEl) {
    badgeEl.className = `risk-badge ${getSeverityClass(score)}`;
    badgeEl.textContent = result.threatType || 'Safe';
    badgeEl.style.background = getBadgeBackground(score);
    badgeEl.style.color = getBadgeColor(score);
    badgeEl.style.border = `1px solid ${getBadgeBorder(score)}`;
  }

  const severityEl = document.getElementById('urlRiskSeverity');
  if (severityEl) severityEl.textContent = getSeverityLabel(score);

  const infoGrid = document.getElementById('urlInfoGrid');
  if (infoGrid) {
    const info = result.urlInfo || {};
    infoGrid.innerHTML = `
      <div class="url-info-item">
        <span class="url-info-label">Domain</span>
        <span class="url-info-value">${info.domain || 'N/A'}</span>
      </div>
      <div class="url-info-item">
        <span class="url-info-label">TLD</span>
        <span class="url-info-value">${info.tld || 'N/A'}</span>
      </div>
      <div class="url-info-item">
        <span class="url-info-label">Subdomains</span>
        <span class="url-info-value">${info.subdomainCount || 0}</span>
      </div>
      <div class="url-info-item">
        <span class="url-info-label">Protocol</span>
        <span class="url-info-value">${info.protocol || 'N/A'}</span>
      </div>
    `;
  }

  const indicatorsEl = document.getElementById('urlIndicatorsList');
  if (indicatorsEl) {
    const indicators = result.indicators || [];
    if (indicators.length > 0) {
      indicatorsEl.innerHTML = indicators.map((ind) => `
        <div class="indicator-item">${ind}</div>
      `).join('');
    } else {
      indicatorsEl.innerHTML = '<div class="indicator-item">No threats detected</div>';
    }
  }

  const recsEl = document.getElementById('urlRecommendationsList');
  if (recsEl) {
    const recs = result.recommendations || [];
    if (recs.length > 0) {
      recsEl.innerHTML = recs.map((rec) => `
        <div class="recommendation-item">${rec}</div>
      `).join('');
    } else {
      recsEl.innerHTML = '<div class="recommendation-item">URL appears safe</div>';
    }
  }
}

// ============================================
// UTILITIES
// ============================================

function getSeverityClass(score) {
  if (score >= 80) return 'severity-critical';
  if (score >= 60) return 'severity-high';
  if (score >= 40) return 'severity-medium';
  return 'severity-low';
}

function getSeverityLabel(score) {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

function getBadgeBackground(score) {
  if (score >= 80) return 'rgba(239, 68, 68, 0.15)';
  if (score >= 60) return 'rgba(249, 115, 22, 0.15)';
  if (score >= 40) return 'rgba(168, 85, 247, 0.15)';
  if (score >= 20) return 'rgba(0, 212, 255, 0.15)';
  return 'rgba(34, 197, 94, 0.15)';
}

function getBadgeColor(score) {
  if (score >= 80) return '#ef4444';
  if (score >= 60) return '#f97316';
  if (score >= 40) return '#a855f7';
  if (score >= 20) return '#00d4ff';
  return '#22c55e';
}

function getBadgeBorder(score) {
  if (score >= 80) return 'rgba(239, 68, 68, 0.3)';
  if (score >= 60) return 'rgba(249, 115, 22, 0.3)';
  if (score >= 40) return 'rgba(168, 85, 247, 0.3)';
  if (score >= 20) return 'rgba(0, 212, 255, 0.3)';
  return 'rgba(34, 197, 94, 0.3)';
}

function getThreatColor(type) {
  const colors = {
    Phishing: '#ef4444',
    Scam: '#f97316',
    'Social Engineering': '#a855f7',
    Suspicious: '#00d4ff',
    Safe: '#22c55e',
  };
  return colors[type] || '#71717a';
}
