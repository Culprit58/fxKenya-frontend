import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { INITIAL_MARKETS, USD_TO_KES_RATE } from '../data/markets';

const TradingContext = createContext(undefined);

const DEMO_STARTING_BALANCE = 1000000; // KSh 1,000,000 virtual
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api/v1';

export const TradingProvider = ({ children }) => {
  const [accountMode, setAccountMode] = useState('demo');
  const [markets, setMarkets] = useState(INITIAL_MARKETS);
  const [selectedMarketId, setSelectedMarketId] = useState('synthetic-vol75');
  const [timeframe, setTimeframe] = useState('1m');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Balances
  const [demoBalance, setDemoBalance] = useState({
    currency: 'KES',
    balance: DEMO_STARTING_BALANCE,
    availableBalance: DEMO_STARTING_BALANCE,
    equity: DEMO_STARTING_BALANCE,
    marginUsed: 0,
    freeMargin: DEMO_STARTING_BALANCE,
    marginLevelPercent: 100,
    totalDeposited: 0,
    totalWithdrawn: 0,
    todayPnL: 0,
    allTimePnL: 0,
  });

  const [realBalance, setRealBalance] = useState({
    currency: 'KES',
    balance: 0,
    availableBalance: 0,
    equity: 0,
    marginUsed: 0,
    freeMargin: 0,
    marginLevelPercent: 100,
    totalDeposited: 0,
    totalWithdrawn: 0,
    todayPnL: 0,
    allTimePnL: 0,
  });

  // Trades and positions
  const [openPositions, setOpenPositions] = useState([]);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Welcome to FX Kenya',
      message: 'Demo account initialized with KSh 1,000,000 virtual balance. Trade synthetic indices, forex, & crypto 24/7.',
      type: 'info',
      timestamp: Date.now(),
      read: false,
    },
  ]);

  // --- REFRESH WALLET FUNCTION ---
  const refreshWallet = async () => {
    const token = 
      localStorage.getItem('fxke_token') || 
      localStorage.getItem('fx_kenya_token') || 
      localStorage.getItem('token') || 
      localStorage.getItem('authToken') ||
      (() => {
        try {
          const userObj = JSON.parse(localStorage.getItem('fxke_user') || '{}');
          return userObj.token || userObj.accessToken || userObj.stsTokenManager?.accessToken;
        } catch (e) {
          return null;
        }
      })();

    if (!token) {
      console.warn("⚠️ No auth token found. Available keys in localStorage:", Object.keys(localStorage));
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/wallet?mode=${accountMode}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      console.log(`📥 Wallet API Response [Mode: ${accountMode}]:`, data);

      if (response.ok && (data.success || data.wallet || data.balance !== undefined)) {
        const wallet = data.wallet || data.data || data;
        
        const resolvedBalance = Number(
          wallet.availableBalance ?? 
          wallet.balance ?? 
          wallet.cash ?? 
          wallet.available ?? 
          0
        );

        const resolvedEquity = Number(
          wallet.equity ?? 
          resolvedBalance
        );

        const formatted = {
          currency: wallet.currency || 'KES',
          balance: resolvedBalance,
          availableBalance: resolvedBalance,
          equity: resolvedEquity,
          marginUsed: Number(wallet.marginUsed ?? wallet.margin ?? 0),
          freeMargin: Number(wallet.freeMargin ?? resolvedBalance),
          marginLevelPercent: Number(wallet.marginLevelPercent ?? 100),
          totalDeposited: Number(wallet.totalDeposited ?? wallet.deposited ?? 0),
          totalWithdrawn: Number(wallet.totalWithdrawn ?? wallet.withdrawn ?? 0),
          todayPnL: Number(wallet.todayPnL ?? 0),
          allTimePnL: Number(wallet.allTimePnL ?? 0),
        };

        console.log("✅ Applied Formatted Balance:", formatted);

        if (accountMode === 'demo') {
          setDemoBalance(prev => ({ ...prev, ...formatted }));
        } else {
          setRealBalance(prev => ({ ...prev, ...formatted }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch wallet from backend:', err);
    }
  };

  useEffect(() => {
    refreshWallet();
  }, [accountMode]);

  // Selected market reference
  const selectedMarket = useMemo(() => {
    return markets.find(m => m.id === selectedMarketId) || markets[0];
  }, [markets, selectedMarketId]);

  // Generate historical candle data for the selected market
  const [candles, setCandles] = useState([]);

  useEffect(() => {
    const count = 120;
    const now = Math.floor(Date.now() / 1000);
    const intervalMap = {
      '1m': 60,
      '5m': 300,
      '15m': 900,
      '30m': 1800,
      '1h': 3600,
      '4h': 14400,
      '1D': 86400,
    };
    const step = intervalMap[timeframe] || 60;
    const generated = [];
    let currentPrice = selectedMarket.basePrice;

    for (let i = count; i >= 0; i--) {
      const time = now - i * step;
      const volatility = selectedMarket.basePrice * 0.0015;
      const delta = (Math.random() - 0.49) * volatility;
      const open = currentPrice;
      const close = open + delta;
      const high = Math.max(open, close) + Math.random() * volatility * 0.7;
      const low = Math.min(open, close) - Math.random() * volatility * 0.7;
      
      generated.push({
        time,
        open: Number(open.toFixed(selectedMarket.digits)),
        high: Number(high.toFixed(selectedMarket.digits)),
        low: Number(low.toFixed(selectedMarket.digits)),
        close: Number(close.toFixed(selectedMarket.digits)),
      });
      currentPrice = close;
    }
    setCandles(generated);
  }, [selectedMarketId, timeframe]);

  // Market live tick simulator (1-second tick heartbeat)
  useEffect(() => {
    const interval = setInterval(() => {
      setMarkets(prevMarkets => {
        return prevMarkets.map(m => {
          let change = 0;
          const randomFactor = Math.random();

          if (m.syntheticType === 'boom') {
            if (randomFactor > 0.96) {
              change = m.basePrice * 0.008;
            } else {
              change = -m.basePrice * 0.0002;
            }
          } else if (m.syntheticType === 'crash') {
            if (randomFactor > 0.96) {
              change = -m.basePrice * 0.008;
            } else {
              change = m.basePrice * 0.0002;
            }
          } else if (m.syntheticType === 'step') {
            change = (randomFactor > 0.5 ? 1 : -1) * 0.1;
          } else {
            const vol = m.category === 'synthetic' ? 0.002 : 0.0004;
            change = (randomFactor - 0.495) * m.currentBid * vol;
          }

          const newBid = Math.max(0.0001, Number((m.currentBid + change).toFixed(m.digits)));
          const newAsk = Number((newBid + m.spread).toFixed(m.digits));
          const change24 = Number((m.change24h + (change / m.basePrice) * 10).toFixed(2));
          const high24 = Math.max(m.high24h, newAsk);
          const low24 = Math.min(m.low24h, newBid);

          return {
            ...m,
            currentBid: newBid,
            currentAsk: newAsk,
            change24h: change24,
            high24h: high24,
            low24h: low24,
          };
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Update real-time candle bar with current selected market tick
  useEffect(() => {
    if (candles.length === 0) return;
    setCandles(prev => {
      const last = prev[prev.length - 1];
      const current = selectedMarket.currentBid;
      const updatedLast = {
        ...last,
        high: Math.max(last.high, current),
        low: Math.min(last.low, current),
        close: current,
      };
      return [...prev.slice(0, prev.length - 1), updatedLast];
    });
  }, [selectedMarket.currentBid]);

  // Update open positions and calculate live unrealized P&L across all trade types & auto-settle on expiration
  useEffect(() => {
    const marketMap = new Map();
    markets.forEach(m => marketMap.set(m.id, m));

    const now = Date.now();
    const expiredToSettle = [];

    setOpenPositions(prevPositions => {
      return prevPositions.map(pos => {
        if (pos.status !== 'open') return pos;
        const inst = marketMap.get(pos.instrumentId);
        if (!inst) return pos;

        const currentPrice = pos.orderType === 'buy' ? inst.currentBid : inst.currentAsk;
        const lastDigit = Number(String(currentPrice.toFixed(inst.digits)).slice(-1));
        const payoutRate = pos.payoutRate || 0.93;
        let unrealizedPnL = 0;
        let isWinning = false;

        switch (pos.contractType) {
          case 'cfd':
          case 'multipliers': {
            const mult = pos.contractType === 'multipliers' ? (pos.multiplier || 100) : (pos.lotSize || 1) * 20;
            const priceDiff = pos.orderType === 'buy' ? (currentPrice - pos.entryPrice) : (pos.entryPrice - currentPrice);
            unrealizedPnL = (pos.stakeKES * (priceDiff / pos.entryPrice)) * mult;
            if (pos.contractType === 'multipliers' && unrealizedPnL <= -pos.stakeKES) {
              unrealizedPnL = -pos.stakeKES;
              expiredToSettle.push({ ...pos, currentPrice, unrealizedPnL_KES: unrealizedPnL });
            }
            break;
          }
          case 'accumulators': {
            const ticksElapsed = Math.floor((now - pos.openTime) / 1000);
            const rate = (pos.growthRate || 2) / 100;
            const rangeLimit = inst.basePrice * 0.015;
            if (Math.abs(currentPrice - pos.entryPrice) > rangeLimit) {
              unrealizedPnL = -pos.stakeKES;
              expiredToSettle.push({ ...pos, currentPrice, unrealizedPnL_KES: unrealizedPnL });
            } else {
              unrealizedPnL = pos.stakeKES * (Math.pow(1 + rate, ticksElapsed) - 1);
            }
            break;
          }
          case 'touch_no_touch': {
            const barrier = pos.entryPrice + (pos.orderType === 'buy' ? (pos.barrierOffset || 0.5) : -(pos.barrierOffset || 0.5));
            const touched = pos.orderType === 'buy' ? currentPrice >= barrier : currentPrice <= barrier;
            isWinning = pos.sideLabel === 'Touch' ? touched : !touched;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            if (pos.sideLabel === 'Touch' && touched) {
              expiredToSettle.push({ ...pos, currentPrice, unrealizedPnL_KES: pos.stakeKES * payoutRate });
            }
            break;
          }
          case 'higher_lower':
          case 'turbos':
          case 'vanillas': {
            const strike = pos.entryPrice + (pos.orderType === 'buy' ? (pos.barrierOffset || 0) : -(pos.barrierOffset || 0));
            isWinning = pos.orderType === 'buy' ? currentPrice > strike : currentPrice < strike;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            break;
          }
          case 'matches_differs': {
            const matches = lastDigit === Number(pos.digitPrediction ?? 5);
            isWinning = pos.sideLabel === 'Matches' ? matches : !matches;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            break;
          }
          case 'over_under': {
            const target = Number(pos.digitPrediction ?? 5);
            isWinning = pos.sideLabel === 'Over' ? lastDigit > target : lastDigit < target;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            break;
          }
          case 'even_odd': {
            const isEven = lastDigit % 2 === 0;
            isWinning = pos.sideLabel === 'Even' ? isEven : !isEven;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            break;
          }
          case 'rise_fall':
          default: {
            isWinning = pos.riseFallDirection === 'rise' ? currentPrice > pos.entryPrice : currentPrice < pos.entryPrice;
            unrealizedPnL = isWinning ? pos.stakeKES * payoutRate : -pos.stakeKES;
            break;
          }
        }

        if (pos.expiryTime && now >= pos.expiryTime) {
          expiredToSettle.push({
            ...pos,
            currentPrice,
            unrealizedPnL_KES: Number(unrealizedPnL.toFixed(2)),
          });
        }

        return {
          ...pos,
          currentPrice,
          unrealizedPnL_KES: Number(unrealizedPnL.toFixed(2)),
        };
      });
    });

    if (expiredToSettle.length > 0) {
      expiredToSettle.forEach((pos) => settleClosedPosition(pos, 'expiry'));
    }
  }, [markets]);

  const settleClosedPosition = (pos, reason = 'manual') => {
    const netPnL = Number(pos.unrealizedPnL_KES || 0);
    const returnedAmount = Math.max(0, pos.stakeKES + netPnL);

    setOpenPositions(prev => prev.filter(p => p.id !== pos.id));
    setTradeHistory(prev => [
      {
        ...pos,
        status: 'closed',
        closeTime: Date.now(),
        closeReason: reason,
        realizedPnL_KES: netPnL,
      },
      ...prev,
    ]);

    const applySettlement = (prev) => ({
      ...prev,
      balance: Number((prev.balance + returnedAmount).toFixed(2)),
      availableBalance: Number((prev.availableBalance + returnedAmount).toFixed(2)),
      todayPnL: Number((prev.todayPnL + netPnL).toFixed(2)),
      allTimePnL: Number((prev.allTimePnL + netPnL).toFixed(2)),
    });

    if (pos.accountId === 'demo') {
      setDemoBalance(applySettlement);
    } else {
      setRealBalance(applySettlement);
    }
  };

  // Keep balances synchronized with open position margins
  useEffect(() => {
    const currentPositions = openPositions.filter(p => p.status === 'open' && p.accountId === accountMode);
    const totalMargin = currentPositions.reduce((acc, p) => acc + (['cfd', 'multipliers'].includes(p.contractType) ? p.stakeKES : 0), 0);
    const totalUnrealized = currentPositions.reduce((acc, p) => acc + p.unrealizedPnL_KES, 0);

    const updateBalance = (prev) => {
      const equity = prev.availableBalance + totalUnrealized;
      const freeMargin = Math.max(0, equity - totalMargin);
      const marginLevel = totalMargin > 0 ? (equity / totalMargin) * 100 : 100;
      return {
        ...prev,
        equity: Number(equity.toFixed(2)),
        marginUsed: Number(totalMargin.toFixed(2)),
        freeMargin: Number(freeMargin.toFixed(2)),
        marginLevelPercent: Number(marginLevel.toFixed(1)),
      };
    };

    if (accountMode === 'demo') {
      setDemoBalance(prev => updateBalance(prev));
    } else {
      setRealBalance(prev => updateBalance(prev));
    }
  }, [openPositions, accountMode]);

  const currentBalance = accountMode === 'demo' ? demoBalance : realBalance;

  // Open a new position (supports all 10 contract types)
  const openPosition = (params) => {
    if (params.stakeKES <= 0) {
      return { success: false, message: 'Invalid stake amount' };
    }

    if (currentBalance.availableBalance < params.stakeKES) {
      return { 
        success: false, 
        message: `Insufficient ${accountMode.toUpperCase()} balance. Available: KSh ${currentBalance.availableBalance.toLocaleString()}` 
      };
    }

    const entryPrice = params.orderType === 'buy' ? selectedMarket.currentAsk : selectedMarket.currentBid;
    const now = Date.now();
    const duration = params.durationSeconds || 30;
    const isContinuous = ['cfd', 'multipliers', 'accumulators'].includes(params.contractType);
    const expiryTime = !isContinuous ? now + duration * 1000 : undefined;
    const payoutRate = params.payoutRate || selectedMarket.riseFallPayoutRate || 0.93;
    const potentialPayoutKES = !isContinuous ? params.stakeKES * (1 + payoutRate) : undefined;

    const newPosition = {
      id: `pos-${now}-${Math.random().toString(36).substring(2, 7)}`,
      accountId: accountMode,
      instrumentId: selectedMarket.id,
      symbol: selectedMarket.symbol,
      name: selectedMarket.name,
      orderType: params.orderType,
      contractType: params.contractType || 'rise_fall',
      tradeTypeLabel: params.tradeTypeLabel || 'Rise/Fall',
      sideLabel: params.sideLabel || 'Rise',
      lotSize: params.lotSize || 0.1,
      stakeKES: params.stakeKES,
      entryPrice,
      currentPrice: entryPrice,
      stopLoss: params.stopLoss,
      takeProfit: params.takeProfit,
      digitPrediction: params.digitPrediction,
      multiplier: params.multiplier,
      growthRate: params.growthRate,
      barrierOffset: params.barrierOffset,
      unrealizedPnL_KES: 0,
      openTime: now,
      status: 'open',
      riseFallDirection: params.riseFallDirection,
      durationSeconds: duration,
      expiryTime,
      potentialPayoutKES,
      payoutRate,
    };

    if (accountMode === 'demo') {
      setDemoBalance(prev => ({
        ...prev,
        balance: prev.balance - params.stakeKES,
        availableBalance: prev.availableBalance - params.stakeKES,
      }));
    } else {
      setRealBalance(prev => ({
        ...prev,
        balance: prev.balance - params.stakeKES,
        availableBalance: prev.availableBalance - params.stakeKES,
      }));
    }

    setOpenPositions(prev => [newPosition, ...prev]);
    return { success: true, message: 'Order executed successfully.' };
  };

  const closePosition = (positionId, reason = 'manual') => {
    const target = openPositions.find(p => p.id === positionId);
    if (!target) return;
    settleClosedPosition(target, reason);
  };

  const resetDemoBalance = () => {
    setDemoBalance({
      currency: 'KES',
      balance: DEMO_STARTING_BALANCE,
      availableBalance: DEMO_STARTING_BALANCE,
      equity: DEMO_STARTING_BALANCE,
      marginUsed: 0,
      freeMargin: DEMO_STARTING_BALANCE,
      marginLevelPercent: 100,
      totalDeposited: 0,
      totalWithdrawn: 0,
      todayPnL: 0,
      allTimePnL: 0,
    });
  };

  const depositViaMpesa = async (phone, amountKES) => {
    await refreshWallet();
    return { success: true, message: 'Deposit initiated.' };
  };

  const requestWithdrawal = (phoneOrAccount, amountKES, method) => {
    return { success: true, message: 'Withdrawal requested.' };
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleFavorite = (instrumentId) => {
    setMarkets(prev => prev.map(m => m.id === instrumentId ? { ...m, isFavorite: !m.isFavorite } : m));
  };

  return (
    <TradingContext.Provider
      value={{
        accountMode,
        setAccountMode,
        markets,
        selectedMarket,
        setSelectedMarketId,
        balances: { demo: demoBalance, real: realBalance },
        currentBalance,
        openPositions,
        tradeHistory,
        transactions,
        notifications,
        candles,
        timeframe,
        setTimeframe,
        openPosition,
        closePosition,
        resetDemoBalance,
        depositViaMpesa,
        requestWithdrawal,
        markNotificationRead,
        clearNotifications,
        toggleFavorite,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        refreshWallet,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
};

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
};