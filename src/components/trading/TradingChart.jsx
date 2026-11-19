import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatQuotePrice, USD_TO_KES_RATE } from '../../data/markets';
import { 
  BarChart2, 
  TrendingUp, 
  Sliders
} from 'lucide-react';

export const TradingChart = () => {
  const { selectedMarket, candles, timeframe, setTimeframe } = useTrading();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [chartType, setChartType] = useState('candles');
  const [showIndicators, setShowIndicators] = useState(true);
  const [showSMA, setShowSMA] = useState(true);
  const [mousePos, setMousePos] = useState(null);
  const [hoveredCandle, setHoveredCandle] = useState(null);

  const timeframes = ['1m', '5m', '15m', '30m', '1h', '4h', '1D'];

  // Calculate Simple Moving Average (SMA 14)
  const sma20 = useMemo(() => {
    const period = 14;
    return candles.map((c, idx) => {
      if (idx < period - 1) return null;
      const slice = candles.slice(idx - period + 1, idx + 1);
      const sum = slice.reduce((acc, curr) => acc + curr.close, 0);
      return sum / period;
    });
  }, [candles]);

  // Redraw canvas on updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current || candles.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);

    // Adaptive canvas background supporting dual theme
    const isDark = document.documentElement.classList.contains('dark') || document.body.classList.contains('dark') || window.matchMedia('(prefers-color-scheme: dark)').matches;
    ctx.fillStyle = isDark ? '#141416' : '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Padding (reduced right padding on mobile viewports for clarity)
    const isMobile = width < 640;
    const padding = { top: 35, right: isMobile ? 55 : 75, bottom: 30, left: 10 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Determine min/max price for auto-scale
    const visibleCount = Math.min(candles.length, isMobile ? 50 : 90);
    const visibleCandles = candles.slice(-visibleCount);
    const visibleSMA = sma20.slice(-visibleCount);

    let minPrice = Infinity;
    let maxPrice = -Infinity;

    visibleCandles.forEach(c => {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
    });

    const priceRange = maxPrice - minPrice || 1;
    minPrice -= priceRange * 0.05;
    maxPrice += priceRange * 0.05;
    const finalRange = maxPrice - minPrice;

    // Coordinate conversion helpers
    const getX = (index) => {
      const step = chartW / (visibleCandles.length - 1);
      return padding.left + index * step;
    };

    const getY = (price) => {
      return padding.top + chartH - ((price - minPrice) / finalRange) * chartH;
    };

    // Draw subtle grid lines
    ctx.strokeStyle = isDark ? '#242428' : '#e5e5e8';
    ctx.lineWidth = 1;
    const gridRows = 5;
    for (let i = 0; i <= gridRows; i++) {
      const y = padding.top + (chartH / gridRows) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Right axis price labels
      const priceAtY = maxPrice - (i / gridRows) * finalRange;
      ctx.fillStyle = isDark ? '#8e8e93' : '#6e6e73';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(formatQuotePrice(priceAtY, selectedMarket.digits), width - padding.right + 6, y + 3);
    }

    // 2. Draw Candlesticks or Line
    const candleWidth = Math.max(2, (chartW / visibleCandles.length) * 0.65);

    if (chartType === 'candles') {
      visibleCandles.forEach((c, i) => {
        const x = getX(i);
        const yOpen = getY(c.open);
        const yClose = getY(c.close);
        const yHigh = getY(c.high);
        const yLow = getY(c.low);

        const isBullish = c.close >= c.open;
        const color = isBullish ? '#10b981' : '#f43f5e';

        // Draw wick
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        // Draw body
        ctx.fillStyle = color;
        const bodyTop = Math.min(yOpen, yClose);
        const bodyH = Math.max(2, Math.abs(yClose - yOpen));
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyH);
      });
    } else {
      // Area & Line Chart
      ctx.beginPath();
      visibleCandles.forEach((c, i) => {
        const x = getX(i);
        const y = getY(c.close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });

      // Gradient Fill
      ctx.save();
      const grad = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
      grad.addColorStop(0, 'rgba(249, 87, 42, 0.35)');
      grad.addColorStop(1, 'rgba(249, 87, 42, 0.0)');
      ctx.fillStyle = grad;

      ctx.lineTo(getX(visibleCandles.length - 1), height - padding.bottom);
      ctx.lineTo(getX(0), height - padding.bottom);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Stroke Line
      ctx.strokeStyle = '#f9572a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 3. Draw Indicators (SMA 14)
    if (showIndicators && showSMA) {
      ctx.strokeStyle = '#f59e0b'; // Gold / Amber
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let started = false;
      visibleSMA.forEach((val, i) => {
        if (val !== null) {
          const x = getX(i);
          const y = getY(val);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();
    }

    // 4. Current price level line (Live Ask/Bid)
    const currentPrice = selectedMarket.currentBid;
    const yCurrent = getY(currentPrice);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#f9572a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, yCurrent);
    ctx.lineTo(width - padding.right, yCurrent);
    ctx.stroke();
    ctx.setLineDash([]);

    // Live price tag on the right axis
    ctx.fillStyle = '#f9572a';
    ctx.fillRect(width - padding.right + 2, yCurrent - 10, padding.right - 4, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(formatQuotePrice(currentPrice, selectedMarket.digits), width - padding.right + 5, yCurrent + 4);

    // 5. Crosshair on mouse hover / touch interaction
    if (mousePos && mousePos.x >= padding.left && mousePos.x <= width - padding.right) {
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = isDark ? '#8e8e93' : '#6e6e73';
      ctx.lineWidth = 1;

      // Vertical line
      ctx.beginPath();
      ctx.moveTo(mousePos.x, padding.top);
      ctx.lineTo(mousePos.x, height - padding.bottom);
      ctx.stroke();

      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(padding.left, mousePos.y);
      ctx.lineTo(width - padding.right, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Price at hover
      const hoveredPrice = maxPrice - ((mousePos.y - padding.top) / chartH) * finalRange;
      ctx.fillStyle = isDark ? '#242428' : '#e5e5e8';
      ctx.fillRect(width - padding.right + 2, mousePos.y - 9, padding.right - 4, 18);
      ctx.fillStyle = isDark ? '#ffffff' : '#121214';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(formatQuotePrice(hoveredPrice, selectedMarket.digits), width - padding.right + 5, mousePos.y + 4);

      // Find closest candle
      const step = chartW / (visibleCandles.length - 1);
      const idx = Math.min(
        visibleCandles.length - 1,
        Math.max(0, Math.round((mousePos.x - padding.left) / step))
      );
      setHoveredCandle(visibleCandles[idx]);
    }
  }, [candles, chartType, showIndicators, showSMA, mousePos, selectedMarket]);

  const activeCandle = hoveredCandle || candles[candles.length - 1];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#141416] border border-[#e5e5e8] dark:border-[#242428] rounded-2xl overflow-hidden shadow-sm transition-colors duration-200">
      
      {/* Top chart control bar - Responsive wrap for mobile viewports */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-[#e5e5e8] dark:border-[#242428] bg-[#f6f6f7] dark:bg-[#0b0b0c] text-xs">
        
        {/* Market title & price metrics */}
        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-[#121214] dark:text-white text-sm">{selectedMarket.symbol}</span>
            <span className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] truncate max-w-[120px] sm:max-w-none">{selectedMarket.name}</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-[#121214] dark:text-white font-semibold">
              {formatQuotePrice(selectedMarket.currentBid, selectedMarket.digits)}
            </span>
            <span
              className={`font-bold ${
                selectedMarket.change24h >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {selectedMarket.change24h >= 0 ? '+' : ''}{selectedMarket.change24h.toFixed(2)}%
            </span>
            <span className="text-[#6e6e73] dark:text-[#8e8e93] hidden lg:inline">
              (≈ KSh {(selectedMarket.currentBid * (selectedMarket.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE)).toLocaleString(undefined, { maximumFractionDigits: 1 })})
            </span>
          </div>
        </div>

        {/* Timeframe & Chart toggles - Scrollable on small mobile screens */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          {/* Timeframes */}
          <div className="flex items-center bg-white dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl p-0.5 shadow-sm shrink-0">
            {timeframes.map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-1 text-[11px] font-mono rounded-lg font-semibold transition-colors ${
                  timeframe === tf
                    ? 'bg-[#f9572a] text-white shadow-sm'
                    : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Mode */}
          <div className="flex items-center bg-white dark:bg-[#1c1c1f] border border-[#e5e5e8] dark:border-[#242428] rounded-xl p-0.5 shadow-sm shrink-0">
            <button
              onClick={() => setChartType('candles')}
              title="Candlestick chart"
              className={`p-1.5 rounded-lg transition-colors ${
                chartType === 'candles' ? 'bg-[#f9572a] text-white' : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setChartType('line')}
              title="Line chart"
              className={`p-1.5 rounded-lg transition-colors ${
                chartType === 'line' ? 'bg-[#f9572a] text-white' : 'text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#121214] dark:hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Indicator toggles */}
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`px-2.5 py-1.5 text-[11px] font-mono rounded-xl border transition-colors flex items-center gap-1 shadow-sm shrink-0 ${
              showSMA
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-semibold'
                : 'text-[#6e6e73] dark:text-[#8e8e93] border-[#e5e5e8] dark:border-[#242428] hover:text-[#121214] dark:hover:text-white'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>SMA 14</span>
          </button>
        </div>
      </div>

      {/* OHLC Bar */}
      {activeCandle && (
        <div className="px-3 sm:px-4 py-1.5 bg-[#f6f6f7] dark:bg-[#0b0b0c] border-b border-[#e5e5e8] dark:border-[#242428] text-[11px] font-mono flex items-center gap-3 sm:gap-4 text-[#6e6e73] dark:text-[#8e8e93] overflow-x-auto scrollbar-none whitespace-nowrap">
          <div>
            <span className="text-slate-400">O: </span>
            <span className="text-[#121214] dark:text-slate-200">{formatQuotePrice(activeCandle.open, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-400">H: </span>
            <span className="text-[#121214] dark:text-slate-200">{formatQuotePrice(activeCandle.high, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-400">L: </span>
            <span className="text-[#121214] dark:text-slate-200">{formatQuotePrice(activeCandle.low, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-400">C: </span>
            <span className="text-[#121214] dark:text-slate-200">{formatQuotePrice(activeCandle.close, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-400">Spread: </span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">{selectedMarket.spread}</span>
          </div>
          <div className="hidden sm:inline">
            <span className="text-slate-400">Time: </span>
            <span className="text-[#121214] dark:text-slate-400">{new Date(activeCandle.time * 1000).toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      {/* Canvas chart area with touch support for mobile view */}
      <div
        ref={containerRef}
        className="flex-1 w-full relative min-h-[300px] sm:min-h-[360px] cursor-crosshair select-none bg-white dark:bg-[#141416]"
        onMouseMove={(e) => {
          if (!containerRef.current) return;
          const rect = containerRef.current.getBoundingClientRect();
          setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }}
        onTouchMove={(e) => {
          if (!containerRef.current || !e.touches[0]) return;
          const rect = containerRef.current.getBoundingClientRect();
          setMousePos({
            x: e.touches[0].clientX - rect.left,
            y: e.touches[0].clientY - rect.top,
          });
        }}
        onMouseLeave={() => {
          setMousePos(null);
          setHoveredCandle(null);
        }}
        onTouchEnd={() => {
          setMousePos(null);
          setHoveredCandle(null);
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
};