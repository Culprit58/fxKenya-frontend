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

const FALLBACK_MARKET = {
  id: 'synthetic-vol75',
  symbol: 'VOL75',
  name: 'Volatility 75 Index',
  category: 'synthetic',
  basePrice: 1000,
  currentBid: 1000,
  currentAsk: 1000.5,
  spread: 0.5,
  digits: 2,
  change24h: 0,
  high24h: 1005,
  low24h: 995,
  riseFallPayoutRate: 0.93,
};

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getAuthToken() {
  try {
    return (
      localStorage.getItem('fxke_token') ||
      localStorage.getItem('fx_kenya_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      (() => {
        const userObj = JSON.parse(localStorage.getItem('fxke_user') || '{}');
        return (
          userObj.token ||
          userObj.accessToken ||
          userObj.stsTokenManager?.accessToken ||
          null
        );
      })()
    );
  } catch {
    return null;
  }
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
  const safeMarkets =
    Array.isArray(INITIAL_MARKETS) && INITIAL_MARKETS.length > 0
      ? INITIAL_MARKETS
      : [FALLBACK_MARKET];

  const [accountMode, setAccountMode] = useState('real');
  const [markets, setMarkets] = useState(safeMarkets);
  const [selectedMarketId, setSelectedMarketId] = useState('synthetic-vol75');
  const [timeframe, setTimeframe] = useState('1m');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const settledIdsRef = useRef(new Set());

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

  const refreshWallet = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    setLoading(true);
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      const [walletRes, historyRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/wallet?mode=${accountMode}`, { headers }),
        fetch(`${API_BASE_URL}/trading/history?mode=${accountMode}`, { headers }),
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

  const selectedMarket = useMemo(() => {
    return (
      (Array.isArray(markets) &&
        (markets.find((m) => m.id === selectedMarketId) || markets[0])) ||
      FALLBACK_MARKET
    );
  }, [markets, selectedMarketId]);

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
    const base = Number(selectedMarket?.basePrice || 1000);
    const digits = Number(selectedMarket?.digits ?? 2);
    let currentPrice = base;

    for (let i = count; i >= 0; i--) {
      const time = now - i * step;
      const volatility = base * 0.0015;
      const delta = (Math.random() - 0.49) * volatility;
      const open = currentPrice;
      const close = open + delta;
      const high = Math.max(open, close) + Math.random() * volatility * 0.7;
      const low = Math.min(open, close) - Math.random() * volatility * 0.7;

      generated.push({
        time,
        open: Number(open.toFixed(digits)),
        high: Number(high.toFixed(digits)),
        low: Number(low.toFixed(digits)),
        close: Number(close.toFixed(digits)),
      });
      currentPrice = close;
    }
    setCandles(generated);
  }, [selectedMarketId, timeframe, selectedMarket?.basePrice, selectedMarket?.digits]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarkets((prevMarkets) =>
        (prevMarkets || []).map((m) => {
          const base = Number(m.basePrice || 1000);
          const bid = Number(m.currentBid || base);
          const spread = Number(m.spread || 0.5);
          const digits = Number(m.digits ?? 2);
          let change = 0;
          const randomFactor = Math.random();

          if (m.syntheticType === 'boom') {
            change = randomFactor > 0.96 ? base * 0.008 : -base * 0.0002;
          } else if (m.syntheticType === 'crash') {
            change = randomFactor > 0.96 ? -base * 0.008 : base * 0.0002;
          } else if (m.syntheticType === 'step') {
            change = (randomFactor > 0.5 ? 1 : -1) * 0.1;
          } else {
            const vol = m.category === 'synthetic' ? 0.002 : 0.0004;
            change = (randomFactor - 0.495) * bid * vol;
          }

          const newBid = Math.max(0.0001, Number((bid + change).toFixed(digits)));
          const newAsk = Number((newBid + spread).toFixed(digits));
          const change24 = Number(
            (Number(m.change24h || 0) + (change / Math.max(0.0001, base)) * 10).toFixed(2)
          );
          const high24 = Math.max(Number(m.high24h || newAsk), newAsk);
          const low24 = Math.min(Number(m.low24h || newBid), newBid);

          return {
            ...m,
            currentBid: newBid,
            currentAsk: newAsk,
            change24h: change24,
            high24h: high24,
            low24h: low24,
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!Array.isArray(candles) || candles.length === 0) return;
    setCandles((prev) => {
      if (!Array.isArray(prev) || prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (!last) return prev;
      const current = Number(selectedMarket?.currentBid ?? last.close ?? 0);
      const updatedLast = {
        ...last,
        high: Math.max(last.high, current),
        low: Math.min(last.low, current),
        close: current,
      };
      return [...prev.slice(0, prev.length - 1), updatedLast];
    });
  }, [selectedMarket?.currentBid, candles.length]);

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
          // Ignore canvas-confetti errors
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
        fetch(`${API_BASE_URL}/trading`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            ...newPosition,
            mode: accountMode,
          }),
        }).catch(() => {
          // Keep optimistic local trade execution if backend endpoint is unavailable
        });
      }

      return {
        success: true,
        message: `KSh ${stakeKES.toLocaleString()} stake placed on ${newPosition.symbol}.`,
        position: newPosition,
      };
    },
    [accountMode, demoBalance, realBalance, markets, selectedMarket, pushNotification]
  );

  const closePosition = useCallback(
    (positionId, reason = 'manual') => {
      const target = (openPositions || []).find((p) => p.id === positionId);
      if (!target) return { success: false, message: 'Position not found.' };
      settleClosedPosition(target, reason);
      return { success: true, message: 'Position closed.' };
    },
    [openPositions, settleClosedPosition]
  );

  const resetDemoBalance = useCallback(() => {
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
  }, []);

  const depositViaMpesa = useCallback(
    async (amountKES = 0, phone = '') => {
      const numeric = Number(amountKES || 0);
      await refreshWallet();
      if (numeric > 0) {
        setTransactions((prev) => [
          {
            id: `tx-${Date.now()}`,
            type: 'deposit',
            mode: accountMode,
            amount: numeric,
            currency: 'KES',
            phone,
            status: 'pending',
            timestamp: Date.now(),
            description: `M-Pesa deposit request for KSh ${numeric.toLocaleString()}`,
          },
          ...prev,
        ]);
      }
      return { success: true, message: 'Deposit initiated.' };
    },
    [accountMode, refreshWallet]
  );

  const requestWithdrawal = useCallback(
    (phoneOrAccount, amountKES, method = 'mpesa') => {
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
          message: `Insufficient available balance. Available: KSh ${Number(
            currentBalance.availableBalance
          ).toLocaleString()}.`,
        };
      }

      const deductWithdrawal = (prev) => ({
        ...prev,
        balance: Number((prev.balance - numericAmount).toFixed(2)),
        availableBalance: Number((prev.availableBalance - numericAmount).toFixed(2)),
        totalWithdrawn: Number((prev.totalWithdrawn + numericAmount).toFixed(2)),
      });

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
