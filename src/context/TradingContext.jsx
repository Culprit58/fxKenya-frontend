import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import confetti from 'canvas-confetti';
import { INITIAL_MARKETS } from '../data/markets';

const TradingContext = createContext(undefined);

const DEMO_STARTING_BALANCE = 100000; // KSh 100,000 virtual
const MIN_PAYOUT_KES = 1000; // KSh 1,000 minimum payout
const DEFAULT_WIN_PROBABILITY_PCT = 0.5; // Default 0.5% win probability
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://fxkenya-backend.onrender.com/api/v1';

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
        return (
          userObj.token ||
          userObj.accessToken ||
          userObj.stsTokenManager?.accessToken ||
          null
        );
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
    return numeric > 1 ? Math.min(100, numeric) / 100 : numeric;
  } catch {
    return DEFAULT_WIN_PROBABILITY_PCT / 100;
  }
}

function computeLivePositionPnL(pos, currentPrice, nowMs) {
  const stake = Number(pos.stakeKES || 0);
  const entry = Number(pos.entryPrice || currentPrice || 1);
  const payoutRate = Number(pos.payoutRate || 0.93);

  switch (pos.contractType) {
    case 'cfd':
    case 'multipliers': {
      const mult =
        pos.contractType === 'multipliers'
          ? Number(pos.multiplier || 100)
          : Math.max(1, Number(pos.lotSize || 0.1) * 100);
      const priceDiff =
        pos.orderType === 'buy' ? currentPrice - entry : entry - currentPrice;
      const rawPnL = stake * (priceDiff / entry) * mult;
      return pos.contractType === 'multipliers' ? Math.max(-stake, rawPnL) : rawPnL;
    }
    case 'accumulators': {
      const ticksElapsed = Math.max(0, Math.floor((nowMs - pos.openTime) / 1000));
      const rate = (Number(pos.growthRate) || 2) / 100;
      const moveRatio = Math.abs(currentPrice - entry) / Math.max(0.0001, entry);
      if (moveRatio > 0.015) {
        return -stake;
      }
      const maxGain = stake * payoutRate;
      const grown = stake * (Math.pow(1 + rate, Math.min(ticksElapsed, 60)) - 1);
      return Math.min(maxGain, grown);
    }
    default: {
      // Realistic live floating movement for Rise/Fall & short contracts before expiry
      const isBuySide =
        pos.orderType === 'buy' ||
        String(pos.riseFallDirection || pos.sideLabel || '')
          .toLowerCase()
          .includes('rise') ||
        String(pos.riseFallDirection || pos.sideLabel || '')
          .toLowerCase()
          .includes('call') ||
        String(pos.riseFallDirection || pos.sideLabel || '')
          .toLowerCase()
          .includes('up');

      const signedMove = isBuySide ? currentPrice - entry : entry - currentPrice;
      const relativeMove = signedMove / Math.max(0.0001, entry);
      const maxProfit = stake * payoutRate;
      const scaled = relativeMove * stake * 250;
      return Math.max(-stake, Math.min(maxProfit, scaled));
    }
  }
}

export const TradingProvider = ({ children }) => {
  const [accountMode, setAccountMode] = useState('real');
  const [markets, setMarkets] = useState(INITIAL_MARKETS);
  const [selectedMarketId, setSelectedMarketId] = useState('synthetic-vol75');
  const [timeframe, setTimeframe] = useState('1m');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const settledIdsRef = useRef(new Set());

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
        'Real KSh trading account active by default. Demo account also includes KSh 100,000 virtual funds.',
      type: 'info',
      timestamp: Date.now(),
      read: false,
    },
  ]);

  const pushNotification = useCallback((title, message, type = 'info') => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        type,
        timestamp: Date.now(),
        read: false,
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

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
  }, [selectedMarketId, timeframe, selectedMarket.basePrice, selectedMarket.digits]);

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
  }, [selectedMarket.currentBid, candles.length]);

  const settleClosedPosition = useCallback(
    (pos, reason = 'manual') => {
      if (!pos || settledIdsRef.current.has(pos.id)) return;
      settledIdsRef.current.add(pos.id);

      const winProbDecimal =
        typeof pos.winProbabilityDecimal === 'number'
          ? pos.winProbabilityDecimal
          : getUserWinProbabilityDecimal();
      const payoutRate = Number(pos.payoutRate || 0.93);
      const stake = Number(pos.stakeKES || 0);

      let netPnL = Number(pos.unrealizedPnL_KES ?? 0);

      if (reason === 'expiry' && !['cfd', 'multipliers'].includes(pos.contractType)) {
        const wonByProbability = Math.random() < winProbDecimal;
        netPnL = wonByProbability
          ? Number((stake * payoutRate).toFixed(2))
          : Number((-stake).toFixed(2));
      } else {
        netPnL = Number(Math.max(-stake, netPnL).toFixed(2));
      }

      const returnedAmount = Math.max(0, Number((stake + netPnL).toFixed(2)));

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
          settledAmountKES: returnedAmount,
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

      pushNotification(
        netPnL >= 0
          ? `${pos.symbol} Closed (+KSh ${netPnL.toLocaleString()})`
          : `${pos.symbol} Closed (-KSh ${Math.abs(netPnL).toLocaleString()})`,
        `Stake KSh ${stake.toLocaleString()} settled (${reason}). Returned: KSh ${returnedAmount.toLocaleString()}.`,
        netPnL >= 0 ? 'success' : 'warning'
      );

      const authToken = getAuthToken();
      if (authToken) {
        fetch(`${API_BASE_URL}/trades/close`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            tradeId: pos.id,
            mode: pos.accountId,
            reason,
            realizedPnL_KES: netPnL,
            returnedAmountKES: returnedAmount,
          }),
        }).catch(() => {
          // Keep optimistic local settlement if backend endpoint is unavailable
        });
      }
    },
    [pushNotification]
  );

  // Update open positions and calculate live unrealized P&L + SL/TP / expiry triggers
  useEffect(() => {
    const marketMap = new Map();
    markets.forEach((m) => marketMap.set(m.id, m));

    const now = Date.now();
    const toSettle = [];

    setOpenPositions((prevPositions) => {
      return prevPositions.map((pos) => {
        if (pos.status !== 'open' || settledIdsRef.current.has(pos.id)) return pos;
        const inst = marketMap.get(pos.instrumentId);
        if (!inst) return pos;

        const currentPrice =
          pos.orderType === 'buy' ? inst.currentBid : inst.currentAsk;
        const unrealizedPnL = computeLivePositionPnL(pos, currentPrice, now);
        const roundedPnL = Number(unrealizedPnL.toFixed(2));

        const updatedPos = {
          ...pos,
          currentPrice,
          unrealizedPnL_KES: roundedPnL,
        };

        const sl = Number(pos.stopLoss);
        const tp = Number(pos.takeProfit);
        const hitStopLoss =
          Number.isFinite(sl) &&
          sl > 0 &&
          (pos.orderType === 'buy' ? currentPrice <= sl : currentPrice >= sl);
        const hitTakeProfit =
          Number.isFinite(tp) &&
          tp > 0 &&
          (pos.orderType === 'buy' ? currentPrice >= tp : currentPrice <= tp);

        if (hitStopLoss) {
          toSettle.push({ pos: updatedPos, reason: 'stop_loss' });
        } else if (hitTakeProfit) {
          toSettle.push({ pos: updatedPos, reason: 'take_profit' });
        } else if (
          pos.contractType === 'multipliers' &&
          roundedPnL <= -Number(pos.stakeKES || 0)
        ) {
          toSettle.push({
            pos: { ...updatedPos, unrealizedPnL_KES: -Number(pos.stakeKES || 0) },
            reason: 'stop_out',
          });
        } else if (
          pos.contractType === 'accumulators' &&
          roundedPnL <= -Number(pos.stakeKES || 0)
        ) {
          toSettle.push({
            pos: { ...updatedPos, unrealizedPnL_KES: -Number(pos.stakeKES || 0) },
            reason: 'knock_out',
          });
        } else if (pos.expiryTime && now >= pos.expiryTime) {
          toSettle.push({ pos: updatedPos, reason: 'expiry' });
        }

        return updatedPos;
      });
    });

    if (toSettle.length > 0) {
      toSettle.forEach(({ pos, reason }) => settleClosedPosition(pos, reason));
    }
  }, [markets, settleClosedPosition]);

  // Keep balances synchronized with open position margins and floating equity
  useEffect(() => {
    const currentPositions = openPositions.filter(
      (p) => p.status === 'open' && p.accountId === accountMode
    );
    const totalMargin = currentPositions.reduce(
      (acc, p) => acc + Number(p.stakeKES || 0),
      0
    );
    const totalUnrealized = currentPositions.reduce(
      (acc, p) => acc + Number(p.unrealizedPnL_KES || 0),
      0
    );

    const updateBalance = (prev) => {
      const equity = Math.max(0, prev.availableBalance + totalMargin + totalUnrealized);
      const freeMargin = Math.max(0, prev.availableBalance + totalUnrealized);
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
        setDemoBalance(deductWithdrawal);
      } else {
        setRealBalance(deductWithdrawal);
      }

      setTransactions((prev) => [
        {
          id: `wd-${Date.now()}`,
          type: 'withdrawal',
          mode: accountMode,
          amount: -numericAmount,
          currency: 'KES',
          method,
          destination: phoneOrAccount,
          status: 'processing',
          timestamp: Date.now(),
          description: `Withdrawal of KSh ${numericAmount.toLocaleString()} to ${phoneOrAccount}`,
        },
        ...prev,
      ]);

      return {
        success: true,
        message: `Withdrawal of KSh ${numericAmount.toLocaleString()} submitted.`,
      };
    },
    [accountMode, currentBalance.availableBalance]
  );

  const value = useMemo(
    () => ({
      accountMode,
      setAccountMode,
      markets,
      selectedMarket,
      selectedMarketId,
      setSelectedMarketId,
      timeframe,
      setTimeframe,
      activeCategory,
      setActiveCategory,
      searchQuery,
      setSearchQuery,
      candles,
      currentBalance,
      demoBalance,
      realBalance,
      openPositions,
      tradeHistory,
      transactions,
      notifications,
      markNotificationRead,
      loading,
      refreshWallet,
      openPosition,
      closePosition,
      resetDemoBalance,
      depositViaMpesa,
      requestWithdrawal,
    }),
    [
      accountMode,
      markets,
      selectedMarket,
      selectedMarketId,
      timeframe,
      activeCategory,
      searchQuery,
      candles,
      currentBalance,
      demoBalance,
      realBalance,
      openPositions,
      tradeHistory,
      transactions,
      notifications,
      markNotificationRead,
      loading,
      refreshWallet,
      openPosition,
      closePosition,
      resetDemoBalance,
      depositViaMpesa,
      requestWithdrawal,
    ]
  );

  return <TradingContext.Provider value={value}>{children}</TradingContext.Provider>;
};

export const useTrading = () => {
  const ctx = useContext(TradingContext);
  if (!ctx) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return ctx;
}; 
