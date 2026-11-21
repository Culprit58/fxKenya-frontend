import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { INITIAL_MARKETS } from '../data/markets';

const TradingContext = createContext(undefined);

const DEMO_STARTING_BALANCE = 1000000; // KSh 1,000,000 virtual
const MIN_PAYOUT_KES = 1000; // KSh 1,000 minimum payout
const DEFAULT_WIN_PROBABILITY_PCT = 0.5; // Default 0.5% win probability
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://fxkenya-backend.onrender.com/api/v1';

const HISTORY_STORAGE_KEY = 'fxke_trade_history_v1';
const POSITIONS_STORAGE_KEY = 'fxke_open_positions_v1';
const TRANSACTIONS_STORAGE_KEY = 'fxke_transactions_v1';

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getAuthToken() {
  return (
    localStorage.getItem('fxke_token') ||
    localStorage.getItem('fx_kenya_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    (() => {
      try {
        const userObj = JSON.parse(localStorage.getItem('fxke_user') || '{}');
        return userObj.token || userObj.accessToken || userObj.stsTokenManager?.accessToken || null;
      } catch {
        return null;
      }
    })()
  );
}

function getUserWinProbabilityDecimal() {
  try {
    const userObj = JSON.parse(localStorage.getItem('fxke_user') || '{}');
    const rawProb =
      userObj.win_probability ??
      userObj.winProbability ??
      userObj.win_rate ??
      userObj.winRate ??
      DEFAULT_WIN_PROBABILITY_PCT;
    const numeric = Number(rawProb);
    if (!Number.isFinite(numeric) || numeric < 0) {
      return DEFAULT_WIN_PROBABILITY_PCT / 100;
    }
    // If value is already a decimal <= 1 and explicitly marked as decimal, or > 1 treated as percentage:
    // Default is 0.5% => 0.005
    return numeric > 1 ? Math.min(100, numeric) / 100 : numeric;
  } catch {
    return DEFAULT_WIN_PROBABILITY_PCT / 100;
  }
}

export const TradingProvider = ({ children }) => {
  const [accountMode, setAccountMode] = useState('demo');
  const [markets, setMarkets] = useState(INITIAL_MARKETS);
  const [selectedMarketId, setSelectedMarketId] = useState('synthetic-vol75');
  const [timeframe, setTimeframe] = useState('1m');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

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

  // Persistent trades, positions, and transactions
  const [openPositions, setOpenPositions] = useState(() =>
    readStoredJson(POSITIONS_STORAGE_KEY, [])
  );
  const [tradeHistory, setTradeHistory] = useState(() =>
    readStoredJson(HISTORY_STORAGE_KEY, [])
  );
  const [transactions, setTransactions] = useState(() =>
    readStoredJson(TRANSACTIONS_STORAGE_KEY, [])
  );

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Welcome to FX Kenya',
      message:
        'Demo account initialized with KSh 1,000,000 virtual balance. Trade synthetic indices, forex, & crypto 24/7.',
      type: 'info',
      timestamp: Date.now(),
      read: false,
    },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(POSITIONS_STORAGE_KEY, JSON.stringify(openPositions));
    } catch {
      // Ignore storage quota errors
    }
  }, [openPositions]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(tradeHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [tradeHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  // --- REFRESH WALLET & TRADE HISTORY ---
  const refreshWallet = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      return;
    }

    setLoading(true);
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      const [walletRes, historyRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/wallet?mode=${accountMode}`, { headers }),
        fetch(`${API_BASE_URL}/trades/history?mode=${accountMode}`, { headers }),
      ]);

      if (walletRes.status === 'fulfilled' && walletRes.value.ok) {
        const data = await walletRes.value.json();
        if (data && (data.success || data.wallet || data.balance !== undefined)) {
          const wallet = data.wallet || data.data || data;
          const resolvedBalance = Number(
            wallet.availableBalance ?? wallet.balance ?? wallet.cash ?? wallet.available ?? 0
          );
          const resolvedEquity = Number(wallet.equity ?? resolvedBalance);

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

          if (accountMode === 'demo') {
            setDemoBalance((prev) => ({ ...prev, ...formatted }));
          } else {
            setRealBalance((prev) => ({ ...prev, ...formatted }));
          }
        }
      }

      if (historyRes.status === 'fulfilled' && historyRes.value.ok) {
        const hData = await historyRes.value.json();
        const remoteHistory = Array.isArray(hData?.trades)
          ? hData.trades
          : Array.isArray(hData?.history)
          ? hData.history
          : null;

        if (remoteHistory && remoteHistory.length > 0) {
          setTradeHistory((prev) => {
            const seen = new Set(remoteHistory.map((t) => t.id));
            const localOnly = prev.filter((t) => !seen.has(t.id));
            return [...remoteHistory, ...localOnly];
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch wallet/history from backend:', err);
    } finally {
      setLoading(false);
    }
  }, [accountMode]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  // Selected market reference
  const selectedMarket = useMemo(() => {
    return markets.find((m) => m.id === selectedMarketId) || markets[0];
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
      setMarkets((prevMarkets) => {
        return prevMarkets.map((m) => {
          let change = 0;
          const randomFactor = Math.random();

          if (m.syntheticType === 'boom') {
            change = randomFactor > 0.96 ? m.basePrice * 0.008 : -m.basePrice * 0.0002;
          } else if (m.syntheticType === 'crash') {
            change = randomFactor > 0.96 ? -m.basePrice * 0.008 : m.basePrice * 0.0002;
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
    setCandles((prev) => {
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

  const settleClosedPosition = useCallback((pos, reason = 'manual') => {
    const winProbDecimal =
      typeof pos.winProbabilityDecimal === 'number'
        ? pos.winProbabilityDecimal
        : getUserWinProbabilityDecimal();
    const payoutRate = pos.payoutRate || 0.93;

    let netPnL = Number(pos.unrealizedPnL_KES ?? 0);

    if (reason === 'expiry' && !['cfd', 'multipliers'].includes(pos.contractType)) {
      const wonByProbability = Math.random() < winProbDecimal;
      netPnL = wonByProbability
        ? Number((pos.stakeKES * payoutRate).toFixed(2))
        : Number((-pos.stakeKES).toFixed(2));
    }

    const returnedAmount = Math.max(0, pos.stakeKES + netPnL);

    if (netPnL > 0) {
      try {
        confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
      } catch {
        // Ignore canvas-confetti errors in non-DOM test environments
      }
    }

    setOpenPositions((prev) => prev.filter((p) => p.id !== pos.id));
    setTradeHistory((prev) => [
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
  }, []);

  // Update open positions and calculate live unrealized P&L across trade types & auto-settle on expiration
  useEffect(() => {
    const marketMap = new Map();
    markets.forEach((m) => marketMap.set(m.id, m));

    const now = Date.now();
    const expiredToSettle = [];

    setOpenPositions((prevPositions) => {
      return prevPositions.map((pos) => {
        if (pos.status !== 'open') return pos;
        const inst = marketMap.get(pos.instrumentId);
        if (!inst) return pos;

        const currentPrice = pos.orderType === 'buy' ? inst.currentBid : inst.currentAsk;
        const payoutRate = pos.payoutRate || 0.93;
        let unrealizedPnL = 0;

        switch (pos.contractType) {
          case 'cfd':
          case 'multipliers': {
            const mult =
              pos.contractType === 'multipliers'
                ? pos.multiplier || 100
                : (pos.lotSize || 1) * 20;
            const priceDiff =
              pos.orderType === 'buy'
                ? currentPrice - pos.entryPrice
                : pos.entryPrice - currentPrice;
            unrealizedPnL = pos.stakeKES * (priceDiff / pos.entryPrice) * mult;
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
          default: {
            unrealizedPnL = Number(pos.unrealizedPnL_KES ?? 0);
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
  }, [markets, settleClosedPosition]);

  // Keep balances synchronized with open position margins
  useEffect(() => {
    const currentPositions = openPositions.filter(
      (p) => p.status === 'open' && p.accountId === accountMode
    );
    const totalMargin = currentPositions.reduce(
      (acc, p) => acc + (['cfd', 'multipliers'].includes(p.contractType) ? p.stakeKES : 0),
      0
    );
    const totalUnrealized = currentPositions.reduce(
      (acc, p) => acc + Number(p.unrealizedPnL_KES || 0),
      0
    );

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
      setDemoBalance((prev) => updateBalance(prev));
    } else {
      setRealBalance((prev) => updateBalance(prev));
    }
  }, [openPositions, accountMode]);

  const currentBalance = accountMode === 'demo' ? demoBalance : realBalance;

  // Open a new position
  const openPosition = (params) => {
    const stakeKES = Number(params.stakeKES || 0);
    if (stakeKES <= 0) {
      return { success: false, message: 'Invalid stake amount' };
    }

    if (currentBalance.availableBalance < stakeKES) {
      return {
        success: false,
        message: `Insufficient ${accountMode.toUpperCase()} balance. Available: KSh ${currentBalance.availableBalance.toLocaleString()}`,
      };
    }

    const entryPrice =
      params.orderType === 'buy' ? selectedMarket.currentAsk : selectedMarket.currentBid;
    const now = Date.now();
    const duration = params.durationSeconds || 30;
    const isContinuous = ['cfd', 'multipliers', 'accumulators'].includes(params.contractType);
    const expiryTime = !isContinuous ? now + duration * 1000 : undefined;
    const payoutRate = params.payoutRate || selectedMarket.riseFallPayoutRate || 0.93;
    const potentialPayoutKES = !isContinuous ? stakeKES * (1 + payoutRate) : undefined;
    const winProbabilityDecimal = getUserWinProbabilityDecimal();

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
      stakeKES,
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
      winProbabilityDecimal,
    };

    if (accountMode === 'demo') {
      setDemoBalance((prev) => ({
        ...prev,
        balance: prev.balance - stakeKES,
        availableBalance: prev.availableBalance - stakeKES,
      }));
    } else {
      setRealBalance((prev) => ({
        ...prev,
        balance: prev.balance - stakeKES,
        availableBalance: prev.availableBalance - stakeKES,
      }));
    }

    setOpenPositions((prev) => [newPosition, ...prev]);
    return { success: true, message: 'Order executed successfully.' };
  };

  const closePosition = (positionId, reason = 'manual') => {
    const target = openPositions.find((p) => p.id === positionId);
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

  const depositViaMpesa = async () => {
    await refreshWallet();
    return { success: true, message: 'Deposit initiated.' };
  };

  const requestWithdrawal = (phoneOrAccount, amountKES, method = 'mpesa') => {
    const numericAmount = Number(amountKES || 0);
    if (!Number.isFinite(numericAmount) || numericAmount < MIN_PAYOUT_KES) {
      return {
        success: false,
        message: `Minimum payout is KSh ${MIN_PAYOUT_KES.toLocaleString()}.`,
      };
    }

    if (currentBalance.availableBalance < numericAmount) {
      return {
        success: false,
        message: `Insufficient available balance. Minimum payout is KSh ${MIN_PAYOUT_KES.toLocaleString()}.`,
      };
    }

    const tx = {
      id: `wd-${Date.now()}`,
      type: 'withdrawal',
      method,
      destination: phoneOrAccount,
      amountKES: numericAmount,
      status: 'pending',
      timestamp: Date.now(),
    };

    setTransactions((prev) => [tx, ...prev]);
    return {
      success: true,
      message: `Withdrawal request of KSh ${numericAmount.toLocaleString()} submitted.`,
    };
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleFavorite = (instrumentId) => {
    setMarkets((prev) =>
      prev.map((m) => (m.id === instrumentId ? { ...m, isFavorite: !m.isFavorite } : m))
    );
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
        loading,
        isLoading: loading,
        minPayoutKES: MIN_PAYOUT_KES,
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