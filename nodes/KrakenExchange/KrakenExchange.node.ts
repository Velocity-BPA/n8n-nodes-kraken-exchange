/**
 * Copyright (c) 2026 Velocity BPA
 * 
 * Licensed under the Business Source License 1.1 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * 
 *     https://github.com/VelocityBPA/n8n-nodes-krakenexchange/blob/main/LICENSE
 * 
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
  NodeApiError,
} from 'n8n-workflow';

import * as crypto from 'crypto';
import { createHash, createHmac } from 'crypto';

export class KrakenExchange implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Kraken Exchange',
    name: 'krakenexchange',
    icon: 'file:krakenexchange.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Interact with the Kraken Exchange API',
    defaults: {
      name: 'Kraken Exchange',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'krakenexchangeApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Market',
            value: 'market',
          },
          {
            name: 'Order',
            value: 'order',
          },
          {
            name: 'Trade',
            value: 'trade',
          },
          {
            name: 'Account',
            value: 'account',
          },
          {
            name: 'Ledger',
            value: 'ledger',
          },
          {
            name: 'Funding',
            value: 'funding',
          },
          {
            name: 'Earn',
            value: 'earn',
          },
          {
            name: 'Export',
            value: 'export',
          }
        ],
        default: 'market',
      },
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['market'] } },
  options: [
    {
      name: 'Get Asset Pairs',
      value: 'getAssetPairs',
      description: 'Get tradable asset pairs with fees, lot sizes, and minimum order sizes',
      action: 'Get asset pairs',
    },
    {
      name: 'Get Assets',
      value: 'getAssets',
      description: 'Get info about assets (decimals, display name, status)',
      action: 'Get assets',
    },
    {
      name: 'Get OHLC',
      value: 'getOhlc',
      description: 'Get OHLC candle data (up to 720 entries)',
      action: 'Get OHLC candles',
    },
    {
      name: 'Get Order Book',
      value: 'getOrderBook',
      description: 'Get order book bids and asks for a pair',
      action: 'Get order book',
    },
    {
      name: 'Get Recent Spreads',
      value: 'getRecentSpreads',
      description: 'Get recent bid/ask spread data',
      action: 'Get recent spreads',
    },
    {
      name: 'Get Recent Trades',
      value: 'getRecentTrades',
      description: 'Get recent public trades (up to 1000)',
      action: 'Get recent trades',
    },
    {
      name: 'Get Server Time',
      value: 'getServerTime',
      description: 'Get the current Kraken server time (useful for nonce/clock checks)',
      action: 'Get server time',
    },
    {
      name: 'Get System Status',
      value: 'getSystemStatus',
      description: 'Get exchange status (online, maintenance, cancel_only, post_only)',
      action: 'Get system status',
    },
    {
      name: 'Get Ticker',
      value: 'getTicker',
      description: 'Get ticker info (ask, bid, last, volume, VWAP, high/low, open) for one or more pairs',
      action: 'Get ticker',
    },
  ],
  default: 'getTicker',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['order'] } },
  options: [
    {
      name: 'Amend',
      value: 'update',
      description: 'Amend an open order in place, keeping queue priority where possible',
      action: 'Amend an order',
    },
    {
      name: 'Cancel',
      value: 'delete',
      description: 'Cancel an open order by transaction ID, user reference, or client order ID',
      action: 'Cancel an order',
    },
    {
      name: 'Cancel All',
      value: 'deleteAll',
      description: 'Cancel all open orders',
      action: 'Cancel all orders',
    },
    {
      name: 'Cancel All After (Dead-Man\'s Switch)',
      value: 'cancelAllAfter',
      description: 'Cancel all open orders after a timeout. Set the timeout to 0 to disable the timer.',
      action: 'Set dead man s switch',
    },
    {
      name: 'Cancel Many',
      value: 'deleteBatch',
      description: 'Cancel up to 50 orders in one request',
      action: 'Cancel many orders',
    },
    {
      name: 'Create',
      value: 'create',
      description: 'Place a new order',
      action: 'Create an order',
    },
    {
      name: 'Create Many',
      value: 'createBatch',
      description: 'Place 2–15 orders for a single pair in one request',
      action: 'Create many orders',
    },
    {
      name: 'Edit (Cancel & Replace)',
      value: 'edit',
      description: 'Edit an open order by cancelling it and creating a replacement with a new transaction ID (legacy)',
      action: 'Edit an order',
    },
    {
      name: 'Get',
      value: 'get',
      description: 'Get info for one or more orders by transaction ID (up to 50)',
      action: 'Get orders by ID',
    },
    {
      name: 'Get Amend History',
      value: 'getAmends',
      description: 'Get the amend history of an order',
      action: 'Get order amend history',
    },
    {
      name: 'Get Closed',
      value: 'getClosed',
      description: 'List closed and cancelled orders',
      action: 'Get closed orders',
    },
    {
      name: 'Get Open',
      value: 'getOpen',
      description: 'List all currently open orders',
      action: 'Get open orders',
    },
  ],
  default: 'create',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['trade'] } },
  options: [
    {
      name: 'Get',
      value: 'get',
      description: 'Get information about specific trades by transaction ID (up to 20)',
      action: 'Get trades by ID',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List the account trade history (paginated, 50 trades per page)',
      action: 'Get many trades',
    },
    {
      name: 'Get Open Positions',
      value: 'getOpenPositions',
      description: 'List open margin positions',
      action: 'Get open margin positions',
    },
    {
      name: 'Get Volume',
      value: 'getVolume',
      description: 'Get the 30-day USD trading volume and the current maker/taker fee schedule per pair',
      action: 'Get trade volume and fees',
    },
  ],
  default: 'getAll',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['account'] } },
  options: [
    {
      name: 'Create Subaccount',
      value: 'createSubaccount',
      description: 'Create a trading subaccount (master accounts only)',
      action: 'Create a subaccount',
    },
    {
      name: 'Get Balance',
      value: 'getBalance',
      description: 'Get all cash balances, net of pending withdrawals',
      action: 'Get account balance',
    },
    {
      name: 'Get Extended Balance',
      value: 'getExtendedBalance',
      description: 'Get extended balances including credit and held (in-order) amounts',
      action: 'Get extended account balance',
    },
    {
      name: 'Get Trade Balance',
      value: 'getTradeBalance',
      description: 'Get margin/trade balance summary (equity, margin, free margin, unrealized P&L)',
      action: 'Get trade balance',
    },
    {
      name: 'Get WebSockets Token',
      value: 'getWebSocketsToken',
      description: 'Get a token for authenticated WebSocket API connections (valid 15 minutes)',
      action: 'Get web sockets token',
    },
    {
      name: 'Transfer to Subaccount',
      value: 'transferToSubaccount',
      description: 'Transfer funds between master account and subaccounts',
      action: 'Transfer funds between accounts',
    },
  ],
  default: 'getBalance',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['ledger'] } },
  options: [
    {
      name: 'Get',
      value: 'get',
      description: 'Get specific ledger entries by ID (up to 20)',
      action: 'Get ledger entries by ID',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List ledger entries (trades, deposits, withdrawals, transfers, margin, rollovers, staking)',
      action: 'Get many ledger entries',
    },
  ],
  default: 'getAll',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['funding'] } },
  options: [
    {
      name: 'Cancel Withdrawal',
      value: 'cancelWithdrawal',
      description: 'Cancel a recently requested withdrawal that has not yet been processed',
      action: 'Cancel a withdrawal',
    },
    {
      name: 'Create Withdrawal',
      value: 'createWithdrawal',
      description: 'Request a withdrawal to a withdrawal key pre-configured in the Kraken UI',
      action: 'Create a withdrawal',
    },
    {
      name: 'Get Deposit Addresses',
      value: 'getDepositAddresses',
      description: 'Retrieve or generate deposit addresses for an asset and funding method',
      action: 'Get deposit addresses',
    },
    {
      name: 'Get Deposit Methods',
      value: 'getDepositMethods',
      description: 'List the available deposit funding methods for an asset',
      action: 'Get deposit methods',
    },
    {
      name: 'Get Deposit Status',
      value: 'getDepositStatus',
      description: 'List the status of recent deposits (cursor pagination)',
      action: 'Get deposit status',
    },
    {
      name: 'Get Withdrawal Addresses',
      value: 'getWithdrawAddresses',
      description: 'List saved withdrawal addresses (withdrawal keys)',
      action: 'Get withdrawal addresses',
    },
    {
      name: 'Get Withdrawal Info',
      value: 'getWithdrawInfo',
      description: 'Get fee and limit information for a prospective withdrawal',
      action: 'Get withdrawal info',
    },
    {
      name: 'Get Withdrawal Methods',
      value: 'getWithdrawMethods',
      description: 'List the available withdrawal methods',
      action: 'Get withdrawal methods',
    },
    {
      name: 'Get Withdrawal Status',
      value: 'getWithdrawStatus',
      description: 'List the status of recent withdrawals (cursor pagination)',
      action: 'Get withdrawal status',
    },
    {
      name: 'Wallet Transfer',
      value: 'walletTransfer',
      description: 'Transfer funds from the Spot wallet to the Futures wallet',
      action: 'Transfer between wallets',
    },
  ],
  default: 'getDepositMethods',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['earn'] } },
  options: [
    {
      name: 'Allocate',
      value: 'create',
      description: 'Allocate funds to an earn strategy. This runs asynchronously, so use Get Allocate Status to check progress.',
      action: 'Allocate funds to an earn strategy',
    },
    {
      name: 'Deallocate',
      value: 'delete',
      description: 'Deallocate funds from an earn strategy. This runs asynchronously, so use Get Deallocate Status to check progress.',
      action: 'Deallocate funds from an earn strategy',
    },
    {
      name: 'Get Allocate Status',
      value: 'getAllocateStatus',
      description: 'Check whether the last allocation request for a strategy is still pending',
      action: 'Get allocation status',
    },
    {
      name: 'Get Allocations',
      value: 'getAllocations',
      description: 'List current earn allocations with rewards and converted values',
      action: 'Get earn allocations',
    },
    {
      name: 'Get Deallocate Status',
      value: 'getDeallocateStatus',
      description: 'Check whether the last deallocation request for a strategy is still pending',
      action: 'Get deallocation status',
    },
    {
      name: 'Get Many Strategies',
      value: 'getAll',
      description: 'List available earn strategies',
      action: 'Get many earn strategies',
    },
  ],
  default: 'getAll',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['export'] } },
  options: [
    {
      name: 'Create',
      value: 'create',
      description: 'Request a new trades or ledgers export report. Exports are generated asynchronously: poll "Get Many" until the status is "Processed", then use "Get" to download.',
      action: 'Create an export report',
    },
    {
      name: 'Delete',
      value: 'delete',
      description: 'Cancel a queued export or delete a processed export report',
      action: 'Delete an export report',
    },
    {
      name: 'Get',
      value: 'get',
      description: 'Download a completed export report as a binary ZIP file',
      action: 'Download an export report',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List export reports and their statuses',
      action: 'Get many export reports',
    },
  ],
  default: 'create',
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getAssets'] } },
  options: [
    {
      displayName: 'Assets',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT,ETH',
      description: 'Comma-separated list of assets to get info on. Leave empty to return all assets. Kraken uses legacy codes (e.g. XBT instead of BTC).',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'options',
      default: 'currency',
      options: [
        { name: 'Currency', value: 'currency' },
        { name: 'Tokenized Asset', value: 'tokenized_asset' },
      ],
      description: 'Asset class to filter by',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getAssetPairs'] } },
  options: [
    {
      displayName: 'Pairs',
      name: 'pair',
      type: 'string',
      default: '',
      placeholder: 'XBTUSD,ETHUSD',
      description: 'Comma-separated list of asset pairs (altname such as XBTUSD or legacy name such as XXBTZUSD). Leave empty to return all pairs.',
    },
    {
      displayName: 'Info',
      name: 'info',
      type: 'options',
      default: 'info',
      options: [
        { name: 'All Info', value: 'info' },
        { name: 'Leverage', value: 'leverage' },
        { name: 'Fees', value: 'fees' },
        { name: 'Margin', value: 'margin' },
      ],
      description: 'Level of detail to retrieve for each pair',
    },
    {
      displayName: 'Country Code',
      name: 'country_code',
      type: 'string',
      default: '',
      placeholder: 'US:TX',
      description: 'Filter for pairs available in the given country/region (ISO 3166-1 alpha-2, optionally with region, e.g. GB or US:TX)',
    },
  ],
},
{
  displayName: 'Pairs',
  name: 'pairs',
  type: 'string',
  default: '',
  placeholder: 'XBTUSD,ETHUSD',
  displayOptions: { show: { resource: ['market'], operation: ['getTicker'] } },
  description: 'Comma-separated list of asset pairs (altname such as XBTUSD or legacy name such as XXBTZUSD). Leave empty to return tickers for all tradable pairs.',
},
{
  displayName: 'Pair',
  name: 'pair',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBTUSD',
  displayOptions: {
    show: {
      resource: ['market'],
      operation: ['getOhlc', 'getOrderBook', 'getRecentTrades', 'getRecentSpreads'],
    },
  },
  description: 'Asset pair to query. Use the Kraken altname (e.g. XBTUSD) or legacy name (e.g. XXBTZUSD). Kraken uses XBT instead of BTC.',
},
{
  displayName: 'Interval',
  name: 'interval',
  type: 'options',
  default: 1,
  displayOptions: { show: { resource: ['market'], operation: ['getOhlc'] } },
  options: [
    { name: '1 Minute', value: 1 },
    { name: '5 Minutes', value: 5 },
    { name: '15 Minutes', value: 15 },
    { name: '30 Minutes', value: 30 },
    { name: '1 Hour', value: 60 },
    { name: '4 Hours', value: 240 },
    { name: '1 Day', value: 1440 },
    { name: '1 Week', value: 10080 },
    { name: '15 Days', value: 21600 },
  ],
  description: 'Candle time frame interval',
},
{
  displayName: 'Count',
  name: 'count',
  type: 'number',
  default: 100,
  typeOptions: { minValue: 1, maxValue: 500 },
  displayOptions: { show: { resource: ['market'], operation: ['getOrderBook'] } },
  description: 'Maximum number of asks and bids to return (1-500)',
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getOhlc'] } },
  options: [
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1700000000',
      description: 'Return candles since the given Unix timestamp (seconds). Only the most recent 720 candles are available regardless of this value.',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getRecentTrades'] } },
  options: [
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1700000000',
      description: 'Return trades since the given Unix timestamp. Use the "last" value from a previous response to page forward.',
    },
    {
      displayName: 'Count',
      name: 'count',
      type: 'number',
      default: 1000,
      typeOptions: { minValue: 1, maxValue: 1000 },
      description: 'Maximum number of trades to return (1-1000)',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getRecentSpreads'] } },
  options: [
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1700000000',
      description: 'Return spread data since the given Unix timestamp. Use the "last" value from a previous response to page forward.',
    },
  ],
},
{
  displayName: 'Simplify',
  name: 'simplify',
  type: 'boolean',
  default: true,
  displayOptions: {
    show: {
      resource: ['market'],
      operation: ['getTicker', 'getOhlc', 'getOrderBook', 'getRecentTrades', 'getRecentSpreads'],
    },
  },
  description: 'Whether to convert Kraken\'s positional arrays into named fields and return one item per pair/candle/trade/spread entry instead of the raw response',
},
{
  displayName: 'Pair',
  name: 'pair',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBTUSD',
  description: 'Asset pair ID or altname (e.g. XBTUSD or XXBTZUSD). Kraken uses legacy asset codes such as XBT for Bitcoin.',
  displayOptions: { show: { resource: ['order'], operation: ['create', 'createBatch', 'edit'] } },
},
{
  displayName: 'Side',
  name: 'side',
  type: 'options',
  required: true,
  options: [
    { name: 'Buy', value: 'buy' },
    { name: 'Sell', value: 'sell' },
  ],
  default: 'buy',
  description: 'Whether to buy or sell',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Order Type',
  name: 'orderType',
  type: 'options',
  required: true,
  options: [
    { name: 'Iceberg', value: 'iceberg' },
    { name: 'Limit', value: 'limit' },
    { name: 'Market', value: 'market' },
    { name: 'Settle Position', value: 'settle-position' },
    { name: 'Stop Loss', value: 'stop-loss' },
    { name: 'Stop Loss Limit', value: 'stop-loss-limit' },
    { name: 'Take Profit', value: 'take-profit' },
    { name: 'Take Profit Limit', value: 'take-profit-limit' },
    { name: 'Trailing Stop', value: 'trailing-stop' },
    { name: 'Trailing Stop Limit', value: 'trailing-stop-limit' },
  ],
  default: 'limit',
  description: 'The execution model of the order',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Volume',
  name: 'volume',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.01',
  description: 'Order quantity in terms of the base asset. Use 0 for settle-position orders to close the whole position.',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Price',
  name: 'price',
  type: 'string',
  required: true,
  default: '',
  placeholder: '45000.0',
  description: 'Limit price for limit/iceberg orders, trigger price for stop/take-profit orders. Trailing stops accept a relative offset such as +50 or +2%.',
  displayOptions: {
    show: {
      resource: ['order'],
      operation: ['create'],
      orderType: ['limit', 'iceberg', 'stop-loss', 'take-profit', 'stop-loss-limit', 'take-profit-limit', 'trailing-stop', 'trailing-stop-limit'],
    },
  },
},
{
  displayName: 'Secondary Price',
  name: 'price2',
  type: 'string',
  required: true,
  default: '',
  placeholder: '44900.0',
  description: 'Limit price for stop-loss-limit, take-profit-limit and trailing-stop-limit orders (price2)',
  displayOptions: {
    show: {
      resource: ['order'],
      operation: ['create'],
      orderType: ['stop-loss-limit', 'take-profit-limit', 'trailing-stop-limit'],
    },
  },
},
{
  displayName: 'Validate Only (Dry Run)',
  name: 'validateOnly',
  type: 'boolean',
  default: false,
  description: 'Whether to only validate the inputs without submitting the order to the exchange',
  displayOptions: { show: { resource: ['order'], operation: ['create', 'createBatch', 'edit'] } },
},
{
  displayName: 'Additional Fields',
  name: 'createFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
  options: [
    {
      displayName: 'Client Order ID',
      name: 'cl_ord_id',
      type: 'string',
      default: '',
      description: 'Client-assigned order ID (UUID or up to 18 ASCII characters). Mutually exclusive with User Reference.',
    },
    {
      displayName: 'Close Order Price',
      name: 'closePrice',
      type: 'string',
      default: '',
      description: 'Price of the conditional close order (close[price])',
    },
    {
      displayName: 'Close Order Secondary Price',
      name: 'closePrice2',
      type: 'string',
      default: '',
      description: 'Secondary price of the conditional close order (close[price2])',
    },
    {
      displayName: 'Close Order Type',
      name: 'closeOrderType',
      type: 'options',
      options: [
        { name: 'Iceberg', value: 'iceberg' },
        { name: 'Limit', value: 'limit' },
        { name: 'Stop Loss', value: 'stop-loss' },
        { name: 'Stop Loss Limit', value: 'stop-loss-limit' },
        { name: 'Take Profit', value: 'take-profit' },
        { name: 'Take Profit Limit', value: 'take-profit-limit' },
        { name: 'Trailing Stop', value: 'trailing-stop' },
        { name: 'Trailing Stop Limit', value: 'trailing-stop-limit' },
      ],
      default: 'limit',
      description: 'Order type of the conditional close order attached to this order (close[ordertype])',
    },
    {
      displayName: 'Deadline',
      name: 'deadline',
      type: 'string',
      default: '',
      placeholder: '2024-01-01T00:00:00.000Z',
      description: 'RFC3339 timestamp after which the matching engine should reject the order',
    },
    {
      displayName: 'Display Volume',
      name: 'displayvol',
      type: 'string',
      default: '',
      description: 'Visible quantity for iceberg orders (required for iceberg orders)',
    },
    {
      displayName: 'Expire Time',
      name: 'expiretm',
      type: 'string',
      default: '',
      placeholder: '+3600',
      description: 'Expiration time: Unix timestamp, or +<n> seconds relative to now. Required when Time in Force is GTD.',
    },
    {
      displayName: 'Leverage',
      name: 'leverage',
      type: 'string',
      default: '',
      placeholder: '2:1',
      description: 'Amount of leverage desired for margin orders',
    },
    {
      displayName: 'Order Flags',
      name: 'oflags',
      type: 'multiOptions',
      options: [
        { name: 'Disable Market Price Protection (Nompp)', value: 'nompp' },
        { name: 'Fee in Base Currency (Fcib)', value: 'fcib' },
        { name: 'Fee in Quote Currency (Fciq)', value: 'fciq' },
        { name: 'Post Only (Post)', value: 'post' },
        { name: 'Volume in Quote Currency (Viqc)', value: 'viqc' },
      ],
      default: [],
      description: 'Order flags',
    },
    {
      displayName: 'Reduce Only',
      name: 'reduce_only',
      type: 'boolean',
      default: false,
      description: 'Whether the order may only reduce an existing margin position',
    },
    {
      displayName: 'Self Trade Prevention',
      name: 'stptype',
      type: 'options',
      options: [
        { name: 'Cancel Both', value: 'cancel-both' },
        { name: 'Cancel Newest', value: 'cancel-newest' },
        { name: 'Cancel Oldest', value: 'cancel-oldest' },
      ],
      default: 'cancel-newest',
      description: 'Self trade prevention behavior',
    },
    {
      displayName: 'Start Time',
      name: 'starttm',
      type: 'string',
      default: '',
      placeholder: '+60',
      description: 'Scheduled start time: 0 (now), Unix timestamp, or +<n> seconds relative to now',
    },
    {
      displayName: 'Time in Force',
      name: 'timeinforce',
      type: 'options',
      options: [
        { name: 'Good Till Cancelled (GTC)', value: 'GTC' },
        { name: 'Good Till Date (GTD)', value: 'GTD' },
        { name: 'Immediate or Cancel (IOC)', value: 'IOC' },
      ],
      default: 'GTC',
      description: 'Time-in-force of the order',
    },
    {
      displayName: 'Trigger Price Signal',
      name: 'trigger',
      type: 'options',
      options: [
        { name: 'Index Price', value: 'index' },
        { name: 'Last Traded Price', value: 'last' },
      ],
      default: 'last',
      description: 'Price signal used to trigger stop-loss, take-profit and trailing-stop orders',
    },
    {
      displayName: 'User Reference',
      name: 'userref',
      type: 'number',
      default: 0,
      description: 'Non-unique numeric (32-bit signed) identifier of the order. Mutually exclusive with Client Order ID.',
    },
  ],
},
{
  displayName: 'Orders (JSON)',
  name: 'batchOrders',
  type: 'json',
  required: true,
  default: '[\n  {"ordertype": "limit", "type": "buy", "volume": "0.001", "price": "20000"},\n  {"ordertype": "limit", "type": "sell", "volume": "0.001", "price": "90000"}\n]',
  description: 'JSON array of 2–15 order objects using Kraken field names (ordertype, type, volume, price, price2, oflags, timeinforce, cl_ord_id, userref, etc.)',
  displayOptions: { show: { resource: ['order'], operation: ['createBatch'] } },
},
{
  displayName: 'Options',
  name: 'batchOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['createBatch'] } },
  options: [
    {
      displayName: 'Deadline',
      name: 'deadline',
      type: 'string',
      default: '',
      placeholder: '2024-01-01T00:00:00.000Z',
      description: 'RFC3339 timestamp after which the matching engine should reject the batch',
    },
  ],
},
{
  displayName: 'Transaction IDs',
  name: 'txids',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'OBCMZD-JIEE7-77TH3F, OMMDB2-FSB6Z-7W3HPO',
  description: 'Comma-separated list of order transaction IDs to query (up to 50)',
  displayOptions: { show: { resource: ['order'], operation: ['get'] } },
},
{
  displayName: 'Options',
  name: 'getOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['get'] } },
  options: [
    {
      displayName: 'Consolidate Taker Trades',
      name: 'consolidate_taker',
      type: 'boolean',
      default: true,
      description: 'Whether to consolidate trades by individual taker trades',
    },
    {
      displayName: 'Include Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to the orders in the output',
    },
    {
      displayName: 'User Reference',
      name: 'userref',
      type: 'number',
      default: 0,
      description: 'Restrict results to the given user reference',
    },
  ],
},
{
  displayName: 'Options',
  name: 'openOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['getOpen'] } },
  options: [
    {
      displayName: 'Client Order ID',
      name: 'cl_ord_id',
      type: 'string',
      default: '',
      description: 'Restrict results to the given client order ID',
    },
    {
      displayName: 'Include Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to the orders in the output',
    },
    {
      displayName: 'User Reference',
      name: 'userref',
      type: 'number',
      default: 0,
      description: 'Restrict results to the given user reference',
    },
  ],
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit',
  displayOptions: { show: { resource: ['order'], operation: ['getClosed'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['order'], operation: ['getClosed'], returnAll: [false] } },
},
{
  displayName: 'Options',
  name: 'closedOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['getClosed'] } },
  options: [
    {
      displayName: 'Client Order ID',
      name: 'cl_ord_id',
      type: 'string',
      default: '',
      description: 'Restrict results to the given client order ID',
    },
    {
      displayName: 'Close Time',
      name: 'closetime',
      type: 'options',
      options: [
        { name: 'Both', value: 'both' },
        { name: 'Close', value: 'close' },
        { name: 'Open', value: 'open' },
      ],
      default: 'both',
      description: 'Which time to use when filtering by start and end',
    },
    {
      displayName: 'Consolidate Taker Trades',
      name: 'consolidate_taker',
      type: 'boolean',
      default: true,
      description: 'Whether to consolidate trades by individual taker trades',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      description: 'Ending Unix timestamp or order transaction ID of results (inclusive)',
    },
    {
      displayName: 'Include Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to the orders in the output',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'string',
      default: '',
      description: 'Starting Unix timestamp or order transaction ID of results (exclusive)',
    },
    {
      displayName: 'User Reference',
      name: 'userref',
      type: 'number',
      default: 0,
      description: 'Restrict results to the given user reference',
    },
  ],
},
{
  displayName: 'Identify Order By',
  name: 'amendIdType',
  type: 'options',
  options: [
    { name: 'Transaction ID', value: 'txid' },
    { name: 'Client Order ID', value: 'clOrdId' },
  ],
  default: 'txid',
  description: 'How to identify the order to amend',
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
},
{
  displayName: 'Order ID',
  name: 'amendOrderId',
  type: 'string',
  required: true,
  default: '',
  description: 'The Kraken transaction ID or client order ID of the order to amend',
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
},
{
  displayName: 'Update Fields',
  name: 'amendFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
  options: [
    {
      displayName: 'Deadline',
      name: 'deadline',
      type: 'string',
      default: '',
      placeholder: '2024-01-01T00:00:00.000Z',
      description: 'RFC3339 timestamp after which the amend request should be rejected',
    },
    {
      displayName: 'Display Quantity',
      name: 'display_qty',
      type: 'string',
      default: '',
      description: 'New visible quantity for iceberg orders',
    },
    {
      displayName: 'Limit Price',
      name: 'limit_price',
      type: 'string',
      default: '',
      description: 'New limit price. Relative values like +10 or -1% are supported for trailing-stop-limit orders.',
    },
    {
      displayName: 'Order Quantity',
      name: 'order_qty',
      type: 'string',
      default: '',
      description: 'New order quantity in terms of the base asset',
    },
    {
      displayName: 'Post Only',
      name: 'post_only',
      type: 'boolean',
      default: false,
      description: 'Whether to reject the amend if the new limit price would take liquidity',
    },
    {
      displayName: 'Trigger Price',
      name: 'trigger_price',
      type: 'string',
      default: '',
      description: 'New trigger price for stop/take-profit/trailing orders',
    },
  ],
},
{
  displayName: 'Order ID',
  name: 'editTxid',
  type: 'string',
  required: true,
  default: '',
  description: 'Transaction ID or user reference of the order to edit',
  displayOptions: { show: { resource: ['order'], operation: ['edit'] } },
},
{
  displayName: 'Update Fields',
  name: 'editFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['edit'] } },
  options: [
    {
      displayName: 'Cancel Response',
      name: 'cancel_response',
      type: 'boolean',
      default: false,
      description: 'Whether to cancel the original order if the edit fails',
    },
    {
      displayName: 'Deadline',
      name: 'deadline',
      type: 'string',
      default: '',
      placeholder: '2024-01-01T00:00:00.000Z',
      description: 'RFC3339 timestamp after which the edit request should be rejected',
    },
    {
      displayName: 'Display Volume',
      name: 'displayvol',
      type: 'string',
      default: '',
      description: 'New visible quantity for iceberg orders',
    },
    {
      displayName: 'Order Flags',
      name: 'oflags',
      type: 'multiOptions',
      options: [
        { name: 'Fee in Base Currency (Fcib)', value: 'fcib' },
        { name: 'Fee in Quote Currency (Fciq)', value: 'fciq' },
        { name: 'Post Only (Post)', value: 'post' },
      ],
      default: [],
      description: 'Order flags for the replacement order',
    },
    {
      displayName: 'Price',
      name: 'price',
      type: 'string',
      default: '',
      description: 'New primary price',
    },
    {
      displayName: 'Secondary Price',
      name: 'price2',
      type: 'string',
      default: '',
      description: 'New secondary price',
    },
    {
      displayName: 'User Reference',
      name: 'userref',
      type: 'number',
      default: 0,
      description: 'User reference for the replacement order',
    },
    {
      displayName: 'Volume',
      name: 'volume',
      type: 'string',
      default: '',
      description: 'New order quantity in terms of the base asset',
    },
  ],
},
{
  displayName: 'Order ID',
  name: 'amendsOrderId',
  type: 'string',
  required: true,
  default: '',
  description: 'The Kraken transaction ID of the order whose amend history to retrieve',
  displayOptions: { show: { resource: ['order'], operation: ['getAmends'] } },
},
{
  displayName: 'Identify Order By',
  name: 'cancelIdType',
  type: 'options',
  options: [
    { name: 'Transaction ID', value: 'txid' },
    { name: 'User Reference', value: 'userref' },
    { name: 'Client Order ID', value: 'clOrdId' },
  ],
  default: 'txid',
  description: 'How to identify the order(s) to cancel. A user reference cancels all orders sharing it.',
  displayOptions: { show: { resource: ['order'], operation: ['delete'] } },
},
{
  displayName: 'Order ID',
  name: 'cancelId',
  type: 'string',
  required: true,
  default: '',
  description: 'Transaction ID, user reference, or client order ID of the order to cancel',
  displayOptions: { show: { resource: ['order'], operation: ['delete'] } },
},
{
  displayName: 'Identify Orders By',
  name: 'batchCancelIdType',
  type: 'options',
  options: [
    { name: 'Transaction IDs / User References', value: 'txid' },
    { name: 'Client Order IDs', value: 'clOrdId' },
  ],
  default: 'txid',
  description: 'How to identify the orders to cancel',
  displayOptions: { show: { resource: ['order'], operation: ['deleteBatch'] } },
},
{
  displayName: 'Order IDs',
  name: 'batchCancelIds',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'OG5V2Y-RYKVL-DT3V3B, OP5V2Y-RYKVL-ET3V3B',
  description: 'Comma-separated list of up to 50 order identifiers',
  displayOptions: { show: { resource: ['order'], operation: ['deleteBatch'] } },
},
{
  displayName: 'Timeout (Seconds)',
  name: 'timeout',
  type: 'number',
  required: true,
  typeOptions: { minValue: 0, maxValue: 86400 },
  default: 60,
  description: 'Duration in seconds after which all open orders are cancelled unless the timer is reset. Use 0 to disable the timer.',
  displayOptions: { show: { resource: ['order'], operation: ['cancelAllAfter'] } },
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit. Kraken returns 50 trades per page; all pages are fetched automatically using the "ofs" offset.',
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'], returnAll: [false] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'Consolidate Taker Trades',
      name: 'consolidateTaker',
      type: 'boolean',
      default: true,
      description: 'Whether to consolidate taker trades by individual taker trades',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      placeholder: '1688669448 or 2024-01-31T00:00:00Z or TXID',
      description: 'Ending unix timestamp (seconds), ISO date, or trade TXID of results (inclusive)',
    },
    {
      displayName: 'Include Ledger IDs',
      name: 'ledgers',
      type: 'boolean',
      default: false,
      description: 'Whether to include related ledger entry IDs for each trade',
    },
    {
      displayName: 'Include Related Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to a position in the output',
    },
    {
      displayName: 'Offset',
      name: 'offset',
      type: 'number',
      typeOptions: { minValue: 0 },
      default: 0,
      description: 'Result offset to start pagination from (only used when Return All is disabled)',
    },
    {
      displayName: 'One-Time Password (2FA)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Two-factor password, required if 2FA is enabled on the API key',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'string',
      default: '',
      placeholder: '1688669448 or 2024-01-01T00:00:00Z or TXID',
      description: 'Starting unix timestamp (seconds), ISO date, or trade TXID of results (exclusive)',
    },
    {
      displayName: 'Type',
      name: 'type',
      type: 'options',
      default: 'all',
      description: 'Type of trade to return',
      options: [
        { name: 'All', value: 'all' },
        { name: 'Any Position', value: 'any position' },
        { name: 'Closed Position', value: 'closed position' },
        { name: 'Closing Position', value: 'closing position' },
        { name: 'No Position', value: 'no position' },
      ],
    },
  ],
},
{
  displayName: 'Trade IDs',
  name: 'txid',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'THVRQM-33VKH-UCI7BS, TTEUX3-HDAAA-RC2RUO',
  description: 'Comma-separated list of trade transaction IDs to query (maximum 20)',
  displayOptions: { show: { resource: ['trade'], operation: ['get'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['get'] } },
  options: [
    {
      displayName: 'Include Related Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to a position in the output',
    },
    {
      displayName: 'One-Time Password (2FA)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Two-factor password, required if 2FA is enabled on the API key',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['getOpenPositions'] } },
  options: [
    {
      displayName: 'Consolidation',
      name: 'consolidation',
      type: 'options',
      default: '',
      description: 'Consolidate positions by market/pair',
      options: [
        { name: 'None', value: '' },
        { name: 'Market', value: 'market' },
      ],
    },
    {
      displayName: 'Include P&L Calculations',
      name: 'docalcs',
      type: 'boolean',
      default: false,
      description: 'Whether to include profit/loss calculations',
    },
    {
      displayName: 'One-Time Password (2FA)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Two-factor password, required if 2FA is enabled on the API key',
    },
    {
      displayName: 'Position Trade IDs',
      name: 'txid',
      type: 'string',
      default: '',
      placeholder: 'TF5GVO-T7ZZ2-6NBKBI, T24DOR-TAFLM-ID3NYP',
      description: 'Comma-separated list of position transaction IDs to restrict output to',
    },
  ],
},
{
  displayName: 'Pairs',
  name: 'pair',
  type: 'string',
  default: '',
  placeholder: 'XBTUSD, ETHEUR',
  description: 'Comma-separated list of asset pairs to get fee info for. Use Kraken altnames (e.g. XBTUSD) or legacy names (e.g. XXBTZUSD). Kraken uses XBT instead of BTC. Leave empty to only return volume.',
  displayOptions: { show: { resource: ['trade'], operation: ['getVolume'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['getVolume'] } },
  options: [
    {
      displayName: 'One-Time Password (2FA)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Two-factor password, required if 2FA is enabled on the API key',
    },
  ],
},
{
  displayName: 'Asset',
  name: 'tradeBalanceAsset',
  type: 'string',
  default: 'ZUSD',
  placeholder: 'ZUSD',
  description: 'Base asset used to determine the balance (Kraken asset code, e.g. ZUSD, ZEUR, XXBT)',
  displayOptions: { show: { resource: ['account'], operation: ['getTradeBalance'] } },
},
{
  displayName: 'Username',
  name: 'subaccountUsername',
  type: 'string',
  required: true,
  default: '',
  description: 'Username for the new subaccount',
  displayOptions: { show: { resource: ['account'], operation: ['createSubaccount'] } },
},
{
  displayName: 'Email',
  name: 'subaccountEmail',
  type: 'string',
  placeholder: 'name@email.com',
  required: true,
  default: '',
  description: 'Email address for the new subaccount',
  displayOptions: { show: { resource: ['account'], operation: ['createSubaccount'] } },
},
{
  displayName: 'Asset',
  name: 'transferAsset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset being transferred (Kraken asset code or altname, e.g. XBT, ETH, USD)',
  displayOptions: { show: { resource: ['account'], operation: ['transferToSubaccount'] } },
},
{
  displayName: 'Amount',
  name: 'transferAmount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.5',
  description: 'Amount of the asset to transfer (as a decimal string to preserve precision)',
  displayOptions: { show: { resource: ['account'], operation: ['transferToSubaccount'] } },
},
{
  displayName: 'From Account',
  name: 'transferFrom',
  type: 'string',
  required: true,
  default: '',
  description: 'IIBAN of the source account (master or subaccount)',
  displayOptions: { show: { resource: ['account'], operation: ['transferToSubaccount'] } },
},
{
  displayName: 'To Account',
  name: 'transferTo',
  type: 'string',
  required: true,
  default: '',
  description: 'IIBAN of the destination account (master or subaccount)',
  displayOptions: { show: { resource: ['account'], operation: ['transferToSubaccount'] } },
},
{
  displayName: 'Options',
  name: 'accountOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: {
    show: {
      resource: ['account'],
      operation: [
        'getBalance',
        'getExtendedBalance',
        'getTradeBalance',
        'createSubaccount',
        'transferToSubaccount',
        'getWebSocketsToken',
      ],
    },
  },
  options: [
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required only if two-factor authentication is enabled on the API key',
    },
  ],
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit. Kraken returns 50 entries per page; all pages are fetched automatically.',
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  default: 50,
  typeOptions: { minValue: 1 },
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'], returnAll: [false] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT,ETH,ZUSD',
      description: 'Comma-delimited list of assets to restrict output to. Kraken uses legacy codes (e.g. XBT instead of BTC). Leave empty for all assets.',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class to filter on',
    },
    {
      displayName: 'Type',
      name: 'type',
      type: 'options',
      default: 'all',
      description: 'Type of ledger entries to retrieve',
      options: [
        { name: 'Adjustment', value: 'adjustment' },
        { name: 'All', value: 'all' },
        { name: 'Credit', value: 'credit' },
        { name: 'Custody Transfer', value: 'custodytransfer' },
        { name: 'Deposit', value: 'deposit' },
        { name: 'Dividend', value: 'dividend' },
        { name: 'Margin', value: 'margin' },
        { name: 'NFT Creator Fee', value: 'nftcreatorfee' },
        { name: 'NFT Rebate', value: 'nftrebate' },
        { name: 'NFT Trade', value: 'nfttrade' },
        { name: 'Rollover', value: 'rollover' },
        { name: 'Sale', value: 'sale' },
        { name: 'Settled', value: 'settled' },
        { name: 'Staking', value: 'staking' },
        { name: 'Trade', value: 'trade' },
        { name: 'Transfer', value: 'transfer' },
        { name: 'Withdrawal', value: 'withdrawal' },
      ],
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'string',
      default: '',
      placeholder: '1688667796 or 2024-01-01T00:00:00Z or L4UESK-KG3EQ-UFO4T5',
      description: 'Starting unix timestamp (seconds), ISO 8601 date, or ledger ID of results (exclusive)',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      placeholder: '1688667796 or 2024-12-31T23:59:59Z or L4UESK-KG3EQ-UFO4T5',
      description: 'Ending unix timestamp (seconds), ISO 8601 date, or ledger ID of results (inclusive)',
    },
    {
      displayName: 'Offset',
      name: 'ofs',
      type: 'number',
      default: 0,
      typeOptions: { minValue: 0 },
      description: 'Result offset to start pagination from',
    },
    {
      displayName: 'Without Count',
      name: 'without_count',
      type: 'boolean',
      default: false,
      description: 'Whether to skip retrieving the total count of ledger entries. Speeds up requests for users with many entries; pagination then stops when a page returns fewer than 50 results.',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'One-time password, required only if the API key has 2FA enabled. Overrides the OTP in the credentials.',
    },
  ],
},
{
  displayName: 'Ledger IDs',
  name: 'ledgerIds',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'L4UESK-KG3EQ-UFO4T5,LUI2YS-WAPJF-MRCMVA',
  description: 'Comma-delimited list of ledger IDs to query (maximum 20)',
  displayOptions: { show: { resource: ['ledger'], operation: ['get'] } },
},
{
  displayName: 'Include Trades',
  name: 'trades',
  type: 'boolean',
  default: false,
  description: 'Whether to include trades related to the ledger entries in the output',
  displayOptions: { show: { resource: ['ledger'], operation: ['get'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['ledger'], operation: ['get'] } },
  options: [
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'One-time password, required only if the API key has 2FA enabled. Overrides the OTP in the credentials.',
    },
  ],
},
{
  displayName: 'Split Into Items',
  name: 'splitIntoItems',
  type: 'boolean',
  default: true,
  description: 'Whether to output each ledger entry as a separate item. If disabled, a single item containing all entries is returned.',
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll', 'get'] } },
},
{
  displayName: 'Asset',
  name: 'asset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset being deposited, withdrawn or transferred (Kraken asset code or altname, e.g. XBT, ETH, USD)',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: [
        'getDepositMethods',
        'getDepositAddresses',
        'getWithdrawInfo',
        'createWithdrawal',
        'cancelWithdrawal',
        'walletTransfer',
      ],
    },
  },
},
{
  displayName: 'Method',
  name: 'method',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'Bitcoin',
  description: 'Name of the deposit method as returned by the Get Deposit Methods operation',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositAddresses'],
    },
  },
},
{
  displayName: 'Withdrawal Key',
  name: 'key',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'my-btc-wallet',
  description: 'Withdrawal key name (the address description) as configured in your Kraken account. This is NOT the raw address.',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getWithdrawInfo', 'createWithdrawal'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'amount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.725',
  description: 'Amount of the asset (entered as a string to preserve decimal precision)',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getWithdrawInfo', 'createWithdrawal', 'walletTransfer'],
    },
  },
},
{
  displayName: 'Reference ID',
  name: 'refid',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg',
  description: 'Withdrawal reference ID returned when the withdrawal was created',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['cancelWithdrawal'],
    },
  },
},
{
  displayName: 'From',
  name: 'from',
  type: 'options',
  required: true,
  options: [{ name: 'Spot Wallet', value: 'Spot Wallet' }],
  default: 'Spot Wallet',
  description: 'Source wallet. Kraken currently only supports transfers from the Spot wallet.',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['walletTransfer'],
    },
  },
},
{
  displayName: 'To',
  name: 'to',
  type: 'options',
  required: true,
  options: [{ name: 'Futures Wallet', value: 'Futures Wallet' }],
  default: 'Futures Wallet',
  description: 'Destination wallet. Kraken currently only supports transfers to the Futures wallet.',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['walletTransfer'],
    },
  },
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results by following the pagination cursor, or only up to a given limit',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositStatus', 'getWithdrawStatus'],
    },
  },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositStatus', 'getWithdrawStatus'],
      returnAll: [false],
    },
  },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositMethods'],
    },
  },
  options: [
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class of the asset (e.g. currency, tokenized_asset)',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositAddresses'],
    },
  },
  options: [
    {
      displayName: 'Amount',
      name: 'amount',
      type: 'string',
      default: '',
      description: 'Amount to deposit. Required for some methods such as Bitcoin Lightning.',
    },
    {
      displayName: 'Generate New Address',
      name: 'generateNew',
      type: 'boolean',
      default: false,
      description: 'Whether to generate a new deposit address instead of returning existing ones',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getDepositStatus', 'getWithdrawStatus'],
    },
  },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT',
      description: 'Filter by asset',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: '',
      placeholder: 'currency',
      description: 'Filter by asset class (e.g. currency, tokenized_asset)',
    },
    {
      displayName: 'Cursor',
      name: 'cursor',
      type: 'string',
      default: '',
      description: 'Pagination cursor returned by a previous request (next_cursor). Leave empty to start from the most recent entries.',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      placeholder: '1700000000 or 2024-01-31T23:59:59Z',
      description: 'End of the time range: Unix timestamp (seconds) or ISO 8601 date',
    },
    {
      displayName: 'Method',
      name: 'method',
      type: 'string',
      default: '',
      placeholder: 'Bitcoin',
      description: 'Filter by funding method name',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'string',
      default: '',
      placeholder: '1690000000 or 2024-01-01T00:00:00Z',
      description: 'Start of the time range: Unix timestamp (seconds) or ISO 8601 date',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getWithdrawMethods'],
    },
  },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT',
      description: 'Filter methods for a specific asset',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: '',
      placeholder: 'currency',
      description: 'Filter by asset class (e.g. currency, tokenized_asset)',
    },
    {
      displayName: 'Network',
      name: 'network',
      type: 'string',
      default: '',
      placeholder: 'Ethereum',
      description: 'Filter methods for a specific network',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['getWithdrawAddresses'],
    },
  },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT',
      description: 'Filter addresses for a specific asset',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: '',
      placeholder: 'currency',
      description: 'Filter by asset class (e.g. currency, tokenized_asset)',
    },
    {
      displayName: 'Method',
      name: 'method',
      type: 'string',
      default: '',
      placeholder: 'Bitcoin',
      description: 'Filter addresses for a specific withdrawal method',
    },
    {
      displayName: 'Withdrawal Key',
      name: 'key',
      type: 'string',
      default: '',
      description: 'Find the address for a specific withdrawal key name',
    },
    {
      displayName: 'Verified',
      name: 'verified',
      type: 'boolean',
      default: true,
      description: 'Whether to return only verified addresses (true) or only unverified addresses (false)',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: ['createWithdrawal'],
    },
  },
  options: [
    {
      displayName: 'Address',
      name: 'address',
      type: 'string',
      default: '',
      description: 'Optional crypto address used to confirm that it matches the address stored for the withdrawal key',
    },
    {
      displayName: 'Max Fee',
      name: 'maxFee',
      type: 'string',
      default: '',
      description: 'Maximum fee you are willing to pay. The withdrawal fails if the fee exceeds this value.',
    },
  ],
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'otp',
  type: 'string',
  typeOptions: { password: true },
  default: '',
  description: 'One-time password, required only if two-factor authentication is enabled on the API key',
  displayOptions: {
    show: {
      resource: ['funding'],
      operation: [
        'getDepositMethods',
        'getDepositAddresses',
        'getDepositStatus',
        'getWithdrawMethods',
        'getWithdrawAddresses',
        'getWithdrawInfo',
        'createWithdrawal',
        'getWithdrawStatus',
        'cancelWithdrawal',
        'walletTransfer',
      ],
    },
  },
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit',
  displayOptions: { show: { resource: ['earn'], operation: ['getAll'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['earn'], operation: ['getAll'], returnAll: [false] } },
},
{
  displayName: 'Filters',
  name: 'filters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: { show: { resource: ['earn'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'Ascending',
      name: 'ascending',
      type: 'boolean',
      default: false,
      description: 'Whether to sort the strategies in ascending order',
    },
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'DOT',
      description: 'Return only strategies for this asset. Kraken asset codes are used, for example XBT instead of BTC.',
    },
    {
      displayName: 'Cursor',
      name: 'cursor',
      type: 'string',
      default: '',
      description: 'Pagination cursor returned as "next_cursor" by a previous request',
    },
    {
      displayName: 'Lock Type',
      name: 'lockType',
      type: 'multiOptions',
      options: [
        { name: 'Bonded', value: 'bonded' },
        { name: 'Flex', value: 'flex' },
        { name: 'Instant', value: 'instant' },
        { name: 'Timed', value: 'timed' },
      ],
      default: [],
      description: 'Return only strategies with these lock types',
    },
  ],
},
{
  displayName: 'Options',
  name: 'allocationOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['earn'], operation: ['getAllocations'] } },
  options: [
    {
      displayName: 'Ascending',
      name: 'ascending',
      type: 'boolean',
      default: false,
      description: 'Whether to sort the allocations in ascending order',
    },
    {
      displayName: 'Converted Asset',
      name: 'convertedAsset',
      type: 'string',
      default: 'USD',
      description: 'Asset that allocation and reward values are converted to, for example USD or EUR',
    },
    {
      displayName: 'Hide Zero Allocations',
      name: 'hideZeroAllocations',
      type: 'boolean',
      default: false,
      description: 'Whether to omit strategies that have a zero allocation',
    },
  ],
},
{
  displayName: 'Strategy ID',
  name: 'strategyId',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'ESRFUO3-Q62XD-WIOIL7',
  description: 'ID of the earn strategy. You can get it from the Get Many Strategies operation.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['create', 'delete', 'getAllocateStatus', 'getDeallocateStatus'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'amount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '10.5',
  description: 'Amount of the asset to allocate or deallocate. Enter it as a decimal string to preserve precision.',
  displayOptions: { show: { resource: ['earn'], operation: ['create', 'delete'] } },
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'otp',
  type: 'string',
  typeOptions: { password: true },
  default: '',
  description: 'One-time password. Required only if 2FA is enabled on the API key. Leave this empty to use the OTP stored in the credentials, if any.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAll', 'getAllocations', 'create', 'getAllocateStatus', 'delete', 'getDeallocateStatus'],
    },
  },
},
{
  displayName: 'Report Type',
  name: 'report',
  type: 'options',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['create'] } },
  options: [
    { name: 'Trades', value: 'trades', description: 'Export trade history' },
    { name: 'Ledgers', value: 'ledgers', description: 'Export ledger entries' },
  ],
  default: 'trades',
  description: 'Type of data to export',
},
{
  displayName: 'Description',
  name: 'description',
  type: 'string',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['create'] } },
  default: '',
  placeholder: 'Q1 2024 accounting export',
  description: 'Description (name) of the export report',
},
{
  displayName: 'Format',
  name: 'format',
  type: 'options',
  displayOptions: { show: { resource: ['export'], operation: ['create'] } },
  options: [
    { name: 'CSV', value: 'CSV' },
    { name: 'TSV', value: 'TSV' },
  ],
  default: 'CSV',
  description: 'File format of the export',
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  displayOptions: { show: { resource: ['export'], operation: ['create'] } },
  default: {},
  options: [
    {
      displayName: 'Fields',
      name: 'fields',
      type: 'string',
      default: 'all',
      description: 'Comma-delimited list of fields to include. Trades: ordertxid, time, ordertype, price, cost, fee, vol, margin, misc, ledgers. Ledgers: refid, time, type, aclass, asset, amount, fee, balance. Use "all" for every field.',
    },
    {
      displayName: 'Start Time',
      name: 'starttm',
      type: 'dateTime',
      default: '',
      description: 'Only include data from this time onward (converted to a UNIX timestamp)',
    },
    {
      displayName: 'End Time',
      name: 'endtm',
      type: 'dateTime',
      default: '',
      description: 'Only include data up to this time (converted to a UNIX timestamp). Defaults to now.',
    },
  ],
},
{
  displayName: 'Report Type',
  name: 'report',
  type: 'options',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['getAll'] } },
  options: [
    { name: 'Trades', value: 'trades' },
    { name: 'Ledgers', value: 'ledgers' },
  ],
  default: 'trades',
  description: 'Type of export reports to list',
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  displayOptions: { show: { resource: ['export'], operation: ['getAll'] } },
  default: false,
  description: 'Whether to return all results or only up to a given limit',
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  displayOptions: { show: { resource: ['export'], operation: ['getAll'], returnAll: [false] } },
  default: 50,
  description: 'Max number of results to return',
},
{
  displayName: 'Filters',
  name: 'filters',
  type: 'collection',
  placeholder: 'Add Filter',
  displayOptions: { show: { resource: ['export'], operation: ['getAll'] } },
  default: {},
  options: [
    {
      displayName: 'Status',
      name: 'status',
      type: 'multiOptions',
      options: [
        { name: 'Queued', value: 'Queued' },
        { name: 'Processing', value: 'Processing' },
        { name: 'Processed', value: 'Processed' },
      ],
      default: [],
      description: 'Only return exports with these statuses (filtered client-side)',
    },
  ],
},
{
  displayName: 'Export ID',
  name: 'id',
  type: 'string',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['get'] } },
  default: '',
  placeholder: 'TCJA',
  description: 'ID of the processed export report to download',
},
{
  displayName: 'Put Output File in Field',
  name: 'binaryPropertyName',
  type: 'string',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['get'] } },
  default: 'data',
  description: 'Name of the binary property to write the ZIP file to',
},
{
  displayName: 'File Name',
  name: 'fileName',
  type: 'string',
  displayOptions: { show: { resource: ['export'], operation: ['get'] } },
  default: '',
  placeholder: 'kraken-export.zip',
  description: 'File name for the downloaded ZIP. Defaults to kraken-export-{ID}.zip.',
},
{
  displayName: 'Export ID',
  name: 'id',
  type: 'string',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['delete'] } },
  default: '',
  placeholder: 'TCJA',
  description: 'ID of the export report to cancel or delete',
},
{
  displayName: 'Type',
  name: 'type',
  type: 'options',
  required: true,
  displayOptions: { show: { resource: ['export'], operation: ['delete'] } },
  options: [
    { name: 'Cancel', value: 'cancel', description: 'Cancel an export that is still queued or processing' },
    { name: 'Delete', value: 'delete', description: 'Delete an export that has already been processed' },
  ],
  default: 'delete',
  description: 'Whether to cancel a queued export or delete a processed one',
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'exportOtp',
  type: 'string',
  typeOptions: { password: true },
  displayOptions: { show: { resource: ['export'], operation: ['create', 'getAll', 'get', 'delete'] } },
  default: '',
  description: 'One-time password, required only if 2FA is enabled on the API key. Overrides any OTP stored in the credentials.',
},
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const resource = this.getNodeParameter('resource', 0) as string;

    switch (resource) {
      case 'market':
        return [await executeMarketOperations.call(this, items)];
      case 'order':
        return [await executeOrderOperations.call(this, items)];
      case 'trade':
        return [await executeTradeOperations.call(this, items)];
      case 'account':
        return [await executeAccountOperations.call(this, items)];
      case 'ledger':
        return [await executeLedgerOperations.call(this, items)];
      case 'funding':
        return [await executeFundingOperations.call(this, items)];
      case 'earn':
        return [await executeEarnOperations.call(this, items)];
      case 'export':
        return [await executeExportOperations.call(this, items)];
      default:
        throw new NodeOperationError(this.getNode(), `The resource "${resource}" is not supported`);
    }
  }
}

// ============================================================
// Resource Handler Functions
// ============================================================

const KRAKEN_MARKET_DEFAULT_BASE_URL = 'https://api.kraken.com/0';

function krakenMarketNormalizePairList(value: string): string {
  return String(value || '')
    .split(',')
    .map((p: string) => p.replace(/\s+/g, '').toUpperCase())
    .filter((p: string) => p.length > 0)
    .join(',');
}

function krakenMarketNormalizeList(value: string): string {
  return String(value || '')
    .split(',')
    .map((p: string) => p.trim())
    .filter((p: string) => p.length > 0)
    .join(',');
}

function krakenMarketCleanQs(qs: Record<string, any>): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const key of Object.keys(qs)) {
    const value = qs[key];
    if (value === undefined || value === null) continue;
    if (typeof value === 'string' && value.trim() === '') continue;
    cleaned[key] = value;
  }
  return cleaned;
}

function krakenMarketToNumber(value: any): number | null {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function krakenMarketPairKeys(result: any): string[] {
  if (!result || typeof result !== 'object') return [];
  return Object.keys(result).filter((k: string) => k !== 'last');
}

function krakenMarketSimplifyTicker(result: any): any[] {
  const out: any[] = [];
  for (const pair of krakenMarketPairKeys(result)) {
    const t: any = result[pair] || {};
    out.push({
      pair,
      ask: krakenMarketToNumber(t.a?.[0]),
      askWholeLotVolume: krakenMarketToNumber(t.a?.[1]),
      askLotVolume: krakenMarketToNumber(t.a?.[2]),
      bid: krakenMarketToNumber(t.b?.[0]),
      bidWholeLotVolume: krakenMarketToNumber(t.b?.[1]),
      bidLotVolume: krakenMarketToNumber(t.b?.[2]),
      lastPrice: krakenMarketToNumber(t.c?.[0]),
      lastVolume: krakenMarketToNumber(t.c?.[1]),
      volumeToday: krakenMarketToNumber(t.v?.[0]),
      volume24h: krakenMarketToNumber(t.v?.[1]),
      vwapToday: krakenMarketToNumber(t.p?.[0]),
      vwap24h: krakenMarketToNumber(t.p?.[1]),
      tradesToday: krakenMarketToNumber(t.t?.[0]),
      trades24h: krakenMarketToNumber(t.t?.[1]),
      lowToday: krakenMarketToNumber(t.l?.[0]),
      low24h: krakenMarketToNumber(t.l?.[1]),
      highToday: krakenMarketToNumber(t.h?.[0]),
      high24h: krakenMarketToNumber(t.h?.[1]),
      open: krakenMarketToNumber(t.o),
    });
  }
  return out;
}

function krakenMarketSimplifyOhlc(result: any): any[] {
  const out: any[] = [];
  const last = result?.last;
  for (const pair of krakenMarketPairKeys(result)) {
    const rows: any[] = Array.isArray(result[pair]) ? result[pair] : [];
    for (const row of rows) {
      const time = krakenMarketToNumber(row[0]);
      out.push({
        pair,
        time,
        datetime: time !== null ? new Date(time * 1000).toISOString() : null,
        open: krakenMarketToNumber(row[1]),
        high: krakenMarketToNumber(row[2]),
        low: krakenMarketToNumber(row[3]),
        close: krakenMarketToNumber(row[4]),
        vwap: krakenMarketToNumber(row[5]),
        volume: krakenMarketToNumber(row[6]),
        count: krakenMarketToNumber(row[7]),
        last,
      });
    }
  }
  return out;
}

function krakenMarketSimplifyOrderBook(result: any): any[] {
  const out: any[] = [];
  const mapLevel = (level: any[]): any => ({
    price: krakenMarketToNumber(level[0]),
    volume: krakenMarketToNumber(level[1]),
    timestamp: krakenMarketToNumber(level[2]),
  });
  for (const pair of krakenMarketPairKeys(result)) {
    const book: any = result[pair] || {};
    const asks: any[] = Array.isArray(book.asks) ? book.asks.map(mapLevel) : [];
    const bids: any[] = Array.isArray(book.bids) ? book.bids.map(mapLevel) : [];
    const bestAsk = asks.length ? asks[0].price : null;
    const bestBid = bids.length ? bids[0].price : null;
    out.push({
      pair,
      bestAsk,
      bestBid,
      spread: bestAsk !== null && bestBid !== null ? bestAsk - bestBid : null,
      asks,
      bids,
    });
  }
  return out;
}

function krakenMarketSimplifyTrades(result: any): any[] {
  const out: any[] = [];
  const last = result?.last;
  for (const pair of krakenMarketPairKeys(result)) {
    const rows: any[] = Array.isArray(result[pair]) ? result[pair] : [];
    for (const row of rows) {
      const time = krakenMarketToNumber(row[2]);
      out.push({
        pair,
        price: krakenMarketToNumber(row[0]),
        volume: krakenMarketToNumber(row[1]),
        time,
        datetime: time !== null ? new Date(time * 1000).toISOString() : null,
        side: row[3] === 'b' ? 'buy' : row[3] === 's' ? 'sell' : row[3],
        orderType: row[4] === 'm' ? 'market' : row[4] === 'l' ? 'limit' : row[4],
        miscellaneous: row[5],
        tradeId: row[6],
        last,
      });
    }
  }
  return out;
}

function krakenMarketSimplifySpreads(result: any): any[] {
  const out: any[] = [];
  const last = result?.last;
  for (const pair of krakenMarketPairKeys(result)) {
    const rows: any[] = Array.isArray(result[pair]) ? result[pair] : [];
    for (const row of rows) {
      const time = krakenMarketToNumber(row[0]);
      const bid = krakenMarketToNumber(row[1]);
      const ask = krakenMarketToNumber(row[2]);
      out.push({
        pair,
        time,
        datetime: time !== null ? new Date(time * 1000).toISOString() : null,
        bid,
        ask,
        spread: bid !== null && ask !== null ? ask - bid : null,
        last,
      });
    }
  }
  return out;
}

async function krakenMarketPublicRequest(
  this: IExecuteFunctions,
  baseUrl: string,
  path: string,
  qs: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  const options: any = {
    method: 'GET',
    url: baseUrl + path,
    qs: krakenMarketCleanQs(qs),
    headers: {
      Accept: 'application/json',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    json: true,
  };

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    const body: any = error?.response?.body ?? error?.response?.data;
    let detail = '';
    if (body && Array.isArray(body.error) && body.error.length > 0) {
      detail = body.error.join('; ');
    } else if (typeof body === 'string' && body.length > 0) {
      detail = body;
    }
    const message = detail || error?.message || 'Unknown error';
    throw new NodeOperationError(this.getNode(), 'Kraken API request failed: ' + message, { itemIndex });
  }

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), 'Kraken API returned a non-JSON response', { itemIndex });
    }
  }

  // Kraken returns HTTP 200 with a non-empty "error" array on failure
  if (response && Array.isArray(response.error) && response.error.length > 0) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken API error: ' + response.error.join('; '),
      { itemIndex },
    );
  }

  return response && response.result !== undefined ? response.result : response;
}

async function executeMarketOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;

  // Market endpoints are public: credentials are optional and only used for a custom base URL.
  let credentials: any = {};
  try {
    credentials = (await this.getCredentials('krakenexchangeApi')) as any;
  } catch (error: any) {
    credentials = {};
  }
  const baseUrl = String((credentials && credentials.baseUrl) || KRAKEN_MARKET_DEFAULT_BASE_URL).replace(/\/+$/, '');

  for (let i = 0; i < items.length; i++) {
    try {
      let result: any;

      switch (operation) {
        case 'getServerTime': {
          result = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Time', {}, i);
          break;
        }

        case 'getSystemStatus': {
          result = await krakenMarketPublicRequest.call(this, baseUrl, '/public/SystemStatus', {}, i);
          break;
        }

        case 'getAssets': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const qs: Record<string, any> = {};
          if (additionalFields.asset) qs.asset = krakenMarketNormalizePairList(additionalFields.asset);
          if (additionalFields.aclass) qs.aclass = additionalFields.aclass;
          result = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Assets', qs, i);
          break;
        }

        case 'getAssetPairs': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const qs: Record<string, any> = {};
          if (additionalFields.pair) qs.pair = krakenMarketNormalizePairList(additionalFields.pair);
          if (additionalFields.info) qs.info = additionalFields.info;
          if (additionalFields.country_code) qs.country_code = krakenMarketNormalizeList(additionalFields.country_code);
          result = await krakenMarketPublicRequest.call(this, baseUrl, '/public/AssetPairs', qs, i);
          break;
        }

        case 'getTicker': {
          const pairs = this.getNodeParameter('pairs', i, '') as string;
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const qs: Record<string, any> = {};
          const normalized = krakenMarketNormalizePairList(pairs);
          if (normalized) qs.pair = normalized;
          const raw = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Ticker', qs, i);
          result = simplify ? krakenMarketSimplifyTicker(raw) : raw;
          break;
        }

        case 'getOhlc': {
          const pair = krakenMarketNormalizePairList(this.getNodeParameter('pair', i) as string);
          if (!pair) {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const interval = this.getNodeParameter('interval', i, 1) as number;
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const qs: Record<string, any> = { pair, interval };
          if (additionalFields.since !== undefined && additionalFields.since !== '') qs.since = String(additionalFields.since).trim();
          const raw = await krakenMarketPublicRequest.call(this, baseUrl, '/public/OHLC', qs, i);
          result = simplify ? krakenMarketSimplifyOhlc(raw) : raw;
          break;
        }

        case 'getOrderBook': {
          const pair = krakenMarketNormalizePairList(this.getNodeParameter('pair', i) as string);
          if (!pair) {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const count = this.getNodeParameter('count', i, 100) as number;
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const qs: Record<string, any> = { pair };
          if (count !== undefined && count !== null) qs.count = count;
          const raw = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Depth', qs, i);
          result = simplify ? krakenMarketSimplifyOrderBook(raw) : raw;
          break;
        }

        case 'getRecentTrades': {
          const pair = krakenMarketNormalizePairList(this.getNodeParameter('pair', i) as string);
          if (!pair) {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const qs: Record<string, any> = { pair };
          if (additionalFields.since !== undefined && additionalFields.since !== '') qs.since = String(additionalFields.since).trim();
          if (additionalFields.count !== undefined && additionalFields.count !== null) qs.count = additionalFields.count;
          const raw = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Trades', qs, i);
          result = simplify ? krakenMarketSimplifyTrades(raw) : raw;
          break;
        }

        case 'getRecentSpreads': {
          const pair = krakenMarketNormalizePairList(this.getNodeParameter('pair', i) as string);
          if (!pair) {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const qs: Record<string, any> = { pair };
          if (additionalFields.since !== undefined && additionalFields.since !== '') qs.since = String(additionalFields.since).trim();
          const raw = await krakenMarketPublicRequest.call(this, baseUrl, '/public/Spread', qs, i);
          result = simplify ? krakenMarketSimplifySpreads(raw) : raw;
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      if (Array.isArray(result)) {
        for (const entry of result) {
          returnData.push({ json: entry, pairedItem: { item: i } });
        }
      } else {
        returnData.push({ json: (result ?? {}) as any, pairedItem: { item: i } });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

async function executeOrderOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  const baseUrl: string = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const apiKey: string = String(credentials.apiKey || '');
  const apiSecret: string = String(credentials.apiSecret || credentials.privateKey || '');

  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(this.getNode(), 'Kraken API key and API secret (private key) are required in the credentials');
  }

  // Strictly increasing nonce shared across all Kraken resources in this process.
  const getNonce = (): string => {
    const store = globalThis as any;
    const now = Date.now() * 1000;
    const last = typeof store.__krakenExchangeLastNonce === 'number' ? store.__krakenExchangeLastNonce : 0;
    const next = now > last ? now : last + 1;
    store.__krakenExchangeLastNonce = next;
    return String(next);
  };

  const krakenRequest = async (
    endpoint: string,
    params: Record<string, any>,
    useJson: boolean,
    itemIndex: number,
  ): Promise<any> => {
    const nonce = getNonce();
    const url = baseUrl + endpoint;
    let uriPath: string;
    try {
      uriPath = new URL(url).pathname;
    } catch (error: any) {
      uriPath = '/0' + endpoint;
    }

    const payload: Record<string, any> = {};
    for (const key of Object.keys(params)) {
      const value = params[key];
      if (value === undefined || value === null || value === '') continue;
      payload[key] = value;
    }
    if (credentials.otp) {
      payload.otp = String(credentials.otp);
    }

    let body: string;
    if (useJson) {
      body = JSON.stringify({ nonce: Number(nonce), ...payload });
    } else {
      const form = new URLSearchParams();
      form.append('nonce', nonce);
      for (const key of Object.keys(payload)) {
        const value = payload[key];
        form.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
      body = form.toString();
    }

    const sha256 = crypto.createHash('sha256').update(nonce + body).digest();
    const signature = crypto
      .createHmac('sha512', Buffer.from(apiSecret, 'base64'))
      .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256]))
      .digest('base64');

    const options: any = {
      method: 'POST',
      url,
      headers: {
        'API-Key': apiKey,
        'API-Sign': signature,
        'Content-Type': useJson ? 'application/json' : 'application/x-www-form-urlencoded; charset=utf-8',
        Accept: 'application/json',
      },
      body,
    };

    let response = await this.helpers.httpRequest(options) as any;
    if (typeof response === 'string') {
      try {
        response = JSON.parse(response) as any;
      } catch (error: any) {
        throw new NodeOperationError(this.getNode(), 'Kraken returned a non-JSON response: ' + response.substring(0, 200), { itemIndex });
      }
    }
    if (response && Array.isArray(response.error) && response.error.length > 0) {
      throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + response.error.join(', '), { itemIndex });
    }
    return response && response.result !== undefined ? response.result : response;
  };

  const toList = (value: string): string[] =>
    String(value || '')
      .split(',')
      .map((v: string) => v.trim())
      .filter((v: string) => v.length > 0);

  const toIdValue = (value: string): string | number => (/^-?\d+$/.test(value) ? Number(value) : value);

  const splitKeyed = (obj: any): Array<Record<string, any>> => {
    if (!obj || typeof obj !== 'object') return [];
    return Object.keys(obj).map((txid: string) => ({ txid, ...(obj[txid] as Record<string, any>) }));
  };

  const hasValue = (v: any): boolean => v !== undefined && v !== null && v !== '';

  const priceTypes = ['limit', 'iceberg', 'stop-loss', 'take-profit', 'stop-loss-limit', 'take-profit-limit', 'trailing-stop', 'trailing-stop-limit'];
  const price2Types = ['stop-loss-limit', 'take-profit-limit', 'trailing-stop-limit'];

  for (let i = 0; i < items.length; i++) {
    try {
      let result: any;
      switch (operation) {
        case 'create': {
          const pair = String(this.getNodeParameter('pair', i) as string).trim();
          const side = this.getNodeParameter('side', i) as string;
          const orderType = this.getNodeParameter('orderType', i) as string;
          const volume = String(this.getNodeParameter('volume', i) as string).trim();
          const validateOnly = this.getNodeParameter('validateOnly', i, false) as boolean;
          const fields = this.getNodeParameter('createFields', i, {}) as Record<string, any>;

          if (!pair) throw new NodeOperationError(this.getNode(), 'Pair is required', { itemIndex: i });
          if (!volume) throw new NodeOperationError(this.getNode(), 'Volume is required', { itemIndex: i });

          const body: Record<string, any> = { pair, type: side, ordertype: orderType, volume };

          if (priceTypes.includes(orderType)) {
            const price = String(this.getNodeParameter('price', i, '') as string).trim();
            if (!price) throw new NodeOperationError(this.getNode(), 'Price is required for ' + orderType + ' orders', { itemIndex: i });
            body.price = price;
          }
          if (price2Types.includes(orderType)) {
            const price2 = String(this.getNodeParameter('price2', i, '') as string).trim();
            if (!price2) throw new NodeOperationError(this.getNode(), 'Secondary Price is required for ' + orderType + ' orders', { itemIndex: i });
            body.price2 = price2;
          }
          if (orderType === 'iceberg' && !hasValue(fields.displayvol)) {
            throw new NodeOperationError(this.getNode(), 'Display Volume is required for iceberg orders', { itemIndex: i });
          }
          if (hasValue(fields.cl_ord_id) && hasValue(fields.userref)) {
            throw new NodeOperationError(this.getNode(), 'Client Order ID and User Reference are mutually exclusive', { itemIndex: i });
          }
          if (fields.timeinforce === 'GTD' && !hasValue(fields.expiretm)) {
            throw new NodeOperationError(this.getNode(), 'Expire Time is required when Time in Force is GTD', { itemIndex: i });
          }

          if (hasValue(fields.displayvol)) body.displayvol = String(fields.displayvol);
          if (hasValue(fields.trigger)) body.trigger = fields.trigger;
          if (hasValue(fields.leverage)) body.leverage = String(fields.leverage);
          if (fields.reduce_only === true) body.reduce_only = true;
          if (hasValue(fields.stptype)) body.stptype = fields.stptype;
          if (Array.isArray(fields.oflags) && fields.oflags.length > 0) body.oflags = fields.oflags.join(',');
          if (hasValue(fields.timeinforce)) body.timeinforce = fields.timeinforce;
          if (hasValue(fields.starttm)) body.starttm = String(fields.starttm);
          if (hasValue(fields.expiretm)) body.expiretm = String(fields.expiretm);
          if (hasValue(fields.closeOrderType)) body['close[ordertype]'] = fields.closeOrderType;
          if (hasValue(fields.closePrice)) body['close[price]'] = String(fields.closePrice);
          if (hasValue(fields.closePrice2)) body['close[price2]'] = String(fields.closePrice2);
          if (hasValue(fields.cl_ord_id)) body.cl_ord_id = String(fields.cl_ord_id);
          if (hasValue(fields.userref)) body.userref = Number(fields.userref);
          if (hasValue(fields.deadline)) body.deadline = String(fields.deadline);
          if (validateOnly) body.validate = true;

          result = await krakenRequest('/private/AddOrder', body, false, i);
          break;
        }

        case 'createBatch': {
          const pair = String(this.getNodeParameter('pair', i) as string).trim();
          const rawOrders = this.getNodeParameter('batchOrders', i) as any;
          const validateOnly = this.getNodeParameter('validateOnly', i, false) as boolean;
          const batchOptions = this.getNodeParameter('batchOptions', i, {}) as Record<string, any>;

          if (!pair) throw new NodeOperationError(this.getNode(), 'Pair is required', { itemIndex: i });

          let orders: any;
          if (typeof rawOrders === 'string') {
            try {
              orders = JSON.parse(rawOrders) as any;
            } catch (error: any) {
              throw new NodeOperationError(this.getNode(), 'Orders must be valid JSON: ' + error.message, { itemIndex: i });
            }
          } else {
            orders = rawOrders;
          }
          if (!Array.isArray(orders) || orders.length < 2 || orders.length > 15) {
            throw new NodeOperationError(this.getNode(), 'Orders must be a JSON array containing between 2 and 15 orders', { itemIndex: i });
          }

          const body: Record<string, any> = { pair, orders };
          if (hasValue(batchOptions.deadline)) body.deadline = String(batchOptions.deadline);
          if (validateOnly) body.validate = true;

          result = await krakenRequest('/private/AddOrderBatch', body, true, i);
          break;
        }

        case 'get': {
          const txids = toList(this.getNodeParameter('txids', i) as string);
          const opts = this.getNodeParameter('getOptions', i, {}) as Record<string, any>;
          if (txids.length === 0) throw new NodeOperationError(this.getNode(), 'At least one transaction ID is required', { itemIndex: i });
          if (txids.length > 50) throw new NodeOperationError(this.getNode(), 'A maximum of 50 transaction IDs can be queried at once', { itemIndex: i });

          const body: Record<string, any> = { txid: txids.join(',') };
          if (opts.trades === true) body.trades = true;
          if (hasValue(opts.userref)) body.userref = Number(opts.userref);
          if (typeof opts.consolidate_taker === 'boolean') body.consolidate_taker = opts.consolidate_taker;

          const response = await krakenRequest('/private/QueryOrders', body, false, i);
          result = splitKeyed(response);
          break;
        }

        case 'getOpen': {
          const opts = this.getNodeParameter('openOptions', i, {}) as Record<string, any>;
          const body: Record<string, any> = {};
          if (opts.trades === true) body.trades = true;
          if (hasValue(opts.userref)) body.userref = Number(opts.userref);
          if (hasValue(opts.cl_ord_id)) body.cl_ord_id = String(opts.cl_ord_id);

          const response = await krakenRequest('/private/OpenOrders', body, false, i);
          result = splitKeyed(response && response.open);
          break;
        }

        case 'getClosed': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? 0 : (this.getNodeParameter('limit', i, 50) as number);
          const opts = this.getNodeParameter('closedOptions', i, {}) as Record<string, any>;

          const body: Record<string, any> = {};
          if (opts.trades === true) body.trades = true;
          if (hasValue(opts.userref)) body.userref = Number(opts.userref);
          if (hasValue(opts.cl_ord_id)) body.cl_ord_id = String(opts.cl_ord_id);
          if (hasValue(opts.start)) body.start = String(opts.start);
          if (hasValue(opts.end)) body.end = String(opts.end);
          if (hasValue(opts.closetime)) body.closetime = opts.closetime;
          if (typeof opts.consolidate_taker === 'boolean') body.consolidate_taker = opts.consolidate_taker;

          const collected: Array<Record<string, any>> = [];
          let ofs = 0;
          let total = 0;
          do {
            const response = await krakenRequest('/private/ClosedOrders', { ...body, ofs }, false, i);
            const page = splitKeyed(response && response.closed);
            total = Number(response && response.count !== undefined ? response.count : 0);
            collected.push(...page);
            ofs += page.length;
            if (page.length === 0) break;
            if (!returnAll && collected.length >= limit) break;
          } while (ofs < total);

          result = returnAll ? collected : collected.slice(0, limit);
          break;
        }

        case 'update': {
          const idType = this.getNodeParameter('amendIdType', i) as string;
          const orderId = String(this.getNodeParameter('amendOrderId', i) as string).trim();
          const fields = this.getNodeParameter('amendFields', i, {}) as Record<string, any>;
          if (!orderId) throw new NodeOperationError(this.getNode(), 'Order ID is required', { itemIndex: i });

          const body: Record<string, any> = {};
          if (idType === 'clOrdId') body.cl_ord_id = orderId;
          else body.txid = orderId;

          let changes = 0;
          for (const key of ['order_qty', 'display_qty', 'limit_price', 'trigger_price']) {
            if (hasValue(fields[key])) {
              body[key] = String(fields[key]);
              changes++;
            }
          }
          if (typeof fields.post_only === 'boolean') body.post_only = fields.post_only;
          if (hasValue(fields.deadline)) body.deadline = String(fields.deadline);
          if (changes === 0) {
            throw new NodeOperationError(this.getNode(), 'Specify at least one of Order Quantity, Display Quantity, Limit Price or Trigger Price to amend', { itemIndex: i });
          }

          result = await krakenRequest('/private/AmendOrder', body, true, i);
          break;
        }

        case 'edit': {
          const txid = String(this.getNodeParameter('editTxid', i) as string).trim();
          const pair = String(this.getNodeParameter('pair', i) as string).trim();
          const validateOnly = this.getNodeParameter('validateOnly', i, false) as boolean;
          const fields = this.getNodeParameter('editFields', i, {}) as Record<string, any>;
          if (!txid) throw new NodeOperationError(this.getNode(), 'Order ID is required', { itemIndex: i });
          if (!pair) throw new NodeOperationError(this.getNode(), 'Pair is required', { itemIndex: i });

          const body: Record<string, any> = { txid: toIdValue(txid), pair };
          if (hasValue(fields.volume)) body.volume = String(fields.volume);
          if (hasValue(fields.displayvol)) body.displayvol = String(fields.displayvol);
          if (hasValue(fields.price)) body.price = String(fields.price);
          if (hasValue(fields.price2)) body.price2 = String(fields.price2);
          if (Array.isArray(fields.oflags) && fields.oflags.length > 0) body.oflags = fields.oflags.join(',');
          if (hasValue(fields.deadline)) body.deadline = String(fields.deadline);
          if (fields.cancel_response === true) body.cancel_response = true;
          if (hasValue(fields.userref)) body.userref = Number(fields.userref);
          if (validateOnly) body.validate = true;

          result = await krakenRequest('/private/EditOrder', body, false, i);
          break;
        }

        case 'getAmends': {
          const orderId = String(this.getNodeParameter('amendsOrderId', i) as string).trim();
          if (!orderId) throw new NodeOperationError(this.getNode(), 'Order ID is required', { itemIndex: i });
          result = await krakenRequest('/private/OrderAmends', { order_id: orderId }, false, i);
          break;
        }

        case 'delete': {
          const idType = this.getNodeParameter('cancelIdType', i) as string;
          const cancelId = String(this.getNodeParameter('cancelId', i) as string).trim();
          if (!cancelId) throw new NodeOperationError(this.getNode(), 'Order ID is required', { itemIndex: i });

          const body: Record<string, any> = {};
          if (idType === 'clOrdId') {
            body.cl_ord_id = cancelId;
          } else if (idType === 'userref') {
            if (!/^-?\d+$/.test(cancelId)) {
              throw new NodeOperationError(this.getNode(), 'User Reference must be an integer', { itemIndex: i });
            }
            body.txid = Number(cancelId);
          } else {
            body.txid = cancelId;
          }

          result = await krakenRequest('/private/CancelOrder', body, false, i);
          break;
        }

        case 'deleteBatch': {
          const idType = this.getNodeParameter('batchCancelIdType', i) as string;
          const ids = toList(this.getNodeParameter('batchCancelIds', i) as string);
          if (ids.length === 0) throw new NodeOperationError(this.getNode(), 'At least one order ID is required', { itemIndex: i });
          if (ids.length > 50) throw new NodeOperationError(this.getNode(), 'A maximum of 50 orders can be cancelled at once', { itemIndex: i });

          const body: Record<string, any> = {};
          if (idType === 'clOrdId') body.cl_ord_ids = ids;
          else body.orders = ids.map((id: string) => toIdValue(id));

          result = await krakenRequest('/private/CancelOrderBatch', body, true, i);
          break;
        }

        case 'deleteAll': {
          result = await krakenRequest('/private/CancelAll', {}, false, i);
          break;
        }

        case 'cancelAllAfter': {
          const timeout = Number(this.getNodeParameter('timeout', i));
          if (!Number.isInteger(timeout) || timeout < 0 || timeout > 86400) {
            throw new NodeOperationError(this.getNode(), 'Timeout must be an integer between 0 and 86400 seconds', { itemIndex: i });
          }
          result = await krakenRequest('/private/CancelAllOrdersAfter', { timeout: String(timeout) }, false, i);
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      if (Array.isArray(result)) {
        for (const entry of result) {
          returnData.push({ json: entry as any, pairedItem: { item: i } });
        }
      } else {
        returnData.push({ json: (result && typeof result === 'object' ? result : { result }) as any, pairedItem: { item: i } });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

async function executeTradeOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  const apiKey: string = String(credentials?.apiKey ?? '').trim();
  const apiSecret: string = String(
    credentials?.apiSecret ?? credentials?.privateKey ?? credentials?.secret ?? '',
  ).trim();

  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken credentials must include both an API key and a private key (API secret)',
    );
  }

  const baseOrigin: string = String(credentials?.baseUrl || 'https://api.kraken.com')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/0$/, '');

  // Strictly increasing nonce, persisted across executions within the same process.
  const nonceState = executeTradeOperations as any;
  const nextNonce = (): string => {
    const now = Date.now() * 1000;
    const last: number = typeof nonceState.__lastNonce === 'number' ? nonceState.__lastNonce : 0;
    const nonce = now > last ? now : last + 1;
    nonceState.__lastNonce = nonce;
    return String(nonce);
  };

  const encodeBody = (data: Record<string, any>): string =>
    Object.keys(data)
      .filter((key: string) => data[key] !== undefined && data[key] !== null && data[key] !== '')
      .map((key: string) => encodeURIComponent(key) + '=' + encodeURIComponent(String(data[key])))
      .join('&');

  const sleep = async (ms: number): Promise<void> =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  const toKrakenTime = (value: any): string | undefined => {
    if (value === undefined || value === null) return undefined;
    const str = String(value).trim();
    if (str === '') return undefined;
    if (/^\d+(\.\d+)?$/.test(str)) return str;
    // Kraken TXIDs look like XXXXXX-XXXXX-XXXXXX; pass them through unchanged
    if (/^[A-Z0-9]{6}-[A-Z0-9]{5}-[A-Z0-9]{6}$/i.test(str)) return str;
    const parsed = Date.parse(str);
    if (!isNaN(parsed)) return String(Math.floor(parsed / 1000));
    return str;
  };

  const splitList = (value: any): string[] =>
    String(value ?? '')
      .split(/[\s,]+/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0);

  const privateRequest = async (
    method: string,
    params: Record<string, any>,
    itemIndex: number,
  ): Promise<any> => {
    const uriPath = '/0/private/' + method;
    const maxAttempts = 3;
    let lastMessage = '';

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const nonce = nextNonce();
      const payload: Record<string, any> = { nonce, ...params };
      if ((payload.otp === undefined || payload.otp === '') && credentials?.otp) {
        payload.otp = credentials.otp;
      }
      const body = encodeBody(payload);

      const sha256Digest = crypto.createHash('sha256').update(nonce + body).digest();
      const secretBuffer = Buffer.from(apiSecret, 'base64');
      const signature = crypto
        .createHmac('sha512', secretBuffer)
        .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]))
        .digest('base64');

      const options: any = {
        method: 'POST',
        url: baseOrigin + uriPath,
        headers: {
          'API-Key': apiKey,
          'API-Sign': signature,
          'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
          Accept: 'application/json',
        },
        body,
      };

      let response: any;
      try {
        response = await this.helpers.httpRequest(options) as any;
      } catch (error: any) {
        throw new NodeOperationError(
          this.getNode(),
          'Kraken API request to ' + uriPath + ' failed: ' + (error?.message ?? String(error)),
          { itemIndex },
        );
      }

      if (typeof response === 'string') {
        try {
          response = JSON.parse(response) as any;
        } catch (error: any) {
          throw new NodeOperationError(
            this.getNode(),
            'Kraken API returned a non-JSON response for ' + uriPath,
            { itemIndex },
          );
        }
      }

      const errors: string[] = Array.isArray(response?.error) ? response.error : [];
      if (errors.length > 0) {
        lastMessage = errors.join('; ');
        if (lastMessage.includes('EAPI:Invalid nonce') && attempt < maxAttempts) {
          await sleep(250 * attempt);
          continue;
        }
        let description: string | undefined;
        if (lastMessage.includes('EAPI:Invalid nonce')) {
          description =
            'Kraken requires a strictly increasing nonce per API key. Avoid running parallel executions with the same key, or increase the nonce window in your Kraken API key settings.';
        } else if (lastMessage.includes('EAPI:Invalid key') || lastMessage.includes('EAPI:Invalid signature')) {
          description = 'Check that the API key and private key (base64) in your credentials are correct.';
        } else if (lastMessage.includes('EGeneral:Permission denied')) {
          description = 'The API key lacks the required permission (e.g. "Query Closed Orders & Trades" or "Query Open Orders & Trades").';
        } else if (lastMessage.toLowerCase().includes('otp')) {
          description = 'This API key has 2FA enabled. Provide the One-Time Password field.';
        }
        throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + lastMessage, {
          itemIndex,
          description,
        });
      }

      return response?.result ?? {};
    }

    throw new NodeOperationError(
      this.getNode(),
      'Kraken API error: ' + (lastMessage || 'request failed after retries'),
      { itemIndex },
    );
  };

  for (let i = 0; i < items.length; i++) {
    try {
      const results: any[] = [];

      switch (operation) {
        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? 0 : (this.getNodeParameter('limit', i, 50) as number);
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;

          const params: Record<string, any> = {};
          if (additionalFields.type) params.type = additionalFields.type;
          if (additionalFields.trades !== undefined) params.trades = additionalFields.trades === true;
          const start = toKrakenTime(additionalFields.start);
          if (start !== undefined) params.start = start;
          const end = toKrakenTime(additionalFields.end);
          if (end !== undefined) params.end = end;
          if (additionalFields.consolidateTaker !== undefined) {
            params.consolidate_taker = additionalFields.consolidateTaker === true;
          }
          if (additionalFields.ledgers !== undefined) params.ledgers = additionalFields.ledgers === true;
          if (additionalFields.otp) params.otp = additionalFields.otp;

          let ofs = returnAll ? 0 : Number(additionalFields.offset ?? 0) || 0;
          const maxPages = 10000;
          for (let page = 0; page < maxPages; page++) {
            const result = await privateRequest('TradesHistory', { ...params, ofs }, i) as any;
            const trades: Record<string, any> = result?.trades ?? {};
            const entries = Object.keys(trades);
            for (const txid of entries) {
              results.push({ txid, ...trades[txid] });
              if (!returnAll && results.length >= limit) break;
            }
            const count = Number(result?.count ?? 0);
            ofs += entries.length;
            if (entries.length === 0) break;
            if (!returnAll && results.length >= limit) break;
            if (ofs >= count) break;
          }
          break;
        }

        case 'get': {
          const txidInput = this.getNodeParameter('txid', i) as string;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const txids = splitList(txidInput);
          if (txids.length === 0) {
            throw new NodeOperationError(this.getNode(), 'At least one trade ID is required', { itemIndex: i });
          }
          if (txids.length > 20) {
            throw new NodeOperationError(
              this.getNode(),
              'Kraken allows querying a maximum of 20 trade IDs per request (received ' + txids.length + ')',
              { itemIndex: i },
            );
          }
          const params: Record<string, any> = { txid: txids.join(',') };
          if (additionalFields.trades !== undefined) params.trades = additionalFields.trades === true;
          if (additionalFields.otp) params.otp = additionalFields.otp;

          const result = await privateRequest('QueryTrades', params, i) as any;
          for (const txid of Object.keys(result ?? {})) {
            results.push({ txid, ...result[txid] });
          }
          break;
        }

        case 'getOpenPositions': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = {};
          const txids = splitList(additionalFields.txid);
          if (txids.length > 0) params.txid = txids.join(',');
          if (additionalFields.docalcs !== undefined) params.docalcs = additionalFields.docalcs === true;
          if (additionalFields.consolidation) params.consolidation = additionalFields.consolidation;
          if (additionalFields.otp) params.otp = additionalFields.otp;

          const result = await privateRequest('OpenPositions', params, i) as any;
          if (Array.isArray(result)) {
            for (const position of result) results.push(position);
          } else {
            for (const positionId of Object.keys(result ?? {})) {
              results.push({ positionId, ...result[positionId] });
            }
          }
          break;
        }

        case 'getVolume': {
          const pairInput = this.getNodeParameter('pair', i, '') as string;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = {};
          const pairs = splitList(pairInput).map((p: string) => p.toUpperCase());
          if (pairs.length > 0) params.pair = pairs.join(',');
          if (additionalFields.otp) params.otp = additionalFields.otp;

          const result = await privateRequest('TradeVolume', params, i) as any;
          results.push(result ?? {});
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      for (const entry of results) {
        returnData.push({ json: entry, pairedItem: { item: i } });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

let krakenAccountLastNonce = 0;

function getKrakenAccountNonce(): string {
  // Strictly increasing nonce (microsecond resolution, monotonic within this process)
  let nonce = Date.now() * 1000;
  if (nonce <= krakenAccountLastNonce) {
    nonce = krakenAccountLastNonce + 1;
  }
  krakenAccountLastNonce = nonce;
  return String(nonce);
}

async function krakenAccountPrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = baseUrl + '/private/' + endpoint;
  const uriPath = new URL(url).pathname;

  const apiKey: string = credentials.apiKey;
  const apiSecret: string = credentials.apiSecret || credentials.privateKey || credentials.secret;

  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken API Key and Private Key (API secret) are required in the credentials',
      { itemIndex },
    );
  }

  const nonce = getKrakenAccountNonce();
  const bodyParams = new URLSearchParams();
  bodyParams.append('nonce', nonce);
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      bodyParams.append(key, String(value));
    }
  }
  const postData = bodyParams.toString();

  // API-Sign = base64(HMAC-SHA512(base64decode(secret), uriPath + SHA256(nonce + postData)))
  const sha256Hash = crypto.createHash('sha256').update(nonce + postData).digest();
  const signature = crypto
    .createHmac('sha512', Buffer.from(apiSecret, 'base64'))
    .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Hash]))
    .digest('base64');

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      Accept: 'application/json',
    },
    body: postData,
  };

  let response = await this.helpers.httpRequest(options) as any;

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(
        this.getNode(),
        'Unable to parse Kraken API response: ' + error.message,
        { itemIndex },
      );
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const errorText = response.error.join(', ');
    let hint = '';
    if (errorText.includes('EAPI:Invalid nonce')) {
      hint = ' (Nonce error: avoid running parallel executions with the same API key, or increase the nonce window on the key)';
    }
    throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + errorText + hint, { itemIndex });
  }

  return response && response.result !== undefined ? response.result : response;
}

async function executeAccountOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      let result: any;
      const accountOptions = this.getNodeParameter('accountOptions', i, {}) as any;
      const params: Record<string, any> = {};
      if (accountOptions && accountOptions.otp) {
        params.otp = accountOptions.otp;
      }

      switch (operation) {
        case 'getBalance': {
          result = await krakenAccountPrivateRequest.call(this, credentials, 'Balance', params, i) as any;
          break;
        }
        case 'getExtendedBalance': {
          result = await krakenAccountPrivateRequest.call(this, credentials, 'BalanceEx', params, i) as any;
          break;
        }
        case 'getTradeBalance': {
          const asset = this.getNodeParameter('tradeBalanceAsset', i, 'ZUSD') as string;
          if (asset) {
            params.asset = asset.trim();
          }
          result = await krakenAccountPrivateRequest.call(this, credentials, 'TradeBalance', params, i) as any;
          break;
        }
        case 'createSubaccount': {
          const username = this.getNodeParameter('subaccountUsername', i) as string;
          const email = this.getNodeParameter('subaccountEmail', i) as string;
          if (!username || !email) {
            throw new NodeOperationError(this.getNode(), 'Username and Email are required to create a subaccount', { itemIndex: i });
          }
          params.username = username.trim();
          params.email = email.trim();
          result = await krakenAccountPrivateRequest.call(this, credentials, 'CreateSubaccount', params, i) as any;
          break;
        }
        case 'transferToSubaccount': {
          const asset = this.getNodeParameter('transferAsset', i) as string;
          const amount = this.getNodeParameter('transferAmount', i) as string;
          const from = this.getNodeParameter('transferFrom', i) as string;
          const to = this.getNodeParameter('transferTo', i) as string;
          if (!asset || !amount || !from || !to) {
            throw new NodeOperationError(this.getNode(), 'Asset, Amount, From and To are required for an account transfer', { itemIndex: i });
          }
          if (isNaN(Number(amount)) || Number(amount) <= 0) {
            throw new NodeOperationError(this.getNode(), 'Amount must be a positive number', { itemIndex: i });
          }
          params.asset = asset.trim();
          params.amount = String(amount).trim();
          params.from = from.trim();
          params.to = to.trim();
          result = await krakenAccountPrivateRequest.call(this, credentials, 'AccountTransfer', params, i) as any;
          break;
        }
        case 'getWebSocketsToken': {
          result = await krakenAccountPrivateRequest.call(this, credentials, 'GetWebSocketsToken', params, i) as any;
          break;
        }
        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      if (result === null || result === undefined || typeof result !== 'object' || Array.isArray(result)) {
        result = { success: true, result };
      }

      returnData.push({ json: result, pairedItem: { item: i } });
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

let ledgerKrakenLastNonce = 0;

function ledgerKrakenGenerateNonce(): string {
  // Strictly increasing nonce (microsecond resolution) within this process.
  let nonce = Date.now() * 1000;
  if (nonce <= ledgerKrakenLastNonce) {
    nonce = ledgerKrakenLastNonce + 1;
  }
  ledgerKrakenLastNonce = nonce;
  return String(nonce);
}

function ledgerKrakenNormalizeTime(value: any): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (str === '') return undefined;
  if (/^\d+(\.\d+)?$/.test(str)) return str;
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const parsed = Date.parse(str);
    if (!isNaN(parsed)) return String(Math.floor(parsed / 1000));
  }
  // Otherwise treat as a ledger ID
  return str;
}

async function ledgerKrakenPrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  let basePath = '';
  try {
    basePath = new URL(baseUrl).pathname.replace(/\/+$/, '');
  } catch (error: any) {
    throw new NodeOperationError(this.getNode(), 'Invalid Kraken base URL: ' + baseUrl, { itemIndex });
  }

  if (!credentials.apiKey || !credentials.apiSecret) {
    throw new NodeOperationError(this.getNode(), 'Kraken API key and API secret are required', { itemIndex });
  }

  const secret = Buffer.from(String(credentials.apiSecret), 'base64');
  if (secret.length === 0) {
    throw new NodeOperationError(this.getNode(), 'Kraken API secret must be a valid base64 string', { itemIndex });
  }

  const uriPath = basePath + '/private/' + endpoint;
  const nonce = ledgerKrakenGenerateNonce();

  const body = new URLSearchParams();
  body.append('nonce', nonce);

  const otp = params.otp !== undefined && params.otp !== '' ? params.otp : credentials.otp;
  for (const key of Object.keys(params)) {
    if (key === 'otp') continue;
    const value = params[key];
    if (value === undefined || value === null || value === '') continue;
    body.append(key, String(value));
  }
  if (otp !== undefined && otp !== null && String(otp) !== '') {
    body.append('otp', String(otp));
  }

  const postData = body.toString();

  const sha256Digest = createHash('sha256').update(nonce + postData).digest();
  const signature = createHmac('sha512', secret)
    .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]))
    .digest('base64');

  const options: any = {
    method: 'POST',
    url: baseUrl + '/private/' + endpoint,
    headers: {
      'API-Key': String(credentials.apiKey),
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    body: postData,
  };

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    const apiBody = error?.response?.body ?? error?.response?.data;
    let detail = '';
    if (apiBody) {
      try {
        const parsed = typeof apiBody === 'string' ? JSON.parse(apiBody) : apiBody;
        if (Array.isArray(parsed?.error) && parsed.error.length > 0) detail = parsed.error.join(', ');
      } catch (parseError: any) {
        detail = String(apiBody);
      }
    }
    throw new NodeOperationError(
      this.getNode(),
      'Kraken request failed: ' + (detail || error.message || 'Unknown error'),
      { itemIndex },
    );
  }

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), 'Invalid JSON response from Kraken: ' + response.slice(0, 200), { itemIndex });
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const message = response.error.join(', ');
    let description: string | undefined;
    if (message.includes('Invalid nonce')) {
      description = 'Kraken requires a strictly increasing nonce per API key. Avoid running parallel workflows with the same API key, or increase the nonce window in your Kraken API key settings.';
    } else if (message.includes('Invalid key') || message.includes('Invalid signature')) {
      description = 'Check that the API key and base64 API secret in the credentials are correct.';
    } else if (message.includes('Permission denied')) {
      description = 'The API key needs the "Query Ledger Entries" permission.';
    } else if (message.includes('Rate limit')) {
      description = 'Kraken API rate limit exceeded. Ledger queries cost extra rate-limit points; retry later.';
    } else if (message.toLowerCase().includes('otp')) {
      description = 'This API key has 2FA enabled. Provide the one-time password (OTP).';
    }
    throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + message, { itemIndex, description });
  }

  return (response && response.result !== undefined ? response.result : {}) as any;
}

function ledgerKrakenMapEntries(ledgerMap: any): any[] {
  if (!ledgerMap || typeof ledgerMap !== 'object') return [];
  return Object.keys(ledgerMap).map((id: string) => ({ ledger_id: id, ...(ledgerMap[id] as any) }));
}

async function executeLedgerOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;
  const PAGE_SIZE = 50;

  for (let i = 0; i < items.length; i++) {
    try {
      const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;

      switch (operation) {
        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? 0 : (this.getNodeParameter('limit', i, 50) as number);
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;

          const baseParams: Record<string, any> = {};
          if (additionalFields.asset) {
            baseParams.asset = String(additionalFields.asset)
              .split(',')
              .map((a: string) => a.trim())
              .filter((a: string) => a !== '')
              .join(',');
          }
          if (additionalFields.aclass) baseParams.aclass = additionalFields.aclass;
          if (additionalFields.type && additionalFields.type !== 'all') baseParams.type = additionalFields.type;
          const start = ledgerKrakenNormalizeTime(additionalFields.start);
          if (start !== undefined) baseParams.start = start;
          const end = ledgerKrakenNormalizeTime(additionalFields.end);
          if (end !== undefined) baseParams.end = end;
          const withoutCount = additionalFields.without_count === true;
          if (withoutCount) baseParams.without_count = 'true';
          if (additionalFields.otp) baseParams.otp = additionalFields.otp;

          let offset = Number(additionalFields.ofs) > 0 ? Math.floor(Number(additionalFields.ofs)) : 0;
          let collected: any[] = [];
          let total: number | undefined;
          const maxPages = 10000;

          for (let page = 0; page < maxPages; page++) {
            const params: Record<string, any> = { ...baseParams };
            if (offset > 0) params.ofs = offset;

            const result = await ledgerKrakenPrivateRequest.call(this, credentials, 'Ledgers', params, i) as any;
            const entries = ledgerKrakenMapEntries(result.ledger);
            if (typeof result.count === 'number') total = result.count;

            collected = collected.concat(entries);
            offset += entries.length;

            if (entries.length === 0) break;
            if (!returnAll && collected.length >= limit) break;
            if (total !== undefined && !withoutCount && offset >= total) break;
            if (entries.length < PAGE_SIZE) break;
          }

          if (!returnAll) collected = collected.slice(0, limit);

          if (splitIntoItems) {
            for (const entry of collected) {
              returnData.push({ json: entry, pairedItem: { item: i } });
            }
          } else {
            const output: any = { ledger: collected, returned: collected.length };
            if (total !== undefined) output.count = total;
            returnData.push({ json: output, pairedItem: { item: i } });
          }
          break;
        }

        case 'get': {
          const ledgerIdsRaw = this.getNodeParameter('ledgerIds', i) as string;
          const trades = this.getNodeParameter('trades', i, false) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;

          const ids = String(ledgerIdsRaw || '')
            .split(',')
            .map((id: string) => id.trim())
            .filter((id: string) => id !== '');

          if (ids.length === 0) {
            throw new NodeOperationError(this.getNode(), 'At least one ledger ID is required', { itemIndex: i });
          }
          if (ids.length > 20) {
            throw new NodeOperationError(
              this.getNode(),
              'A maximum of 20 ledger IDs can be queried at once (received ' + ids.length + ')',
              { itemIndex: i },
            );
          }

          const params: Record<string, any> = { id: ids.join(',') };
          if (trades) params.trades = 'true';
          if (additionalFields.otp) params.otp = additionalFields.otp;

          const result = await ledgerKrakenPrivateRequest.call(this, credentials, 'QueryLedgers', params, i) as any;
          const entries = ledgerKrakenMapEntries(result);

          if (splitIntoItems) {
            for (const entry of entries) {
              returnData.push({ json: entry, pairedItem: { item: i } });
            }
          } else {
            returnData.push({ json: { ledger: entries, returned: entries.length }, pairedItem: { item: i } });
          }
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

const FUNDING_KRAKEN_MAX_PAGES = 1000;
let fundingKrakenLastNonce = 0;

/**
 * Generates a strictly increasing nonce (microsecond resolution) for this process.
 * Note: parallel executions in different processes using the same API key can still
 * collide and produce "EAPI:Invalid nonce" - use a dedicated API key per workflow if needed.
 */
function fundingKrakenNonce(): string {
  const now = Date.now() * 1000;
  fundingKrakenLastNonce = now > fundingKrakenLastNonce ? now : fundingKrakenLastNonce + 1;
  return fundingKrakenLastNonce.toString();
}

function fundingKrakenEncodeBody(params: Record<string, any>): string {
  return Object.keys(params)
    .filter((k: string) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .map((k: string) => encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k])))
    .join('&');
}

function fundingKrakenToTimestamp(value: any): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (str === '') return undefined;
  if (/^\d+(\.\d+)?$/.test(str)) return str;
  const ms = Date.parse(str);
  if (isNaN(ms)) {
    throw new Error('Invalid date/timestamp value: "' + str + '". Use a Unix timestamp in seconds or an ISO 8601 date.');
  }
  return Math.floor(ms / 1000).toString();
}

function fundingKrakenExtractList(result: any): { list: any[]; nextCursor?: string } {
  if (Array.isArray(result)) return { list: result };
  if (result && typeof result === 'object') {
    const nextCursor =
      typeof result.next_cursor === 'string' && result.next_cursor !== '' ? result.next_cursor : undefined;
    const knownKeys = ['deposit', 'deposits', 'withdrawals', 'withdrawal', 'items', 'data'];
    for (const key of knownKeys) {
      if (Array.isArray(result[key])) return { list: result[key], nextCursor };
    }
    for (const key of Object.keys(result)) {
      if (Array.isArray(result[key])) return { list: result[key], nextCursor };
    }
    return { list: [], nextCursor };
  }
  return { list: [] };
}

function fundingKrakenPushResult(returnData: INodeExecutionData[], result: any, itemIndex: number): void {
  if (Array.isArray(result)) {
    for (const entry of result) {
      const json = entry !== null && typeof entry === 'object' ? entry : { value: entry };
      returnData.push({ json, pairedItem: { item: itemIndex } });
    }
    return;
  }
  if (result !== null && typeof result === 'object') {
    returnData.push({ json: result, pairedItem: { item: itemIndex } });
    return;
  }
  returnData.push({ json: { result }, pairedItem: { item: itemIndex } });
}

async function fundingKrakenRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  if (!credentials || !credentials.apiKey) {
    throw new NodeOperationError(this.getNode(), 'Kraken API key is missing from the credentials', { itemIndex });
  }

  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/0$/, '');
  const path = '/0/private/' + endpoint;
  const nonce = fundingKrakenNonce();
  const body = fundingKrakenEncodeBody({ nonce, ...params });

  const secret = String(credentials.apiSecret || credentials.privateKey || credentials.secret || '');
  const sha256 = crypto.createHash('sha256').update(nonce + body).digest();
  const signature = crypto
    .createHmac('sha512', Buffer.from(secret, 'base64'))
    .update(Buffer.concat([Buffer.from(path, 'utf8'), sha256]))
    .digest('base64');

  const options: any = {
    method: 'POST',
    url: baseUrl + path,
    headers: {
      'API-Key': String(credentials.apiKey),
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      Accept: 'application/json',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    body,
  };

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    let detail: any = error?.response?.body ?? error?.response?.data;
    if (typeof detail === 'string') {
      try {
        detail = JSON.parse(detail);
      } catch (parseError: any) {
        // keep raw string
      }
    }
    if (detail && Array.isArray(detail.error) && detail.error.length > 0) {
      throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + detail.error.join(', '), { itemIndex });
    }
    throw new NodeOperationError(
      this.getNode(),
      'Kraken API request to ' + endpoint + ' failed: ' + (error?.message || 'Unknown error'),
      { itemIndex },
    );
  }

  let parsed: any = response;
  if (typeof response === 'string') {
    try {
      parsed = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), 'Kraken API returned a non-JSON response for ' + endpoint, {
        itemIndex,
      });
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new NodeOperationError(this.getNode(), 'Kraken API returned an empty response for ' + endpoint, {
      itemIndex,
    });
  }

  if (Array.isArray(parsed.error) && parsed.error.length > 0) {
    throw new NodeOperationError(this.getNode(), 'Kraken API error: ' + parsed.error.join(', '), { itemIndex });
  }

  return parsed.result;
}

async function executeFundingOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      const otp = String((this.getNodeParameter('otp', i, '') as string) || '').trim();
      const baseParams: Record<string, any> = {};
      if (otp) baseParams.otp = otp;

      let result: any;

      switch (operation) {
        case 'getDepositMethods': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams, asset };
          if (additionalFields.aclass) params.aclass = additionalFields.aclass;
          result = await fundingKrakenRequest.call(this, credentials, 'DepositMethods', params, i);
          break;
        }

        case 'getDepositAddresses': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const method = String(this.getNodeParameter('method', i) as string).trim();
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams, asset, method };
          if (additionalFields.generateNew === true) params.new = true;
          if (additionalFields.amount !== undefined && String(additionalFields.amount).trim() !== '') {
            params.amount = String(additionalFields.amount).trim();
          }
          result = await fundingKrakenRequest.call(this, credentials, 'DepositAddresses', params, i);
          break;
        }

        case 'getDepositStatus':
        case 'getWithdrawStatus': {
          const endpoint = operation === 'getDepositStatus' ? 'DepositStatus' : 'WithdrawStatus';
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams };
          if (additionalFields.asset) params.asset = String(additionalFields.asset).trim();
          if (additionalFields.aclass) params.aclass = String(additionalFields.aclass).trim();
          if (additionalFields.method) params.method = String(additionalFields.method).trim();
          const start = fundingKrakenToTimestamp(additionalFields.start);
          const end = fundingKrakenToTimestamp(additionalFields.end);
          if (start) params.start = start;
          if (end) params.end = end;
          const userCursor = additionalFields.cursor ? String(additionalFields.cursor).trim() : '';

          if (returnAll) {
            const all: any[] = [];
            let cursor: string = userCursor || 'true';
            for (let page = 0; page < FUNDING_KRAKEN_MAX_PAGES; page++) {
              const pageResult = await fundingKrakenRequest.call(
                this,
                credentials,
                endpoint,
                { ...params, cursor },
                i,
              );
              const extracted = fundingKrakenExtractList(pageResult);
              all.push(...extracted.list);
              if (!extracted.nextCursor || extracted.list.length === 0 || extracted.nextCursor === cursor) break;
              cursor = extracted.nextCursor;
            }
            result = all;
          } else {
            const limit = Number(this.getNodeParameter('limit', i, 50)) || 50;
            const pageResult = await fundingKrakenRequest.call(
              this,
              credentials,
              endpoint,
              { ...params, cursor: userCursor || 'true', limit },
              i,
            );
            result = fundingKrakenExtractList(pageResult).list.slice(0, limit);
          }
          break;
        }

        case 'getWithdrawMethods': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams };
          if (additionalFields.asset) params.asset = String(additionalFields.asset).trim();
          if (additionalFields.aclass) params.aclass = String(additionalFields.aclass).trim();
          if (additionalFields.network) params.network = String(additionalFields.network).trim();
          result = await fundingKrakenRequest.call(this, credentials, 'WithdrawMethods', params, i);
          break;
        }

        case 'getWithdrawAddresses': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams };
          if (additionalFields.asset) params.asset = String(additionalFields.asset).trim();
          if (additionalFields.aclass) params.aclass = String(additionalFields.aclass).trim();
          if (additionalFields.method) params.method = String(additionalFields.method).trim();
          if (additionalFields.key) params.key = String(additionalFields.key).trim();
          if (typeof additionalFields.verified === 'boolean') params.verified = additionalFields.verified;
          result = await fundingKrakenRequest.call(this, credentials, 'WithdrawAddresses', params, i);
          break;
        }

        case 'getWithdrawInfo': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const key = String(this.getNodeParameter('key', i) as string).trim();
          const amount = String(this.getNodeParameter('amount', i) as string).trim();
          const params: Record<string, any> = { ...baseParams, asset, key, amount };
          result = await fundingKrakenRequest.call(this, credentials, 'WithdrawInfo', params, i);
          break;
        }

        case 'createWithdrawal': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const key = String(this.getNodeParameter('key', i) as string).trim();
          const amount = String(this.getNodeParameter('amount', i) as string).trim();
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = { ...baseParams, asset, key, amount };
          if (additionalFields.address) params.address = String(additionalFields.address).trim();
          if (additionalFields.maxFee !== undefined && String(additionalFields.maxFee).trim() !== '') {
            params.max_fee = String(additionalFields.maxFee).trim();
          }
          result = await fundingKrakenRequest.call(this, credentials, 'Withdraw', params, i);
          break;
        }

        case 'cancelWithdrawal': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const refid = String(this.getNodeParameter('refid', i) as string).trim();
          const params: Record<string, any> = { ...baseParams, asset, refid };
          const response = await fundingKrakenRequest.call(this, credentials, 'WithdrawCancel', params, i);
          result = { asset, refid, cancelled: response === true, result: response };
          break;
        }

        case 'walletTransfer': {
          const asset = String(this.getNodeParameter('asset', i) as string).trim();
          const amount = String(this.getNodeParameter('amount', i) as string).trim();
          const from = this.getNodeParameter('from', i, 'Spot Wallet') as string;
          const to = this.getNodeParameter('to', i, 'Futures Wallet') as string;
          const params: Record<string, any> = { ...baseParams, asset, from, to, amount };
          result = await fundingKrakenRequest.call(this, credentials, 'WalletTransfer', params, i);
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      fundingKrakenPushResult(returnData, result, i);
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

let krakenEarnLastNonce = 0;

function krakenEarnGenerateNonce(): number {
  // Strictly increasing nonce (microsecond resolution plus a monotonic guard).
  let nonce = Date.now() * 1000;
  if (nonce <= krakenEarnLastNonce) {
    nonce = krakenEarnLastNonce + 1;
  }
  krakenEarnLastNonce = nonce;
  return nonce;
}

function krakenEarnSign(uriPath: string, nonce: number, body: string, secret: string): string {
  const sha256Digest = createHash('sha256').update(nonce.toString() + body).digest();
  const message = Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]);
  return createHmac('sha512', Buffer.from(secret, 'base64')).update(message).digest('base64');
}

async function krakenEarnRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  otp: string,
): Promise<any> {
  const apiKey: string = credentials.apiKey;
  const apiSecret: string = credentials.apiSecret || credentials.privateKey;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(this.getNode(), 'Kraken API key and API secret are required in the credentials');
  }

  const baseUrl = ((credentials.baseUrl as string) || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = baseUrl + '/private/Earn/' + endpoint;
  const uriPath = new URL(url).pathname;

  const nonce = krakenEarnGenerateNonce();
  const payload: Record<string, any> = { nonce };
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;
    payload[key] = value;
  }
  const otpValue = otp || credentials.otp;
  if (otpValue) {
    payload.otp = otpValue;
  }

  // Sign the exact body bytes that are sent.
  const body = JSON.stringify(payload);
  const signature = krakenEarnSign(uriPath, nonce, body, apiSecret);

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    body,
  };

  let response = await this.helpers.httpRequest(options) as any;
  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (parseError: any) {
      throw new NodeOperationError(this.getNode(), 'Invalid response from Kraken API: ' + response);
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const errors = (response.error as string[]).join(', ');
    let message = 'Kraken API error: ' + errors;
    if (errors.includes('EAPI:Invalid nonce')) {
      message += ' (nonces must strictly increase per API key, so avoid parallel executions that share the same key)';
    }
    throw new NodeOperationError(this.getNode(), message);
  }

  return response && response.result !== undefined ? response.result : response;
}

export async function executeEarnOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      const otp = (this.getNodeParameter('otp', i, '') as string) || '';
      let results: any[] = [];

      switch (operation) {
        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const filters = this.getNodeParameter('filters', i, {}) as any;
          const params: Record<string, any> = {};
          if (filters.asset) params.asset = filters.asset;
          if (Array.isArray(filters.lockType) && filters.lockType.length > 0) params.lock_type = filters.lockType;
          if (filters.ascending !== undefined) params.ascending = filters.ascending;
          let cursor: string | undefined = filters.cursor ? (filters.cursor as string) : undefined;

          if (returnAll) {
            const collected: any[] = [];
            const maxPages = 1000;
            for (let page = 0; page < maxPages; page++) {
              const pageParams: Record<string, any> = { ...params };
              if (cursor) pageParams.cursor = cursor;
              const result = await krakenEarnRequest.call(this, credentials, 'Strategies', pageParams, otp) as any;
              const pageItems: any[] = Array.isArray(result?.items) ? result.items : [];
              collected.push(...pageItems);
              const nextCursor = result?.next_cursor;
              if (!nextCursor || nextCursor === cursor || pageItems.length === 0) break;
              cursor = nextCursor as string;
            }
            results = collected;
          } else {
            const limit = this.getNodeParameter('limit', i, 50) as number;
            const pageParams: Record<string, any> = { ...params, limit };
            if (cursor) pageParams.cursor = cursor;
            const result = await krakenEarnRequest.call(this, credentials, 'Strategies', pageParams, otp) as any;
            const pageItems: any[] = Array.isArray(result?.items) ? result.items : [];
            results = pageItems.slice(0, limit);
          }
          break;
        }

        case 'getAllocations': {
          const opts = this.getNodeParameter('allocationOptions', i, {}) as any;
          const params: Record<string, any> = {};
          if (opts.ascending !== undefined) params.ascending = opts.ascending;
          if (opts.convertedAsset) params.converted_asset = opts.convertedAsset;
          if (opts.hideZeroAllocations !== undefined) params.hide_zero_allocations = opts.hideZeroAllocations;
          const result = await krakenEarnRequest.call(this, credentials, 'Allocations', params, otp) as any;
          results = [result ?? {}];
          break;
        }

        case 'create': {
          const strategyId = this.getNodeParameter('strategyId', i) as string;
          const amount = String(this.getNodeParameter('amount', i));
          if (!strategyId) throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          if (!amount) throw new NodeOperationError(this.getNode(), 'Amount is required', { itemIndex: i });
          const result = await krakenEarnRequest.call(this, credentials, 'Allocate', { strategy_id: strategyId, amount }, otp) as any;
          results = [{ success: result === true, strategy_id: strategyId, amount, result }];
          break;
        }

        case 'getAllocateStatus': {
          const strategyId = this.getNodeParameter('strategyId', i) as string;
          if (!strategyId) throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          const result = await krakenEarnRequest.call(this, credentials, 'AllocateStatus', { strategy_id: strategyId }, otp) as any;
          results = [{ strategy_id: strategyId, ...(typeof result === 'object' && result !== null ? result : { result }) }];
          break;
        }

        case 'delete': {
          const strategyId = this.getNodeParameter('strategyId', i) as string;
          const amount = String(this.getNodeParameter('amount', i));
          if (!strategyId) throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          if (!amount) throw new NodeOperationError(this.getNode(), 'Amount is required', { itemIndex: i });
          const result = await krakenEarnRequest.call(this, credentials, 'Deallocate', { strategy_id: strategyId, amount }, otp) as any;
          results = [{ success: result === true, strategy_id: strategyId, amount, result }];
          break;
        }

        case 'getDeallocateStatus': {
          const strategyId = this.getNodeParameter('strategyId', i) as string;
          if (!strategyId) throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          const result = await krakenEarnRequest.call(this, credentials, 'DeallocateStatus', { strategy_id: strategyId }, otp) as any;
          results = [{ strategy_id: strategyId, ...(typeof result === 'object' && result !== null ? result : { result }) }];
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation);
      }

      for (const entry of results) {
        returnData.push({ json: entry, pairedItem: { item: i } });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

const KRAKEN_EXPORT_DEFAULT_BASE_URL = 'https://api.kraken.com/0';

let krakenExportLastNonce = 0;

function krakenExportNextNonce(): string {
  let nonce = Date.now() * 1000;
  if (nonce <= krakenExportLastNonce) {
    nonce = krakenExportLastNonce + 1;
  }
  krakenExportLastNonce = nonce;
  return String(nonce);
}

function krakenExportSign(uriPath: string, body: string, nonce: string, secret: string): string {
  const sha256 = crypto.createHash('sha256').update(nonce + body).digest();
  const secretBuffer = Buffer.from(secret, 'base64');
  return crypto
    .createHmac('sha512', secretBuffer)
    .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256]))
    .digest('base64');
}

function krakenExportToUnix(value: any): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'number') {
    return value > 1e12 ? Math.floor(value / 1000) : Math.floor(value);
  }
  const str = String(value).trim();
  if (/^\d+$/.test(str)) {
    const num = parseInt(str, 10);
    return num > 1e12 ? Math.floor(num / 1000) : num;
  }
  const ms = new Date(str).getTime();
  if (isNaN(ms)) return NaN;
  return Math.floor(ms / 1000);
}

function krakenExportBufferFrom(response: any): Buffer | undefined {
  if (Buffer.isBuffer(response)) return response;
  if (response instanceof ArrayBuffer) return Buffer.from(new Uint8Array(response));
  if (ArrayBuffer.isView(response)) {
    const view = response as ArrayBufferView;
    return Buffer.from(view.buffer as ArrayBuffer, view.byteOffset, view.byteLength);
  }
  if (typeof response === 'string') return Buffer.from(response, 'binary');
  return undefined;
}

async function krakenExportApiRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
  otp: string,
  binary: boolean,
): Promise<any> {
  const apiKey: string | undefined = credentials.apiKey;
  const apiSecret: string | undefined = credentials.apiSecret ?? credentials.privateKey ?? credentials.secretKey;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken credentials must include both an API key and an API secret (private key)',
      { itemIndex },
    );
  }

  const baseUrl = String(credentials.baseUrl || KRAKEN_EXPORT_DEFAULT_BASE_URL).replace(/\/+$/, '');
  const url = `${baseUrl}/private/${endpoint}`;
  const uriPath = new URL(url).pathname;

  const nonce = krakenExportNextNonce();
  const payload: Record<string, string> = { nonce };
  const effectiveOtp = otp || credentials.otp;
  if (effectiveOtp) payload.otp = String(effectiveOtp);
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === undefined || value === null || value === '') continue;
    payload[key] = String(value);
  }

  const body = new URLSearchParams(payload).toString();
  const signature = krakenExportSign(uriPath, body, nonce, apiSecret);

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    body,
  };
  if (binary) {
    options.encoding = 'arraybuffer';
    options.json = false;
  }

  const response = await this.helpers.httpRequest(options) as any;

  const throwKrakenErrors = (errors: any): void => {
    if (Array.isArray(errors) && errors.length > 0) {
      const message = errors.join(', ');
      let description: string | undefined;
      if (message.includes('EAPI:Invalid nonce')) {
        description = 'Kraken requires a strictly increasing nonce per API key. Avoid running parallel executions with the same API key, or increase the nonce window in your Kraken API key settings.';
      } else if (message.includes('EAPI:Invalid key') || message.includes('EAPI:Invalid signature')) {
        description = 'Check that the API key and base64-encoded API secret in the credentials are correct.';
      } else if (message.includes('EGeneral:Permission denied')) {
        description = 'The API key needs the "Export data" / "Query ledger entries" permissions.';
      } else if (message.includes('EAPI:Invalid OTP') || message.toLowerCase().includes('otp')) {
        description = 'This API key has 2FA enabled. Provide the current one-time password.';
      }
      throw new NodeOperationError(this.getNode(), `Kraken API error: ${message}`, { itemIndex, description });
    }
  };

  if (binary) {
    const buffer = krakenExportBufferFrom(response);
    if (!buffer) {
      if (response && typeof response === 'object') {
        throwKrakenErrors(response.error);
      }
      throw new NodeOperationError(this.getNode(), 'Unexpected response from Kraken RetrieveExport', { itemIndex });
    }
    const head = buffer.subarray(0, 64).toString('utf8').trimStart();
    if (head.startsWith('{')) {
      let parsed: any;
      try {
        parsed = JSON.parse(buffer.toString('utf8'));
      } catch (error: any) {
        parsed = undefined;
      }
      if (parsed && typeof parsed === 'object') {
        throwKrakenErrors(parsed.error);
        throw new NodeOperationError(
          this.getNode(),
          'Kraken returned JSON instead of a ZIP file. The export may not be processed yet.',
          { itemIndex },
        );
      }
    }
    return buffer;
  }

  let data: any = response;
  if (Buffer.isBuffer(data)) data = data.toString('utf8');
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), `Invalid JSON response from Kraken: ${data.slice(0, 200)}`, { itemIndex });
    }
  }
  if (!data || typeof data !== 'object') {
    throw new NodeOperationError(this.getNode(), 'Empty response from Kraken API', { itemIndex });
  }
  throwKrakenErrors(data.error);
  return data.result;
}

async function executeExportOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      const otp = this.getNodeParameter('exportOtp', i, '') as string;

      switch (operation) {
        case 'create': {
          const report = this.getNodeParameter('report', i) as string;
          const description = this.getNodeParameter('description', i) as string;
          const format = this.getNodeParameter('format', i, 'CSV') as string;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;

          if (!description || !String(description).trim()) {
            throw new NodeOperationError(this.getNode(), 'Description is required', { itemIndex: i });
          }

          const params: Record<string, any> = {
            report,
            format,
            description,
          };
          if (additionalFields.fields) {
            params.fields = String(additionalFields.fields)
              .split(',')
              .map((f: string) => f.trim())
              .filter((f: string) => f.length > 0)
              .join(',');
          }
          const starttm = krakenExportToUnix(additionalFields.starttm);
          const endtm = krakenExportToUnix(additionalFields.endtm);
          if (starttm !== undefined) {
            if (isNaN(starttm)) {
              throw new NodeOperationError(this.getNode(), 'Start Time is not a valid date', { itemIndex: i });
            }
            params.starttm = starttm;
          }
          if (endtm !== undefined) {
            if (isNaN(endtm)) {
              throw new NodeOperationError(this.getNode(), 'End Time is not a valid date', { itemIndex: i });
            }
            params.endtm = endtm;
          }
          if (starttm !== undefined && endtm !== undefined && starttm > endtm) {
            throw new NodeOperationError(this.getNode(), 'Start Time must be before End Time', { itemIndex: i });
          }

          const result = await krakenExportApiRequest.call(this, credentials, 'AddExport', params, i, otp, false) as any;
          returnData.push({
            json: { ...(result || {}), report, format, description },
            pairedItem: { item: i },
          });
          break;
        }

        case 'getAll': {
          const report = this.getNodeParameter('report', i) as string;
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const filters = this.getNodeParameter('filters', i, {}) as any;

          const result = await krakenExportApiRequest.call(this, credentials, 'ExportStatus', { report }, i, otp, false) as any;
          let exportsList: any[] = Array.isArray(result) ? result : result ? [result] : [];

          const statuses: string[] = Array.isArray(filters.status) ? filters.status : [];
          if (statuses.length > 0) {
            exportsList = exportsList.filter((e: any) => statuses.includes(e.status));
          }
          if (!returnAll) {
            const limit = this.getNodeParameter('limit', i, 50) as number;
            exportsList = exportsList.slice(0, limit);
          }
          for (const entry of exportsList) {
            returnData.push({ json: entry, pairedItem: { item: i } });
          }
          break;
        }

        case 'get': {
          const id = (this.getNodeParameter('id', i) as string).trim();
          const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i, 'data') as string;
          const fileNameParam = this.getNodeParameter('fileName', i, '') as string;
          if (!id) {
            throw new NodeOperationError(this.getNode(), 'Export ID is required', { itemIndex: i });
          }

          const buffer = await krakenExportApiRequest.call(this, credentials, 'RetrieveExport', { id }, i, otp, true) as any;
          const fileName = fileNameParam && fileNameParam.trim() ? fileNameParam.trim() : `kraken-export-${id}.zip`;
          const binaryData = await this.helpers.prepareBinaryData(buffer as Buffer, fileName, 'application/zip') as any;

          returnData.push({
            json: { id, fileName, fileSize: (buffer as Buffer).length },
            binary: { [binaryPropertyName]: binaryData },
            pairedItem: { item: i },
          });
          break;
        }

        case 'delete': {
          const id = (this.getNodeParameter('id', i) as string).trim();
          const type = this.getNodeParameter('type', i) as string;
          if (!id) {
            throw new NodeOperationError(this.getNode(), 'Export ID is required', { itemIndex: i });
          }
          const result = await krakenExportApiRequest.call(this, credentials, 'RemoveExport', { id, type }, i, otp, false) as any;
          returnData.push({
            json: { id, type, success: true, ...(result || {}) },
            pairedItem: { item: i },
          });
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}
