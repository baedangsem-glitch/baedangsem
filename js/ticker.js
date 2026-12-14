function createFlagSvg(flag, uid) {
    switch (flag) {
      case 'KR':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <circle cx="12" cy="12" r="11.2" fill="#ffffff" stroke="#e5e7eb" stroke-width="1"/>
            <path d="M12 7a5 5 0 0 1 0 10 2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 0 0-5z" fill="#cd2e3a"/>
            <path d="M12 17a5 5 0 0 1 0-10 2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 0 0 5z" fill="#0047a0"/>
            <g stroke="#111827" stroke-width="1.15" stroke-linecap="round">
              <line x1="5.2" y1="8.2" x2="7.7" y2="5.7"/>
              <line x1="16.3" y1="5.7" x2="18.8" y2="8.2"/>
              <line x1="5.2" y1="15.8" x2="7.7" y2="18.3"/>
              <line x1="16.3" y1="18.3" x2="18.8" y2="15.8"/>
            </g>
          </svg>`;
      case 'US':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <defs><clipPath id="clip-us-${uid}"><circle cx="12" cy="12" r="11.2"/></clipPath></defs>
            <g clip-path="url(#clip-us-${uid})">
              <rect width="24" height="24" fill="#ffffff"/>
              <rect y="0" width="24" height="2" fill="#b22234"/>
              <rect y="4" width="24" height="2" fill="#b22234"/>
              <rect y="8" width="24" height="2" fill="#b22234"/>
              <rect y="12" width="24" height="2" fill="#b22234"/>
              <rect y="16" width="24" height="2" fill="#b22234"/>
              <rect y="20" width="24" height="2" fill="#b22234"/>
              <rect width="12" height="12" fill="#3c3b6e"/>
              <g fill="#ffffff">
                <circle cx="3.2" cy="3.2" r="0.8"/><circle cx="6.2" cy="3.2" r="0.8"/><circle cx="9.2" cy="3.2" r="0.8"/>
                <circle cx="4.7" cy="6" r="0.8"/><circle cx="7.7" cy="6" r="0.8"/>
                <circle cx="3.2" cy="8.8" r="0.8"/><circle cx="6.2" cy="8.8" r="0.8"/><circle cx="9.2" cy="8.8" r="0.8"/>
              </g>
            </g>
            <circle cx="12" cy="12" r="11.2" fill="none" stroke="#e5e7eb" stroke-width="0.8"/>
          </svg>`;
      case 'JP':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <circle cx="12" cy="12" r="11.2" fill="#ffffff" stroke="#e5e7eb" stroke-width="1"/>
            <circle cx="12" cy="12" r="5.2" fill="#bc002d"/>
          </svg>`;
      case 'CN':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <circle cx="12" cy="12" r="11.2" fill="#de2910"/>
            <polygon points="7.5,5.5 8.3,7.9 10.8,7.9 8.8,9.4 9.6,11.8 7.5,10.3 5.4,11.8 6.2,9.4 4.2,7.9 6.7,7.9" fill="#ffde00"/>
            <g fill="#ffde00">
              <circle cx="12.5" cy="5.8" r="0.9"/>
              <circle cx="14.2" cy="7.8" r="0.9"/>
              <circle cx="14.2" cy="10.4" r="0.9"/>
              <circle cx="12.5" cy="12.4" r="0.9"/>
            </g>
          </svg>`;
      case 'HK':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <circle cx="12" cy="12" r="11.2" fill="#de2910"/>
            <g fill="#ffffff" transform="translate(12,12)">
              <ellipse cx="0" cy="-4.2" rx="1.7" ry="3.2"/>
              <ellipse cx="0" cy="-4.2" rx="1.7" ry="3.2" transform="rotate(72)"/>
              <ellipse cx="0" cy="-4.2" rx="1.7" ry="3.2" transform="rotate(144)"/>
              <ellipse cx="0" cy="-4.2" rx="1.7" ry="3.2" transform="rotate(216)"/>
              <ellipse cx="0" cy="-4.2" rx="1.7" ry="3.2" transform="rotate(288)"/>
            </g>
          </svg>`;
      case 'EU':
        return `
          <svg viewBox="0 0 24 24" class="ticker-flag" aria-hidden="true">
            <circle cx="12" cy="12" r="11.2" fill="#003399"/>
            <g fill="#ffcc00">
              <circle cx="12" cy="5.5" r="0.85"/><circle cx="15.25" cy="6.4" r="0.85"/>
              <circle cx="17.6" cy="8.75" r="0.85"/><circle cx="18.5" cy="12" r="0.85"/>
              <circle cx="17.6" cy="15.25" r="0.85"/><circle cx="15.25" cy="17.6" r="0.85"/>
              <circle cx="12" cy="18.5" r="0.85"/><circle cx="8.75" cy="17.6" r="0.85"/>
              <circle cx="6.4" cy="15.25" r="0.85"/><circle cx="5.5" cy="12" r="0.85"/>
              <circle cx="6.4" cy="8.75" r="0.85"/><circle cx="8.75" cy="6.4" r="0.85"/>
            </g>
          </svg>`;
      default:
        return '';
    }
  }
  
  function formatNumber(num) {
    return Number(num).toLocaleString('ko-KR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
  
  function buildSparkline(points, prevClose, direction, gradId) {
    const width = 56;
    const height = 28;
    const padTop = 3;
    const padBottom = 3;
    const safePoints = Array.isArray(points) && points.length >= 2 ? points : [prevClose, prevClose];
  
    const allValues = [...safePoints, prevClose];
    let minVal = Math.min(...allValues);
    let maxVal = Math.max(...allValues);
  
    if (maxVal === minVal) {
      minVal -= 1;
      maxVal += 1;
    }
  
    const range = maxVal - minVal;
    const chartHeight = height - padTop - padBottom;
    const getY = (val) => padTop + ((maxVal - val) / range) * chartHeight;
  
    const coords = safePoints.map((val, idx) => {
      const x = (idx / (safePoints.length - 1)) * width;
      const y = getY(val);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
  
    const linePath = `M ${coords.join(' L ')}`;
    const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;
    const baselineY = getY(prevClose).toFixed(1);
  
    const strokeColor =
      direction === 'up' ? '#ef4444' : direction === 'down' ? '#2563eb' : '#6b7280';
  
    return `
      <svg class="ticker-sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        <line x1="0" y1="${baselineY}" x2="${width}" y2="${baselineY}" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2 2"/>
        <path d="${areaPath}" fill="url(#${gradId})"/>
        <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
      </svg>`;
  }
  
  function getDiffParts(item) {
    const direction = item.change > 0 ? 'up' : item.change < 0 ? 'down' : 'flat';
    const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '-';
    const sign = item.changePercent > 0 ? '+' : item.changePercent < 0 ? '-' : '';
    const absChange = formatNumber(Math.abs(item.change));
    const absPercent = Math.abs(item.changePercent).toFixed(2);
    return {
      direction,
      html: `<span class="ticker-arrow">${arrow}</span>${absChange}(${sign}${absPercent}%)`
    };
  }
  
  function createCardHtml(item, copyIndex) {
    const uid = `${item.id}-${copyIndex}`;
    const flagSvg = createFlagSvg(item.flag, uid);
    const { direction, html: diffHtml } = getDiffParts(item);
    const priceText = formatNumber(item.price);
    const sparklineSvg = buildSparkline(item.points, item.prevClose, direction, `spark-${uid}`);
    const statusClass = item.isLive ? 'is-live' : 'is-closed';
  
    return `
      <article class="ticker-card" data-ticker-id="${item.id}" data-copy="${copyIndex}">
        <div class="ticker-card-head">
          ${flagSvg}
          <span class="ticker-name">${item.name}</span>
          <span class="ticker-status ${statusClass}">${item.status}</span>
        </div>
        <div class="ticker-card-body">
          <div class="ticker-metrics">
            <div class="ticker-price">${priceText}</div>
            <div class="ticker-diff is-${direction}">${diffHtml}</div>
          </div>
          <div class="ticker-chart-wrap">${sparklineSvg}</div>
        </div>
      </article>`;
  }
  
  function renderSkeleton(trackEl) {
    const cards = Array.from({ length: 8 })
      .map(() => '<div class="ticker-card ticker-skeleton" aria-hidden="true"></div>')
      .join('');
    trackEl.innerHTML = `<div class="ticker-group">${cards}</div>`;
  }
  
  function renderTickerInitial(trackEl, items) {
    const group1 = items.map((item) => createCardHtml(item, 1)).join('');
    const group2 = items.map((item) => createCardHtml(item, 2)).join('');
  
    trackEl.innerHTML = `
      <div class="ticker-group">${group1}</div>
      <div class="ticker-group" aria-hidden="true">${group2}</div>
    `;
    trackEl.classList.add('is-running');
  }
  
  function updateTickerInPlace(trackEl, items) {
    for (const item of items) {
      const cards = trackEl.querySelectorAll(`.ticker-card[data-ticker-id="${item.id}"]`);
      if (cards.length === 0) return false;
  
      const { direction, html: diffHtml } = getDiffParts(item);
      const priceText = formatNumber(item.price);
  
      cards.forEach((card) => {
        const copyIndex = card.getAttribute('data-copy') || '1';
        const statusEl = card.querySelector('.ticker-status');
        const priceEl = card.querySelector('.ticker-price');
        const diffEl = card.querySelector('.ticker-diff');
        const chartWrap = card.querySelector('.ticker-chart-wrap');
  
        if (statusEl) {
          statusEl.textContent = item.status;
          statusEl.className = `ticker-status ${item.isLive ? 'is-live' : 'is-closed'}`;
        }
        if (priceEl) priceEl.textContent = priceText;
        if (diffEl) {
          diffEl.className = `ticker-diff is-${direction}`;
          diffEl.innerHTML = diffHtml;
        }
        if (chartWrap) {
          chartWrap.innerHTML = buildSparkline(
            item.points,
            item.prevClose,
            direction,
            `spark-${item.id}-${copyIndex}`
          );
        }
      });
    }
    return true;
  }
  
  async function initMarketTicker() {
    const barEl = document.getElementById('marketTickerBar');
    const trackEl = document.getElementById('marketTickerTrack');
    if (!barEl || !trackEl) return;
  
    renderSkeleton(trackEl);
  
    let touchTimer = null;
    const pauseTicker = () => {
      clearTimeout(touchTimer);
      barEl.classList.add('is-paused');
    };
    const resumeTicker = () => {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => {
        barEl.classList.remove('is-paused');
      }, 1200);
    };
  
    barEl.addEventListener('touchstart', pauseTicker, { passive: true });
    barEl.addEventListener('touchend', resumeTicker, { passive: true });
    barEl.addEventListener('touchcancel', resumeTicker, { passive: true });
  
    let isRendered = false;
  
    const loadData = async (isInitial) => {
      try {
        const res = await fetch('/api/indices', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data.items) || data.items.length === 0) {
          throw new Error('Empty items');
        }
  
        if (!isRendered || !updateTickerInPlace(trackEl, data.items)) {
          renderTickerInitial(trackEl, data.items);
          isRendered = true;
        }
      } catch (err) {
        console.warn('[배당셈 지수 티커] 데이터를 불러오지 못했습니다:', err);
        if (isInitial) {
          barEl.style.display = 'none';
        }
      }
    };
  
    await loadData(true);
  
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadData(false);
      }
    }, 60000);
  }
  
  initMarketTicker();