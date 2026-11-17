import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useTrading } from '../../context/TradingContext';
import { formatQuotePrice, USD_TO_KES_RATE } from '../../data/markets';
import { 
  BarChart2, 
  TrendingUp, 
  Eye, 
  Maximize2, 
  Sliders, 
  Clock, 
  Layers
} from 'lucide-react';

export const TradingChart = () => {
  const { selectedMarket, candles, timeframe, setTimeframe } = useTrading();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [chartType, setChartType] = useState('candles');
  const [showIndicators, setShowIndicators] = useState(true);
  const [showSMA, setShowSMA] = useState(true);
  const [showEMA, setShowEMA] = useState(false);
  const [mousePos, setMousePos] = useState(null);
  const [hoveredCandle, setHoveredCandle] = useState(null);

  const timeframes = ['1m', '5m', '15m', '30m', '1h', '4h', '1D'];

  // Calculate Simple Moving Average (SMA 20)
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

    // Dark canvas background
    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(0, 0, width, height);

    // Padding
    const padding = { top: 35, right: 75, bottom: 30, left: 10 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Determine min/max price for auto-scale
    const visibleCount = Math.min(candles.length, 90);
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
    ctx.strokeStyle = '#161f30';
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
      ctx.fillStyle = '#64748b';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(formatQuotePrice(priceAtY, selectedMarket.digits), width - padding.right + 8, y + 3);
    }

    // 2. Draw Candlesticks or Line
    const candleWidth = Math.max(3, (chartW / visibleCandles.length) * 0.65);

    if (chartType === 'candles') {
      visibleCandles.forEach((c, i) => {
        const x = getX(i);
        const yOpen = getY(c.open);
        const yClose = getY(c.close);
        const yHigh = getY(c.high);
        const yLow = getY(c.low);

        const isBullish = c.close >= c.open;
        const color = isBullish ? '#22c55e' : '#ef4444';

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
      grad.addColorStop(0, 'rgba(59, 130, 246, 0.35)');
      grad.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
      ctx.fillStyle = grad;

      ctx.lineTo(getX(visibleCandles.length - 1), height - padding.bottom);
      ctx.lineTo(getX(0), height - padding.bottom);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Stroke Line
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 3. Draw Indicators (SMA 20)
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
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, yCurrent);
    ctx.lineTo(width - padding.right, yCurrent);
    ctx.stroke();
    ctx.setLineDash([]);

    // Live price tag on the right axis
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(width - padding.right + 2, yCurrent - 10, padding.right - 4, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(formatQuotePrice(currentPrice, selectedMarket.digits), width - padding.right + 6, yCurrent + 4);

    // 5. Crosshair on mouse hover
    if (mousePos && mousePos.x >= padding.left && mousePos.x <= width - padding.right) {
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = '#475569';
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
      ctx.fillStyle = '#334155';
      ctx.fillRect(width - padding.right + 2, mousePos.y - 9, padding.right - 4, 18);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(formatQuotePrice(hoveredPrice, selectedMarket.digits), width - padding.right + 6, mousePos.y + 4);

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
    <div className="flex flex-col h-full bg-[#0b0f19] border border-slate-800/80 rounded-xl overflow-hidden shadow-lg">
      
      {/* Top chart control bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-800/80 bg-[#0d1320] text-xs">
        
        {/* Market title & price metrics */}
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-white text-sm">{selectedMarket.symbol}</span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">{selectedMarket.name}</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-white font-semibold">
              {formatQuotePrice(selectedMarket.currentBid, selectedMarket.digits)}
            </span>
            <span
              className={`font-medium ${
                selectedMarket.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {selectedMarket.change24h >= 0 ? '+' : ''}{selectedMarket.change24h.toFixed(2)}%
            </span>
            <span className="text-slate-500 hidden md:inline">
              (≈ KSh {(selectedMarket.currentBid * (selectedMarket.quoteCurrency === 'POINTS' ? 1 : USD_TO_KES_RATE)).toLocaleString(undefined, { maximumFractionDigits: 1 })})
            </span>
          </div>
        </div>

        {/* Timeframe & Chart toggles */}
        <div className="flex items-center gap-2">
          {/* Timeframes */}
          <div className="flex items-center bg-[#141b2d] border border-slate-700/60 rounded-lg p-0.5">
            {timeframes.map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded font-medium transition-colors ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Mode */}
          <div className="flex items-center bg-[#141b2d] border border-slate-700/60 rounded-lg p-0.5">
            <button
              onClick={() => setChartType('candles')}
              title="Candlestick chart"
              className={`p-1 rounded transition-colors ${
                chartType === 'candles' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setChartType('line')}
              title="Line chart"
              className={`p-1 rounded transition-colors ${
                chartType === 'line' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Indicator toggles */}
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`px-2 py-1 text-[11px] font-mono rounded-lg border transition-colors flex items-center gap-1 ${
              showSMA
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>SMA 14</span>
          </button>
        </div>
      </div>

      {/* OHLC Bar */}
      {activeCandle && (
        <div className="px-4 py-1 bg-[#090d16] border-b border-slate-800/60 text-[11px] font-mono flex items-center gap-4 text-slate-400 overflow-x-auto whitespace-nowrap">
          <div>
            <span className="text-slate-500">O: </span>
            <span className="text-slate-200">{formatQuotePrice(activeCandle.open, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-500">H: </span>
            <span className="text-slate-200">{formatQuotePrice(activeCandle.high, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-500">L: </span>
            <span className="text-slate-200">{formatQuotePrice(activeCandle.low, selectedMarket.digits)}</span>
          </div>
          <div>
            <span className="text-slate-500">C: </span>
            <span className="text-slate-200">{formatQuotePrice(activeCandle.close, selectedMarket.digits)}</span>
          </div>
          <div className="hidden sm:inline">
            <span className="text-slate-500">Spread: </span>
            <span className="text-amber-400 font-semibold">{selectedMarket.spread}</span>
          </div>
          <div className="hidden sm:inline">
            <span className="text-slate-500">Time: </span>
            <span className="text-slate-400">{new Date(activeCandle.time * 1000).toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      {/* Canvas chart area */}
      <div
        ref={containerRef}
        className="flex-1 w-full relative min-h-[360px] cursor-crosshair select-none"
        onMouseMove={(e) => {
          if (!containerRef.current) return;
          const rect = containerRef.current.getBoundingClientRect();
          setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }}
        onMouseLeave={() => {
          setMousePos(null);
          setHoveredCandle(null);
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
};