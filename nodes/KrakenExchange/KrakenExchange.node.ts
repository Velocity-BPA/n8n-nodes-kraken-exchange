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
    inputs: ['main'] as any,
    outputs: ['main'] as any,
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
            name: 'Deposit',
            value: 'deposit',
          },
          {
            name: 'Withdrawal',
            value: 'withdrawal',
          },
          {
            name: 'Earn',
            value: 'earn',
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
      description: 'Get tradable asset pairs (fees, minimum order size, tick size, leverage)',
      action: 'Get asset pairs',
    },
    {
      name: 'Get Assets',
      value: 'getAssets',
      description: 'Get information about assets (altname, decimals, display decimals, status)',
      action: 'Get assets',
    },
    {
      name: 'Get OHLC',
      value: 'getOHLC',
      description: 'Get OHLC candle data (up to 720 data points)',
      action: 'Get OHLC candles',
    },
    {
      name: 'Get Order Book',
      value: 'getOrderBook',
      description: 'Get the order book bids and asks for a pair',
      action: 'Get order book',
    },
    {
      name: 'Get Recent Spreads',
      value: 'getRecentSpreads',
      description: 'Get recent bid/ask spreads for a pair',
      action: 'Get recent spreads',
    },
    {
      name: 'Get Recent Trades',
      value: 'getRecentTrades',
      description: 'Get recent public trades for a pair (up to 1000)',
      action: 'Get recent trades',
    },
    {
      name: 'Get Server Time',
      value: 'getServerTime',
      description: 'Get the current server time (Unix and RFC1123)',
      action: 'Get server time',
    },
    {
      name: 'Get System Status',
      value: 'getSystemStatus',
      description: 'Get the current exchange status (online, maintenance, cancel_only, post_only)',
      action: 'Get system status',
    },
    {
      name: 'Get Ticker',
      value: 'getTicker',
      description: 'Get ticker information (ask, bid, last trade, volume, VWAP, high/low, open)',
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
    { name: 'Amend', value: 'update', description: 'Amend an open order in place, keeping queue priority where possible', action: 'Amend an order' },
    { name: 'Cancel', value: 'delete', description: 'Cancel an open order', action: 'Cancel an order' },
    { name: 'Cancel After Timeout (Dead Man\'s Switch)', value: 'setDeadMansSwitch', description: 'Cancel all orders after a timeout (0 disables)', action: 'Set dead man\'s switch' },
    { name: 'Cancel All', value: 'deleteAll', description: 'Cancel all open orders', action: 'Cancel all orders' },
    { name: 'Cancel Batch', value: 'deleteBatch', description: 'Cancel up to 50 orders at once', action: 'Cancel a batch of orders' },
    { name: 'Create', value: 'create', description: 'Place a new order', action: 'Create an order' },
    { name: 'Create Batch', value: 'createBatch', description: 'Place 2–15 orders on a single pair in one call', action: 'Create a batch of orders' },
    { name: 'Edit (Legacy)', value: 'edit', description: 'Edit an open order by cancel-and-replace (returns a new transaction ID)', action: 'Edit an order' },
    { name: 'Get', value: 'get', description: 'Get info for up to 50 specific orders', action: 'Get orders' },
    { name: 'Get Amend History', value: 'getAmendHistory', description: 'Get the audit trail of amends for an order', action: 'Get amend history of an order' },
    { name: 'Get Many Closed', value: 'getAllClosed', description: 'List closed orders', action: 'Get many closed orders' },
    { name: 'Get Many Open', value: 'getAllOpen', description: 'List all open orders', action: 'Get many open orders' },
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
      description: 'Get information on specific trades by transaction ID. IDs are sent in batches of up to 20 per request, and each request adds 2 to the API counter.',
      action: 'Get trades by ID',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List executed trades (fills). Results come in pages of 50, and each page adds 2 to the API counter.',
      action: 'Get many trades',
    },
    {
      name: 'Get Open Positions',
      value: 'getOpenPositions',
      description: 'List open margin positions',
      action: 'Get open margin positions',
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
      name: 'Create Export',
      value: 'createExport',
      description: 'Request a trades or ledgers export report',
      action: 'Create an export report',
    },
    {
      name: 'Create Subaccount',
      value: 'createSubaccount',
      description: 'Create a trading subaccount (institutional accounts only)',
      action: 'Create a subaccount',
    },
    {
      name: 'Delete Export',
      value: 'deleteExport',
      description: 'Cancel or delete an export report',
      action: 'Delete an export report',
    },
    {
      name: 'Get Balance',
      value: 'getBalance',
      description: 'Get all cash balances, net of pending withdrawals',
      action: 'Get account balance',
    },
    {
      name: 'Get Export',
      value: 'getExport',
      description: 'Download a processed export report as a binary ZIP file',
      action: 'Get an export report',
    },
    {
      name: 'Get Extended Balance',
      value: 'getExtendedBalance',
      description: 'Get balances including credit and amount held in open orders',
      action: 'Get extended account balance',
    },
    {
      name: 'Get Many Exports',
      value: 'getAllExports',
      description: 'List export reports and their status',
      action: 'Get many export reports',
    },
    {
      name: 'Get Trade Balance',
      value: 'getTradeBalance',
      description: 'Get margin/trade balance summary (equity, margin, free margin, unrealized P&L)',
      action: 'Get trade balance',
    },
    {
      name: 'Get Trade Volume',
      value: 'getTradeVolume',
      description: 'Get 30-day USD volume and fee tier for pairs',
      action: 'Get trade volume',
    },
    {
      name: 'Get WebSocket Token',
      value: 'getWebSocketToken',
      description: 'Get an authentication token for the private WebSocket API',
      action: 'Get a web socket token',
    },
    {
      name: 'Transfer Between Accounts',
      value: 'transferBetweenAccounts',
      description: 'Transfer funds between master account and subaccounts',
      action: 'Transfer between accounts',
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
      description: 'Get up to 20 specific ledger entries by ledger ID (API counter cost +2)',
      action: 'Get ledger entries',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List ledger entries for trades, deposits, withdrawals, transfers, margin, rollovers, staking, fees and more (50 per page, API counter cost +2 per page)',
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
  displayOptions: { show: { resource: ['deposit'] } },
  options: [
    {
      name: 'Get Addresses',
      value: 'getAddresses',
      description: 'Get existing deposit addresses for an asset and method, or generate a new one',
      action: 'Get deposit addresses',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List recent deposit statuses using cursor pagination',
      action: 'Get many deposit statuses',
    },
    {
      name: 'Get Methods',
      value: 'getMethods',
      description: 'List the deposit methods available for an asset',
      action: 'Get deposit methods',
    },
  ],
  default: 'getMethods',
},
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: { show: { resource: ['withdrawal'] } },
  options: [
    {
      name: 'Cancel',
      value: 'delete',
      description: 'Cancel a pending withdrawal (WithdrawCancel)',
      action: 'Cancel a withdrawal',
    },
    {
      name: 'Create',
      value: 'create',
      description: 'Withdraw funds to a pre-configured withdrawal key (Withdraw)',
      action: 'Create a withdrawal',
    },
    {
      name: 'Get Addresses',
      value: 'getAddresses',
      description: 'List saved withdrawal addresses and keys (WithdrawAddresses)',
      action: 'Get withdrawal addresses',
    },
    {
      name: 'Get Info',
      value: 'getInfo',
      description: 'Get the fee and limit information for a prospective withdrawal (WithdrawInfo)',
      action: 'Get withdrawal info',
    },
    {
      name: 'Get Many',
      value: 'getAll',
      description: 'List recent withdrawal statuses (WithdrawStatus)',
      action: 'Get many withdrawals',
    },
    {
      name: 'Get Methods',
      value: 'getMethods',
      description: 'List the withdrawal methods available for an asset (WithdrawMethods)',
      action: 'Get withdrawal methods',
    },
    {
      name: 'Transfer to Futures',
      value: 'transferToFutures',
      description: 'Transfer funds from the Spot wallet to the Futures wallet (WalletTransfer)',
      action: 'Transfer to futures wallet',
    },
  ],
  default: 'getMethods',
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
      description: 'Allocate funds to an earn strategy (processed asynchronously)',
      action: 'Allocate funds to a strategy',
    },
    {
      name: 'Deallocate',
      value: 'delete',
      description: 'Deallocate funds from an earn strategy (processed asynchronously)',
      action: 'Deallocate funds from a strategy',
    },
    {
      name: 'Get Allocation Status',
      value: 'getAllocateStatus',
      description: 'Get the status of the last allocation request for a strategy',
      action: 'Get allocation status',
    },
    {
      name: 'Get Deallocation Status',
      value: 'getDeallocateStatus',
      description: 'Get the status of the last deallocation request for a strategy',
      action: 'Get deallocation status',
    },
    {
      name: 'Get Many Allocations',
      value: 'getAllAllocations',
      description: 'List current earn allocations and rewards',
      action: 'Get many allocations',
    },
    {
      name: 'Get Many Strategies',
      value: 'getAllStrategies',
      description: 'List available earn strategies',
      action: 'Get many strategies',
    },
  ],
  default: 'getAllStrategies',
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
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT,ETH',
      description: 'Comma-delimited list of assets to get info on. Leave empty to return all assets.',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'options',
      options: [
        { name: 'Currency', value: 'currency' },
        { name: 'Tokenized Asset', value: 'tokenized_asset' },
      ],
      default: 'currency',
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
      displayName: 'Country Code',
      name: 'country_code',
      type: 'string',
      default: '',
      placeholder: 'US:TX',
      description: 'Filter for response to only include pairs available in the provided country/region (ISO 3166-1 alpha-2, optionally with subdivision, e.g. "GB" or "US:TX")',
    },
    {
      displayName: 'Info',
      name: 'info',
      type: 'options',
      options: [
        { name: 'All Info', value: 'info' },
        { name: 'Fees', value: 'fees' },
        { name: 'Leverage', value: 'leverage' },
        { name: 'Margin', value: 'margin' },
      ],
      default: 'info',
      description: 'Info to retrieve for each pair',
    },
    {
      displayName: 'Pair',
      name: 'pair',
      type: 'string',
      default: '',
      placeholder: 'XBTUSD,ETHUSD',
      description: 'Comma-delimited list of asset pairs to get data for. Leave empty to return all pairs.',
    },
  ],
},
{
  displayName: 'Simplify',
  name: 'simplify',
  type: 'boolean',
  default: true,
  displayOptions: { show: { resource: ['market'], operation: ['getTicker'] } },
  description: 'Whether to return human-readable field names (askPrice, bidPrice, lastTradePrice, ...) instead of the raw Kraken array format',
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getTicker'] } },
  options: [
    {
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only when querying tokenized asset (xStocks) pairs',
    },
    {
      displayName: 'Pair',
      name: 'pair',
      type: 'string',
      default: '',
      placeholder: 'XBTUSD,ETHUSD',
      description: 'Comma-delimited list of asset pairs. Leave empty to return tickers for all tradable pairs.',
    },
  ],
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
      operation: ['getOHLC', 'getOrderBook', 'getRecentTrades', 'getRecentSpreads'],
    },
  },
  description: 'Asset pair to get data for (e.g. XBTUSD or XXBTZUSD)',
},
{
  displayName: 'Interval',
  name: 'interval',
  type: 'options',
  options: [
    { name: '1 Minute', value: '1' },
    { name: '5 Minutes', value: '5' },
    { name: '15 Minutes', value: '15' },
    { name: '30 Minutes', value: '30' },
    { name: '1 Hour', value: '60' },
    { name: '4 Hours', value: '240' },
    { name: '1 Day', value: '1440' },
    { name: '1 Week', value: '10080' },
    { name: '15 Days', value: '21600' },
  ],
  default: '60',
  displayOptions: { show: { resource: ['market'], operation: ['getOHLC'] } },
  description: 'Time frame interval of each candle',
},
{
  displayName: 'Count',
  name: 'count',
  type: 'number',
  typeOptions: { minValue: 1, maxValue: 500 },
  default: 100,
  displayOptions: { show: { resource: ['market'], operation: ['getOrderBook'] } },
  description: 'Maximum number of asks and bids to return (1-500)',
},
{
  displayName: 'Split Into Items',
  name: 'splitIntoItems',
  type: 'boolean',
  default: true,
  displayOptions: {
    show: {
      resource: ['market'],
      operation: ['getOHLC', 'getRecentTrades', 'getRecentSpreads'],
    },
  },
  description: 'Whether to output one item per entry (candle, trade or spread) instead of one item containing all entries',
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getOHLC'] } },
  options: [
    {
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only when querying tokenized asset (xStocks) pairs',
    },
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1700000000',
      description: 'Return OHLC entries since the given Unix timestamp. Note: only the last 720 entries are available regardless of this value.',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['market'], operation: ['getOrderBook'] } },
  options: [
    {
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only when querying tokenized asset (xStocks) pairs',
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
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only when querying tokenized asset (xStocks) pairs',
    },
    {
      displayName: 'Count',
      name: 'count',
      type: 'number',
      typeOptions: { minValue: 1, maxValue: 1000 },
      default: 1000,
      description: 'Number of trades to return (1-1000)',
    },
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1616663618',
      description: 'Return trades since the given timestamp (Unix seconds or the "last" value returned by a previous call)',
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
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only when querying tokenized asset (xStocks) pairs',
    },
    {
      displayName: 'Since',
      name: 'since',
      type: 'string',
      default: '',
      placeholder: '1678219570',
      description: 'Return spread data since the given Unix timestamp (or the "last" value returned by a previous call)',
    },
  ],
},
{
  displayName: 'Pair',
  name: 'pair',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBTUSD',
  description: 'Asset pair ID or altname (e.g. XBTUSD or XXBTZUSD)',
  displayOptions: { show: { resource: ['order'], operation: ['create', 'createBatch', 'edit'] } },
},
{
  displayName: 'Side',
  name: 'type',
  type: 'options',
  required: true,
  options: [
    { name: 'Buy', value: 'buy' },
    { name: 'Sell', value: 'sell' },
  ],
  default: 'buy',
  description: 'Order direction',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Order Type',
  name: 'ordertype',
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
  description: 'Execution model of the order',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Volume',
  name: 'volume',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.01',
  description: 'Order quantity in terms of the base asset (string to preserve precision)',
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
},
{
  displayName: 'Price',
  name: 'price',
  type: 'string',
  required: true,
  default: '',
  description: 'Limit price for limit/iceberg orders, trigger price for stop/take-profit/trailing orders. Supports relative prefixes (+, -, #) and % suffix.',
  displayOptions: {
    show: {
      resource: ['order'],
      operation: ['create'],
      ordertype: ['limit', 'iceberg', 'stop-loss', 'take-profit', 'stop-loss-limit', 'take-profit-limit', 'trailing-stop', 'trailing-stop-limit'],
    },
  },
},
{
  displayName: 'Secondary Price (Price2)',
  name: 'price2',
  type: 'string',
  required: true,
  default: '',
  description: 'Limit price for stop-loss-limit, take-profit-limit and trailing-stop-limit orders',
  displayOptions: {
    show: {
      resource: ['order'],
      operation: ['create'],
      ordertype: ['stop-loss-limit', 'take-profit-limit', 'trailing-stop-limit'],
    },
  },
},
{
  displayName: 'Display Volume',
  name: 'displayvol',
  type: 'string',
  required: true,
  default: '',
  description: 'Visible quantity for iceberg orders',
  displayOptions: { show: { resource: ['order'], operation: ['create'], ordertype: ['iceberg'] } },
},
{
  displayName: 'Validate Only (Dry Run)',
  name: 'validate',
  type: 'boolean',
  default: false,
  description: 'Whether to only validate the inputs without submitting the order',
  displayOptions: { show: { resource: ['order'], operation: ['create', 'createBatch', 'edit'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['create'] } },
  options: [
    {
      displayName: 'Asset Class',
      name: 'asset_class',
      type: 'options',
      options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }],
      default: 'tokenized_asset',
      description: 'Required only for non-crypto pairs such as xstocks',
    },
    { displayName: 'Client Order ID', name: 'cl_ord_id', type: 'string', default: '', description: 'Alphanumeric client order ID (alternative to userref)' },
    {
      displayName: 'Close Order Type',
      name: 'closeOrdertype',
      type: 'options',
      options: [
        { name: 'Limit', value: 'limit' },
        { name: 'Iceberg', value: 'iceberg' },
        { name: 'Stop Loss', value: 'stop-loss' },
        { name: 'Take Profit', value: 'take-profit' },
        { name: 'Stop Loss Limit', value: 'stop-loss-limit' },
        { name: 'Take Profit Limit', value: 'take-profit-limit' },
        { name: 'Trailing Stop', value: 'trailing-stop' },
        { name: 'Trailing Stop Limit', value: 'trailing-stop-limit' },
      ],
      default: 'limit',
      description: 'Conditional close order type (close[ordertype])',
    },
    { displayName: 'Close Price', name: 'closePrice', type: 'string', default: '', description: 'Conditional close order price (close[price])' },
    { displayName: 'Close Price2', name: 'closePrice2', type: 'string', default: '', description: 'Conditional close order secondary price (close[price2])' },
    { displayName: 'Deadline', name: 'deadline', type: 'string', default: '', placeholder: '2024-01-01T00:00:00.000Z', description: 'RFC3339 timestamp after which the matching engine should reject the order' },
    { displayName: 'Expire Time', name: 'expiretm', type: 'string', default: '', description: 'Expiration time: 0 (none), +<n> (seconds from now) or unix timestamp' },
    { displayName: 'Leverage', name: 'leverage', type: 'string', default: '', placeholder: '2:1', description: 'Amount of leverage desired (margin orders)' },
    {
      displayName: 'Order Flags',
      name: 'oflags',
      type: 'multiOptions',
      options: [
        { name: 'Fee in Base Currency', value: 'fcib' },
        { name: 'Fee in Quote Currency', value: 'fciq' },
        { name: 'No Market Price Protection', value: 'nompp' },
        { name: 'Post Only', value: 'post' },
        { name: 'Volume in Quote Currency', value: 'viqc' },
      ],
      default: [],
    },
    { displayName: 'Reduce Only', name: 'reduce_only', type: 'boolean', default: false, description: 'Whether the order may only reduce an existing margin position' },
    { displayName: 'Start Time', name: 'starttm', type: 'string', default: '', description: 'Scheduled start time: 0 (now), +<n> (seconds from now) or unix timestamp' },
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
    },
    {
      displayName: 'Trigger',
      name: 'trigger',
      type: 'options',
      options: [
        { name: 'Index Price', value: 'index' },
        { name: 'Last Price', value: 'last' },
      ],
      default: 'last',
      description: 'Price signal used to trigger stop/take-profit orders',
    },
    { displayName: 'User Reference', name: 'userref', type: 'number', default: 0, description: 'Non-unique numeric identifier for grouping orders' },
  ],
},
{
  displayName: 'Orders',
  name: 'orders',
  type: 'fixedCollection',
  typeOptions: { multipleValues: true },
  placeholder: 'Add Order',
  default: {},
  description: 'Between 2 and 15 orders to place on the pair',
  displayOptions: { show: { resource: ['order'], operation: ['createBatch'] } },
  options: [
    {
      displayName: 'Order',
      name: 'order',
      values: [
        { displayName: 'Side', name: 'type', type: 'options', options: [{ name: 'Buy', value: 'buy' }, { name: 'Sell', value: 'sell' }], default: 'buy' },
        {
          displayName: 'Order Type',
          name: 'ordertype',
          type: 'options',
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
        },
        { displayName: 'Volume', name: 'volume', type: 'string', default: '' },
        { displayName: 'Price', name: 'price', type: 'string', default: '' },
        { displayName: 'Price2', name: 'price2', type: 'string', default: '' },
        { displayName: 'Display Volume', name: 'displayvol', type: 'string', default: '' },
        { displayName: 'Leverage', name: 'leverage', type: 'string', default: '' },
        { displayName: 'Reduce Only', name: 'reduce_only', type: 'boolean', default: false },
        { displayName: 'Order Flags', name: 'oflags', type: 'string', default: '', placeholder: 'post,fciq', description: 'Comma-separated order flags' },
        { displayName: 'Time in Force', name: 'timeinforce', type: 'options', options: [{ name: 'GTC', value: 'GTC' }, { name: 'IOC', value: 'IOC' }, { name: 'GTD', value: 'GTD' }], default: 'GTC' },
        { displayName: 'Start Time', name: 'starttm', type: 'string', default: '' },
        { displayName: 'Expire Time', name: 'expiretm', type: 'string', default: '' },
        { displayName: 'Trigger', name: 'trigger', type: 'options', options: [{ name: 'Index', value: 'index' }, { name: 'Last', value: 'last' }], default: 'last' },
        { displayName: 'Self Trade Prevention', name: 'stptype', type: 'options', options: [{ name: 'Cancel Newest', value: 'cancel-newest' }, { name: 'Cancel Oldest', value: 'cancel-oldest' }, { name: 'Cancel Both', value: 'cancel-both' }], default: 'cancel-newest' },
        { displayName: 'User Reference', name: 'userref', type: 'number', default: 0 },
        { displayName: 'Client Order ID', name: 'cl_ord_id', type: 'string', default: '' },
      ],
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'batchAdditionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['createBatch'] } },
  options: [
    { displayName: 'Asset Class', name: 'asset_class', type: 'options', options: [{ name: 'Tokenized Asset', value: 'tokenized_asset' }], default: 'tokenized_asset' },
    { displayName: 'Deadline', name: 'deadline', type: 'string', default: '', description: 'RFC3339 timestamp after which the orders should be rejected' },
  ],
},
{
  displayName: 'Transaction IDs',
  name: 'txid',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'OQCLML-BW3P3-BUCMWZ,OB5VMB-B4U2U-DK2WRW',
  description: 'Comma-delimited list of up to 50 transaction IDs',
  displayOptions: { show: { resource: ['order'], operation: ['get'] } },
},
{
  displayName: 'Options',
  name: 'queryOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['get'] } },
  options: [
    { displayName: 'Include Trades', name: 'trades', type: 'boolean', default: false, description: 'Whether to include trades related to the orders' },
    { displayName: 'User Reference', name: 'userref', type: 'number', default: 0, description: 'Restrict results to the given user reference' },
    { displayName: 'Client Order ID', name: 'cl_ord_id', type: 'string', default: '', description: 'Restrict results to the given client order ID' },
    { displayName: 'Consolidate Taker', name: 'consolidate_taker', type: 'boolean', default: true, description: 'Whether to consolidate trades by individual taker trades' },
  ],
},
{
  displayName: 'Options',
  name: 'openOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['getAllOpen'] } },
  options: [
    { displayName: 'Include Trades', name: 'trades', type: 'boolean', default: false },
    { displayName: 'User Reference', name: 'userref', type: 'number', default: 0 },
    { displayName: 'Client Order ID', name: 'cl_ord_id', type: 'string', default: '' },
  ],
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit',
  displayOptions: { show: { resource: ['order'], operation: ['getAllClosed'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['order'], operation: ['getAllClosed'], returnAll: [false] } },
},
{
  displayName: 'Options',
  name: 'closedOptions',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['getAllClosed'] } },
  options: [
    { displayName: 'Include Trades', name: 'trades', type: 'boolean', default: false },
    { displayName: 'User Reference', name: 'userref', type: 'number', default: 0 },
    { displayName: 'Client Order ID', name: 'cl_ord_id', type: 'string', default: '' },
    { displayName: 'Start', name: 'start', type: 'string', default: '', description: 'Starting unix timestamp or order txid (exclusive)' },
    { displayName: 'End', name: 'end', type: 'string', default: '', description: 'Ending unix timestamp or order txid (inclusive)' },
    { displayName: 'Offset', name: 'ofs', type: 'number', default: 0, description: 'Result offset to start pagination from' },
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
      description: 'Which time to use when searching',
    },
    { displayName: 'Consolidate Taker', name: 'consolidate_taker', type: 'boolean', default: true },
  ],
},
{
  displayName: 'Identify Order By',
  name: 'amendIdType',
  type: 'options',
  options: [
    { name: 'Transaction ID', value: 'txid' },
    { name: 'Client Order ID', value: 'cl_ord_id' },
  ],
  default: 'txid',
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
},
{
  displayName: 'Order ID',
  name: 'amendOrderId',
  type: 'string',
  required: true,
  default: '',
  description: 'Kraken transaction ID or client order ID of the order to amend',
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
},
{
  displayName: 'Amend Fields',
  name: 'amendFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['update'] } },
  options: [
    { displayName: 'Order Quantity', name: 'order_qty', type: 'string', default: '', description: 'New order quantity in base asset' },
    { displayName: 'Display Quantity', name: 'display_qty', type: 'string', default: '', description: 'New visible quantity for iceberg orders' },
    { displayName: 'Limit Price', name: 'limit_price', type: 'string', default: '', description: 'New limit price' },
    { displayName: 'Trigger Price', name: 'trigger_price', type: 'string', default: '', description: 'New trigger price for stop/take-profit orders' },
    { displayName: 'Post Only', name: 'post_only', type: 'boolean', default: false, description: 'Whether the amend should be rejected if the new limit price would take liquidity' },
    { displayName: 'Deadline', name: 'deadline', type: 'string', default: '', description: 'RFC3339 timestamp after which the amend should be rejected' },
  ],
},
{
  displayName: 'Transaction ID',
  name: 'editTxid',
  type: 'string',
  required: true,
  default: '',
  description: 'Transaction ID or user reference of the order to edit',
  displayOptions: { show: { resource: ['order'], operation: ['edit'] } },
},
{
  displayName: 'Edit Fields',
  name: 'editFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['order'], operation: ['edit'] } },
  options: [
    { displayName: 'Volume', name: 'volume', type: 'string', default: '' },
    { displayName: 'Display Volume', name: 'displayvol', type: 'string', default: '' },
    { displayName: 'Price', name: 'price', type: 'string', default: '' },
    { displayName: 'Price2', name: 'price2', type: 'string', default: '' },
    { displayName: 'Order Flags', name: 'oflags', type: 'multiOptions', options: [{ name: 'Post Only', value: 'post' }, { name: 'Fee in Base Currency', value: 'fcib' }, { name: 'Fee in Quote Currency', value: 'fciq' }, { name: 'No Market Price Protection', value: 'nompp' }, { name: 'Volume in Quote Currency', value: 'viqc' }], default: [] },
    { displayName: 'Deadline', name: 'deadline', type: 'string', default: '' },
    { displayName: 'Cancel Response', name: 'cancel_response', type: 'boolean', default: false, description: 'Whether to queue the new order if the original order could not be cancelled' },
    { displayName: 'User Reference', name: 'userref', type: 'number', default: 0, description: 'New user reference for the replacement order' },
  ],
},
{
  displayName: 'Order ID',
  name: 'order_id',
  type: 'string',
  required: true,
  default: '',
  description: 'Kraken order ID to fetch the amend history for',
  displayOptions: { show: { resource: ['order'], operation: ['getAmendHistory'] } },
},
{
  displayName: 'Cancel By',
  name: 'cancelBy',
  type: 'options',
  options: [
    { name: 'Transaction ID', value: 'txid' },
    { name: 'User Reference', value: 'userref' },
    { name: 'Client Order ID', value: 'cl_ord_id' },
  ],
  default: 'txid',
  displayOptions: { show: { resource: ['order'], operation: ['delete'] } },
},
{
  displayName: 'Identifier',
  name: 'cancelId',
  type: 'string',
  required: true,
  default: '',
  description: 'Transaction ID, user reference or client order ID of the order(s) to cancel',
  displayOptions: { show: { resource: ['order'], operation: ['delete'] } },
},
{
  displayName: 'Transaction IDs / User References',
  name: 'batchOrderIds',
  type: 'string',
  default: '',
  placeholder: 'OG5V2Y-RYKVL-DT3V3B,OP5V2Y-RYKVL-ET3V3B',
  description: 'Comma-separated transaction IDs or user references to cancel (max 50 total)',
  displayOptions: { show: { resource: ['order'], operation: ['deleteBatch'] } },
},
{
  displayName: 'Client Order IDs',
  name: 'batchClOrdIds',
  type: 'string',
  default: '',
  description: 'Comma-separated client order IDs to cancel',
  displayOptions: { show: { resource: ['order'], operation: ['deleteBatch'] } },
},
{
  displayName: 'Timeout (Seconds)',
  name: 'timeout',
  type: 'number',
  typeOptions: { minValue: 0 },
  required: true,
  default: 60,
  description: 'Seconds after which all orders are cancelled unless the call is repeated. 0 disables the timer.',
  displayOptions: { show: { resource: ['order'], operation: ['setDeadMansSwitch'] } },
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'] } },
  description: 'Whether to return all results or only up to a given limit. Each page of 50 trades adds 2 to the API rate counter, so consider using a date range or a page delay for large histories.',
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'], returnAll: [false] } },
  description: 'Max number of results to return',
},
{
  displayName: 'Filters',
  name: 'filters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      placeholder: '2024-12-31T23:59:59Z or 1735689599 or TXID',
      description: 'Ending date/time (inclusive). Accepts an ISO date, a Unix timestamp in seconds, or a trade transaction ID.',
    },
    {
      displayName: 'Offset',
      name: 'offset',
      type: 'number',
      typeOptions: { minValue: 0 },
      default: 0,
      description: 'Result offset to start from (ofs). Use this to resume pagination manually.',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'string',
      default: '',
      placeholder: '2024-01-01T00:00:00Z or 1704067200 or TXID',
      description: 'Starting date/time (exclusive). Accepts an ISO date, a Unix timestamp in seconds, or a trade transaction ID.',
    },
    {
      displayName: 'Type',
      name: 'type',
      type: 'options',
      default: 'all',
      description: 'Type of trades to return',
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
  displayName: 'Options',
  name: 'options',
  type: 'collection',
  placeholder: 'Add Option',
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
      displayName: 'Delay Between Pages (Ms)',
      name: 'pageDelay',
      type: 'number',
      typeOptions: { minValue: 0 },
      default: 0,
      description: 'Milliseconds to wait between page requests when returning many results. Use this to avoid "EAPI:Rate limit exceeded" errors, since each page adds 2 to the API counter.',
    },
    {
      displayName: 'Include Ledger IDs',
      name: 'ledgers',
      type: 'boolean',
      default: false,
      description: 'Whether to include the related ledger entry IDs for each trade',
    },
    {
      displayName: 'Include Related Trades',
      name: 'trades',
      type: 'boolean',
      default: false,
      description: 'Whether to include trades related to a position in the output',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if 2FA is enabled on the API key',
    },
    {
      displayName: 'Without Count',
      name: 'withoutCount',
      type: 'boolean',
      default: false,
      description: 'Whether to skip counting the total number of matching trades. This is faster for large trade histories.',
    },
  ],
},
{
  displayName: 'Transaction IDs',
  name: 'txids',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'TCWJEG-FL4SZ-3FKGH6,TZX2WP-XSEOP-FP7WYR',
  displayOptions: { show: { resource: ['trade'], operation: ['get'] } },
  description: 'Comma-separated list of trade transaction IDs. Kraken accepts up to 20 IDs per request, so longer lists are split into several requests automatically.',
},
{
  displayName: 'Options',
  name: 'options',
  type: 'collection',
  placeholder: 'Add Option',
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
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if 2FA is enabled on the API key',
    },
  ],
},
{
  displayName: 'Options',
  name: 'options',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['trade'], operation: ['getOpenPositions'] } },
  options: [
    {
      displayName: 'Consolidate by Market',
      name: 'consolidateByMarket',
      type: 'boolean',
      default: false,
      description: 'Whether to consolidate positions by market or pair (consolidation=market)',
    },
    {
      displayName: 'Include Profit/Loss Calculations',
      name: 'docalcs',
      type: 'boolean',
      default: false,
      description: 'Whether to include profit/loss calculations for each position',
    },
    {
      displayName: 'Position Transaction IDs',
      name: 'txid',
      type: 'string',
      default: '',
      placeholder: 'TF5GVO-T7ZZ2-6NBKBI,T24DOR-TAFLM-ID3NYP',
      description: 'Comma-separated list of position transaction IDs to restrict the output to',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if 2FA is enabled on the API key',
    },
  ],
},
{
  displayName: 'Split Into Items',
  name: 'splitIntoItems',
  type: 'boolean',
  default: true,
  description: 'Whether to output one item per asset instead of a single item keyed by asset name',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getBalance', 'getExtendedBalance'],
    },
  },
},
{
  displayName: 'Base Asset',
  name: 'tradeBalanceAsset',
  type: 'string',
  default: 'ZUSD',
  placeholder: 'ZUSD',
  description: 'Base asset used to determine balance (e.g. ZUSD, ZEUR, XXBT). Leave empty for the Kraken default (ZUSD).',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getTradeBalance'],
    },
  },
},
{
  displayName: 'Pairs',
  name: 'tradeVolumePairs',
  type: 'string',
  default: '',
  placeholder: 'XXBTZUSD,XETHZUSD',
  description: 'Comma-delimited list of asset pairs to get fee info on. Leave empty to only return volume.',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getTradeVolume'],
    },
  },
},
{
  displayName: 'Username',
  name: 'subaccountUsername',
  type: 'string',
  required: true,
  default: '',
  description: 'Username for the new subaccount',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createSubaccount'],
    },
  },
},
{
  displayName: 'Email',
  name: 'subaccountEmail',
  type: 'string',
  placeholder: 'name@email.com',
  required: true,
  default: '',
  description: 'Email address for the new subaccount',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createSubaccount'],
    },
  },
},
{
  displayName: 'Asset',
  name: 'transferAsset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset being transferred (e.g. XBT, USD, ETH)',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['transferBetweenAccounts'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'transferAmount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.5',
  description: 'Amount of the asset to transfer. Sent as a string to preserve precision.',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['transferBetweenAccounts'],
    },
  },
},
{
  displayName: 'From Account',
  name: 'transferFrom',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'AA00 AAAA AAAA AAAA',
  description: 'IIBAN of the source account',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['transferBetweenAccounts'],
    },
  },
},
{
  displayName: 'To Account',
  name: 'transferTo',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'BB00 BBBB BBBB BBBB',
  description: 'IIBAN of the destination account',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['transferBetweenAccounts'],
    },
  },
},
{
  displayName: 'Report Type',
  name: 'exportReport',
  type: 'options',
  required: true,
  options: [
    { name: 'Trades', value: 'trades' },
    { name: 'Ledgers', value: 'ledgers' },
  ],
  default: 'trades',
  description: 'Type of data to export',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createExport', 'getAllExports'],
    },
  },
},
{
  displayName: 'Format',
  name: 'exportFormat',
  type: 'options',
  options: [
    { name: 'CSV', value: 'CSV' },
    { name: 'TSV', value: 'TSV' },
  ],
  default: 'CSV',
  description: 'File format of the export',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createExport'],
    },
  },
},
{
  displayName: 'Description',
  name: 'exportDescription',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'My n8n export',
  description: 'Description for the export report',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createExport'],
    },
  },
},
{
  displayName: 'Additional Fields',
  name: 'exportAdditionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['createExport'],
    },
  },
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
      description: 'Start of the report period (defaults to 1st of the current month)',
    },
    {
      displayName: 'End Time',
      name: 'endtm',
      type: 'dateTime',
      default: '',
      description: 'End of the report period (defaults to now)',
    },
  ],
},
{
  displayName: 'Report ID',
  name: 'exportId',
  type: 'string',
  required: true,
  default: '',
  description: 'ID of the export report',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getExport', 'deleteExport'],
    },
  },
},
{
  displayName: 'Put Output File in Field',
  name: 'binaryPropertyName',
  type: 'string',
  required: true,
  default: 'data',
  hint: 'The name of the output binary field to put the ZIP file in',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getExport'],
    },
  },
},
{
  displayName: 'File Name',
  name: 'exportFileName',
  type: 'string',
  default: '',
  placeholder: 'kraken-export.zip',
  description: 'File name for the downloaded ZIP. Defaults to kraken-export-{ID}.zip.',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['getExport'],
    },
  },
},
{
  displayName: 'Removal Type',
  name: 'removeType',
  type: 'options',
  options: [
    { name: 'Cancel', value: 'cancel', description: 'Cancel an export that is queued or processing' },
    { name: 'Delete', value: 'delete', description: 'Delete an export that has already been processed' },
  ],
  default: 'delete',
  description: 'Whether to cancel or delete the export report',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: ['deleteExport'],
    },
  },
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'accountOtp',
  type: 'string',
  typeOptions: { password: true },
  default: '',
  description: 'One-time password, required only if the API key has two-factor authentication enabled. Overrides any OTP set in the credentials.',
  displayOptions: {
    show: {
      resource: ['account'],
      operation: [
        'getBalance',
        'getExtendedBalance',
        'getTradeBalance',
        'getTradeVolume',
        'createSubaccount',
        'transferBetweenAccounts',
        'getWebSocketToken',
        'createExport',
        'getAllExports',
        'getExport',
        'deleteExport',
      ],
    },
  },
},
{
  displayName: 'Ledger IDs',
  name: 'ledgerIds',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'L4UESK-KG3EQ-UFO4T5,LRU3NG-BJC7W-J4MTKM',
  description: 'Comma-separated list of ledger IDs to query (maximum 20)',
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
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit. Each page of 50 entries costs +2 on the API rate counter.',
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'], returnAll: [false] } },
},
{
  displayName: 'Filters',
  name: 'filters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: { show: { resource: ['ledger'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XXBT,ZUSD',
      description: 'Comma-separated list of assets to restrict output to (e.g. XXBT, ZUSD, XBT). Defaults to all assets.',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class to filter on (default "currency")',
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
        { name: 'Deposit', value: 'deposit' },
        { name: 'Dividend', value: 'dividend' },
        { name: 'Margin', value: 'margin' },
        { name: 'NFT Rebate', value: 'nft_rebate' },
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
      placeholder: '2024-01-01T00:00:00Z or 1704067200 or L4UESK-KG3EQ-UFO4T5',
      description: 'Starting timestamp (exclusive) or ledger ID. Accepts an ISO date, a Unix timestamp in seconds, or a ledger ID.',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'string',
      default: '',
      placeholder: '2024-12-31T23:59:59Z or 1735689599 or L4UESK-KG3EQ-UFO4T5',
      description: 'Ending timestamp (inclusive) or ledger ID. Accepts an ISO date, a Unix timestamp in seconds, or a ledger ID.',
    },
    {
      displayName: 'Offset',
      name: 'ofs',
      type: 'number',
      typeOptions: { minValue: 0 },
      default: 0,
      description: 'Result offset to start pagination from',
    },
    {
      displayName: 'Without Count',
      name: 'without_count',
      type: 'boolean',
      default: false,
      description: 'Whether to skip calculating the total count of ledger entries (faster for large histories). When enabled, pagination stops on the first page with fewer than 50 entries.',
    },
  ],
},
{
  displayName: 'Options',
  name: 'options',
  type: 'collection',
  placeholder: 'Add Option',
  default: {},
  displayOptions: { show: { resource: ['ledger'], operation: ['get', 'getAll'] } },
  options: [
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'One-time password, required if the API key has 2FA enabled. Overrides any OTP stored in the credentials.',
    },
    {
      displayName: 'Split Into Items',
      name: 'splitIntoItems',
      type: 'boolean',
      default: true,
      description: 'Whether to output one item per ledger entry (with its ID in "ledgerId") instead of the raw keyed object',
    },
  ],
},
{
  displayName: 'Asset',
  name: 'asset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset being deposited, for example XBT, ETH or USD. Kraken accepts both short (XBT) and extended (XXBT) asset names.',
  displayOptions: { show: { resource: ['deposit'], operation: ['getMethods'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['deposit'], operation: ['getMethods'] } },
  options: [
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'options',
      options: [
        { name: 'Currency', value: 'currency' },
        { name: 'Tokenized Asset', value: 'tokenized_asset' },
      ],
      default: 'currency',
      description: 'Asset class of the asset being deposited',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if two-factor authentication is enabled on the API key',
    },
  ],
},
{
  displayName: 'Asset',
  name: 'asset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset to get deposit addresses for, for example XBT or ETH',
  displayOptions: { show: { resource: ['deposit'], operation: ['getAddresses'] } },
},
{
  displayName: 'Method',
  name: 'method',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'Bitcoin',
  description: 'Name of the deposit method, as returned by the "Get Methods" operation (e.g. Bitcoin, Bitcoin Lightning, Ether (Hex))',
  displayOptions: { show: { resource: ['deposit'], operation: ['getAddresses'] } },
},
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: { show: { resource: ['deposit'], operation: ['getAddresses'] } },
  options: [
    {
      displayName: 'Amount',
      name: 'amount',
      type: 'string',
      default: '',
      placeholder: '0.001',
      description: 'Amount to deposit. Required for Bitcoin Lightning deposit invoices. Sent as a string to preserve precision.',
    },
    {
      displayName: 'Generate New Address',
      name: 'new',
      type: 'boolean',
      default: false,
      description: 'Whether to generate a new deposit address instead of returning existing ones',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if two-factor authentication is enabled on the API key',
    },
  ],
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit. Pages are fetched sequentially to keep nonces strictly increasing.',
  displayOptions: { show: { resource: ['deposit'], operation: ['getAll'] } },
},
{
  displayName: 'Limit',
  name: 'limit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: { show: { resource: ['deposit'], operation: ['getAll'], returnAll: [false] } },
},
{
  displayName: 'Filters',
  name: 'filters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: { show: { resource: ['deposit'], operation: ['getAll'] } },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'XBT',
      description: 'Filter by asset being deposited',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'options',
      options: [
        { name: 'Currency', value: 'currency' },
        { name: 'Tokenized Asset', value: 'tokenized_asset' },
      ],
      default: 'currency',
      description: 'Filter by asset class',
    },
    {
      displayName: 'Cursor',
      name: 'cursor',
      type: 'string',
      default: '',
      description: 'Cursor returned as "nextCursor" on the last item of a previous page. Ignored when Return All is enabled.',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'dateTime',
      default: '',
      description: 'End of the time window (exclusive). Converted to a Unix timestamp.',
    },
    {
      displayName: 'Method',
      name: 'method',
      type: 'string',
      default: '',
      placeholder: 'Bitcoin',
      description: 'Filter by deposit method name',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'dateTime',
      default: '',
      description: 'Start of the time window (inclusive). Converted to a Unix timestamp.',
    },
    {
      displayName: 'Two-Factor Password (OTP)',
      name: 'otp',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      description: 'Required if two-factor authentication is enabled on the API key',
    },
  ],
},
{
  displayName: 'Asset',
  name: 'asset',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'XBT',
  description: 'Asset being withdrawn or transferred (e.g. XBT, ETH, USDT, ZUSD). Kraken accepts both alternate names (XBT) and full names (XXBT).',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getMethods', 'getInfo', 'create', 'delete', 'transferToFutures'],
    },
  },
},
{
  displayName: 'Withdrawal Key',
  name: 'withdrawKey',
  type: 'string',
  required: true,
  default: '',
  description: 'Name of the withdrawal key/address as configured in your Kraken account',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getInfo', 'create'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'amount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '0.01',
  description: 'Amount to withdraw or transfer. Provided as a string to preserve decimal precision.',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getInfo', 'create', 'transferToFutures'],
    },
  },
},
{
  displayName: 'Reference ID',
  name: 'refid',
  type: 'string',
  required: true,
  default: '',
  description: 'Withdrawal reference ID returned when the withdrawal was created',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['delete'],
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
      resource: ['withdrawal'],
      operation: ['getMethods'],
    },
  },
  options: [
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class (usually "currency")',
    },
    {
      displayName: 'Network',
      name: 'network',
      type: 'string',
      default: '',
      description: 'Filter methods for a specific blockchain network',
    },
  ],
},
{
  displayName: 'Filters',
  name: 'addressFilters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getAddresses'],
    },
  },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      description: 'Filter addresses for a specific asset',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class (usually "currency")',
    },
    {
      displayName: 'Method',
      name: 'method',
      type: 'string',
      default: '',
      description: 'Filter addresses for a specific withdrawal method',
    },
    {
      displayName: 'Key',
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
      description: 'Whether to return only verified (true) or only unverified (false) addresses',
    },
  ],
},
{
  displayName: 'Additional Fields',
  name: 'createFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['create'],
    },
  },
  options: [
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class (usually "currency")',
    },
    {
      displayName: 'Address',
      name: 'address',
      type: 'string',
      default: '',
      description: 'Optional crypto address used to confirm it matches the address stored under the withdrawal key',
    },
    {
      displayName: 'Max Fee',
      name: 'max_fee',
      type: 'string',
      default: '',
      description: 'Withdrawal fails if the fee exceeds this value (string, preserved precision)',
    },
  ],
},
{
  displayName: 'Return All',
  name: 'returnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results by following the pagination cursor or only up to a given limit',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getAll'],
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
      resource: ['withdrawal'],
      operation: ['getAll'],
      returnAll: [false],
    },
  },
},
{
  displayName: 'Filters',
  name: 'statusFilters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getAll'],
    },
  },
  options: [
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      description: 'Filter by asset (e.g. XBT)',
    },
    {
      displayName: 'Asset Class',
      name: 'aclass',
      type: 'string',
      default: 'currency',
      description: 'Asset class (usually "currency")',
    },
    {
      displayName: 'Method',
      name: 'method',
      type: 'string',
      default: '',
      description: 'Filter by withdrawal method name',
    },
    {
      displayName: 'Start',
      name: 'start',
      type: 'dateTime',
      default: '',
      description: 'Return withdrawals from this time onwards',
    },
    {
      displayName: 'End',
      name: 'end',
      type: 'dateTime',
      default: '',
      description: 'Return withdrawals up to this time',
    },
  ],
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'otp',
  type: 'string',
  typeOptions: { password: true },
  default: '',
  description: 'Required only if the API key has two-factor authentication enabled. Overrides any OTP set in the credentials.',
  displayOptions: {
    show: {
      resource: ['withdrawal'],
      operation: ['getMethods', 'getAddresses', 'getInfo', 'create', 'getAll', 'delete', 'transferToFutures'],
    },
  },
},
{
  displayName: 'Strategy ID',
  name: 'earnStrategyId',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'ESRFUO3-Q62XD-WIOIL7',
  description: 'The unique ID of the earn strategy. Use "Get Many Strategies" to find available strategy IDs.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['create', 'delete', 'getAllocateStatus', 'getDeallocateStatus'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'earnAmount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '10.5',
  description: 'The amount of the asset to allocate to the strategy. Sent as a string to preserve precision.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['create'],
    },
  },
},
{
  displayName: 'Amount',
  name: 'earnAmount',
  type: 'string',
  required: true,
  default: '',
  placeholder: '10.5',
  description: 'The amount of the asset to deallocate from the strategy. Sent as a string to preserve precision.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['delete'],
    },
  },
},
{
  displayName: 'Return All',
  name: 'earnReturnAll',
  type: 'boolean',
  default: false,
  description: 'Whether to return all results or only up to a given limit (follows the cursor automatically)',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAllStrategies'],
    },
  },
},
{
  displayName: 'Limit',
  name: 'earnLimit',
  type: 'number',
  typeOptions: { minValue: 1 },
  default: 50,
  description: 'Max number of results to return',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAllStrategies'],
      earnReturnAll: [false],
    },
  },
},
{
  displayName: 'Filters',
  name: 'earnStrategyFilters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAllStrategies'],
    },
  },
  options: [
    {
      displayName: 'Ascending',
      name: 'ascending',
      type: 'boolean',
      default: false,
      description: 'Whether to sort results in ascending order',
    },
    {
      displayName: 'Asset',
      name: 'asset',
      type: 'string',
      default: '',
      placeholder: 'DOT',
      description: 'Filter strategies by asset (e.g. DOT, ETH, XBT)',
    },
    {
      displayName: 'Cursor',
      name: 'cursor',
      type: 'string',
      default: '',
      description: 'Pagination cursor to start from (only used when Return All is disabled)',
    },
    {
      displayName: 'Lock Type',
      name: 'lock_type',
      type: 'multiOptions',
      default: [],
      description: 'Filter strategies by lock type',
      options: [
        { name: 'Bonded', value: 'bonded' },
        { name: 'Flex', value: 'flex' },
        { name: 'Instant', value: 'instant' },
        { name: 'Timed', value: 'timed' },
      ],
    },
  ],
},
{
  displayName: 'Output Mode',
  name: 'earnAllocationsOutput',
  type: 'options',
  default: 'summary',
  description: 'How to output the allocations response',
  options: [
    {
      name: 'Summary (Single Item)',
      value: 'summary',
      description: 'Return the full response including totals as one item',
    },
    {
      name: 'Split Into Items',
      value: 'split',
      description: 'Return one item per allocation',
    },
  ],
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAllAllocations'],
    },
  },
},
{
  displayName: 'Filters',
  name: 'earnAllocationFilters',
  type: 'collection',
  placeholder: 'Add Filter',
  default: {},
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: ['getAllAllocations'],
    },
  },
  options: [
    {
      displayName: 'Ascending',
      name: 'ascending',
      type: 'boolean',
      default: false,
      description: 'Whether to sort results in ascending order',
    },
    {
      displayName: 'Converted Asset',
      name: 'converted_asset',
      type: 'string',
      default: '',
      placeholder: 'USD',
      description: 'Currency to express total allocated and rewarded values in (defaults to USD)',
    },
    {
      displayName: 'Hide Zero Allocations',
      name: 'hide_zero_allocations',
      type: 'boolean',
      default: false,
      description: 'Whether to hide strategies with zero allocations',
    },
  ],
},
{
  displayName: 'Two-Factor Password (OTP)',
  name: 'earnOtp',
  type: 'string',
  typeOptions: { password: true },
  default: '',
  description: 'Required only if the API key has two-factor authentication enabled. Overrides any OTP set on the credential.',
  displayOptions: {
    show: {
      resource: ['earn'],
      operation: [
        'getAllStrategies',
        'getAllAllocations',
        'create',
        'getAllocateStatus',
        'delete',
        'getDeallocateStatus',
      ],
    },
  },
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
      case 'deposit':
        return [await executeDepositOperations.call(this, items)];
      case 'withdrawal':
        return [await executeWithdrawalOperations.call(this, items)];
      case 'earn':
        return [await executeEarnOperations.call(this, items)];
      default:
        throw new NodeOperationError(this.getNode(), `The resource "${resource}" is not supported`);
    }
  }
}

// ============================================================
// Resource Handler Functions
// ============================================================

const KRAKEN_MARKET_DEFAULT_BASE_URL = 'https://api.kraken.com/0';

function krakenMarketNormalizeBaseUrl(url: string): string {
  let normalized = (url || KRAKEN_MARKET_DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
  if (!/\/0$/.test(normalized)) {
    normalized = normalized + '/0';
  }
  return normalized;
}

function krakenMarketBuildQuery(fields: Record<string, any>): Record<string, any> {
  const qs: Record<string, any> = {};
  for (const key of Object.keys(fields)) {
    const value: any = fields[key];
    if (value === undefined || value === null) continue;
    if (typeof value === 'string' && value.trim() === '') continue;
    qs[key] = typeof value === 'string' ? value.trim() : value;
  }
  return qs;
}

async function krakenMarketRequest(
  this: IExecuteFunctions,
  baseUrl: string,
  endpoint: string,
  qs: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  const options: any = {
    method: 'GET',
    url: baseUrl + endpoint,
    qs,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    json: true,
  };
  const response = (await this.helpers.httpRequest(options)) as any;
  if (response && Array.isArray(response.error) && response.error.length > 0) {
    throw new NodeApiError(
      this.getNode(),
      response as any,
      { message: 'Kraken API error: ' + response.error.join('; '), itemIndex } as any,
    );
  }
  if (response && typeof response === 'object' && response.result !== undefined) {
    return response.result;
  }
  return response;
}

function krakenMarketPairEntries(result: any): Array<[string, any]> {
  if (!result || typeof result !== 'object') return [];
  return Object.keys(result)
    .filter((key: string) => key !== 'last')
    .map((key: string) => [key, result[key]] as [string, any]);
}

function krakenMarketSimplifyTicker(pair: string, t: any): Record<string, any> {
  return {
    pair,
    askPrice: t?.a?.[0],
    askWholeLotVolume: t?.a?.[1],
    askLotVolume: t?.a?.[2],
    bidPrice: t?.b?.[0],
    bidWholeLotVolume: t?.b?.[1],
    bidLotVolume: t?.b?.[2],
    lastTradePrice: t?.c?.[0],
    lastTradeVolume: t?.c?.[1],
    volumeToday: t?.v?.[0],
    volume24h: t?.v?.[1],
    vwapToday: t?.p?.[0],
    vwap24h: t?.p?.[1],
    tradesToday: t?.t?.[0],
    trades24h: t?.t?.[1],
    lowToday: t?.l?.[0],
    low24h: t?.l?.[1],
    highToday: t?.h?.[0],
    high24h: t?.h?.[1],
    open: t?.o,
  };
}

function krakenMarketMapCandle(c: any[]): Record<string, any> {
  return {
    time: c[0],
    open: c[1],
    high: c[2],
    low: c[3],
    close: c[4],
    vwap: c[5],
    volume: c[6],
    count: c[7],
  };
}

function krakenMarketMapTrade(t: any[]): Record<string, any> {
  return {
    price: t[0],
    volume: t[1],
    time: t[2],
    side: t[3] === 'b' ? 'buy' : t[3] === 's' ? 'sell' : t[3],
    orderType: t[4] === 'm' ? 'market' : t[4] === 'l' ? 'limit' : t[4],
    miscellaneous: t[5],
    tradeId: t[6],
  };
}

function krakenMarketMapSpread(s: any[]): Record<string, any> {
  return {
    time: s[0],
    bid: s[1],
    ask: s[2],
  };
}

function krakenMarketMapBookLevel(level: any[]): Record<string, any> {
  return {
    price: level[0],
    volume: level[1],
    timestamp: level[2],
  };
}

export async function executeMarketOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;

  // Market endpoints are public; credentials are optional and only used for a custom base URL.
  let baseUrl = KRAKEN_MARKET_DEFAULT_BASE_URL;
  try {
    const credentials = (await this.getCredentials('krakenexchangeApi')) as any;
    if (credentials && typeof credentials.baseUrl === 'string' && credentials.baseUrl.trim() !== '') {
      baseUrl = credentials.baseUrl;
    }
  } catch (error: any) {
    // No credentials configured: public endpoints do not require authentication.
  }
  baseUrl = krakenMarketNormalizeBaseUrl(baseUrl);

  for (let i = 0; i < items.length; i++) {
    try {
      const outputs: Array<Record<string, any>> = [];

      switch (operation) {
        case 'getServerTime': {
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Time', {}, i)) as any;
          outputs.push(result || {});
          break;
        }

        case 'getSystemStatus': {
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/SystemStatus', {}, i)) as any;
          outputs.push(result || {});
          break;
        }

        case 'getAssets': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          const qs = krakenMarketBuildQuery({
            asset: additionalFields.asset,
            aclass: additionalFields.aclass,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Assets', qs, i)) as any;
          for (const [asset, info] of krakenMarketPairEntries(result)) {
            outputs.push({ asset, ...(info || {}) });
          }
          break;
        }

        case 'getAssetPairs': {
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          const qs = krakenMarketBuildQuery({
            pair: additionalFields.pair,
            info: additionalFields.info,
            country_code: additionalFields.country_code,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/AssetPairs', qs, i)) as any;
          for (const [pair, info] of krakenMarketPairEntries(result)) {
            outputs.push({ pair, ...(info || {}) });
          }
          break;
        }

        case 'getTicker': {
          const simplify = this.getNodeParameter('simplify', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          const qs = krakenMarketBuildQuery({
            pair: additionalFields.pair,
            asset_class: additionalFields.asset_class,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Ticker', qs, i)) as any;
          for (const [pair, ticker] of krakenMarketPairEntries(result)) {
            outputs.push(simplify ? krakenMarketSimplifyTicker(pair, ticker) : { pair, ...(ticker || {}) });
          }
          break;
        }

        case 'getOHLC': {
          const pair = this.getNodeParameter('pair', i) as string;
          const interval = this.getNodeParameter('interval', i, '60') as string;
          const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          if (!pair || pair.trim() === '') {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const qs = krakenMarketBuildQuery({
            pair,
            interval: parseInt(String(interval), 10),
            since: additionalFields.since,
            asset_class: additionalFields.asset_class,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/OHLC', qs, i)) as any;
          const last = result ? result.last : undefined;
          for (const [resultPair, candles] of krakenMarketPairEntries(result)) {
            const mapped = (Array.isArray(candles) ? candles : []).map((c: any[]) => krakenMarketMapCandle(c));
            if (splitIntoItems) {
              for (const candle of mapped) {
                outputs.push({ pair: resultPair, interval: parseInt(String(interval), 10), ...candle, last });
              }
            } else {
              outputs.push({ pair: resultPair, interval: parseInt(String(interval), 10), candles: mapped, last });
            }
          }
          break;
        }

        case 'getOrderBook': {
          const pair = this.getNodeParameter('pair', i) as string;
          const count = this.getNodeParameter('count', i, 100) as number;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          if (!pair || pair.trim() === '') {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          if (count < 1 || count > 500) {
            throw new NodeOperationError(this.getNode(), 'The "Count" parameter must be between 1 and 500', { itemIndex: i });
          }
          const qs = krakenMarketBuildQuery({
            pair,
            count,
            asset_class: additionalFields.asset_class,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Depth', qs, i)) as any;
          for (const [resultPair, book] of krakenMarketPairEntries(result)) {
            const asks = (Array.isArray(book?.asks) ? book.asks : []).map((l: any[]) => krakenMarketMapBookLevel(l));
            const bids = (Array.isArray(book?.bids) ? book.bids : []).map((l: any[]) => krakenMarketMapBookLevel(l));
            outputs.push({
              pair: resultPair,
              bestAsk: asks.length > 0 ? asks[0].price : undefined,
              bestBid: bids.length > 0 ? bids[0].price : undefined,
              asks,
              bids,
            });
          }
          break;
        }

        case 'getRecentTrades': {
          const pair = this.getNodeParameter('pair', i) as string;
          const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          if (!pair || pair.trim() === '') {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const qs = krakenMarketBuildQuery({
            pair,
            since: additionalFields.since,
            count: additionalFields.count,
            asset_class: additionalFields.asset_class,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Trades', qs, i)) as any;
          const last = result ? result.last : undefined;
          for (const [resultPair, trades] of krakenMarketPairEntries(result)) {
            const mapped = (Array.isArray(trades) ? trades : []).map((t: any[]) => krakenMarketMapTrade(t));
            if (splitIntoItems) {
              for (const trade of mapped) {
                outputs.push({ pair: resultPair, ...trade, last });
              }
            } else {
              outputs.push({ pair: resultPair, trades: mapped, last });
            }
          }
          break;
        }

        case 'getRecentSpreads': {
          const pair = this.getNodeParameter('pair', i) as string;
          const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<string, any>;
          if (!pair || pair.trim() === '') {
            throw new NodeOperationError(this.getNode(), 'The "Pair" parameter is required', { itemIndex: i });
          }
          const qs = krakenMarketBuildQuery({
            pair,
            since: additionalFields.since,
            asset_class: additionalFields.asset_class,
          });
          const result = (await krakenMarketRequest.call(this, baseUrl, '/public/Spread', qs, i)) as any;
          const last = result ? result.last : undefined;
          for (const [resultPair, spreads] of krakenMarketPairEntries(result)) {
            const mapped = (Array.isArray(spreads) ? spreads : []).map((s: any[]) => krakenMarketMapSpread(s));
            if (splitIntoItems) {
              for (const spread of mapped) {
                outputs.push({ pair: resultPair, ...spread, last });
              }
            } else {
              outputs.push({ pair: resultPair, spreads: mapped, last });
            }
          }
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      for (const output of outputs) {
        returnData.push({ json: output as any, pairedItem: { item: i } });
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

let krakenOrderLastNonce = 0;

function krakenOrderGenerateNonce(): string {
  let nonce = Date.now() * 1000;
  if (nonce <= krakenOrderLastNonce) {
    nonce = krakenOrderLastNonce + 1;
  }
  krakenOrderLastNonce = nonce;
  return String(nonce);
}

function krakenOrderSign(uriPath: string, nonce: string, postData: string, secret: string): string {
  const sha256Digest = crypto.createHash('sha256').update(nonce + postData).digest();
  const hmac = crypto.createHmac('sha512', Buffer.from(secret || '', 'base64'));
  hmac.update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]));
  return hmac.digest('base64');
}

function krakenOrderIsEmpty(value: any): boolean {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
}

function krakenOrderFormEncode(params: Record<string, any>): string {
  const parts: string[] = [];
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (krakenOrderIsEmpty(value)) continue;
    const str = Array.isArray(value) ? value.join(',') : String(value);
    parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(str));
  }
  return parts.join('&');
}

function krakenOrderClean(params: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const key of Object.keys(params)) {
    if (!krakenOrderIsEmpty(params[key])) out[key] = params[key];
  }
  return out;
}

function krakenOrderMapToArray(obj: any, keyName: string): any[] {
  if (!obj || typeof obj !== 'object') return [];
  return Object.keys(obj).map((key: string) => ({ [keyName]: key, ...(obj[key] as any) }));
}

async function krakenOrderApiRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  useJson: boolean,
): Promise<any> {
  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = baseUrl + '/private/' + endpoint;
  const uriPath = url.replace(/^[a-z]+:\/\/[^/]+/i, '');
  const secret = String(credentials.apiSecret || credentials.privateKey || credentials.secret || '');
  const nonce = krakenOrderGenerateNonce();

  const payload: Record<string, any> = { nonce, ...params };
  if (credentials.otp) payload.otp = credentials.otp;

  let postData: string;
  let contentType: string;
  if (useJson) {
    const cleaned = krakenOrderClean(payload);
    cleaned.nonce = Number(nonce);
    postData = JSON.stringify(cleaned);
    contentType = 'application/json';
  } else {
    postData = krakenOrderFormEncode(payload);
    contentType = 'application/x-www-form-urlencoded; charset=utf-8';
  }

  const signature = krakenOrderSign(uriPath, nonce, postData, secret);

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': credentials.apiKey,
      'API-Sign': signature,
      'Content-Type': contentType,
      Accept: 'application/json',
    },
    body: postData,
  };

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    throw new NodeApiError(this.getNode(), error as any, {
      message: error.message || 'Kraken request failed',
    });
  }

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (parseError: any) {
      throw new NodeApiError(this.getNode(), { raw: response } as any, {
        message: 'Unable to parse Kraken response: ' + parseError.message,
      });
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const errors = (response.error as string[]).join('; ');
    let description = 'Kraken API returned an error for ' + endpoint;
    if (errors.includes('EAPI:Invalid nonce')) {
      description = 'Invalid nonce: avoid parallel executions sharing the same API key, or increase the nonce window for the key.';
    }
    throw new NodeApiError(this.getNode(), response as any, { message: errors, description });
  }

  return response ? response.result : response;
}

export async function executeOrderOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  const priceTypes = ['limit', 'iceberg', 'stop-loss', 'take-profit', 'stop-loss-limit', 'take-profit-limit', 'trailing-stop', 'trailing-stop-limit'];
  const price2Types = ['stop-loss-limit', 'take-profit-limit', 'trailing-stop-limit'];

  for (let i = 0; i < items.length; i++) {
    try {
      let results: any[] = [];

      switch (operation) {
        case 'create': {
          const pair = this.getNodeParameter('pair', i) as string;
          const type = this.getNodeParameter('type', i) as string;
          const ordertype = this.getNodeParameter('ordertype', i) as string;
          const volume = this.getNodeParameter('volume', i) as string;
          const validate = this.getNodeParameter('validate', i, false) as boolean;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;

          const body: Record<string, any> = { pair, type, ordertype, volume };
          if (priceTypes.includes(ordertype)) body.price = this.getNodeParameter('price', i) as string;
          if (price2Types.includes(ordertype)) body.price2 = this.getNodeParameter('price2', i) as string;
          if (ordertype === 'iceberg') body.displayvol = this.getNodeParameter('displayvol', i) as string;

          const directKeys = ['asset_class', 'cl_ord_id', 'deadline', 'expiretm', 'leverage', 'starttm', 'stptype', 'timeinforce', 'trigger'];
          for (const key of directKeys) {
            if (!krakenOrderIsEmpty(additionalFields[key])) body[key] = additionalFields[key];
          }
          if (additionalFields.reduce_only === true) body.reduce_only = true;
          if (Array.isArray(additionalFields.oflags) && additionalFields.oflags.length) body.oflags = additionalFields.oflags.join(',');
          if (additionalFields.userref !== undefined && additionalFields.userref !== 0) body.userref = Math.trunc(Number(additionalFields.userref));
          if (!krakenOrderIsEmpty(additionalFields.closeOrdertype)) body['close[ordertype]'] = additionalFields.closeOrdertype;
          if (!krakenOrderIsEmpty(additionalFields.closePrice)) body['close[price]'] = additionalFields.closePrice;
          if (!krakenOrderIsEmpty(additionalFields.closePrice2)) body['close[price2]'] = additionalFields.closePrice2;
          if (validate) body.validate = true;

          const result = await krakenOrderApiRequest.call(this, credentials, 'AddOrder', body, false) as any;
          results = [{ ...(result as any), validated: validate }];
          break;
        }

        case 'createBatch': {
          const pair = this.getNodeParameter('pair', i) as string;
          const validate = this.getNodeParameter('validate', i, false) as boolean;
          const ordersParam = this.getNodeParameter('orders', i, {}) as any;
          const extra = this.getNodeParameter('batchAdditionalFields', i, {}) as any;
          const rawOrders: any[] = (ordersParam && Array.isArray(ordersParam.order)) ? ordersParam.order : [];

          if (rawOrders.length < 2 || rawOrders.length > 15) {
            throw new NodeOperationError(this.getNode(), 'Batch orders require between 2 and 15 orders, got ' + rawOrders.length, { itemIndex: i });
          }

          const orders = rawOrders.map((o: any) => {
            const order: Record<string, any> = {
              ordertype: o.ordertype,
              type: o.type,
              volume: o.volume,
            };
            const keys = ['price', 'price2', 'displayvol', 'leverage', 'oflags', 'timeinforce', 'starttm', 'expiretm', 'trigger', 'stptype', 'cl_ord_id'];
            for (const key of keys) {
              if (!krakenOrderIsEmpty(o[key])) order[key] = String(o[key]);
            }
            if (o.reduce_only === true) order.reduce_only = true;
            if (o.userref !== undefined && o.userref !== 0) order.userref = Math.trunc(Number(o.userref));
            return order;
          });

          const body: Record<string, any> = { pair, orders };
          if (!krakenOrderIsEmpty(extra.deadline)) body.deadline = extra.deadline;
          if (!krakenOrderIsEmpty(extra.asset_class)) body.asset_class = extra.asset_class;
          if (validate) body.validate = true;

          const result = await krakenOrderApiRequest.call(this, credentials, 'AddOrderBatch', body, true) as any;
          results = Array.isArray(result?.orders) ? result.orders : [result];
          break;
        }

        case 'get': {
          const txidRaw = this.getNodeParameter('txid', i) as string;
          const txids = txidRaw.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0);
          if (txids.length === 0 || txids.length > 50) {
            throw new NodeOperationError(this.getNode(), 'Provide between 1 and 50 transaction IDs', { itemIndex: i });
          }
          const opts = this.getNodeParameter('queryOptions', i, {}) as any;
          const body: Record<string, any> = { txid: txids.join(',') };
          if (opts.trades === true) body.trades = true;
          if (opts.userref !== undefined && opts.userref !== 0) body.userref = Math.trunc(Number(opts.userref));
          if (!krakenOrderIsEmpty(opts.cl_ord_id)) body.cl_ord_id = opts.cl_ord_id;
          if (opts.consolidate_taker !== undefined) body.consolidate_taker = opts.consolidate_taker;

          const result = await krakenOrderApiRequest.call(this, credentials, 'QueryOrders', body, false) as any;
          results = krakenOrderMapToArray(result, 'txid');
          break;
        }

        case 'getAllOpen': {
          const opts = this.getNodeParameter('openOptions', i, {}) as any;
          const body: Record<string, any> = {};
          if (opts.trades === true) body.trades = true;
          if (opts.userref !== undefined && opts.userref !== 0) body.userref = Math.trunc(Number(opts.userref));
          if (!krakenOrderIsEmpty(opts.cl_ord_id)) body.cl_ord_id = opts.cl_ord_id;

          const result = await krakenOrderApiRequest.call(this, credentials, 'OpenOrders', body, false) as any;
          results = krakenOrderMapToArray(result?.open, 'txid');
          break;
        }

        case 'getAllClosed': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? Infinity : (this.getNodeParameter('limit', i, 50) as number);
          const opts = this.getNodeParameter('closedOptions', i, {}) as any;

          const baseBody: Record<string, any> = {};
          if (opts.trades === true) baseBody.trades = true;
          if (opts.userref !== undefined && opts.userref !== 0) baseBody.userref = Math.trunc(Number(opts.userref));
          if (!krakenOrderIsEmpty(opts.cl_ord_id)) baseBody.cl_ord_id = opts.cl_ord_id;
          if (!krakenOrderIsEmpty(opts.start)) baseBody.start = opts.start;
          if (!krakenOrderIsEmpty(opts.end)) baseBody.end = opts.end;
          if (!krakenOrderIsEmpty(opts.closetime)) baseBody.closetime = opts.closetime;
          if (opts.consolidate_taker !== undefined) baseBody.consolidate_taker = opts.consolidate_taker;

          let ofs = Number(opts.ofs || 0);
          const collected: any[] = [];
          // eslint-disable-next-line no-constant-condition
          while (true) {
            const result = await krakenOrderApiRequest.call(this, credentials, 'ClosedOrders', { ...baseBody, ofs }, false) as any;
            const page = krakenOrderMapToArray(result?.closed, 'txid');
            collected.push(...page);
            const total = Number(result?.count ?? 0);
            ofs += page.length;
            if (page.length === 0 || collected.length >= limit || ofs >= total) break;
          }
          results = returnAll ? collected : collected.slice(0, limit);
          break;
        }

        case 'update': {
          const idType = this.getNodeParameter('amendIdType', i, 'txid') as string;
          const orderId = this.getNodeParameter('amendOrderId', i) as string;
          const fields = this.getNodeParameter('amendFields', i, {}) as any;
          const body: Record<string, any> = {};
          body[idType === 'cl_ord_id' ? 'cl_ord_id' : 'txid'] = orderId;
          for (const key of ['order_qty', 'display_qty', 'limit_price', 'trigger_price', 'deadline']) {
            if (!krakenOrderIsEmpty(fields[key])) body[key] = String(fields[key]);
          }
          if (fields.post_only === true) body.post_only = true;
          if (Object.keys(body).length < 2) {
            throw new NodeOperationError(this.getNode(), 'At least one amend field must be provided', { itemIndex: i });
          }

          const result = await krakenOrderApiRequest.call(this, credentials, 'AmendOrder', body, true) as any;
          results = [result];
          break;
        }

        case 'edit': {
          const txid = this.getNodeParameter('editTxid', i) as string;
          const pair = this.getNodeParameter('pair', i) as string;
          const validate = this.getNodeParameter('validate', i, false) as boolean;
          const fields = this.getNodeParameter('editFields', i, {}) as any;
          const body: Record<string, any> = { txid, pair };
          for (const key of ['volume', 'displayvol', 'price', 'price2', 'deadline']) {
            if (!krakenOrderIsEmpty(fields[key])) body[key] = String(fields[key]);
          }
          if (Array.isArray(fields.oflags) && fields.oflags.length) body.oflags = fields.oflags.join(',');
          if (fields.cancel_response === true) body.cancel_response = true;
          if (fields.userref !== undefined && fields.userref !== 0) body.userref = Math.trunc(Number(fields.userref));
          if (validate) body.validate = true;

          const result = await krakenOrderApiRequest.call(this, credentials, 'EditOrder', body, false) as any;
          results = [result];
          break;
        }

        case 'getAmendHistory': {
          const orderId = this.getNodeParameter('order_id', i) as string;
          const result = await krakenOrderApiRequest.call(this, credentials, 'OrderAmends', { order_id: orderId }, false) as any;
          if (Array.isArray(result?.amends)) {
            results = result.amends.map((a: any) => ({ order_id: orderId, ...(a as any) }));
          } else {
            results = [result];
          }
          break;
        }

        case 'delete': {
          const cancelBy = this.getNodeParameter('cancelBy', i, 'txid') as string;
          const cancelId = this.getNodeParameter('cancelId', i) as string;
          const body: Record<string, any> = {};
          if (cancelBy === 'cl_ord_id') {
            body.cl_ord_id = cancelId;
          } else if (cancelBy === 'userref') {
            const ref = Number(cancelId);
            if (!Number.isInteger(ref)) {
              throw new NodeOperationError(this.getNode(), 'User reference must be an integer', { itemIndex: i });
            }
            body.txid = ref;
          } else {
            body.txid = cancelId;
          }
          const result = await krakenOrderApiRequest.call(this, credentials, 'CancelOrder', body, false) as any;
          results = [{ ...(result as any), [cancelBy]: cancelId }];
          break;
        }

        case 'deleteBatch': {
          const idsRaw = this.getNodeParameter('batchOrderIds', i, '') as string;
          const clRaw = this.getNodeParameter('batchClOrdIds', i, '') as string;
          const ids = (idsRaw || '').split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
          const clIds = (clRaw || '').split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
          const total = ids.length + clIds.length;
          if (total === 0 || total > 50) {
            throw new NodeOperationError(this.getNode(), 'Provide between 1 and 50 order identifiers to cancel', { itemIndex: i });
          }
          const body: Record<string, any> = {};
          if (ids.length) {
            body.orders = ids.map((id: string) => ({ txid: /^\d+$/.test(id) ? Number(id) : id }));
          }
          if (clIds.length) body.cl_ord_ids = clIds;

          const result = await krakenOrderApiRequest.call(this, credentials, 'CancelOrderBatch', body, true) as any;
          results = [result];
          break;
        }

        case 'deleteAll': {
          const result = await krakenOrderApiRequest.call(this, credentials, 'CancelAll', {}, false) as any;
          results = [result];
          break;
        }

        case 'setDeadMansSwitch': {
          const timeout = this.getNodeParameter('timeout', i) as number;
          if (!Number.isInteger(Number(timeout)) || Number(timeout) < 0) {
            throw new NodeOperationError(this.getNode(), 'Timeout must be a non-negative integer number of seconds', { itemIndex: i });
          }
          const result = await krakenOrderApiRequest.call(this, credentials, 'CancelAllOrdersAfter', { timeout: Number(timeout) }, false) as any;
          results = [{ ...(result as any), timeout: Number(timeout), enabled: Number(timeout) > 0 }];
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      for (const entry of results) {
        const json = (entry !== null && typeof entry === 'object') ? entry : { value: entry };
        returnData.push({ json: json as any, pairedItem: { item: i } });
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

// Strictly increasing microsecond-resolution nonce shared by all Trade resource calls in this process.
// NOTE: Kraken requires nonces to increase per API key. Avoid running parallel executions with the same key.
let krakenTradeLastNonce = 0;

function krakenTradeNextNonce(): string {
  let nonce = Date.now() * 1000;
  if (nonce <= krakenTradeLastNonce) {
    nonce = krakenTradeLastNonce + 1;
  }
  krakenTradeLastNonce = nonce;
  return String(nonce);
}

function krakenTradeSign(uriPath: string, nonce: string, postData: string, secret: string): string {
  const sha256Digest = crypto.createHash('sha256').update(nonce + postData).digest();
  const hmac = crypto.createHmac('sha512', Buffer.from(secret, 'base64'));
  hmac.update(Buffer.from(uriPath, 'utf8'));
  hmac.update(sha256Digest);
  return hmac.digest('base64');
}

function krakenTradeSplitIds(value: string): string[] {
  const ids = String(value || '')
    .split(',')
    .map((id: string) => id.trim())
    .filter((id: string) => id.length > 0);
  return Array.from(new Set(ids));
}

function krakenTradeToTimeParam(
  this: IExecuteFunctions,
  value: string,
  fieldName: string,
  itemIndex: number,
): string {
  const trimmed = String(value).trim();
  // Unix timestamp (seconds, optionally with decimals)
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return trimmed;
  }
  // Kraken transaction ID format (e.g. TCWJEG-FL4SZ-3FKGH6)
  if (/^[A-Z0-9]{6}-[A-Z0-9]{5}-[A-Z0-9]{6}$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const parsed = Date.parse(trimmed);
  if (isNaN(parsed)) {
    throw new NodeOperationError(
      this.getNode(),
      `Invalid value for "${fieldName}": "${trimmed}". Use an ISO date, a Unix timestamp in seconds, or a transaction ID.`,
      { itemIndex },
    );
  }
  return String(Math.floor(parsed / 1000));
}

function krakenTradeWait(ms: number): Promise<void> {
  return new Promise<void>((resolve: () => void) => {
    setTimeout(resolve, ms);
  });
}

async function krakenTradePrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, string>,
  itemIndex: number,
): Promise<any> {
  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = `${baseUrl}/private/${endpoint}`;
  const uriPath = new URL(url).pathname;
  const apiKey = credentials.apiKey;
  const secret = credentials.apiSecret ?? credentials.privateKey ?? credentials.secret;

  if (!apiKey || !secret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken API key and private key (API secret) are required in the credentials',
      { itemIndex },
    );
  }

  let attempt = 0;
  while (true) {
    const nonce = krakenTradeNextNonce();
    const body = new URLSearchParams();
    body.append('nonce', nonce);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        body.append(key, value);
      }
    }
    // The body is sent exactly as it was signed
    const postData = body.toString();
    const signature = krakenTradeSign(uriPath, nonce, postData, String(secret));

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
      json: false,
    };

    let response: any;
    try {
      response = await this.helpers.httpRequest(options) as any;
    } catch (error: any) {
      throw new NodeApiError(this.getNode(), error as any, { itemIndex });
    }

    if (typeof response === 'string') {
      try {
        response = JSON.parse(response) as any;
      } catch (error: any) {
        throw new NodeOperationError(
          this.getNode(),
          'Unexpected non-JSON response from Kraken: ' + response.slice(0, 200),
          { itemIndex },
        );
      }
    }

    const errors: string[] = Array.isArray(response?.error) ? response.error.map((e: any) => String(e)) : [];
    if (errors.length > 0) {
      // Retry once with a fresh nonce on nonce errors
      if (attempt === 0 && errors.some((e: string) => e.includes('EAPI:Invalid nonce'))) {
        attempt++;
        continue;
      }
      let description = 'Kraken API returned an error';
      if (errors.some((e: string) => e.includes('EAPI:Invalid nonce'))) {
        description = 'Nonces must strictly increase per API key. Avoid running parallel executions with the same API key, or use a dedicated key for this workflow.';
      } else if (errors.some((e: string) => e.includes('Rate limit'))) {
        description = 'The API rate counter was exceeded. Reduce the request frequency or add a delay between pages.';
      } else if (errors.some((e: string) => e.includes('EAPI:Invalid key') || e.includes('EAPI:Invalid signature'))) {
        description = 'Check that the API key and the base64 private key in the credentials are correct.';
      } else if (errors.some((e: string) => e.includes('EGeneral:Permission denied'))) {
        description = 'The API key lacks the "Query Closed Orders & Trades" or "Query Open Orders & Trades" permission.';
      } else if (errors.some((e: string) => e.includes('otp'))) {
        description = 'This API key requires a two-factor password. Set the "Two-Factor Password (OTP)" option.';
      }
      throw new NodeApiError(this.getNode(), response as any, {
        message: errors.join('; '),
        description,
        itemIndex,
      });
    }

    return response?.result ?? {};
  }
}

function krakenTradeFlatten(result: any): any[] {
  if (result === undefined || result === null) return [];
  if (Array.isArray(result)) {
    return result.map((entry: any) => (typeof entry === 'object' && entry !== null ? entry : { value: entry }));
  }
  if (typeof result === 'object') {
    return Object.entries(result).map(([txid, data]: [string, any]) => ({
      txid,
      ...(typeof data === 'object' && data !== null ? data : { value: data }),
    }));
  }
  return [{ value: result }];
}

export async function executeTradeOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  // Sequential processing: Kraken nonces must strictly increase, so no parallel calls.
  for (let i = 0; i < items.length; i++) {
    try {
      let results: any[] = [];

      switch (operation) {
        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? Number.POSITIVE_INFINITY : (this.getNodeParameter('limit', i, 50) as number);
          const filters = this.getNodeParameter('filters', i, {}) as any;
          const opts = this.getNodeParameter('options', i, {}) as any;

          const params: Record<string, string> = {};
          if (filters.type) params.type = String(filters.type);
          if (filters.start) params.start = krakenTradeToTimeParam.call(this, filters.start, 'Start', i);
          if (filters.end) params.end = krakenTradeToTimeParam.call(this, filters.end, 'End', i);
          if (opts.trades !== undefined) params.trades = String(Boolean(opts.trades));
          if (opts.ledgers !== undefined) params.ledgers = String(Boolean(opts.ledgers));
          if (opts.consolidateTaker !== undefined) params.consolidate_taker = String(Boolean(opts.consolidateTaker));
          if (opts.withoutCount !== undefined) params.without_count = String(Boolean(opts.withoutCount));
          if (opts.otp) params.otp = String(opts.otp);

          const pageDelay = Number(opts.pageDelay || 0);
          let ofs = Number(filters.offset || 0);
          const collected: any[] = [];
          let firstPage = true;

          while (collected.length < limit) {
            if (!firstPage && pageDelay > 0) {
              await krakenTradeWait(pageDelay);
            }
            firstPage = false;

            const result = await krakenTradePrivateRequest.call(
              this,
              credentials,
              'TradesHistory',
              { ...params, ofs: String(ofs) },
              i,
            ) as any;

            const pageEntries = Object.entries(result?.trades ?? {});
            if (pageEntries.length === 0) break;

            for (const [txid, trade] of pageEntries) {
              collected.push({ txid, ...(trade as any) });
              if (collected.length >= limit) break;
            }

            ofs += pageEntries.length;
            const total = result?.count !== undefined ? Number(result.count) : undefined;
            if (total !== undefined && ofs >= total) break;
            if (pageEntries.length < 50) break;
          }

          results = collected;
          break;
        }

        case 'get': {
          const txidsRaw = this.getNodeParameter('txids', i) as string;
          const opts = this.getNodeParameter('options', i, {}) as any;
          const ids = krakenTradeSplitIds(txidsRaw);

          if (ids.length === 0) {
            throw new NodeOperationError(this.getNode(), 'At least one transaction ID is required', { itemIndex: i });
          }

          const baseParams: Record<string, string> = {};
          if (opts.trades !== undefined) baseParams.trades = String(Boolean(opts.trades));
          if (opts.otp) baseParams.otp = String(opts.otp);

          for (let start = 0; start < ids.length; start += 20) {
            const chunk = ids.slice(start, start + 20);
            const result = await krakenTradePrivateRequest.call(
              this,
              credentials,
              'QueryTrades',
              { ...baseParams, txid: chunk.join(',') },
              i,
            ) as any;
            results.push(...krakenTradeFlatten(result));
          }
          break;
        }

        case 'getOpenPositions': {
          const opts = this.getNodeParameter('options', i, {}) as any;
          const params: Record<string, string> = {};

          if (opts.txid) {
            const ids = krakenTradeSplitIds(opts.txid);
            if (ids.length > 0) params.txid = ids.join(',');
          }
          if (opts.docalcs !== undefined) params.docalcs = String(Boolean(opts.docalcs));
          if (opts.consolidateByMarket) params.consolidation = 'market';
          if (opts.otp) params.otp = String(opts.otp);

          const result = await krakenTradePrivateRequest.call(
            this,
            credentials,
            'OpenPositions',
            params,
            i,
          ) as any;
          results = krakenTradeFlatten(result);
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
        returnData.push({
          json: { error: error.message, description: error.description ?? undefined },
          pairedItem: { item: i },
        });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

let krakenAccountLastNonce = 0;

function krakenAccountGenerateNonce(): string {
  // Microsecond-resolution, strictly increasing nonce (fits safely in a JS number)
  let nonce = Date.now() * 1000;
  if (nonce <= krakenAccountLastNonce) {
    nonce = krakenAccountLastNonce + 1;
  }
  krakenAccountLastNonce = nonce;
  return String(nonce);
}

function krakenAccountSign(uriPath: string, nonce: string, postData: string, secret: string): string {
  const sha256Digest = crypto.createHash('sha256').update(nonce + postData, 'utf8').digest();
  const hmac = crypto.createHmac('sha512', Buffer.from(secret, 'base64'));
  hmac.update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]));
  return hmac.digest('base64');
}

function krakenAccountResolveBaseUrl(credentials: any): string {
  let base = String(credentials.baseUrl || 'https://api.kraken.com').trim().replace(/\/+$/, '');
  if (base.endsWith('/0')) {
    base = base.slice(0, -2);
  }
  return base;
}

function krakenAccountParseBody(raw: any): any {
  if (raw === undefined || raw === null) return raw;
  if (Buffer.isBuffer(raw)) {
    return JSON.parse(raw.toString('utf8'));
  }
  if (raw instanceof ArrayBuffer) {
    return JSON.parse(Buffer.from(raw).toString('utf8'));
  }
  if (typeof raw === 'string') {
    return JSON.parse(raw);
  }
  return raw;
}

function krakenAccountCheckErrors(ctx: IExecuteFunctions, response: any): void {
  if (response && Array.isArray(response.error) && response.error.length > 0) {
    throw new NodeApiError(ctx.getNode(), response as any, {
      message: 'Kraken API error: ' + response.error.join(', '),
      description: response.error.join('\n'),
    });
  }
}

async function krakenAccountPrivateRequest(
  ctx: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, string>,
  otp: string,
  binary: boolean,
): Promise<any> {
  const apiKey = credentials.apiKey as string;
  const apiSecret = (credentials.apiSecret || credentials.privateKey || credentials.secret) as string;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(ctx.getNode(), 'Kraken credentials must include both an API key and an API secret');
  }

  const nonce = krakenAccountGenerateNonce();
  const bodyParams = new URLSearchParams();
  bodyParams.append('nonce', nonce);
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      bodyParams.append(key, value);
    }
  }
  const effectiveOtp = otp || (credentials.otp as string) || '';
  if (effectiveOtp) {
    bodyParams.append('otp', effectiveOtp);
  }

  // Body must be sent exactly as signed — keep it as a pre-serialized string
  const postData = bodyParams.toString();
  const uriPath = '/0/private/' + endpoint;
  const signature = krakenAccountSign(uriPath, nonce, postData, apiSecret);

  const options: any = {
    method: 'POST',
    url: krakenAccountResolveBaseUrl(credentials) + uriPath,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    body: postData,
    json: false,
  };
  if (binary) {
    options.encoding = 'arraybuffer';
  }

  let raw: any;
  try {
    raw = await ctx.helpers.httpRequest(options) as any;
  } catch (error: any) {
    // Kraken may still return a JSON error body with non-2xx status
    const respBody = error?.response?.data ?? error?.response?.body;
    if (respBody) {
      let parsed: any;
      try {
        parsed = krakenAccountParseBody(respBody);
      } catch (parseError: any) {
        parsed = undefined;
      }
      if (parsed) krakenAccountCheckErrors(ctx, parsed);
    }
    throw new NodeApiError(ctx.getNode(), error as any);
  }

  if (binary) {
    const buffer: Buffer = Buffer.isBuffer(raw)
      ? raw
      : raw instanceof ArrayBuffer
        ? Buffer.from(raw)
        : typeof raw === 'string'
          ? Buffer.from(raw, 'binary')
          : Buffer.from(JSON.stringify(raw));
    // ZIP files start with "PK"; anything starting with "{" is a JSON error envelope
    const firstChar = buffer.length > 0 ? String.fromCharCode(buffer[0]) : '';
    if (firstChar === '{') {
      let parsed: any;
      try {
        parsed = JSON.parse(buffer.toString('utf8'));
      } catch (parseError: any) {
        parsed = undefined;
      }
      if (parsed) {
        krakenAccountCheckErrors(ctx, parsed);
      }
    }
    return buffer;
  }

  let response: any;
  try {
    response = krakenAccountParseBody(raw) as any;
  } catch (error: any) {
    throw new NodeOperationError(ctx.getNode(), 'Unable to parse Kraken API response: ' + error.message);
  }
  krakenAccountCheckErrors(ctx, response);
  return response && Object.prototype.hasOwnProperty.call(response, 'result') ? response.result : response;
}

function krakenAccountToUnix(value: any): string {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value === 'number') return String(Math.floor(value));
  if (/^\d+$/.test(String(value))) return String(value);
  const ms = new Date(String(value)).getTime();
  if (isNaN(ms)) return '';
  return String(Math.floor(ms / 1000));
}

export async function executeAccountOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  // Requests are executed sequentially to keep nonces strictly increasing
  for (let i = 0; i < items.length; i++) {
    try {
      const otp = this.getNodeParameter('accountOtp', i, '') as string;
      let result: any;

      switch (operation) {
        case 'getBalance': {
          const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;
          const response = await krakenAccountPrivateRequest(this, credentials, 'Balance', {}, otp, false) as any;
          if (splitIntoItems && response && typeof response === 'object') {
            result = Object.keys(response).map((asset: string) => ({ asset, balance: response[asset] }));
          } else {
            result = response || {};
          }
          break;
        }

        case 'getExtendedBalance': {
          const splitIntoItems = this.getNodeParameter('splitIntoItems', i, true) as boolean;
          const response = await krakenAccountPrivateRequest(this, credentials, 'BalanceEx', {}, otp, false) as any;
          if (splitIntoItems && response && typeof response === 'object') {
            result = Object.keys(response).map((asset: string) => {
              const entry = response[asset];
              return typeof entry === 'object' && entry !== null
                ? { asset, ...entry }
                : { asset, balance: entry };
            });
          } else {
            result = response || {};
          }
          break;
        }

        case 'getTradeBalance': {
          const asset = this.getNodeParameter('tradeBalanceAsset', i, '') as string;
          const params: Record<string, string> = {};
          if (asset) params.asset = asset.trim();
          const response = await krakenAccountPrivateRequest(this, credentials, 'TradeBalance', params, otp, false) as any;
          result = { asset: asset || 'ZUSD', ...(response || {}) };
          break;
        }

        case 'getTradeVolume': {
          const pairs = this.getNodeParameter('tradeVolumePairs', i, '') as string;
          const params: Record<string, string> = {};
          if (pairs) {
            params.pair = pairs
              .split(',')
              .map((p: string) => p.trim())
              .filter((p: string) => p.length > 0)
              .join(',');
          }
          const response = await krakenAccountPrivateRequest(this, credentials, 'TradeVolume', params, otp, false) as any;
          result = response || {};
          break;
        }

        case 'createSubaccount': {
          const username = this.getNodeParameter('subaccountUsername', i) as string;
          const email = this.getNodeParameter('subaccountEmail', i) as string;
          if (!username || !email) {
            throw new NodeOperationError(this.getNode(), 'Username and email are required to create a subaccount', { itemIndex: i });
          }
          const response = await krakenAccountPrivateRequest(
            this,
            credentials,
            'CreateSubaccount',
            { username, email },
            otp,
            false,
          ) as any;
          result = typeof response === 'object' && response !== null
            ? { username, email, ...response }
            : { username, email, success: response };
          break;
        }

        case 'transferBetweenAccounts': {
          const asset = this.getNodeParameter('transferAsset', i) as string;
          const amount = String(this.getNodeParameter('transferAmount', i));
          const from = this.getNodeParameter('transferFrom', i) as string;
          const to = this.getNodeParameter('transferTo', i) as string;
          if (!asset || !amount || !from || !to) {
            throw new NodeOperationError(this.getNode(), 'Asset, amount, from and to are all required for a transfer', { itemIndex: i });
          }
          const response = await krakenAccountPrivateRequest(
            this,
            credentials,
            'AccountTransfer',
            { asset, amount, from, to },
            otp,
            false,
          ) as any;
          result = response || {};
          break;
        }

        case 'getWebSocketToken': {
          const response = await krakenAccountPrivateRequest(this, credentials, 'GetWebSocketsToken', {}, otp, false) as any;
          result = response || {};
          break;
        }

        case 'createExport': {
          const report = this.getNodeParameter('exportReport', i) as string;
          const format = this.getNodeParameter('exportFormat', i, 'CSV') as string;
          const description = this.getNodeParameter('exportDescription', i) as string;
          const additional = this.getNodeParameter('exportAdditionalFields', i, {}) as any;
          const params: Record<string, string> = { report, format, description };
          if (additional.fields) params.fields = String(additional.fields).replace(/\s+/g, '');
          const starttm = krakenAccountToUnix(additional.starttm);
          const endtm = krakenAccountToUnix(additional.endtm);
          if (starttm) params.starttm = starttm;
          if (endtm) params.endtm = endtm;
          const response = await krakenAccountPrivateRequest(this, credentials, 'AddExport', params, otp, false) as any;
          result = response || {};
          break;
        }

        case 'getAllExports': {
          const report = this.getNodeParameter('exportReport', i) as string;
          const response = await krakenAccountPrivateRequest(this, credentials, 'ExportStatus', { report }, otp, false) as any;
          if (Array.isArray(response)) {
            result = response;
          } else if (response && typeof response === 'object') {
            result = Object.keys(response).map((id: string) => ({ id, ...(response[id] || {}) }));
          } else {
            result = [];
          }
          break;
        }

        case 'getExport': {
          const id = this.getNodeParameter('exportId', i) as string;
          const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i, 'data') as string;
          const fileNameParam = this.getNodeParameter('exportFileName', i, '') as string;
          const buffer = await krakenAccountPrivateRequest(this, credentials, 'RetrieveExport', { id }, otp, true) as any;
          const fileName = fileNameParam || 'kraken-export-' + id + '.zip';
          const binaryData = await this.helpers.prepareBinaryData(buffer as Buffer, fileName, 'application/zip') as any;
          returnData.push({
            json: { id, fileName, mimeType: 'application/zip', fileSize: (buffer as Buffer).length },
            binary: { [binaryPropertyName]: binaryData },
            pairedItem: { item: i },
          });
          continue;
        }

        case 'deleteExport': {
          const id = this.getNodeParameter('exportId', i) as string;
          const type = this.getNodeParameter('removeType', i, 'delete') as string;
          const response = await krakenAccountPrivateRequest(this, credentials, 'RemoveExport', { id, type }, otp, false) as any;
          result = { id, type, ...(typeof response === 'object' && response !== null ? response : { result: response }) };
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
        returnData.push({ json: result as any, pairedItem: { item: i } });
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

let krakenLedgerLastNonce = 0;

function getKrakenLedgerNonce(): string {
  // Microsecond-resolution, strictly increasing nonce within this process
  let nonce = Date.now() * 1000;
  if (nonce <= krakenLedgerLastNonce) {
    nonce = krakenLedgerLastNonce + 1;
  }
  krakenLedgerLastNonce = nonce;
  return String(nonce);
}

function krakenLedgerSign(path: string, nonce: string, postData: string, secret: string): string {
  const sha256Hash = crypto.createHash('sha256').update(nonce + postData).digest();
  const secretBuffer = Buffer.from(secret, 'base64');
  const hmac = crypto.createHmac('sha512', secretBuffer);
  hmac.update(Buffer.concat([Buffer.from(path, 'utf8'), sha256Hash]));
  return hmac.digest('base64');
}

function krakenLedgerNormalizeTime(value: any): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (str === '') return undefined;
  if (/^\d+(\.\d+)?$/.test(str)) {
    const num = Number(str);
    // Treat millisecond timestamps as ms and convert to seconds
    if (num > 100000000000) return String(Math.floor(num / 1000));
    return str;
  }
  // Ledger IDs look like XXXXXX-XXXXX-XXXXXX
  if (/^[A-Z0-9]{6}-[A-Z0-9]{5}-[A-Z0-9]{6}$/i.test(str)) return str;
  const parsed = Date.parse(str);
  if (!isNaN(parsed)) return String(Math.floor(parsed / 1000));
  return str;
}

function krakenLedgerFlatten(ledger: any, idKey: string): any[] {
  if (!ledger || typeof ledger !== 'object') return [];
  return Object.keys(ledger).map((id: string) => ({ [idKey]: id, ...(ledger[id] as any) }));
}

async function krakenLedgerPrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
  otpOverride: string,
): Promise<any> {
  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const apiKey = credentials.apiKey as string;
  const apiSecret = (credentials.apiSecret || credentials.privateKey || credentials.secretKey) as string;

  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(this.getNode(), 'Kraken credentials are missing the API key or private key (API secret)', { itemIndex });
  }

  const url = baseUrl + endpoint;
  let uriPath: string;
  try {
    uriPath = new URL(url).pathname;
  } catch (error: any) {
    throw new NodeOperationError(this.getNode(), 'Invalid Kraken base URL: ' + baseUrl, { itemIndex });
  }

  const nonce = getKrakenLedgerNonce();
  const body = new URLSearchParams();
  body.append('nonce', nonce);
  const otp = otpOverride || credentials.otp;
  if (otp) body.append('otp', String(otp));
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === undefined || value === null || value === '') continue;
    body.append(key, typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value));
  }
  const postData = body.toString();
  const signature = krakenLedgerSign(uriPath, nonce, postData, apiSecret);

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      Accept: 'application/json',
      'User-Agent': 'n8n-nodes-kraken-exchange',
    },
    // Sent exactly as signed — no re-serialization
    body: postData,
    json: false,
  };

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    throw new NodeApiError(this.getNode(), error as any, { itemIndex });
  }

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), 'Kraken returned a non-JSON response: ' + response.slice(0, 200), { itemIndex });
    }
  }

  const errors: string[] = Array.isArray(response?.error) ? response.error : [];
  if (errors.length > 0) {
    const message = errors.join('; ');
    let description = 'Kraken API returned an error';
    if (message.includes('Invalid nonce')) {
      description = 'Nonce was not strictly increasing. Avoid running parallel executions that share the same API key, or increase the nonce window on the key.';
    } else if (message.includes('Invalid key') || message.includes('Invalid signature')) {
      description = 'Check that the API key and private key are correct and that the private key is the base64 secret from Kraken.';
    } else if (message.includes('Permission denied')) {
      description = 'The API key lacks the "Query Ledger Entries" permission.';
    } else if (message.includes('Rate limit')) {
      description = 'API rate counter exceeded. Ledger queries cost +2 per call; reduce frequency or page size.';
    } else if (message.includes('otp') || message.includes('OTP')) {
      description = 'The API key has 2FA enabled. Provide a valid one-time password.';
    }
    throw new NodeApiError(this.getNode(), response as any, { message, description, itemIndex });
  }

  return response?.result ?? {};
}

export async function executeLedgerOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      const options = this.getNodeParameter('options', i, {}) as any;
      const otp = (options.otp as string) || '';
      const splitIntoItems = options.splitIntoItems !== false;

      switch (operation) {
        case 'get': {
          const ledgerIdsRaw = this.getNodeParameter('ledgerIds', i) as string;
          const trades = this.getNodeParameter('trades', i, false) as boolean;
          const ids = String(ledgerIdsRaw || '')
            .split(',')
            .map((s: string) => s.trim())
            .filter((s: string) => s.length > 0);

          if (ids.length === 0) {
            throw new NodeOperationError(this.getNode(), 'At least one ledger ID is required', { itemIndex: i });
          }
          if (ids.length > 20) {
            throw new NodeOperationError(this.getNode(), 'A maximum of 20 ledger IDs can be queried at once (received ' + ids.length + ')', { itemIndex: i });
          }

          const params: Record<string, any> = { id: ids.join(',') };
          if (trades) params.trades = true;

          const result = await krakenLedgerPrivateRequest.call(this, credentials, '/private/QueryLedgers', params, i, otp) as any;

          if (splitIntoItems) {
            const entries = krakenLedgerFlatten(result, 'ledgerId');
            for (const entry of entries) {
              returnData.push({ json: entry, pairedItem: { item: i } });
            }
          } else {
            returnData.push({ json: result, pairedItem: { item: i } });
          }
          break;
        }

        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? Infinity : (this.getNodeParameter('limit', i, 50) as number);
          const filters = this.getNodeParameter('filters', i, {}) as any;

          const baseParams: Record<string, any> = {};
          if (filters.asset) {
            baseParams.asset = String(filters.asset)
              .split(',')
              .map((s: string) => s.trim())
              .filter((s: string) => s.length > 0)
              .join(',');
          }
          if (filters.aclass) baseParams.aclass = filters.aclass;
          if (filters.type) baseParams.type = filters.type;
          const start = krakenLedgerNormalizeTime(filters.start);
          if (start !== undefined) baseParams.start = start;
          const end = krakenLedgerNormalizeTime(filters.end);
          if (end !== undefined) baseParams.end = end;
          const withoutCount = filters.without_count === true;
          if (withoutCount) baseParams.without_count = true;

          let offset = Number(filters.ofs) || 0;
          const collected: any[] = [];
          let rawResult: any = { ledger: {}, count: undefined };
          const pageSize = 50;
          // Safety cap to avoid runaway loops
          const maxPages = 10000;

          for (let page = 0; page < maxPages; page++) {
            const params: Record<string, any> = { ...baseParams, ofs: offset };
            const result = await krakenLedgerPrivateRequest.call(this, credentials, '/private/Ledgers', params, i, otp) as any;
            const ledger = (result?.ledger || {}) as any;
            const entries = krakenLedgerFlatten(ledger, 'ledgerId');

            if (result?.count !== undefined) rawResult.count = result.count;
            for (const entry of entries) {
              if (collected.length >= limit) break;
              collected.push(entry);
              rawResult.ledger[entry.ledgerId] = ledger[entry.ledgerId];
            }

            offset += entries.length;
            const total = result?.count !== undefined ? Number(result.count) : undefined;

            if (collected.length >= limit) break;
            if (entries.length === 0) break;
            if (entries.length < pageSize) break;
            if (total !== undefined && !isNaN(total) && offset >= total) break;
          }

          if (splitIntoItems) {
            for (const entry of collected) {
              returnData.push({ json: entry, pairedItem: { item: i } });
            }
          } else {
            returnData.push({ json: rawResult, pairedItem: { item: i } });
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

let depositLastNonce = 0;

function depositGenerateNonce(): string {
  // Microsecond-resolution nonce, forced to be strictly increasing within this process.
  let nonce = Date.now() * 1000;
  if (nonce <= depositLastNonce) {
    nonce = depositLastNonce + 1;
  }
  depositLastNonce = nonce;
  return String(nonce);
}

function depositToUnixTimestamp(value: any): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const str = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return str;
  }
  const ms = Date.parse(str);
  if (isNaN(ms)) {
    return undefined;
  }
  return String(Math.floor(ms / 1000));
}

function depositPushResults(
  returnData: INodeExecutionData[],
  result: any,
  itemIndex: number,
): void {
  if (result === undefined || result === null) {
    return;
  }
  if (Array.isArray(result)) {
    for (const entry of result) {
      const json = entry !== null && typeof entry === 'object' ? entry : { value: entry };
      returnData.push({ json, pairedItem: { item: itemIndex } });
    }
    return;
  }
  if (typeof result === 'object') {
    returnData.push({ json: result, pairedItem: { item: itemIndex } });
    return;
  }
  returnData.push({ json: { value: result }, pairedItem: { item: itemIndex } });
}

function depositExtractStatusPage(result: any): { deposits: any[]; nextCursor: string | undefined } {
  if (Array.isArray(result)) {
    return { deposits: result, nextCursor: undefined };
  }
  if (result && typeof result === 'object') {
    const deposits: any[] = Array.isArray(result.deposit) ? result.deposit : [];
    const rawCursor: any = result.next_cursor;
    const nextCursor =
      rawCursor !== undefined && rawCursor !== null && rawCursor !== false && rawCursor !== ''
        ? String(rawCursor)
        : undefined;
    return { deposits, nextCursor };
  }
  return { deposits: [], nextCursor: undefined };
}

async function depositKrakenRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
): Promise<any> {
  const apiKey: string | undefined = credentials.apiKey;
  const apiSecret: string | undefined =
    credentials.apiSecret ?? credentials.privateKey ?? credentials.secret;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken API key and API secret (private key) must be set in the credentials',
    );
  }

  const baseUrl = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = baseUrl + '/private/' + endpoint;
  const uriPath = new URL(url).pathname;

  const nonce = depositGenerateNonce();
  const form = new URLSearchParams();
  form.append('nonce', nonce);

  const finalParams: Record<string, any> = { ...params };
  if ((finalParams.otp === undefined || finalParams.otp === '') && credentials.otp) {
    finalParams.otp = credentials.otp;
  }
  for (const [key, value] of Object.entries(finalParams)) {
    if (value === undefined || value === null || value === '') continue;
    form.append(key, typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value));
  }

  // The body must be sent exactly as signed.
  const postData = form.toString();
  const sha256Digest = crypto.createHash('sha256').update(nonce + postData).digest();
  const signature = crypto
    .createHmac('sha512', Buffer.from(String(apiSecret), 'base64'))
    .update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]))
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

  let response: any;
  try {
    response = await this.helpers.httpRequest(options) as any;
  } catch (error: any) {
    throw new NodeApiError(this.getNode(), error as any);
  }

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeApiError(this.getNode(), { body: response } as any, {
        message: 'Kraken returned a non-JSON response',
      });
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const message = response.error.join('; ');
    let description: string | undefined;
    if (message.includes('EAPI:Invalid nonce')) {
      description =
        'Kraken requires a strictly increasing nonce per API key. Avoid running executions in parallel with the same API key, or use a separate API key per workflow.';
    } else if (message.includes('EAPI:Invalid signature')) {
      description = 'Check that the API secret in the credentials is the exact base64 private key from Kraken.';
    } else if (message.includes('EAPI:Invalid key')) {
      description = 'Check that the API key in the credentials is correct and active.';
    } else if (message.includes('EGeneral:Permission denied')) {
      description = 'The API key lacks the required permission (e.g. "Query Funds" / "Deposit Funds").';
    } else if (message.toLowerCase().includes('otp')) {
      description = 'This API key has two-factor authentication enabled. Provide the Two-Factor Password (OTP).';
    }
    throw new NodeApiError(this.getNode(), { ...(response as any), message } as any, { message, description });
  }

  return response ? response.result : undefined;
}

export async function executeDepositOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  for (let i = 0; i < items.length; i++) {
    try {
      switch (operation) {
        case 'getMethods': {
          const asset = String(this.getNodeParameter('asset', i, '') as string).trim();
          if (!asset) {
            throw new NodeOperationError(this.getNode(), 'The "Asset" parameter is required', { itemIndex: i });
          }
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const result = await depositKrakenRequest.call(this, credentials, 'DepositMethods', {
            asset,
            aclass: additionalFields.aclass,
            otp: additionalFields.otp,
          }) as any;
          depositPushResults(returnData, result, i);
          break;
        }

        case 'getAddresses': {
          const asset = String(this.getNodeParameter('asset', i, '') as string).trim();
          const method = String(this.getNodeParameter('method', i, '') as string).trim();
          if (!asset) {
            throw new NodeOperationError(this.getNode(), 'The "Asset" parameter is required', { itemIndex: i });
          }
          if (!method) {
            throw new NodeOperationError(this.getNode(), 'The "Method" parameter is required', { itemIndex: i });
          }
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = {
            asset,
            method,
            otp: additionalFields.otp,
          };
          if (additionalFields.new === true) {
            params.new = true;
          }
          if (additionalFields.amount !== undefined && additionalFields.amount !== '') {
            params.amount = String(additionalFields.amount);
          }
          const result = await depositKrakenRequest.call(this, credentials, 'DepositAddresses', params) as any;
          depositPushResults(returnData, result, i);
          break;
        }

        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const filters = this.getNodeParameter('filters', i, {}) as any;

          const start = depositToUnixTimestamp(filters.start);
          const end = depositToUnixTimestamp(filters.end);
          if (filters.start && start === undefined) {
            throw new NodeOperationError(this.getNode(), 'Invalid "Start" date: ' + filters.start, { itemIndex: i });
          }
          if (filters.end && end === undefined) {
            throw new NodeOperationError(this.getNode(), 'Invalid "End" date: ' + filters.end, { itemIndex: i });
          }

          const baseParams: Record<string, any> = {
            asset: filters.asset ? String(filters.asset).trim() : undefined,
            aclass: filters.aclass,
            method: filters.method ? String(filters.method).trim() : undefined,
            start,
            end,
            otp: filters.otp,
          };

          if (returnAll) {
            const allDeposits: any[] = [];
            const seenCursors = new Set<string>();
            let cursor = 'true';
            // Pages are requested sequentially so nonces remain strictly increasing.
            for (let page = 0; page < 1000; page++) {
              const result = await depositKrakenRequest.call(this, credentials, 'DepositStatus', {
                ...baseParams,
                cursor,
              }) as any;
              const { deposits, nextCursor } = depositExtractStatusPage(result);
              allDeposits.push(...deposits);
              if (!nextCursor || deposits.length === 0 || seenCursors.has(nextCursor)) {
                break;
              }
              seenCursors.add(nextCursor);
              cursor = nextCursor;
            }
            depositPushResults(returnData, allDeposits, i);
          } else {
            const limit = this.getNodeParameter('limit', i, 50) as number;
            const cursor = filters.cursor ? String(filters.cursor).trim() : 'true';
            const result = await depositKrakenRequest.call(this, credentials, 'DepositStatus', {
              ...baseParams,
              cursor,
              limit,
            }) as any;
            const { deposits, nextCursor } = depositExtractStatusPage(result);
            const sliced: any[] = deposits.slice(0, limit);
            if (nextCursor && sliced.length > 0) {
              const lastIndex = sliced.length - 1;
              const last = sliced[lastIndex];
              sliced[lastIndex] =
                last !== null && typeof last === 'object'
                  ? { ...last, nextCursor }
                  : { value: last, nextCursor };
            }
            depositPushResults(returnData, sliced, i);
          }
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }
    } catch (error: any) {
      if (this.continueOnFail()) {
        const json: any = { error: error.message };
        if (error.description) {
          json.description = error.description;
        }
        returnData.push({ json, pairedItem: { item: i } });
      } else {
        throw error;
      }
    }
  }

  return returnData;
}

let krakenWithdrawalLastNonce = 0;

function krakenWithdrawalNextNonce(): string {
  // Microsecond-resolution, strictly increasing nonce (safe integer range)
  let nonce = Date.now() * 1000;
  if (nonce <= krakenWithdrawalLastNonce) {
    nonce = krakenWithdrawalLastNonce + 1;
  }
  krakenWithdrawalLastNonce = nonce;
  return nonce.toString();
}

function krakenWithdrawalToUnix(value: any): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const ms = new Date(value as string).getTime();
  if (isNaN(ms)) return String(value);
  return Math.floor(ms / 1000).toString();
}

async function krakenWithdrawalPrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  otp: string,
  itemIndex: number,
): Promise<any> {
  const apiKey: string = credentials.apiKey;
  const apiSecret: string = credentials.apiSecret || credentials.privateKey || credentials.secret;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(this.getNode(), 'Kraken API key and API secret are required in the credentials', { itemIndex });
  }

  const baseUrl: string = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  let pathPrefix = '/0';
  try {
    pathPrefix = new URL(baseUrl).pathname.replace(/\/+$/, '');
  } catch (error: any) {
    pathPrefix = '/0';
  }
  const uriPath = pathPrefix + '/private/' + endpoint;

  const nonce = krakenWithdrawalNextNonce();
  const body: Record<string, string> = { nonce };
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    body[k] = typeof v === 'boolean' ? (v ? 'true' : 'false') : String(v);
  }
  const effectiveOtp = otp || credentials.otp;
  if (effectiveOtp) body.otp = String(effectiveOtp);

  // Body is serialized once and sent exactly as signed
  const postData = new URLSearchParams(body).toString();

  const sha256Digest = crypto.createHash('sha256').update(nonce + postData).digest();
  const hmac = crypto.createHmac('sha512', Buffer.from(apiSecret, 'base64'));
  hmac.update(Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]));
  const signature = hmac.digest('base64');

  const options: any = {
    method: 'POST',
    url: baseUrl + '/private/' + endpoint,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      'User-Agent': 'n8n-kraken-exchange-node',
    },
    body: postData,
  };

  let response = await this.helpers.httpRequest(options) as any;
  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (error: any) {
      throw new NodeOperationError(this.getNode(), 'Unable to parse Kraken API response: ' + response, { itemIndex });
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const message: string = response.error.join(', ');
    let description: string | undefined;
    if (message.includes('EAPI:Invalid nonce')) {
      description = 'Kraken rejected the nonce. Avoid running multiple executions in parallel with the same API key, or increase the nonce window for the key in your Kraken settings.';
    } else if (message.includes('EAPI:Invalid key') || message.includes('EAPI:Invalid signature')) {
      description = 'Check the API key and secret in your Kraken credentials.';
    } else if (message.includes('EGeneral:Permission denied')) {
      description = 'The API key lacks the required "Withdraw Funds" / "Query Funds" permissions.';
    }
    throw new NodeApiError(this.getNode(), response as any, { message, description, itemIndex } as any);
  }

  return response ? response.result : response;
}

export async function executeWithdrawalOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = await this.getCredentials('krakenexchangeApi') as any;

  const pushResult = (result: any, i: number): void => {
    if (Array.isArray(result)) {
      for (const entry of result) {
        returnData.push({
          json: (entry !== null && typeof entry === 'object') ? entry : { value: entry },
          pairedItem: { item: i },
        });
      }
    } else if (result !== null && typeof result === 'object') {
      returnData.push({ json: result, pairedItem: { item: i } });
    } else {
      returnData.push({ json: { result }, pairedItem: { item: i } });
    }
  };

  // Requests are executed sequentially to keep nonces strictly increasing
  for (let i = 0; i < items.length; i++) {
    try {
      const otp = this.getNodeParameter('otp', i, '') as string;
      let result: any;

      switch (operation) {
        case 'getMethods': {
          const asset = this.getNodeParameter('asset', i) as string;
          const additionalFields = this.getNodeParameter('additionalFields', i, {}) as any;
          const params: Record<string, any> = {
            asset,
            aclass: additionalFields.aclass,
            network: additionalFields.network,
          };
          result = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WithdrawMethods', params, otp, i) as any;
          break;
        }

        case 'getAddresses': {
          const filters = this.getNodeParameter('addressFilters', i, {}) as any;
          const params: Record<string, any> = {
            asset: filters.asset,
            aclass: filters.aclass,
            method: filters.method,
            key: filters.key,
            verified: filters.verified,
          };
          result = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WithdrawAddresses', params, otp, i) as any;
          break;
        }

        case 'getInfo': {
          const params: Record<string, any> = {
            asset: this.getNodeParameter('asset', i) as string,
            key: this.getNodeParameter('withdrawKey', i) as string,
            amount: this.getNodeParameter('amount', i) as string,
          };
          result = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WithdrawInfo', params, otp, i) as any;
          break;
        }

        case 'create': {
          const createFields = this.getNodeParameter('createFields', i, {}) as any;
          const params: Record<string, any> = {
            asset: this.getNodeParameter('asset', i) as string,
            key: this.getNodeParameter('withdrawKey', i) as string,
            amount: this.getNodeParameter('amount', i) as string,
            aclass: createFields.aclass,
            address: createFields.address,
            max_fee: createFields.max_fee,
          };
          result = await krakenWithdrawalPrivateRequest.call(this, credentials, 'Withdraw', params, otp, i) as any;
          break;
        }

        case 'getAll': {
          const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
          const limit = returnAll ? 0 : (this.getNodeParameter('limit', i, 50) as number);
          const filters = this.getNodeParameter('statusFilters', i, {}) as any;
          const baseParams: Record<string, any> = {
            asset: filters.asset,
            aclass: filters.aclass,
            method: filters.method,
            start: krakenWithdrawalToUnix(filters.start),
            end: krakenWithdrawalToUnix(filters.end),
          };

          const collected: any[] = [];
          let cursor: string = 'true';
          let pages = 0;
          while (true) {
            const params: Record<string, any> = { ...baseParams, cursor };
            if (!returnAll) params.limit = Math.min(limit - collected.length, 500);
            const page = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WithdrawStatus', params, otp, i) as any;

            let list: any[] = [];
            let nextCursor: any;
            if (Array.isArray(page)) {
              list = page;
            } else if (page && typeof page === 'object') {
              list = (page.withdrawals || page.withdrawal || page.items || []) as any[];
              nextCursor = page.next_cursor;
            }
            collected.push(...list);
            pages++;

            if (!returnAll && collected.length >= limit) break;
            if (!nextCursor || list.length === 0 || pages >= 1000) break;
            cursor = String(nextCursor);
          }
          result = returnAll ? collected : collected.slice(0, limit);
          break;
        }

        case 'delete': {
          const asset = this.getNodeParameter('asset', i) as string;
          const refid = this.getNodeParameter('refid', i) as string;
          const response = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WithdrawCancel', { asset, refid }, otp, i) as any;
          result = { success: response === true || response === 'true', refid, asset, result: response };
          break;
        }

        case 'transferToFutures': {
          const params: Record<string, any> = {
            asset: this.getNodeParameter('asset', i) as string,
            from: 'Spot Wallet',
            to: 'Futures Wallet',
            amount: this.getNodeParameter('amount', i) as string,
          };
          result = await krakenWithdrawalPrivateRequest.call(this, credentials, 'WalletTransfer', params, otp, i) as any;
          break;
        }

        default:
          throw new NodeOperationError(this.getNode(), 'Unknown operation: ' + operation, { itemIndex: i });
      }

      pushResult(result, i);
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

let earnLastNonce = 0;

function earnGenerateNonce(): string {
  // Microsecond-resolution nonce, guaranteed strictly increasing within this process
  let nonce = Date.now() * 1000;
  if (nonce <= earnLastNonce) {
    nonce = earnLastNonce + 1;
  }
  earnLastNonce = nonce;
  return nonce.toString();
}

function earnBuildPostData(nonce: string, params: Record<string, any>): string {
  const search = new URLSearchParams();
  search.append('nonce', nonce);
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const entry of value) {
        if (entry === undefined || entry === null || entry === '') continue;
        search.append(key + '[]', String(entry));
      }
    } else if (typeof value === 'boolean') {
      search.append(key, value ? 'true' : 'false');
    } else {
      search.append(key, String(value));
    }
  }
  return search.toString();
}

function earnSignRequest(uriPath: string, nonce: string, postData: string, secret: string): string {
  const sha256Digest = crypto
    .createHash('sha256')
    .update(nonce + postData)
    .digest();
  const message = Buffer.concat([Buffer.from(uriPath, 'utf8'), sha256Digest]);
  const key = Buffer.from(secret, 'base64');
  return crypto.createHmac('sha512', key).update(message).digest('base64');
}

async function earnKrakenPrivateRequest(
  this: IExecuteFunctions,
  credentials: any,
  endpoint: string,
  params: Record<string, any>,
  itemIndex: number,
): Promise<any> {
  const apiKey: string = credentials.apiKey;
  const apiSecret: string = credentials.apiSecret || credentials.privateKey || credentials.secretKey;
  if (!apiKey || !apiSecret) {
    throw new NodeOperationError(
      this.getNode(),
      'Kraken credentials must include both an API key and a private key (API secret)',
      { itemIndex },
    );
  }

  const baseUrl: string = String(credentials.baseUrl || 'https://api.kraken.com/0').replace(/\/+$/, '');
  const url = baseUrl + '/private/Earn/' + endpoint;
  const uriPath = new URL(url).pathname;

  const otpParam = this.getNodeParameter('earnOtp', itemIndex, '') as string;
  const otp = otpParam || credentials.otp || '';
  const fullParams: Record<string, any> = { ...params };
  if (otp) {
    fullParams.otp = otp;
  }

  const nonce = earnGenerateNonce();
  const postData = earnBuildPostData(nonce, fullParams);
  const signature = earnSignRequest(uriPath, nonce, postData, apiSecret);

  const options: any = {
    method: 'POST',
    url,
    headers: {
      'API-Key': apiKey,
      'API-Sign': signature,
      'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
      Accept: 'application/json',
    },
    // Body is sent as the exact pre-signed string — no re-serialization
    body: postData,
  };

  let response = (await this.helpers.httpRequest(options)) as any;

  if (typeof response === 'string') {
    try {
      response = JSON.parse(response) as any;
    } catch (parseError: any) {
      throw new NodeOperationError(
        this.getNode(),
        'Unable to parse Kraken API response: ' + parseError.message,
        { itemIndex },
      );
    }
  }

  if (response && Array.isArray(response.error) && response.error.length > 0) {
    const message = 'Kraken API error: ' + response.error.join(', ');
    throw new NodeApiError(this.getNode(), response as any, { message, itemIndex } as any);
  }

  return response ? response.result : undefined;
}

export async function executeEarnOperations(
  this: IExecuteFunctions,
  items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
  const returnData: INodeExecutionData[] = [];
  const operation = this.getNodeParameter('operation', 0) as string;
  const credentials = (await this.getCredentials('krakenexchangeApi')) as any;

  // Calls are executed sequentially to keep nonces strictly increasing per API key
  for (let i = 0; i < items.length; i++) {
    try {
      let results: any[] = [];

      switch (operation) {
        case 'getAllStrategies': {
          const returnAll = this.getNodeParameter('earnReturnAll', i, false) as boolean;
          const limit = returnAll ? 0 : (this.getNodeParameter('earnLimit', i, 50) as number);
          const filters = this.getNodeParameter('earnStrategyFilters', i, {}) as any;

          const baseParams: Record<string, any> = {};
          if (filters.asset) baseParams.asset = filters.asset;
          if (Array.isArray(filters.lock_type) && filters.lock_type.length > 0) {
            baseParams.lock_type = filters.lock_type;
          }
          if (filters.ascending !== undefined) baseParams.ascending = filters.ascending;

          let cursor: string | undefined = !returnAll && filters.cursor ? String(filters.cursor) : undefined;
          const seenCursors = new Set<string>();
          const collected: any[] = [];

          do {
            const params: Record<string, any> = { ...baseParams };
            if (cursor) params.cursor = cursor;
            if (!returnAll) {
              params.limit = Math.max(1, limit - collected.length);
            }

            const result = (await earnKrakenPrivateRequest.call(this, credentials, 'Strategies', params, i)) as any;
            const pageItems: any[] = result && Array.isArray(result.items) ? result.items : [];
            collected.push(...pageItems);

            const nextCursor = result && result.next_cursor ? String(result.next_cursor) : undefined;
            if (!nextCursor || pageItems.length === 0 || seenCursors.has(nextCursor)) {
              cursor = undefined;
            } else {
              seenCursors.add(nextCursor);
              cursor = nextCursor;
            }
          } while (cursor && (returnAll || collected.length < limit));

          results = returnAll ? collected : collected.slice(0, limit);
          break;
        }

        case 'getAllAllocations': {
          const filters = this.getNodeParameter('earnAllocationFilters', i, {}) as any;
          const outputMode = this.getNodeParameter('earnAllocationsOutput', i, 'summary') as string;

          const params: Record<string, any> = {};
          if (filters.ascending !== undefined) params.ascending = filters.ascending;
          if (filters.converted_asset) params.converted_asset = filters.converted_asset;
          if (filters.hide_zero_allocations !== undefined) {
            params.hide_zero_allocations = filters.hide_zero_allocations;
          }

          const result = (await earnKrakenPrivateRequest.call(this, credentials, 'Allocations', params, i)) as any;

          if (outputMode === 'split') {
            const allocationItems: any[] = result && Array.isArray(result.items) ? result.items : [];
            results = allocationItems.map((allocation: any) => ({
              ...allocation,
              converted_asset: result.converted_asset,
            }));
          } else {
            results = [result || {}];
          }
          break;
        }

        case 'create':
        case 'delete': {
          const strategyId = (this.getNodeParameter('earnStrategyId', i) as string).trim();
          const amount = String(this.getNodeParameter('earnAmount', i)).trim();
          if (!strategyId) {
            throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          }
          if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
            throw new NodeOperationError(this.getNode(), 'Amount must be a positive number', { itemIndex: i });
          }

          const endpoint = operation === 'create' ? 'Allocate' : 'Deallocate';
          const result = (await earnKrakenPrivateRequest.call(
            this,
            credentials,
            endpoint,
            { strategy_id: strategyId, amount },
            i,
          )) as any;

          if (result !== null && typeof result === 'object') {
            results = [{ strategy_id: strategyId, amount, ...result }];
          } else {
            results = [
              {
                success: result === true,
                strategy_id: strategyId,
                amount,
                action: operation === 'create' ? 'allocate' : 'deallocate',
                note: 'Request is processed asynchronously. Use the status operation to check progress.',
              },
            ];
          }
          break;
        }

        case 'getAllocateStatus':
        case 'getDeallocateStatus': {
          const strategyId = (this.getNodeParameter('earnStrategyId', i) as string).trim();
          if (!strategyId) {
            throw new NodeOperationError(this.getNode(), 'Strategy ID is required', { itemIndex: i });
          }
          const endpoint = operation === 'getAllocateStatus' ? 'AllocateStatus' : 'DeallocateStatus';
          const result = (await earnKrakenPrivateRequest.call(
            this,
            credentials,
            endpoint,
            { strategy_id: strategyId },
            i,
          )) as any;

          results = [
            result !== null && typeof result === 'object'
              ? { strategy_id: strategyId, ...result }
              : { strategy_id: strategyId, result },
          ];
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
