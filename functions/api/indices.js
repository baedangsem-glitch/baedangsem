const INDEX_ITEMS = [
    { id: 'kospi', name: '코스피', symbol: '^KS11', flag: 'KR' },
    { id: 'kospi200', name: '코스피200', symbol: '^KS200', flag: 'KR' },
    { id: 'kosdaq', name: '코스닥', symbol: '^KQ11', flag: 'KR' },
    { id: 'sp500', name: 'S&P500', symbol: '^GSPC', flag: 'US' },
    { id: 'nasdaq', name: '나스닥 종합', symbol: '^IXIC', flag: 'US' },
    { id: 'dow', name: '다우존스', symbol: '^DJI', flag: 'US' },
    { id: 'nikkei', name: '니케이 225', symbol: '^N225', flag: 'JP' },
    { id: 'shanghai', name: '상해종합', symbol: '000001.SS', flag: 'CN' },
    { id: 'hangseng', name: '항셍', symbol: '^HSI', flag: 'HK' },
    { id: 'eurostoxx', name: '유로스톡스 50', symbol: '^STOXX50E', flag: 'EU' }
  ];
  
  const FX_ITEMS = [
    { id: 'usd', name: '미국 USD', naverCode: 'FX_USDKRW', yahooChart: 'KRW=X', backupBase: 'USD', flag: 'US', multiplier: 1 },
    { id: 'jpy', name: '일본 JPY', naverCode: 'FX_JPYKRW', yahooChart: 'JPYKRW=X', backupBase: 'JPY', flag: 'JP', multiplier: 100 },
    { id: 'cny', name: '중국 CNY', naverCode: 'FX_CNYKRW', yahooChart: 'CNYKRW=X', backupBase: 'CNY', flag: 'CN', multiplier: 1 }
  ];
  
  const YAHOO_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept': 'application/json'
  };
  
  const NAVER_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://m.stock.naver.com/',
    'Accept': 'application/json'
  };
  
  function parseNum(val) {
    if (val === undefined || val === null) return NaN;
    return parseFloat(String(val).replace(/,/g, ''));
  }
  
  function downsample(values, maxCount = 28) {
    if (values.length <= maxCount) return values;
    const result = [];
    const step = (values.length - 1) / (maxCount - 1);
    for (let i = 0; i < maxCount; i++) {
      result.push(values[Math.round(i * step)]);
    }
    return result;
  }
  
  async function fetchYahooChart(symbol) {
    const encoded = encodeURIComponent(symbol);
    const endpoints = [
      `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?range=1d&interval=5m`,
      `https://query2.finance.yahoo.com/v8/finance/chart/${encoded}?range=1d&interval=5m`
    ];
  
    for (const url of endpoints) {
      try {
        const res = await fetch(url, { headers: YAHOO_HEADERS });
        if (res.ok) {
          const json = await res.json();
          const result = json?.chart?.result?.[0];
          if (result?.meta) return result;
        }
      } catch (_) {
        // 다음 엔드포인트 시도
      }
    }
    return null;
  }
  
  async function fetchIndexItem(item) {
    const result = await fetchYahooChart(item.symbol);
    if (!result) return null;
  
    const meta = result.meta;
    const price = meta.regularMarketPrice;
    const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
  
    if (!Number.isFinite(price) || !Number.isFinite(prevClose)) return null;
  
    const change = price - prevClose;
    const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;
  
    const nowSec = Math.floor(Date.now() / 1000);
    const regular = meta.currentTradingPeriod?.regular;
    const isLive =
      meta.marketState === 'REGULAR' ||
      Boolean(regular && nowSec >= regular.start && nowSec <= regular.end);
  
    const rawCloses = result.indicators?.quote?.[0]?.close || [];
    let points = rawCloses
      .filter((v) => typeof v === 'number' && Number.isFinite(v))
      .map((v) => Number(v.toFixed(2)));
  
    if (points.length < 2) {
      points = [Number(prevClose.toFixed(2)), Number(price.toFixed(2))];
    } else {
      points = downsample(points, 28);
    }
  
    return {
      id: item.id,
      name: item.name,
      flag: item.flag,
      type: 'index',
      status: isLive ? '장중' : '장마감',
      isLive,
      price: Number(price.toFixed(2)),
      prevClose: Number(prevClose.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      points
    };
  }
  
  async function fetchNaverHanaFx(item) {
    const endpoint = `https://api.stock.naver.com/marketindex/exchange/${item.naverCode}`;
    const res = await fetch(endpoint, { headers: NAVER_HEADERS });
    if (!res.ok) throw new Error(`Naver HTTP ${res.status}`);
  
    const data = await res.json();
    const info = data?.exchangeInfo ?? data?.result ?? data;
  
    const rawPrice = info?.calcPrice ?? info?.closePrice;
    let price = parseNum(rawPrice);
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error('Invalid Naver FX payload');
    }
  
    let scale = 1;
    if (item.id === 'jpy' && price < 50) {
      scale = 100;
      price *= 100;
    }
  
    const rawChange = info?.fluctuations;
    const rawRatio = info?.fluctuationsRatio;
    const typeCode = String(info?.fluctuationsType?.code ?? '');
    const typeName = String(info?.fluctuationsType?.name ?? '').toUpperCase();
  
    let absChange = Math.abs(parseNum(rawChange));
    let absRatio = Math.abs(parseNum(rawRatio));
  
    let sign = 0;
    if (typeCode === '5' || typeCode === '4' || typeName === 'FALLING' || typeName === 'LOWER_LIMIT' || String(rawChange).trim().startsWith('-')) {
      sign = -1;
    } else if (typeCode === '2' || typeCode === '1' || typeName === 'RISING' || typeName === 'UPPER_LIMIT' || (Number.isFinite(absChange) && absChange > 0 && typeCode !== '3' && typeName !== 'UNCHANGED')) {
      sign = 1;
    }
  
    const change = Number.isFinite(absChange) ? sign * absChange * scale : 0;
    const prevClose = price - change;
    const changePercent = Number.isFinite(absRatio)
      ? sign * absRatio
      : (prevClose !== 0 ? (change / prevClose) * 100 : 0);
  
    return { price, prevClose, change, changePercent };
  }
  
  async function fetchYahooCrossFx(item, yahooChartResult) {
    if (item.id === 'jpy') {
      const [usdKrwRes, usdJpyRes] = await Promise.all([
        fetchYahooChart('KRW=X'),
        fetchYahooChart('JPY=X')
      ]);
      const usdKrw = usdKrwRes?.meta?.regularMarketPrice;
      const usdJpy = usdJpyRes?.meta?.regularMarketPrice;
      const prevUsdKrw = usdKrwRes?.meta?.chartPreviousClose ?? usdKrw;
      const prevUsdJpy = usdJpyRes?.meta?.chartPreviousClose ?? usdJpy;
  
      if (!Number.isFinite(usdKrw) || !Number.isFinite(usdJpy) || usdJpy <= 0) {
        throw new Error('Invalid Yahoo JPY cross rate');
      }
  
      const price = (usdKrw / usdJpy) * 100;
      const prevClose = prevUsdJpy > 0 ? (prevUsdKrw / prevUsdJpy) * 100 : price;
      const change = price - prevClose;
      const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;
      return { price, prevClose, change, changePercent };
    }
  
    const chart = yahooChartResult || (await fetchYahooChart(item.yahooChart));
    const meta = chart?.meta;
    const rawPrice = meta?.regularMarketPrice;
    const rawPrev = meta?.chartPreviousClose ?? meta?.previousClose ?? rawPrice;
  
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      throw new Error(`Invalid Yahoo FX for ${item.id}`);
    }
  
    const price = rawPrice * item.multiplier;
    const prevClose = rawPrev * item.multiplier;
    const change = price - prevClose;
    const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;
    return { price, prevClose, change, changePercent };
  }
  
  async function fetchBackupFx(item) {
    const res = await fetch(`https://open.er-api.com/v6/latest/${item.backupBase}`);
    if (!res.ok) throw new Error(`Backup HTTP ${res.status}`);
    const data = await res.json();
    const krw = data?.rates?.KRW;
    if (!Number.isFinite(krw) || krw <= 0) {
      throw new Error('Invalid backup FX');
    }
    const price = krw * item.multiplier;
    return { price, prevClose: price, change: 0, changePercent: 0 };
  }
  
  async function fetchFxItem(item) {
    const [naverResult, yahooChartResult] = await Promise.all([
      fetchNaverHanaFx(item).catch(() => null),
      fetchYahooChart(item.yahooChart).catch(() => null)
    ]);
  
    let quote = naverResult;
  
    if (!quote) {
      try {
        quote = await fetchYahooCrossFx(item, yahooChartResult);
      } catch (_) {
        quote = null;
      }
    }
  
    if (!quote) {
      try {
        quote = await fetchBackupFx(item);
      } catch (_) {
        return null;
      }
    }
  
    const rawCloses = yahooChartResult?.indicators?.quote?.[0]?.close || [];
    let points = rawCloses
      .filter((v) => typeof v === 'number' && Number.isFinite(v))
      .map((v) => v * item.multiplier);
  
    if (points.length >= 2) {
      const offset = quote.price - points[points.length - 1];
      points = downsample(
        points.map((v) => Number((v + offset).toFixed(2))),
        28
      );
    } else {
      points = [Number(quote.prevClose.toFixed(2)), Number(quote.price.toFixed(2))];
    }
  
    return {
      id: item.id,
      name: item.name,
      flag: item.flag,
      type: 'fx',
      status: '실시간',
      isLive: true,
      price: Number(quote.price.toFixed(2)),
      prevClose: Number(quote.prevClose.toFixed(2)),
      change: Number(quote.change.toFixed(2)),
      changePercent: Number(quote.changePercent.toFixed(2)),
      points
    };
  }
  
  export async function onRequestGet(context) {
    const cacheUrl = new URL(context.request.url);
    const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });
    const cache = caches.default;
  
    try {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    } catch (_) {
      // 캐시 미지원 로컬 환경 무시
    }
  
    const settled = await Promise.allSettled([
      ...INDEX_ITEMS.map(fetchIndexItem),
      ...FX_ITEMS.map(fetchFxItem)
    ]);
  
    const items = settled
      .filter((r) => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value);
  
    const response = new Response(
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        items
      }),
      {
        status: items.length > 0 ? 200 : 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60, s-maxage=60'
        }
      }
    );
  
    if (items.length > 0) {
      try {
        context.waitUntil(cache.put(cacheKey, response.clone()));
      } catch (_) {
        // 캐시 저장 실패 무시
      }
    }
  
    return response;
  }