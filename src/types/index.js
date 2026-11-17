/**
 * FX Kenya - Data Models & Constants (JavaScript Migration)
 * Converted from index.ts. TypeScript interfaces and type definitions have been 
 * stripped, leaving documentation constants and schema definitions where useful 
 * at runtime.
 */

export const MARKET_CATEGORIES = Object.freeze({
  FOREX: 'forex',
  RISE_FALL: 'rise_fall',
  SYNTHETIC: 'synthetic',
  CRYPTO: 'crypto',
  COMMODITIES: 'commodities',
  STOCKS: 'stocks',
  INDICES: 'indices'
});

export const ORDER_TYPES = Object.freeze({
  BUY: 'buy',
  SELL: 'sell'
});

export const CONTRACT_TYPES = Object.freeze({
  CFD: 'cfd',
  RISE_FALL: 'rise_fall'
});

export const SYNTHETIC_TYPES = Object.freeze({
  VOLATILITY: 'volatility',
  BOOM: 'boom',
  CRASH: 'crash',
  STEP: 'step',
  JUMP: 'jump'
});

export const KYC_STATUS = Object.freeze({
  UNVERIFIED: 'unverified',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
});

export const TRANSACTION_TYPES = Object.freeze({
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  TRADE_SETTLEMENT: 'trade_settlement',
  DEMO_RESET: 'demo_reset'
});

export const PAYMENT_METHODS = Object.freeze({
  MPESA: 'mpesa',
  CARD: 'card',
  BANK_TRANSFER: 'bank_transfer',
  SYSTEM: 'system'
});