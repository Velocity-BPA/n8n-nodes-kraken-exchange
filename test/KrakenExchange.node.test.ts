/**
 * Copyright (c) 2026 Velocity BPA
 * Licensed under the Business Source License 1.1
 */

import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { KrakenExchange, executeAccountOperations, executeDepositOperations, executeEarnOperations, executeLedgerOperations, executeMarketOperations, executeOrderOperations, executeTradeOperations, executeWithdrawalOperations } from '../nodes/KrakenExchange/KrakenExchange.node';

// Mock n8n-workflow
jest.mock('n8n-workflow', () => ({
  ...jest.requireActual('n8n-workflow'),
  NodeApiError: class NodeApiError extends Error {
    constructor(node: any, error: any) { super(error.message || 'API Error'); }
  },
  NodeOperationError: class NodeOperationError extends Error {
    constructor(node: any, message: string) { super(message); }
  },
}));

describe('KrakenExchange Node', () => {
  let node: KrakenExchange;

  beforeAll(() => {
    node = new KrakenExchange();
  });

  describe('Node Definition', () => {
    it('should have correct basic properties', () => {
      expect(node.description.displayName).toBe('Kraken Exchange');
      expect(node.description.name).toBe('krakenexchange');
      expect(node.description.version).toBe(1);
      expect(node.description.inputs).toContain('main');
      expect(node.description.outputs).toContain('main');
    });

    it('should define 8 resources', () => {
      const resourceProp = node.description.properties.find(
        (p: any) => p.name === 'resource'
      );
      expect(resourceProp).toBeDefined();
      expect(resourceProp!.type).toBe('options');
      expect(resourceProp!.options).toHaveLength(8);
    });

    it('should have operation dropdowns for each resource', () => {
      const operations = node.description.properties.filter(
        (p: any) => p.name === 'operation'
      );
      expect(operations.length).toBe(8);
    });

    it('should require credentials', () => {
      expect(node.description.credentials).toBeDefined();
      expect(node.description.credentials!.length).toBeGreaterThan(0);
      expect(node.description.credentials![0].required).toBe(true);
    });

    it('should have parameters with proper displayOptions', () => {
      const params = node.description.properties.filter(
        (p: any) => p.displayOptions?.show?.resource
      );
      for (const param of params) {
        expect(param.displayOptions!.show!.resource).toBeDefined();
        expect(Array.isArray(param.displayOptions!.show!.resource)).toBe(true);
      }
    });
  });

  // Resource-specific tests
describe('Market Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (params[name] !== undefined ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1, parameters: {} }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getServerTime', () => {
    it('should return server time', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { unixtime: 1688669448, rfc1123: 'Thu, 06 Jul 23 18:50:48 +0000' },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.unixtime).toBe(1688669448);
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('GET');
      expect(call.url).toBe('https://api.example.com/0/public/Time');
    });

    it('should fall back to default base URL when no credentials are configured', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.getCredentials.mockRejectedValue(new Error('No credentials'));
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { unixtime: 1 } });
      await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toBe('https://api.kraken.com/0/public/Time');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EService:Unavailable'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getSystemStatus', () => {
    it('should return system status', async () => {
      setParams({ operation: 'getSystemStatus' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { status: 'online', timestamp: '2023-07-06T18:52:00Z' },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.status).toBe('online');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toContain('/public/SystemStatus');
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'getSystemStatus' });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network error'));
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toBe('Network error');
    });
  });

  describe('getAssets', () => {
    it('should flatten assets into items', async () => {
      setParams({ operation: 'getAssets', additionalFields: { asset: 'XBT,ETH', aclass: 'currency' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBT: { aclass: 'currency', altname: 'XBT', decimals: 10, display_decimals: 5, status: 'enabled' },
          XETH: { aclass: 'currency', altname: 'ETH', decimals: 10, display_decimals: 5, status: 'enabled' },
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json.asset).toBe('XXBT');
      expect(result[0].json.altname).toBe('XBT');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.qs).toEqual({ asset: 'XBT,ETH', aclass: 'currency' });
    });

    it('should throw on unknown asset error', async () => {
      setParams({ operation: 'getAssets', additionalFields: { asset: 'FOO' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAssetPairs', () => {
    it('should flatten asset pairs into items', async () => {
      setParams({ operation: 'getAssetPairs', additionalFields: { pair: 'XBTUSD', info: 'fees' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { XXBTZUSD: { fees: [[0, 0.26]], fee_volume_currency: 'ZUSD' } },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.pair).toBe('XXBTZUSD');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', info: 'fees' });
    });

    it('should return error item on API error with continueOnFail', async () => {
      setParams({ operation: 'getAssetPairs', additionalFields: { pair: 'BAD' } });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('getTicker', () => {
    const tickerResponse = {
      error: [],
      result: {
        XXBTZUSD: {
          a: ['30300.10000', '1', '1.000'],
          b: ['30300.00000', '1', '1.000'],
          c: ['30303.20000', '0.00067643'],
          v: ['4083.67001100', '4412.73601799'],
          p: ['30706.77771', '30689.13205'],
          t: [34619, 38907],
          l: ['29868.30000', '29868.30000'],
          h: ['31631.00000', '31631.00000'],
          o: '30502.80000',
        },
      },
    };

    it('should return simplified ticker', async () => {
      setParams({ operation: 'getTicker', simplify: true, additionalFields: { pair: 'XBTUSD' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tickerResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.pair).toBe('XXBTZUSD');
      expect(result[0].json.askPrice).toBe('30300.10000');
      expect(result[0].json.bidPrice).toBe('30300.00000');
      expect(result[0].json.lastTradePrice).toBe('30303.20000');
      expect(result[0].json.open).toBe('30502.80000');
    });

    it('should return raw ticker when simplify is false', async () => {
      setParams({ operation: 'getTicker', simplify: false, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tickerResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.a).toEqual(['30300.10000', '1', '1.000']);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({});
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getTicker', simplify: true, additionalFields: { pair: 'BAD' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getOHLC', () => {
    const ohlcResponse = {
      error: [],
      result: {
        XXBTZUSD: [
          [1688671200, '30306.1', '30306.2', '30305.7', '30305.7', '30306.1', '3.39243896', 23],
          [1688671260, '30304.5', '30304.5', '30300.0', '30300.0', '30300.7', '4.42996871', 18],
        ],
        last: 1688672160,
      },
    };

    it('should split candles into items', async () => {
      setParams({ operation: 'getOHLC', pair: 'XBTUSD', interval: '1', splitIntoItems: true, additionalFields: { since: '1688671200' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(ohlcResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json.open).toBe('30306.1');
      expect(result[0].json.close).toBe('30305.7');
      expect(result[0].json.last).toBe(1688672160);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', interval: 1, since: '1688671200' });
    });

    it('should return a single item when not splitting', async () => {
      setParams({ operation: 'getOHLC', pair: 'XBTUSD', interval: '60', splitIntoItems: false, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(ohlcResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect((result[0].json.candles as any[]).length).toBe(2);
    });

    it('should throw when pair is missing', async () => {
      setParams({ operation: 'getOHLC', pair: '', interval: '60', splitIntoItems: true, additionalFields: {} });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getOHLC', pair: 'XBTUSD', interval: '60', splitIntoItems: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getOrderBook', () => {
    it('should return the order book', async () => {
      setParams({ operation: 'getOrderBook', pair: 'XBTUSD', count: 2, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: {
            asks: [['30384.10000', '2.059', 1688671659], ['30387.90000', '1.500', 1688671380]],
            bids: [['30297.00000', '1.115', 1688671636], ['30296.70000', '2.002', 1688671674]],
          },
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.bestAsk).toBe('30384.10000');
      expect(result[0].json.bestBid).toBe('30297.00000');
      expect((result[0].json.asks as any[])[0].volume).toBe('2.059');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toContain('/public/Depth');
    });

    it('should throw when count is out of range', async () => {
      setParams({ operation: 'getOrderBook', pair: 'XBTUSD', count: 1000, additionalFields: {} });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getOrderBook', pair: 'BAD', count: 10, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getRecentTrades', () => {
    const tradesResponse = {
      error: [],
      result: {
        XXBTZUSD: [
          ['30243.40000', '0.34507674', 1688669597.8277369, 'b', 'm', '', 61044952],
          ['30243.30000', '0.00376960', 1688669598.2804112, 's', 'l', '', 61044953],
        ],
        last: '1688671969993150842',
      },
    };

    it('should split trades into items with readable side and type', async () => {
      setParams({ operation: 'getRecentTrades', pair: 'XBTUSD', splitIntoItems: true, additionalFields: { count: 2 } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tradesResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json.side).toBe('buy');
      expect(result[0].json.orderType).toBe('market');
      expect(result[1].json.side).toBe('sell');
      expect(result[1].json.orderType).toBe('limit');
      expect(result[0].json.tradeId).toBe(61044952);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', count: 2 });
    });

    it('should return a single item when not splitting', async () => {
      setParams({ operation: 'getRecentTrades', pair: 'XBTUSD', splitIntoItems: false, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tradesResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.last).toBe('1688671969993150842');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getRecentTrades', pair: 'BAD', splitIntoItems: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getRecentSpreads', () => {
    it('should split spreads into items', async () => {
      setParams({ operation: 'getRecentSpreads', pair: 'XBTUSD', splitIntoItems: true, additionalFields: { since: '1688671800' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: [
            [1688671834, '30292.10000', '30297.50000'],
            [1688671834, '30292.10000', '30296.70000'],
          ],
          last: 1688672106,
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json.bid).toBe('30292.10000');
      expect(result[0].json.ask).toBe('30297.50000');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toContain('/public/Spread');
    });

    it('should return error item on API error with continueOnFail', async () => {
      setParams({ operation: 'getRecentSpreads', pair: 'BAD', splitIntoItems: true, additionalFields: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('unknown operation', () => {
    it('should throw for an unknown operation', async () => {
      setParams({ operation: 'doesNotExist' });
      await expect(executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });
});

describe('Order Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (params[name] !== undefined ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1, parameters: {} }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  const cases: Array<{ operation: string; endpoint: string; params: Record<string, any>; result: any; check: (out: any[]) => void }> = [
    {
      operation: 'create',
      endpoint: 'AddOrder',
      params: { pair: 'XBTUSD', type: 'buy', ordertype: 'limit', volume: '0.01', price: '30000', validate: false, additionalFields: { oflags: ['post'], userref: 7 } },
      result: { descr: { order: 'buy 0.01 XBTUSD @ limit 30000' }, txid: ['OABC12-DEF34-GHI567'] },
      check: (out: any[]) => expect(out[0].json.txid).toEqual(['OABC12-DEF34-GHI567']),
    },
    {
      operation: 'createBatch',
      endpoint: 'AddOrderBatch',
      params: {
        pair: 'XBTUSD',
        validate: false,
        orders: { order: [
          { type: 'buy', ordertype: 'limit', volume: '1', price: '100' },
          { type: 'sell', ordertype: 'limit', volume: '1', price: '200' },
        ] },
        batchAdditionalFields: {},
      },
      result: { orders: [{ txid: 'OA' }, { txid: 'OB' }] },
      check: (out: any[]) => { expect(out).toHaveLength(2); expect(out[1].json.txid).toBe('OB'); },
    },
    {
      operation: 'get',
      endpoint: 'QueryOrders',
      params: { txid: 'OA, OB', queryOptions: { trades: true } },
      result: { OA: { status: 'open', vol: '1.0' }, OB: { status: 'closed', vol: '2.0' } },
      check: (out: any[]) => { expect(out).toHaveLength(2); expect(out[0].json.txid).toBe('OA'); expect(out[0].json.status).toBe('open'); },
    },
    {
      operation: 'getAllOpen',
      endpoint: 'OpenOrders',
      params: { openOptions: {} },
      result: { open: { OA: { status: 'open' } } },
      check: (out: any[]) => expect(out[0].json.txid).toBe('OA'),
    },
    {
      operation: 'getAllClosed',
      endpoint: 'ClosedOrders',
      params: { returnAll: false, limit: 50, closedOptions: {} },
      result: { closed: { OC: { status: 'closed' } }, count: 1 },
      check: (out: any[]) => { expect(out).toHaveLength(1); expect(out[0].json.txid).toBe('OC'); },
    },
    {
      operation: 'update',
      endpoint: 'AmendOrder',
      params: { amendIdType: 'txid', amendOrderId: 'OA', amendFields: { order_qty: '2' } },
      result: { amend_id: 'TAMEND-1' },
      check: (out: any[]) => expect(out[0].json.amend_id).toBe('TAMEND-1'),
    },
    {
      operation: 'edit',
      endpoint: 'EditOrder',
      params: { editTxid: 'OLD', pair: 'XBTUSD', validate: false, editFields: { price: '101' } },
      result: { txid: 'NEW', originaltxid: 'OLD', status: 'ok' },
      check: (out: any[]) => expect(out[0].json.txid).toBe('NEW'),
    },
    {
      operation: 'getAmendHistory',
      endpoint: 'OrderAmends',
      params: { order_id: 'OA' },
      result: { count: 1, amends: [{ amend_id: 'X1', amend_type: 'original' }] },
      check: (out: any[]) => { expect(out[0].json.amend_id).toBe('X1'); expect(out[0].json.order_id).toBe('OA'); },
    },
    {
      operation: 'delete',
      endpoint: 'CancelOrder',
      params: { cancelBy: 'txid', cancelId: 'OA' },
      result: { count: 1 },
      check: (out: any[]) => expect(out[0].json.count).toBe(1),
    },
    {
      operation: 'deleteBatch',
      endpoint: 'CancelOrderBatch',
      params: { batchOrderIds: 'OA,OB', batchClOrdIds: '' },
      result: { count: 2 },
      check: (out: any[]) => expect(out[0].json.count).toBe(2),
    },
    {
      operation: 'deleteAll',
      endpoint: 'CancelAll',
      params: {},
      result: { count: 3 },
      check: (out: any[]) => expect(out[0].json.count).toBe(3),
    },
    {
      operation: 'setDeadMansSwitch',
      endpoint: 'CancelAllOrdersAfter',
      params: { timeout: 60 },
      result: { currentTime: '2024-01-01T00:00:00Z', triggerTime: '2024-01-01T00:01:00Z' },
      check: (out: any[]) => { expect(out[0].json.triggerTime).toBe('2024-01-01T00:01:00Z'); expect(out[0].json.enabled).toBe(true); },
    },
  ];

  describe.each(cases)('$operation', (tc: any) => {
    it('should call the correct endpoint and return results', async () => {
      setParams({ operation: tc.operation, ...tc.params });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: tc.result });

      const out = await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalled();
      const req = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(req.method).toBe('POST');
      expect(req.url).toBe('https://api.example.com/private/' + tc.endpoint);
      expect(req.headers['API-Key']).toBe('test-key');
      expect(typeof req.headers['API-Sign']).toBe('string');
      expect(req.body).toContain('nonce');
      tc.check(out);
      expect(out[0].pairedItem).toEqual({ item: 0 });
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: tc.operation, ...tc.params });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'], result: {} });

      await expect(executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: tc.operation, ...tc.params });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Unknown order'], result: {} });

      const out = await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(out).toHaveLength(1);
      expect(out[0].json.error).toBeDefined();
    });
  });

  it('should form-encode AddOrder body with validate flag', async () => {
    setParams({ operation: 'create', pair: 'XBTUSD', type: 'sell', ordertype: 'stop-loss-limit', volume: '1', price: '100', price2: '99', validate: true, additionalFields: {} });
    mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { descr: { order: 'x' } } });

    const out = await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }]);
    const req = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
    expect(req.headers['Content-Type']).toContain('application/x-www-form-urlencoded');
    expect(req.body).toContain('validate=true');
    expect(req.body).toContain('price2=99');
    expect(out[0].json.validated).toBe(true);
  });

  it('should reject batch with fewer than 2 orders', async () => {
    setParams({ operation: 'createBatch', pair: 'XBTUSD', validate: false, orders: { order: [{ type: 'buy', ordertype: 'limit', volume: '1', price: '1' }] }, batchAdditionalFields: {} });
    await expect(executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow('between 2 and 15');
    expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
  });

  it('should paginate closed orders when returnAll is true', async () => {
    setParams({ operation: 'getAllClosed', returnAll: true, closedOptions: {} });
    mockExecuteFunctions.helpers.httpRequest
      .mockResolvedValueOnce({ error: [], result: { closed: { O1: { status: 'closed' }, O2: { status: 'closed' } }, count: 3 } })
      .mockResolvedValueOnce({ error: [], result: { closed: { O3: { status: 'closed' } }, count: 3 } });

    const out = await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }]);
    expect(out).toHaveLength(3);
    expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
    expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('ofs=2');
  });

  it('should use strictly increasing nonces across calls', async () => {
    setParams({ operation: 'deleteAll' });
    mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 0 } });

    await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }]);
    const n1 = Number(/nonce=(\d+)/.exec(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body)![1]);
    const n2 = Number(/nonce=(\d+)/.exec(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body)![1]);
    expect(n2).toBeGreaterThan(n1);
  });

  it('should throw NodeApiError when HTTP request fails', async () => {
    setParams({ operation: 'deleteAll' });
    mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network down'));
    await expect(executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
  });

  it('should throw on unknown operation', async () => {
    setParams({ operation: 'unknownOp' });
    await expect(executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow('Unknown operation');
  });
});

// Assumes executeTradeOperations, NodeApiError and NodeOperationError are in scope (imported by the test harness).

describe('Trade Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, defaultValue?: any) =>
        params[name] !== undefined ? params[name] : defaultValue,
    );
  };

  const getSentBody = (callIndex: number): URLSearchParams => {
    const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[callIndex][0];
    return new URLSearchParams(options.body);
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: 'c2VjcmV0',
        baseUrl: 'https://api.example.com/0',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1 }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getAll', () => {
    it('should list trades, sign the request and flatten results', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, filters: { type: 'no position' }, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          trades: {
            'TCWJEG-FL4SZ-3FKGH6': { ordertxid: 'OQCLML-BW3P3-BUCMWZ', pair: 'XXBTZUSD', price: '30010.0', vol: '0.02' },
            'TZX2WP-XSEOP-FP7WYR': { ordertxid: 'OAAAAA-BBBBB-CCCCCC', pair: 'XETHZUSD', price: '2000.0', vol: '1.0' },
          },
          count: 2,
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[0].json.txid).toBe('TCWJEG-FL4SZ-3FKGH6');
      expect(result[0].json.price).toBe('30010.0');
      expect(result[0].pairedItem).toEqual({ item: 0 });

      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.method).toBe('POST');
      expect(options.url).toBe('https://api.example.com/0/private/TradesHistory');
      expect(options.headers['API-Key']).toBe('test-key');
      expect(typeof options.headers['API-Sign']).toBe('string');
      expect(options.headers['Content-Type']).toContain('application/x-www-form-urlencoded');

      const body = getSentBody(0);
      expect(body.get('nonce')).toBeTruthy();
      expect(body.get('type')).toBe('no position');
      expect(body.get('ofs')).toBe('0');
    });

    it('should paginate with ofs when returnAll is true', async () => {
      setParams({ operation: 'getAll', returnAll: true, filters: {}, options: {} });
      const page1: Record<string, any> = {};
      for (let n = 0; n < 50; n++) page1['T' + n] = { price: String(n) };
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { trades: page1, count: 51 } })
        .mockResolvedValueOnce({ error: [], result: { trades: { T50: { price: '50' } }, count: 51 } });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(51);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(getSentBody(1).get('ofs')).toBe('50');
      expect(Number(getSentBody(1).get('nonce'))).toBeGreaterThan(Number(getSentBody(0).get('nonce')));
    });

    it('should convert ISO start dates to unix seconds', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 5, filters: { start: '2024-01-01T00:00:00Z' }, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { trades: {}, count: 0 } });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(getSentBody(0).get('start')).toBe('1704067200');
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 5, filters: {}, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'], result: {} });

      await expect(executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should retry once on invalid nonce', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 5, filters: {}, options: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: ['EAPI:Invalid nonce'] })
        .mockResolvedValueOnce({ error: [], result: { trades: { T1: { price: '1' } }, count: 1 } });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
    });
  });

  describe('get', () => {
    it('should query specific trades', async () => {
      setParams({ operation: 'get', txids: 'TCWJEG-FL4SZ-3FKGH6, TZX2WP-XSEOP-FP7WYR', options: { trades: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          'TCWJEG-FL4SZ-3FKGH6': { pair: 'XXBTZUSD', price: '30010.0' },
          'TZX2WP-XSEOP-FP7WYR': { pair: 'XETHZUSD', price: '2000.0' },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.txid).toBe('TZX2WP-XSEOP-FP7WYR');
      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.url).toBe('https://api.example.com/0/private/QueryTrades');
      expect(getSentBody(0).get('txid')).toBe('TCWJEG-FL4SZ-3FKGH6,TZX2WP-XSEOP-FP7WYR');
      expect(getSentBody(0).get('trades')).toBe('true');
    });

    it('should batch more than 20 IDs into multiple requests', async () => {
      const ids = Array.from({ length: 25 }, (_: unknown, n: number) => 'ID' + n).join(',');
      setParams({ operation: 'get', txids: ids, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: {} });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(getSentBody(0).get('txid')!.split(',')).toHaveLength(20);
      expect(getSentBody(1).get('txid')!.split(',')).toHaveLength(5);
    });

    it('should throw when no IDs are provided', async () => {
      setParams({ operation: 'get', txids: ' , ', options: {} });

      await expect(executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'At least one transaction ID is required',
      );
    });

    it('should return error item when continueOnFail is enabled', async () => {
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      setParams({ operation: 'get', txids: 'BADID', options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Invalid order'] });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toBeDefined();
      expect(result[0].pairedItem).toEqual({ item: 0 });
    });
  });

  describe('getOpenPositions', () => {
    it('should list open positions keyed by txid', async () => {
      setParams({ operation: 'getOpenPositions', options: { docalcs: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          'TF5GVO-T7ZZ2-6NBKBI': { ordertxid: 'OLWNFG-LLH4R-D6SFFP', pair: 'XXBTZUSD', type: 'buy', vol: '0.1', net: '+1.0' },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.txid).toBe('TF5GVO-T7ZZ2-6NBKBI');
      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.url).toBe('https://api.example.com/0/private/OpenPositions');
      expect(getSentBody(0).get('docalcs')).toBe('true');
    });

    it('should handle consolidated (array) results', async () => {
      setParams({ operation: 'getOpenPositions', options: { consolidateByMarket: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ pair: 'XXBTZUSD', positions: '2', vol: '0.2' }],
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.pair).toBe('XXBTZUSD');
      expect(getSentBody(0).get('consolidation')).toBe('market');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getOpenPositions', options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });

      await expect(executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should throw on HTTP failure', async () => {
      setParams({ operation: 'getOpenPositions', options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network error'));

      await expect(executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  it('should throw on unknown operation', async () => {
    setParams({ operation: 'doesNotExist' });

    await expect(executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
      'Unknown operation: doesNotExist',
    );
  });
});

describe('Account Resource', () => {
  let mockExecuteFunctions: any;
  const testSecret = Buffer.from('super-secret-kraken-key').toString('base64');

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) =>
        Object.prototype.hasOwnProperty.call(params, name) ? params[name] : fallback,
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: testSecret,
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1, parameters: {} }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: {
        httpRequest: jest.fn(),
        requestWithAuthentication: jest.fn(),
        prepareBinaryData: jest.fn().mockImplementation(async (buffer: Buffer, fileName: string, mimeType: string) => ({
          data: buffer.toString('base64'),
          fileName,
          mimeType,
        })),
      },
    };
  });

  const krakenError = { error: ['EGeneral:Invalid arguments'] };

  describe('getBalance', () => {
    it('returns one item per asset when split', async () => {
      setParams({ operation: 'getBalance', splitIntoItems: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { XXBT: '1.5', ZUSD: '100.00' } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json).toEqual({ asset: 'XXBT', balance: '1.5' });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/0/private/Balance');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.headers['API-Sign']).toBe('string');
      expect(call.body).toMatch(/^nonce=\d+$/);
    });

    it('throws on Kraken error array', async () => {
      setParams({ operation: 'getBalance', splitIntoItems: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getExtendedBalance', () => {
    it('flattens extended balances', async () => {
      setParams({ operation: 'getExtendedBalance', splitIntoItems: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { XXBT: { balance: '1.0', hold_trade: '0.1' } },
      });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ asset: 'XXBT', balance: '1.0', hold_trade: '0.1' });
    });

    it('throws on error', async () => {
      setParams({ operation: 'getExtendedBalance' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getTradeBalance', () => {
    it('sends asset and returns summary', async () => {
      setParams({ operation: 'getTradeBalance', tradeBalanceAsset: 'ZEUR' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { eb: '1000.0', tb: '900.0' } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ asset: 'ZEUR', eb: '1000.0', tb: '900.0' });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('asset=ZEUR');
    });

    it('throws on error', async () => {
      setParams({ operation: 'getTradeBalance', tradeBalanceAsset: 'ZEUR' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getTradeVolume', () => {
    it('sends pairs and returns volume', async () => {
      setParams({ operation: 'getTradeVolume', tradeVolumePairs: 'XXBTZUSD, XETHZUSD' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { currency: 'ZUSD', volume: '5000.00' } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.volume).toBe('5000.00');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('pair=XXBTZUSD%2CXETHZUSD');
    });

    it('throws on error', async () => {
      setParams({ operation: 'getTradeVolume', tradeVolumePairs: '' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('createSubaccount', () => {
    it('creates a subaccount', async () => {
      setParams({ operation: 'createSubaccount', subaccountUsername: 'sub1', subaccountEmail: 'sub1@example.com' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ username: 'sub1', email: 'sub1@example.com', success: true });
    });

    it('throws on error', async () => {
      setParams({ operation: 'createSubaccount', subaccountUsername: 'sub1', subaccountEmail: 'sub1@example.com' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('transferBetweenAccounts', () => {
    it('transfers funds', async () => {
      setParams({
        operation: 'transferBetweenAccounts',
        transferAsset: 'XBT',
        transferAmount: '0.5',
        transferFrom: 'AA00',
        transferTo: 'BB00',
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { transfer_id: 'T1', status: 'complete' } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ transfer_id: 'T1', status: 'complete' });
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body;
      expect(body).toContain('amount=0.5');
      expect(body).toContain('from=AA00');
    });

    it('throws on error', async () => {
      setParams({
        operation: 'transferBetweenAccounts',
        transferAsset: 'XBT',
        transferAmount: '0.5',
        transferFrom: 'AA00',
        transferTo: 'BB00',
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EFunding:Insufficient funds'] });
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getWebSocketToken', () => {
    it('returns token', async () => {
      setParams({ operation: 'getWebSocketToken' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { token: 'abc', expires: 900 } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ token: 'abc', expires: 900 });
    });

    it('throws on error', async () => {
      setParams({ operation: 'getWebSocketToken' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('createExport', () => {
    it('requests an export with converted timestamps', async () => {
      setParams({
        operation: 'createExport',
        exportReport: 'trades',
        exportFormat: 'CSV',
        exportDescription: 'test export',
        exportAdditionalFields: { fields: 'all', starttm: '2024-01-01T00:00:00Z' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { id: 'EXP1' } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ id: 'EXP1' });
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body;
      expect(body).toContain('report=trades');
      expect(body).toContain('starttm=1704067200');
    });

    it('throws on error', async () => {
      setParams({ operation: 'createExport', exportReport: 'trades', exportDescription: 'x' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAllExports', () => {
    it('returns one item per export', async () => {
      setParams({ operation: 'getAllExports', exportReport: 'ledgers' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ id: 'A', status: 'Processed' }, { id: 'B', status: 'Queued' }],
      });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[1].json.status).toBe('Queued');
    });

    it('throws on error', async () => {
      setParams({ operation: 'getAllExports', exportReport: 'ledgers' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getExport', () => {
    it('returns binary ZIP data', async () => {
      setParams({ operation: 'getExport', exportId: 'EXP1', binaryPropertyName: 'data', exportFileName: '' });
      const zip = Buffer.from('PK\u0003\u0004fakezipcontent', 'binary');
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(zip);
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].binary).toBeDefined();
      expect(result[0].binary!.data.fileName).toBe('kraken-export-EXP1.zip');
      expect(result[0].json.mimeType).toBe('application/zip');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].encoding).toBe('arraybuffer');
    });

    it('throws when a JSON error is returned instead of ZIP', async () => {
      setParams({ operation: 'getExport', exportId: 'EXP1', binaryPropertyName: 'data' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(Buffer.from(JSON.stringify({ error: ['EGeneral:Unknown report'] })));
      await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('deleteExport', () => {
    it('deletes an export', async () => {
      setParams({ operation: 'deleteExport', exportId: 'EXP1', removeType: 'delete' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { delete: true } });
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ id: 'EXP1', type: 'delete', delete: true });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('type=delete');
    });

    it('returns error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'deleteExport', exportId: 'EXP1', removeType: 'cancel' });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError);
      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('nonce handling', () => {
    it('generates strictly increasing nonces across sequential calls', async () => {
      setParams({ operation: 'getWebSocketToken' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { token: 't', expires: 900 } });
      await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);
      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map((c: any) =>
        Number(new URLSearchParams(c[0].body).get('nonce')),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });
  });

  it('throws on unknown operation', async () => {
    setParams({ operation: 'notARealOperation' });
    await expect(executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
  });
});

describe('Ledger Resource', () => {
  let mockExecuteFunctions: any;
  let params: Record<string, any>;

  const setParams = (p: Record<string, any>) => {
    params = p;
    mockExecuteFunctions.getNodeParameter.mockImplementation((name: string, _i: number, def?: any) =>
      params[name] !== undefined ? params[name] : def,
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: Buffer.from('super-secret-key').toString('base64'),
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1, parameters: {} }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getAll', () => {
    it('should list ledger entries, sign the request and flatten results', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 50, filters: { asset: 'XXBT, ZUSD', type: 'trade' }, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          ledger: {
            'L4UESK-KG3EQ-UFO4T5': { refid: 'TJKLXX', time: 1688464484.1787, type: 'trade', asset: 'XXBT', amount: '0.0100', fee: '0.0000', balance: '1.0000' },
            'LRU3NG-BJC7W-J4MTKM': { refid: 'TJKLYY', time: 1688464485.1787, type: 'trade', asset: 'ZUSD', amount: '-300.00', fee: '0.78', balance: '1000.00' },
          },
          count: 2,
        },
      });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[0].json.ledgerId).toBe('L4UESK-KG3EQ-UFO4T5');
      expect(result[0].json.amount).toBe('0.0100');
      const callArgs = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(callArgs.method).toBe('POST');
      expect(callArgs.url).toBe('https://api.example.com/private/Ledgers');
      expect(callArgs.headers['API-Key']).toBe('test-key');
      expect(typeof callArgs.headers['API-Sign']).toBe('string');
      expect(callArgs.headers['Content-Type']).toContain('application/x-www-form-urlencoded');
      expect(callArgs.body).toMatch(/^nonce=\d+/);
      expect(callArgs.body).toContain('asset=XXBT%2CZUSD');
      expect(callArgs.body).toContain('type=trade');
      expect(callArgs.body).toContain('ofs=0');
    });

    it('should paginate when returnAll is true', async () => {
      setParams({ operation: 'getAll', returnAll: true, filters: {}, options: {} });
      const page1: any = {};
      for (let n = 0; n < 50; n++) page1['L' + n] = { asset: 'XXBT', amount: '1' };
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { ledger: page1, count: 51 } })
        .mockResolvedValueOnce({ error: [], result: { ledger: { L50: { asset: 'XXBT', amount: '2' } }, count: 51 } });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(51);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('ofs=50');
      const nonce1 = Number(/nonce=(\d+)/.exec(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body)![1]);
      const nonce2 = Number(/nonce=(\d+)/.exec(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body)![1]);
      expect(nonce2).toBeGreaterThan(nonce1);
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, filters: {}, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });

      await expect(executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, filters: {}, options: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('get', () => {
    it('should query specific ledger entries', async () => {
      setParams({ operation: 'get', ledgerIds: 'L4UESK-KG3EQ-UFO4T5, LRU3NG-BJC7W-J4MTKM', trades: true, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          'L4UESK-KG3EQ-UFO4T5': { asset: 'XXBT', amount: '0.01', type: 'trade' },
          'LRU3NG-BJC7W-J4MTKM': { asset: 'ZUSD', amount: '-300', type: 'trade' },
        },
      });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.ledgerId).toBe('LRU3NG-BJC7W-J4MTKM');
      const callArgs = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(callArgs.url).toBe('https://api.example.com/private/QueryLedgers');
      expect(callArgs.body).toContain('id=L4UESK-KG3EQ-UFO4T5%2CLRU3NG-BJC7W-J4MTKM');
      expect(callArgs.body).toContain('trades=true');
    });

    it('should reject more than 20 ledger IDs', async () => {
      const ids = Array.from({ length: 21 }, (_v: any, n: number) => 'ID' + n).join(',');
      setParams({ operation: 'get', ledgerIds: ids, trades: false, options: {} });

      await expect(executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(/maximum of 20/);
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'get', ledgerIds: 'L4UESK-KG3EQ-UFO4T5', trades: false, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });

      await expect(executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should wrap HTTP failures', async () => {
      setParams({ operation: 'get', ledgerIds: 'L4UESK-KG3EQ-UFO4T5', trades: false, options: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network down'));

      await expect(executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  it('should throw on unknown operation', async () => {
    setParams({ operation: 'unknownOp', options: {} });
    await expect(executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(/Unknown operation/);
  });
});

describe('Deposit Resource', () => {
  let mockExecuteFunctions: any;
  const nodeCrypto = require('crypto');
  const testSecret = Buffer.from('super-secret-key').toString('base64');

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _index: number, fallback?: any) =>
        params[name] !== undefined ? params[name] : fallback,
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: testSecret,
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node', type: 'krakenExchange', typeVersion: 1, parameters: {} }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getMethods', () => {
    it('should list deposit methods and flatten them into items', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT', additionalFields: { aclass: 'currency' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [
          { method: 'Bitcoin', limit: false, fee: '0.0000000000', 'gen-address': true, minimum: '0.00010000' },
          { method: 'Bitcoin Lightning', limit: false, fee: '0.00000000', minimum: '0.00001000' },
        ],
      });

      const result = await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[0].json.method).toBe('Bitcoin');
      expect(result[1].pairedItem).toEqual({ item: 0 });

      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/private/DepositMethods');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.body).toBe('string');
      expect(call.body).toContain('asset=XBT');
      expect(call.body).toContain('aclass=currency');
      expect(call.body).toMatch(/^nonce=\d+/);
    });

    it('should produce a valid HMAC-SHA512 signature over the exact body', async () => {
      setParams({ operation: 'getMethods', asset: 'ETH', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: [] });

      await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      const nonce = new URLSearchParams(call.body).get('nonce') as string;
      const hash = nodeCrypto.createHash('sha256').update(nonce + call.body).digest();
      const expected = nodeCrypto
        .createHmac('sha512', Buffer.from(testSecret, 'base64'))
        .update(Buffer.concat([Buffer.from('/private/DepositMethods', 'utf8'), hash]))
        .digest('base64');
      expect(call.headers['API-Sign']).toBe(expected);
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });

      await expect(
        executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Invalid arguments');
    });

    it('should return the error as item data when continueOnFail is enabled', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT', additionalFields: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });

      const result = await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toContain('EAPI:Invalid nonce');
    });
  });

  describe('getAddresses', () => {
    it('should get or generate deposit addresses', async () => {
      setParams({
        operation: 'getAddresses',
        asset: 'XBT',
        method: 'Bitcoin Lightning',
        additionalFields: { new: true, amount: '0.001' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ address: 'lnbc1...', expiretm: '1700000000', new: true }],
      });

      const result = await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.address).toBe('lnbc1...');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/DepositAddresses');
      const body = new URLSearchParams(call.body);
      expect(body.get('method')).toBe('Bitcoin Lightning');
      expect(body.get('new')).toBe('true');
      expect(body.get('amount')).toBe('0.001');
    });

    it('should handle HTTP errors', async () => {
      setParams({ operation: 'getAddresses', asset: 'XBT', method: 'Bitcoin', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network failure'));

      await expect(
        executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow();
    });

    it('should fail when method is missing', async () => {
      setParams({ operation: 'getAddresses', asset: 'XBT', method: '', additionalFields: {} });

      await expect(
        executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('The "Method" parameter is required');
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });
  });

  describe('getAll', () => {
    it('should return a limited page and expose nextCursor', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 2, filters: { asset: 'XBT', start: '1700000000' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          deposit: [
            { refid: 'A', txid: 't1', amount: '0.1', status: 'Success' },
            { refid: 'B', txid: 't2', amount: '0.2', status: 'Success' },
          ],
          next_cursor: 'cursor-2',
        },
      });

      const result = await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.nextCursor).toBe('cursor-2');
      const body = new URLSearchParams(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body);
      expect(body.get('cursor')).toBe('true');
      expect(body.get('limit')).toBe('2');
      expect(body.get('start')).toBe('1700000000');
    });

    it('should paginate through all pages sequentially with increasing nonces', async () => {
      setParams({ operation: 'getAll', returnAll: true, filters: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { deposit: [{ refid: 'A' }], next_cursor: 'c2' } })
        .mockResolvedValueOnce({ error: [], result: { deposit: [{ refid: 'B' }], next_cursor: null } });

      const result = await executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result.map((r: any) => r.json.refid)).toEqual(['A', 'B']);
      const calls = mockExecuteFunctions.helpers.httpRequest.mock.calls;
      expect(calls).toHaveLength(2);
      const body1 = new URLSearchParams(calls[0][0].body);
      const body2 = new URLSearchParams(calls[1][0].body);
      expect(body2.get('cursor')).toBe('c2');
      expect(Number(body2.get('nonce'))).toBeGreaterThan(Number(body1.get('nonce')));
    });

    it('should handle API error responses', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, filters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      await expect(
        executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Permission denied');
    });
  });

  it('should throw on unknown operation', async () => {
    setParams({ operation: 'doesNotExist' });

    await expect(
      executeDepositOperations.call(mockExecuteFunctions, [{ json: {} }]),
    ).rejects.toThrow('Unknown operation: doesNotExist');
  });
});

describe('Withdrawal Resource', () => {
  let mockExecuteFunctions: any;
  const testSecret = Buffer.from('super-secret-key').toString('base64');

  const setParams = (params: Record<string, any>): void => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (name in params ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: testSecret,
        baseUrl: 'https://api.kraken.com/0',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getMethods', () => {
    it('should list withdrawal methods and sign the request', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT', additionalFields: { network: 'Bitcoin' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ asset: 'XXBT', method: 'Bitcoin', network: 'Bitcoin', minimum: '0.0004' }],
      });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.method).toBe('Bitcoin');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.kraken.com/0/private/WithdrawMethods');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.headers['API-Sign']).toBe('string');
      expect(call.body).toContain('asset=XBT');
      expect(call.body).toContain('network=Bitcoin');
      expect(call.body).toMatch(/^nonce=\d+/);
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'], result: {} });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAddresses', () => {
    it('should list withdrawal addresses', async () => {
      setParams({ operation: 'getAddresses', addressFilters: { asset: 'XBT', verified: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ address: 'bc1q...', asset: 'XXBT', key: 'my-btc', verified: true }],
      });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.key).toBe('my-btc');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('verified=true');
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'getAddresses', addressFilters: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network failure'));
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toBe('Network failure');
    });
  });

  describe('getInfo', () => {
    it('should return fee info', async () => {
      setParams({ operation: 'getInfo', asset: 'XBT', withdrawKey: 'my-btc', amount: '0.5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { method: 'Bitcoin', limit: '10.0', amount: '0.4995', fee: '0.0005' },
      });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.fee).toBe('0.0005');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('key=my-btc');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getInfo', asset: 'XBT', withdrawKey: 'bad', amount: '0.5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EFunding:Unknown withdraw key'] });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('should create a withdrawal', async () => {
      setParams({
        operation: 'create',
        asset: 'XBT',
        withdrawKey: 'my-btc',
        amount: '0.5',
        createFields: { max_fee: '0.001' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { refid: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg' } });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.refid).toBe('FTQcuak-V6Za8qrWnhzTx67yYHz8Tg');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('max_fee=0.001');
    });

    it('should throw on insufficient funds', async () => {
      setParams({ operation: 'create', asset: 'XBT', withdrawKey: 'my-btc', amount: '1000', createFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EFunding:Insufficient funds'] });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAll', () => {
    it('should follow cursor pagination when returnAll is true', async () => {
      setParams({ operation: 'getAll', returnAll: true, statusFilters: { asset: 'XBT' } });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { withdrawals: [{ refid: 'A' }, { refid: 'B' }], next_cursor: 'abc' } })
        .mockResolvedValueOnce({ error: [], result: { withdrawals: [{ refid: 'C' }] } });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(3);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('cursor=abc');
    });

    it('should respect limit and handle plain array results', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 1, statusFilters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: [{ refid: 'A' }, { refid: 'B' }] });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.refid).toBe('A');
    });

    it('should throw on invalid nonce', async () => {
      setParams({ operation: 'getAll', returnAll: true, statusFilters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('delete', () => {
    it('should cancel a withdrawal', async () => {
      setParams({ operation: 'delete', asset: 'XBT', refid: 'FTQcuak' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.success).toBe(true);
      expect(result[0].json.refid).toBe('FTQcuak');
    });

    it('should throw when cancellation fails', async () => {
      setParams({ operation: 'delete', asset: 'XBT', refid: 'BAD' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EFunding:Unknown reference id'] });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('transferToFutures', () => {
    it('should transfer from Spot to Futures wallet', async () => {
      setParams({ operation: 'transferToFutures', asset: 'XBT', amount: '0.1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { refid: 'BOG5AE5-KSCNR4-VPNPEV' } });
      const result = await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.refid).toBe('BOG5AE5-KSCNR4-VPNPEV');
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body as string;
      expect(body).toContain('from=Spot+Wallet');
      expect(body).toContain('to=Futures+Wallet');
    });

    it('should throw on transfer error', async () => {
      setParams({ operation: 'transferToFutures', asset: 'XBT', amount: '0.1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('general', () => {
    it('should throw for unknown operation', async () => {
      setParams({ operation: 'unknownOp' });
      await expect(executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });

    it('should generate strictly increasing nonces across items', async () => {
      setParams({ operation: 'getMethods', asset: 'XBT', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: [] });
      await executeWithdrawalOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);
      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map(
        (c: any[]) => Number(/nonce=(\d+)/.exec(c[0].body as string)![1]),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });
  });
});

// NOTE: executeEarnOperations, NodeApiError and NodeOperationError are expected to be in scope
// (exported from / compiled within the Kraken Exchange node module).

describe('Earn Resource', () => {
  let mockExecuteFunctions: any;
  let params: Record<string, any>;

  const setParams = (values: Record<string, any>) => {
    params = values;
  };

  beforeEach(() => {
    params = {};
    mockExecuteFunctions = {
      getNodeParameter: jest.fn((name: string, _i: number, fallback?: any) =>
        params[name] !== undefined ? params[name] : fallback,
      ),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: Buffer.from('test-secret').toString('base64'),
        baseUrl: 'https://api.example.com/0',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('Request signing', () => {
    it('should send a signed form-encoded POST with nonce, API-Key and API-Sign', async () => {
      setParams({ operation: 'getAllocateStatus', earnStrategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

      await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/0/private/Earn/AllocateStatus');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.headers['API-Sign']).toBe('string');
      expect(call.headers['Content-Type']).toContain('application/x-www-form-urlencoded');
      expect(call.body).toMatch(/^nonce=\d+&strategy_id=STRAT-1$/);
    });

    it('should include otp when provided', async () => {
      setParams({ operation: 'getAllocateStatus', earnStrategyId: 'STRAT-1', earnOtp: '123456' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

      await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.body).toContain('otp=123456');
    });

    it('should use strictly increasing nonces across requests', async () => {
      setParams({ operation: 'getAllocateStatus', earnStrategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

      await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);

      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map((c: any[]) =>
        Number(/nonce=(\d+)/.exec(c[0].body)![1]),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });
  });

  describe('getAllStrategies', () => {
    it('should return strategies as individual items', async () => {
      setParams({
        operation: 'getAllStrategies',
        earnReturnAll: false,
        earnLimit: 10,
        earnStrategyFilters: { asset: 'DOT', lock_type: ['flex', 'bonded'] },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { items: [{ id: 'S1', asset: 'DOT' }, { id: 'S2', asset: 'DOT' }], next_cursor: null },
      });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[0].json.id).toBe('S1');
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body as string;
      expect(body).toContain('asset=DOT');
      expect(decodeURIComponent(body)).toContain('lock_type[]=flex');
      expect(decodeURIComponent(body)).toContain('lock_type[]=bonded');
      expect(body).toContain('limit=10');
    });

    it('should follow cursor pagination when returnAll is true', async () => {
      setParams({ operation: 'getAllStrategies', earnReturnAll: true, earnStrategyFilters: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { items: [{ id: 'S1' }], next_cursor: 'c2' } })
        .mockResolvedValueOnce({ error: [], result: { items: [{ id: 'S2' }], next_cursor: null } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('cursor=c2');
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getAllStrategies', earnReturnAll: false, earnLimit: 5, earnStrategyFilters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'], result: {} });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAllAllocations', () => {
    const allocationResponse = {
      error: [],
      result: {
        converted_asset: 'USD',
        total_allocated: '100.00',
        total_rewarded: '1.50',
        next_cursor: null,
        items: [
          { strategy_id: 'S1', native_asset: 'DOT', amount_allocated: { total: { native: '10' } } },
          { strategy_id: 'S2', native_asset: 'ETH', amount_allocated: { total: { native: '0.1' } } },
        ],
      },
    };

    it('should return summary as a single item', async () => {
      setParams({
        operation: 'getAllAllocations',
        earnAllocationsOutput: 'summary',
        earnAllocationFilters: { converted_asset: 'USD', hide_zero_allocations: true },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(allocationResponse);

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.total_allocated).toBe('100.00');
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body as string;
      expect(body).toContain('converted_asset=USD');
      expect(body).toContain('hide_zero_allocations=true');
    });

    it('should split allocations into items', async () => {
      setParams({ operation: 'getAllAllocations', earnAllocationsOutput: 'split', earnAllocationFilters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(allocationResponse);

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.strategy_id).toBe('S2');
      expect(result[1].json.converted_asset).toBe('USD');
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'getAllAllocations', earnAllocationsOutput: 'summary', earnAllocationFilters: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('create (Allocate)', () => {
    it('should allocate funds to a strategy', async () => {
      setParams({ operation: 'create', earnStrategyId: 'STRAT-1', earnAmount: '12.5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.success).toBe(true);
      expect(result[0].json.strategy_id).toBe('STRAT-1');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toContain('/private/Earn/Allocate');
      expect(call.body).toContain('strategy_id=STRAT-1');
      expect(call.body).toContain('amount=12.5');
    });

    it('should reject an invalid amount', async () => {
      setParams({ operation: 'create', earnStrategyId: 'STRAT-1', earnAmount: 'abc' });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'create', earnStrategyId: 'STRAT-1', earnAmount: '1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EEarnings:Insufficient funds'] });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('getAllocateStatus', () => {
    it('should return the allocation status', async () => {
      setParams({ operation: 'getAllocateStatus', earnStrategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: true } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json).toEqual({ strategy_id: 'STRAT-1', pending: true });
    });

    it('should throw when the HTTP request fails', async () => {
      setParams({ operation: 'getAllocateStatus', earnStrategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network error'));

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow('Network error');
    });
  });

  describe('delete (Deallocate)', () => {
    it('should deallocate funds from a strategy', async () => {
      setParams({ operation: 'delete', earnStrategyId: 'STRAT-2', earnAmount: '3' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.success).toBe(true);
      expect(result[0].json.action).toBe('deallocate');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toContain('/private/Earn/Deallocate');
    });

    it('should return error item on API error with continueOnFail', async () => {
      setParams({ operation: 'delete', earnStrategyId: 'STRAT-2', earnAmount: '3' });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.error).toBeDefined();
    });
  });

  describe('getDeallocateStatus', () => {
    it('should return the deallocation status', async () => {
      setParams({ operation: 'getDeallocateStatus', earnStrategyId: 'STRAT-2' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json).toEqual({ strategy_id: 'STRAT-2', pending: false });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toContain(
        '/private/Earn/DeallocateStatus',
      );
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getDeallocateStatus', earnStrategyId: 'STRAT-2' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow();
    });
  });

  describe('unknown operation', () => {
    it('should throw for an unknown operation', async () => {
      setParams({ operation: 'doesNotExist' });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'Unknown operation: doesNotExist',
      );
    });
  });
});
});
