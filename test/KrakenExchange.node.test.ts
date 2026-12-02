/**
 * Copyright (c) 2026 Velocity BPA
 * Licensed under the Business Source License 1.1
 */

import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { KrakenExchange } from '../nodes/KrakenExchange/KrakenExchange.node';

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
        expect(param.displayOptions.show.resource).toBeDefined();
        expect(Array.isArray(param.displayOptions.show.resource)).toBe(true);
      }
    });
  });

  // Resource-specific tests
// executeMarketOperations and NodeOperationError are expected to be in scope (provided by the assembled node module).

describe('Market Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _index: number, fallback?: any) => (name in params ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  const krakenError = (msg: string) => ({ error: [msg], result: {} });

  describe('getServerTime', () => {
    it('returns server time', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { unixtime: 1700000000, rfc1123: 'Tue, 14 Nov 23 22:13:20 +0000' },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.unixtime).toBe(1700000000);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'GET', url: 'https://api.example.com/public/Time' }),
      );
    });

    it('throws on Kraken error array', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EService:Unavailable'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EService:Unavailable');
    });

    it('falls back to default base URL when no credentials are configured', async () => {
      setParams({ operation: 'getServerTime' });
      mockExecuteFunctions.getCredentials.mockRejectedValue(new Error('No credentials'));
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { unixtime: 1 } });
      await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledWith(
        expect.objectContaining({ url: 'https://api.kraken.com/0/public/Time' }),
      );
    });
  });

  describe('getSystemStatus', () => {
    it('returns system status', async () => {
      setParams({ operation: 'getSystemStatus' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { status: 'online', timestamp: '2023-11-14T22:13:20Z' },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.status).toBe('online');
    });

    it('returns error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'getSystemStatus' });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network down'));
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toContain('Network down');
    });
  });

  describe('getAssets', () => {
    it('passes asset and aclass query params', async () => {
      setParams({ operation: 'getAssets', additionalFields: { asset: 'xbt, eth', aclass: 'currency' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { XXBT: { altname: 'XBT', decimals: 10 }, XETH: { altname: 'ETH', decimals: 10 } },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.XXBT.altname).toBe('XBT');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.qs).toEqual({ asset: 'XBT,ETH', aclass: 'currency' });
    });

    it('throws on unknown asset', async () => {
      setParams({ operation: 'getAssets', additionalFields: { asset: 'FOO' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EQuery:Unknown asset'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown asset');
    });
  });

  describe('getAssetPairs', () => {
    it('returns asset pairs with query params', async () => {
      setParams({
        operation: 'getAssetPairs',
        additionalFields: { pair: 'XBTUSD', info: 'fees', country_code: 'US:TX' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { XXBTZUSD: { altname: 'XBTUSD', fees: [[0, 0.26]] } },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.XXBTZUSD.altname).toBe('XBTUSD');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.qs).toEqual({ pair: 'XBTUSD', info: 'fees', country_code: 'US:TX' });
    });

    it('throws on unknown pair', async () => {
      setParams({ operation: 'getAssetPairs', additionalFields: { pair: 'BADPAIR' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EQuery:Unknown asset pair'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown asset pair');
    });
  });

  describe('getTicker', () => {
    const tickerResponse = {
      error: [],
      result: {
        XXBTZUSD: {
          a: ['30000.1', '1', '1.000'],
          b: ['30000.0', '2', '2.000'],
          c: ['30000.05', '0.01'],
          v: ['100', '200'],
          p: ['29900', '29950'],
          t: [1000, 2000],
          l: ['29000', '28900'],
          h: ['31000', '31100'],
          o: '29500',
        },
      },
    };

    it('returns simplified ticker', async () => {
      setParams({ operation: 'getTicker', pairs: 'xbtusd', simplify: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tickerResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json).toMatchObject({ pair: 'XXBTZUSD', ask: 30000.1, bid: 30000, lastPrice: 30000.05, open: 29500 });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD' });
    });

    it('returns raw ticker when simplify is off', async () => {
      setParams({ operation: 'getTicker', pairs: 'XBTUSD', simplify: false });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(tickerResponse);
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.XXBTZUSD.o).toBe('29500');
    });

    it('throws on Kraken error', async () => {
      setParams({ operation: 'getTicker', pairs: 'BAD', simplify: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EQuery:Unknown asset pair'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown asset pair');
    });
  });

  describe('getOhlc', () => {
    it('returns simplified candles', async () => {
      setParams({ operation: 'getOhlc', pair: 'XBTUSD', interval: 60, simplify: true, additionalFields: { since: '1700000000' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: [
            [1700000000, '30000', '30100', '29900', '30050', '30010', '12.5', 100],
            [1700003600, '30050', '30200', '30000', '30150', '30100', '10.1', 80],
          ],
          last: 1700003600,
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json).toMatchObject({ pair: 'XXBTZUSD', open: 30000, close: 30050, count: 100, last: 1700003600 });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', interval: 60, since: '1700000000' });
    });

    it('throws on invalid interval error', async () => {
      setParams({ operation: 'getOhlc', pair: 'XBTUSD', interval: 2, simplify: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EGeneral:Invalid arguments'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Invalid arguments');
    });

    it('throws when pair is empty', async () => {
      setParams({ operation: 'getOhlc', pair: '', interval: 1, simplify: true, additionalFields: {} });
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Pair');
    });
  });

  describe('getOrderBook', () => {
    it('returns simplified order book', async () => {
      setParams({ operation: 'getOrderBook', pair: 'XBTUSD', count: 2, simplify: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: {
            asks: [['30001', '1.5', 1700000000], ['30002', '2', 1700000001]],
            bids: [['29999', '1', 1700000000], ['29998', '3', 1700000001]],
          },
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.bestAsk).toBe(30001);
      expect(result[0].json.bestBid).toBe(29999);
      expect(result[0].json.spread).toBe(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', count: 2 });
    });

    it('throws on Kraken error', async () => {
      setParams({ operation: 'getOrderBook', pair: 'BAD', count: 10, simplify: true });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EQuery:Unknown asset pair'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown asset pair');
    });
  });

  describe('getRecentTrades', () => {
    it('returns simplified trades', async () => {
      setParams({ operation: 'getRecentTrades', pair: 'XBTUSD', simplify: true, additionalFields: { count: 2 } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: [
            ['30000', '0.1', 1700000000.123, 'b', 'm', '', 1],
            ['30001', '0.2', 1700000001.456, 's', 'l', '', 2],
          ],
          last: '1700000001456000000',
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json).toMatchObject({ side: 'buy', orderType: 'market', price: 30000, tradeId: 1 });
      expect(result[1].json).toMatchObject({ side: 'sell', orderType: 'limit' });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', count: 2 });
    });

    it('returns error item on failure with continueOnFail', async () => {
      setParams({ operation: 'getRecentTrades', pair: 'BAD', simplify: true, additionalFields: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenError('EQuery:Unknown asset pair'));
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toContain('EQuery:Unknown asset pair');
    });
  });

  describe('getRecentSpreads', () => {
    it('returns simplified spreads', async () => {
      setParams({ operation: 'getRecentSpreads', pair: 'XBTUSD', simplify: true, additionalFields: { since: '1700000000' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          XXBTZUSD: [[1700000000, '29999', '30001'], [1700000005, '30000', '30003']],
          last: 1700000005,
        },
      });
      const result = await executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(2);
      expect(result[0].json).toMatchObject({ bid: 29999, ask: 30001, spread: 2, last: 1700000005 });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].qs).toEqual({ pair: 'XBTUSD', since: '1700000000' });
    });

    it('throws on HTTP failure', async () => {
      setParams({ operation: 'getRecentSpreads', pair: 'XBTUSD', simplify: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Request timed out'));
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Request timed out');
    });
  });

  describe('unknown operation', () => {
    it('throws for unsupported operation', async () => {
      setParams({ operation: 'doesNotExist' });
      await expect(
        executeMarketOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Unknown operation: doesNotExist');
    });
  });
});

describe('Order Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>): void => {
    mockExecuteFunctions.getNodeParameter.mockImplementation((name: string, _i: number, fallback?: any) =>
      Object.prototype.hasOwnProperty.call(params, name) ? params[name] : fallback,
    );
  };

  const items = [{ json: {} }];

  const lastCall = (): any => {
    const calls = mockExecuteFunctions.helpers.httpRequest.mock.calls;
    return calls[calls.length - 1][0];
  };

  const formBody = (): URLSearchParams => new URLSearchParams(lastCall().body);
  const jsonBody = (): any => JSON.parse(lastCall().body);

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: Buffer.from('test-secret').toString('base64'),
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('create', () => {
    it('should place a limit order with signed request', async () => {
      setParams({
        operation: 'create',
        pair: 'XBTUSD',
        side: 'buy',
        orderType: 'limit',
        volume: '0.01',
        price: '45000',
        validateOnly: true,
        createFields: { oflags: ['post'], cl_ord_id: 'my-order-1', closeOrderType: 'limit', closePrice: '50000' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { descr: { order: 'buy 0.01 XBTUSD @ limit 45000' }, txid: ['OUF4EM-FRGI2-MQMWZD'] },
      });

      const result = await executeOrderOperations.call(mockExecuteFunctions, items);

      expect(result).toHaveLength(1);
      expect(result[0].json.txid).toEqual(['OUF4EM-FRGI2-MQMWZD']);
      const req = lastCall();
      expect(req.method).toBe('POST');
      expect(req.url).toBe('https://api.example.com/private/AddOrder');
      expect(req.headers['API-Key']).toBe('test-key');
      expect(typeof req.headers['API-Sign']).toBe('string');
      const body = formBody();
      expect(body.get('pair')).toBe('XBTUSD');
      expect(body.get('ordertype')).toBe('limit');
      expect(body.get('price')).toBe('45000');
      expect(body.get('oflags')).toBe('post');
      expect(body.get('validate')).toBe('true');
      expect(body.get('close[ordertype]')).toBe('limit');
      expect(body.get('nonce')).toBeTruthy();
    });

    it('should throw on Kraken error array', async () => {
      setParams({ operation: 'create', pair: 'XBTUSD', side: 'sell', orderType: 'market', volume: '1', createFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Insufficient funds'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Insufficient funds');
    });

    it('should reject missing price for limit orders without calling API', async () => {
      setParams({ operation: 'create', pair: 'XBTUSD', side: 'buy', orderType: 'limit', volume: '1', price: '', createFields: {} });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('Price is required');
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });

    it('should return error json when continueOnFail is enabled', async () => {
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      setParams({ operation: 'create', pair: 'XBTUSD', side: 'buy', orderType: 'market', volume: '1', createFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.error).toContain('EAPI:Invalid nonce');
    });

    it('should use strictly increasing nonces', async () => {
      setParams({ operation: 'create', pair: 'XBTUSD', side: 'buy', orderType: 'market', volume: '1', createFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: {} });
      await executeOrderOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }]);
      const calls = mockExecuteFunctions.helpers.httpRequest.mock.calls;
      const n1 = Number(new URLSearchParams(calls[0][0].body).get('nonce'));
      const n2 = Number(new URLSearchParams(calls[1][0].body).get('nonce'));
      expect(n2).toBeGreaterThan(n1);
    });
  });

  describe('createBatch', () => {
    it('should place a batch of orders as JSON', async () => {
      setParams({
        operation: 'createBatch',
        pair: 'XBTUSD',
        batchOrders: '[{"ordertype":"limit","type":"buy","volume":"0.001","price":"20000"},{"ordertype":"limit","type":"sell","volume":"0.001","price":"90000"}]',
        validateOnly: false,
        batchOptions: {},
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { orders: [{ txid: 'A' }, { txid: 'B' }] } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.orders).toHaveLength(2);
      expect(lastCall().url).toBe('https://api.example.com/private/AddOrderBatch');
      expect(lastCall().headers['Content-Type']).toBe('application/json');
      expect(jsonBody().orders).toHaveLength(2);
    });

    it('should reject a batch with fewer than 2 orders', async () => {
      setParams({ operation: 'createBatch', pair: 'XBTUSD', batchOrders: '[{"ordertype":"market","type":"buy","volume":"1"}]', batchOptions: {} });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('between 2 and 15');
    });
  });

  describe('get', () => {
    it('should query orders and split into items', async () => {
      setParams({ operation: 'get', txids: 'OAAA-1, OBBB-2', getOptions: { trades: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { 'OAAA-1': { status: 'open' }, 'OBBB-2': { status: 'closed' } },
      });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result).toHaveLength(2);
      expect(result[0].json.txid).toBe('OAAA-1');
      expect(formBody().get('txid')).toBe('OAAA-1,OBBB-2');
      expect(formBody().get('trades')).toBe('true');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'get', txids: 'OAAA-1', getOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Unknown order'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Unknown order');
    });
  });

  describe('getOpen', () => {
    it('should list open orders', async () => {
      setParams({ operation: 'getOpen', openOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { open: { 'OX-1': { status: 'open' } } } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result).toHaveLength(1);
      expect(result[0].json.txid).toBe('OX-1');
      expect(lastCall().url).toBe('https://api.example.com/private/OpenOrders');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getOpen', openOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EAPI:Invalid key');
    });
  });

  describe('getClosed', () => {
    it('should paginate with ofs when returnAll is true', async () => {
      setParams({ operation: 'getClosed', returnAll: true, closedOptions: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { count: 3, closed: { 'C-1': {}, 'C-2': {} } } })
        .mockResolvedValueOnce({ error: [], result: { count: 3, closed: { 'C-3': {} } } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result).toHaveLength(3);
      const calls = mockExecuteFunctions.helpers.httpRequest.mock.calls;
      expect(calls).toHaveLength(2);
      expect(new URLSearchParams(calls[1][0].body).get('ofs')).toBe('2');
    });

    it('should respect limit', async () => {
      setParams({ operation: 'getClosed', returnAll: false, limit: 1, closedOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 3, closed: { 'C-1': {}, 'C-2': {} } } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result).toHaveLength(1);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(1);
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getClosed', returnAll: true, closedOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EGeneral:Invalid arguments');
    });
  });

  describe('update', () => {
    it('should amend an order', async () => {
      setParams({ operation: 'update', amendIdType: 'txid', amendOrderId: 'OAAA-1', amendFields: { limit_price: '46000', post_only: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { amend_id: 'TAAA-1' } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.amend_id).toBe('TAAA-1');
      expect(jsonBody().txid).toBe('OAAA-1');
      expect(jsonBody().limit_price).toBe('46000');
      expect(jsonBody().post_only).toBe(true);
    });

    it('should require at least one change', async () => {
      setParams({ operation: 'update', amendIdType: 'clOrdId', amendOrderId: 'c1', amendFields: {} });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('Specify at least one');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'update', amendIdType: 'txid', amendOrderId: 'OAAA-1', amendFields: { order_qty: '1' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Unknown order'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Unknown order');
    });
  });

  describe('edit', () => {
    it('should edit an order', async () => {
      setParams({ operation: 'edit', editTxid: 'OAAA-1', pair: 'XBTUSD', validateOnly: false, editFields: { volume: '0.02', price: '44000' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { txid: 'ONEW-1', originaltxid: 'OAAA-1' } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.txid).toBe('ONEW-1');
      expect(formBody().get('volume')).toBe('0.02');
      expect(lastCall().url).toBe('https://api.example.com/private/EditOrder');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'edit', editTxid: 'OAAA-1', pair: 'XBTUSD', editFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Invalid order'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Invalid order');
    });
  });

  describe('getAmends', () => {
    it('should get amend history', async () => {
      setParams({ operation: 'getAmends', amendsOrderId: 'OAAA-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 1, amends: [{ amend_id: 'T1' }] } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.count).toBe(1);
      expect(formBody().get('order_id')).toBe('OAAA-1');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getAmends', amendsOrderId: 'OAAA-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Unknown order'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Unknown order');
    });
  });

  describe('delete', () => {
    it('should cancel by client order ID', async () => {
      setParams({ operation: 'delete', cancelIdType: 'clOrdId', cancelId: 'my-order-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 1 } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.count).toBe(1);
      expect(formBody().get('cl_ord_id')).toBe('my-order-1');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'delete', cancelIdType: 'txid', cancelId: 'OAAA-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Unknown order'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EOrder:Unknown order');
    });
  });

  describe('deleteBatch', () => {
    it('should cancel a batch of orders', async () => {
      setParams({ operation: 'deleteBatch', batchCancelIdType: 'txid', batchCancelIds: 'OAAA-1, 12345' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 2 } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.count).toBe(2);
      expect(jsonBody().orders).toEqual(['OAAA-1', 12345]);
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'deleteBatch', batchCancelIdType: 'clOrdId', batchCancelIds: 'a,b' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EGeneral:Invalid arguments');
    });
  });

  describe('deleteAll', () => {
    it('should cancel all orders', async () => {
      setParams({ operation: 'deleteAll' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 4 } });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.count).toBe(4);
      expect(lastCall().url).toBe('https://api.example.com/private/CancelAll');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'deleteAll' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Rate limit exceeded'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EAPI:Rate limit exceeded');
    });
  });

  describe('cancelAllAfter', () => {
    it('should set the dead-man switch', async () => {
      setParams({ operation: 'cancelAllAfter', timeout: 60 });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { currentTime: '2024-01-01T00:00:00Z', triggerTime: '2024-01-01T00:01:00Z' },
      });
      const result = await executeOrderOperations.call(mockExecuteFunctions, items);
      expect(result[0].json.triggerTime).toBe('2024-01-01T00:01:00Z');
      expect(formBody().get('timeout')).toBe('60');
    });

    it('should reject invalid timeout', async () => {
      setParams({ operation: 'cancelAllAfter', timeout: 100000 });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('Timeout must be');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'cancelAllAfter', timeout: 0 });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EService:Unavailable'] });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('EService:Unavailable');
    });
  });

  describe('unknown operation', () => {
    it('should throw for unknown operation', async () => {
      setParams({ operation: 'bogus' });
      await expect(executeOrderOperations.call(mockExecuteFunctions, items)).rejects.toThrow('Unknown operation: bogus');
    });
  });
});

describe('Trade Resource', () => {
  let mockExecuteFunctions: any;
  const testSecret = Buffer.from('test-secret-key').toString('base64');

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (name in params ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
    mockExecuteFunctions.getCredentials.mockResolvedValue({
      apiKey: 'test-key',
      apiSecret: testSecret,
      baseUrl: 'https://api.example.com',
    });
  });

  describe('credentials', () => {
    it('throws when the API secret is missing', async () => {
      mockExecuteFunctions.getCredentials.mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' });
      setParams({ operation: 'getVolume' });
      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow(/private key/);
    });

    it('signs requests with a valid HMAC-SHA512 API-Sign header', async () => {
      const nodeCrypto = require('crypto');
      setParams({ operation: 'getVolume', pair: 'XBTUSD', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { currency: 'ZUSD', volume: '0' } });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.method).toBe('POST');
      expect(options.url).toBe('https://api.example.com/0/private/TradeVolume');
      expect(options.headers['API-Key']).toBe('test-key');
      expect(options.headers['Content-Type']).toContain('application/x-www-form-urlencoded');

      const nonceMatch = /nonce=(\d+)/.exec(options.body);
      expect(nonceMatch).not.toBeNull();
      const nonce = nonceMatch![1];
      const hash = nodeCrypto.createHash('sha256').update(nonce + options.body).digest();
      const expected = nodeCrypto
        .createHmac('sha512', Buffer.from(testSecret, 'base64'))
        .update(Buffer.concat([Buffer.from('/0/private/TradeVolume', 'utf8'), hash]))
        .digest('base64');
      expect(options.headers['API-Sign']).toBe(expected);
    });

    it('uses strictly increasing nonces across requests', async () => {
      setParams({ operation: 'getVolume', pair: '', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: {} });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);

      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map(
        (call: any[]) => Number(/nonce=(\d+)/.exec(call[0].body)![1]),
      );
      expect(nonces.length).toBe(3);
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });
  });

  describe('getAll', () => {
    it('returns trades up to the limit', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 2, additionalFields: { type: 'all' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          count: 3,
          trades: {
            'TAAAAA-AAAAA-AAAAAA': { pair: 'XXBTZUSD', price: '30000' },
            'TBBBBB-BBBBB-BBBBBB': { pair: 'XETHZUSD', price: '2000' },
            'TCCCCC-CCCCC-CCCCCC': { pair: 'XXBTZEUR', price: '28000' },
          },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[0].json.txid).toBe('TAAAAA-AAAAA-AAAAAA');
      expect(result[0].json.pair).toBe('XXBTZUSD');
      expect(result[0].pairedItem).toEqual({ item: 0 });
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body;
      expect(body).toContain('type=all');
      expect(body).toContain('ofs=0');
    });

    it('paginates with ofs when returnAll is true', async () => {
      setParams({ operation: 'getAll', returnAll: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({
          error: [],
          result: { count: 3, trades: { T1: { price: '1' }, T2: { price: '2' } } },
        })
        .mockResolvedValueOnce({
          error: [],
          result: { count: 3, trades: { T3: { price: '3' } } },
        });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(3);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('ofs=2');
    });

    it('converts ISO dates to unix timestamps', async () => {
      setParams({
        operation: 'getAll',
        returnAll: false,
        limit: 50,
        additionalFields: { start: '2024-01-01T00:00:00Z', end: '1704153600' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { count: 0, trades: {} } });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body;
      expect(body).toContain('start=1704067200');
      expect(body).toContain('end=1704153600');
    });

    it('throws when Kraken returns an error array', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Permission denied');
    });

    it('returns error item when continueOnFail is enabled', async () => {
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      setParams({ operation: 'getAll', returnAll: false, limit: 10, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network down'));

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toContain('Network down');
    });
  });

  describe('get', () => {
    it('queries specific trades by txid', async () => {
      setParams({ operation: 'get', txid: 'THVRQM-33VKH-UCI7BS, TTEUX3-HDAAA-RC2RUO', additionalFields: { trades: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          'THVRQM-33VKH-UCI7BS': { pair: 'XXBTZUSD', vol: '1.0' },
          'TTEUX3-HDAAA-RC2RUO': { pair: 'XETHZUSD', vol: '2.0' },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.txid).toBe('TTEUX3-HDAAA-RC2RUO');
      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.url).toBe('https://api.example.com/0/private/QueryTrades');
      expect(options.body).toContain('txid=' + encodeURIComponent('THVRQM-33VKH-UCI7BS,TTEUX3-HDAAA-RC2RUO'));
      expect(options.body).toContain('trades=true');
    });

    it('rejects more than 20 txids', async () => {
      const ids = Array.from({ length: 21 }, (_v: any, idx: number) => 'T' + idx).join(',');
      setParams({ operation: 'get', txid: ids, additionalFields: {} });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow(/maximum of 20/);
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });

    it('throws on API error', async () => {
      setParams({ operation: 'get', txid: 'TXXXXX', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EOrder:Invalid order'] });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EOrder:Invalid order');
    });
  });

  describe('getOpenPositions', () => {
    it('returns positions keyed by id as items', async () => {
      setParams({ operation: 'getOpenPositions', additionalFields: { docalcs: true } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          'TF5GVO-T7ZZ2-6NBKBI': { pair: 'XXBTZUSD', type: 'buy', net: '+1.0' },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.positionId).toBe('TF5GVO-T7ZZ2-6NBKBI');
      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.url).toBe('https://api.example.com/0/private/OpenPositions');
      expect(options.body).toContain('docalcs=true');
    });

    it('handles consolidated (array) responses', async () => {
      setParams({ operation: 'getOpenPositions', additionalFields: { consolidation: 'market' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [{ pair: 'XXBTZUSD', positions: '2' }],
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.pair).toBe('XXBTZUSD');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('consolidation=market');
    });

    it('throws on API error', async () => {
      setParams({ operation: 'getOpenPositions', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EAPI:Invalid key');
    });
  });

  describe('getVolume', () => {
    it('returns trade volume and fee schedule', async () => {
      setParams({ operation: 'getVolume', pair: 'xbtusd,ethusd', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: {
          currency: 'ZUSD',
          volume: '200709587.4223',
          fees: { XXBTZUSD: { fee: '0.1000' } },
          fees_maker: { XXBTZUSD: { fee: '0.0000' } },
        },
      });

      const result = await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.currency).toBe('ZUSD');
      expect(result[0].json.fees.XXBTZUSD.fee).toBe('0.1000');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain(
        'pair=' + encodeURIComponent('XBTUSD,ETHUSD'),
      );
    });

    it('includes otp when provided', async () => {
      setParams({ operation: 'getVolume', pair: '', additionalFields: { otp: '123456' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { currency: 'ZUSD' } });

      await executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('otp=123456');
    });

    it('throws on API error', async () => {
      setParams({ operation: 'getVolume', pair: 'BADPAIR', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EQuery:Unknown asset pair'] });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown asset pair');
    });
  });

  describe('unknown operation', () => {
    it('throws for an unsupported operation', async () => {
      setParams({ operation: 'doesNotExist' });

      await expect(
        executeTradeOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Unknown operation: doesNotExist');
    });
  });
});

// Assumes executeAccountOperations is in scope (imported from the assembled node file).
describe('Account Resource', () => {
  let mockExecuteFunctions: any;
  const testSecret = Buffer.from('super-secret-kraken-key').toString('base64');

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (params[name] !== undefined ? params[name] : fallback),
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
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getBalance', () => {
    it('should return balances on success and sign the request', async () => {
      setParams({ operation: 'getBalance', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { ZUSD: '171288.6158', XXBT: '0.0011' },
      });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json).toEqual({ ZUSD: '171288.6158', XXBT: '0.0011' });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/private/Balance');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.headers['API-Sign']).toBe('string');
      expect(call.body).toMatch(/^nonce=\d+$/);
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'getBalance', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid key'] });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EAPI:Invalid key');
    });

    it('should include otp when provided', async () => {
      setParams({ operation: 'getBalance', accountOptions: { otp: '123456' } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: {} });

      await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.body).toContain('otp=123456');
    });
  });

  describe('getExtendedBalance', () => {
    it('should return extended balances on success', async () => {
      setParams({ operation: 'getExtendedBalance', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { ZUSD: { balance: '25435.21', hold_trade: '8249.76' } },
      });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ ZUSD: { balance: '25435.21', hold_trade: '8249.76' } });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toBe(
        'https://api.example.com/private/BalanceEx',
      );
    });

    it('should handle HTTP errors', async () => {
      setParams({ operation: 'getExtendedBalance', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network failure'));

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Network failure');
    });
  });

  describe('getTradeBalance', () => {
    it('should send asset and return trade balance', async () => {
      setParams({ operation: 'getTradeBalance', tradeBalanceAsset: 'ZEUR', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { eb: '1101.3425', tb: '392.2264', m: '7.0354', n: '-10.0232' },
      });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.eb).toBe('1101.3425');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/TradeBalance');
      expect(call.body).toContain('asset=ZEUR');
    });

    it('should return error in output when continueOnFail is enabled', async () => {
      setParams({ operation: 'getTradeBalance', tradeBalanceAsset: 'ZUSD', accountOptions: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toContain('EGeneral:Permission denied');
    });
  });

  describe('createSubaccount', () => {
    it('should create a subaccount and wrap boolean result', async () => {
      setParams({
        operation: 'createSubaccount',
        subaccountUsername: 'trader1',
        subaccountEmail: 'trader1@example.com',
        accountOptions: {},
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ success: true, result: true });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/CreateSubaccount');
      expect(call.body).toContain('username=trader1');
      expect(call.body).toContain('email=trader1%40example.com');
    });

    it('should throw when username or email missing', async () => {
      setParams({ operation: 'createSubaccount', subaccountUsername: '', subaccountEmail: '', accountOptions: {} });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Username and Email are required');
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });
  });

  describe('transferToSubaccount', () => {
    it('should transfer funds and return transfer info', async () => {
      setParams({
        operation: 'transferToSubaccount',
        transferAsset: 'XBT',
        transferAmount: '0.5',
        transferFrom: 'AA00 0000 0000 0000',
        transferTo: 'BB11 1111 1111 1111',
        accountOptions: {},
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { transfer_id: 'TOH3AS2-LPCWR8-JDQGEU', status: 'complete' },
      });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ transfer_id: 'TOH3AS2-LPCWR8-JDQGEU', status: 'complete' });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/AccountTransfer');
      expect(call.body).toContain('asset=XBT');
      expect(call.body).toContain('amount=0.5');
    });

    it('should reject invalid amount', async () => {
      setParams({
        operation: 'transferToSubaccount',
        transferAsset: 'XBT',
        transferAmount: 'abc',
        transferFrom: 'AA00',
        transferTo: 'BB11',
        accountOptions: {},
      });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Amount must be a positive number');
    });
  });

  describe('getWebSocketsToken', () => {
    it('should return a websocket token', async () => {
      setParams({ operation: 'getWebSocketsToken', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { token: 'abc123token', expires: 900 },
      });

      const result = await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ token: 'abc123token', expires: 900 });
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toBe(
        'https://api.example.com/private/GetWebSocketsToken',
      );
    });

    it('should surface invalid nonce errors with a hint', async () => {
      setParams({ operation: 'getWebSocketsToken', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Nonce error');
    });
  });

  describe('credentials and nonce', () => {
    it('should throw when the API secret is missing', async () => {
      mockExecuteFunctions.getCredentials.mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' });
      setParams({ operation: 'getBalance', accountOptions: {} });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Private Key');
    });

    it('should use strictly increasing nonces across items', async () => {
      setParams({ operation: 'getBalance', accountOptions: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: {} });

      await executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);
      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map(
        (c: any[]) => Number(/nonce=(\d+)/.exec(c[0].body)![1]),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });

    it('should throw on unknown operation', async () => {
      setParams({ operation: 'doesNotExist', accountOptions: {} });

      await expect(
        executeAccountOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Unknown operation: doesNotExist');
    });
  });
});

describe('Ledger Resource', () => {
  let mockExecuteFunctions: any;
  let params: Record<string, any>;

  const makeEntries = (count: number, startIndex: number = 0): any => {
    const ledger: any = {};
    for (let k = 0; k < count; k++) {
      const n = startIndex + k;
      ledger['L' + n] = {
        refid: 'R' + n,
        time: 1688464484.1787 + n,
        type: 'trade',
        subtype: '',
        aclass: 'currency',
        asset: 'ZUSD',
        amount: '-24.5000',
        fee: '0.0490',
        balance: '459567.9171',
      };
    }
    return ledger;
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

  describe('getAll', () => {
    it('should fetch all pages when returnAll is true', async () => {
      params = { operation: 'getAll', returnAll: true, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { ledger: makeEntries(50, 0), count: 60 } })
        .mockResolvedValueOnce({ error: [], result: { ledger: makeEntries(10, 50), count: 60 } });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(60);
      expect(result[0].json.ledger_id).toBe('L0');
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);

      const firstCall = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(firstCall.method).toBe('POST');
      expect(firstCall.url).toBe('https://api.example.com/0/private/Ledgers');
      expect(firstCall.headers['API-Key']).toBe('test-key');
      expect(typeof firstCall.headers['API-Sign']).toBe('string');
      expect(firstCall.body).toMatch(/^nonce=\d+/);

      const secondCall = mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0];
      expect(secondCall.body).toContain('ofs=50');
    });

    it('should respect limit and pass filters', async () => {
      params = {
        operation: 'getAll',
        returnAll: false,
        limit: 5,
        splitIntoItems: true,
        additionalFields: { asset: 'XBT, ZUSD', type: 'deposit', start: '2024-01-01T00:00:00Z', end: '1704153600' },
      };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({
        error: [],
        result: { ledger: makeEntries(50, 0), count: 200 },
      });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(5);
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body as string;
      expect(body).toContain('asset=XBT%2CZUSD');
      expect(body).toContain('type=deposit');
      expect(body).toContain('start=1704067200');
      expect(body).toContain('end=1704153600');
    });

    it('should return a single item when splitIntoItems is false', async () => {
      params = { operation: 'getAll', returnAll: true, additionalFields: {}, splitIntoItems: false };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({
        error: [],
        result: { ledger: makeEntries(3, 0), count: 3 },
      });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.count).toBe(3);
      expect(result[0].json.ledger).toHaveLength(3);
    });

    it('should throw when Kraken returns an error array', async () => {
      params = { operation: 'getAll', returnAll: true, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({ error: ['EAPI:Invalid nonce'] });

      await expect(
        executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Kraken API error: EAPI:Invalid nonce');
    });

    it('should return error item when continueOnFail is enabled', async () => {
      params = { operation: 'getAll', returnAll: true, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({ error: ['EGeneral:Permission denied'] });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.error).toContain('Permission denied');
    });

    it('should use strictly increasing nonces across requests', async () => {
      params = { operation: 'getAll', returnAll: true, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { ledger: makeEntries(50, 0), count: 100 } })
        .mockResolvedValueOnce({ error: [], result: { ledger: makeEntries(50, 50), count: 100 } });

      await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map((c: any) =>
        Number(new URLSearchParams(c[0].body).get('nonce')),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
    });
  });

  describe('get', () => {
    it('should query ledger entries by ID', async () => {
      params = { operation: 'get', ledgerIds: 'L0, L1', trades: true, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({ error: [], result: makeEntries(2, 0) });

      const result = await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(result[1].json.ledger_id).toBe('L1');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/0/private/QueryLedgers');
      expect(call.body).toContain('id=L0%2CL1');
      expect(call.body).toContain('trades=true');
    });

    it('should include OTP when provided', async () => {
      params = { operation: 'get', ledgerIds: 'L0', trades: false, additionalFields: { otp: '123456' }, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({ error: [], result: makeEntries(1, 0) });

      await executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body as string;
      expect(body).toContain('otp=123456');
      expect(body).not.toContain('trades=');
    });

    it('should throw when more than 20 IDs are provided', async () => {
      const ids = Array.from({ length: 21 }, (_v: any, k: number) => 'L' + k).join(',');
      params = { operation: 'get', ledgerIds: ids, trades: false, additionalFields: {}, splitIntoItems: true };

      await expect(
        executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('A maximum of 20 ledger IDs');
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });

    it('should throw on Kraken API error', async () => {
      params = { operation: 'get', ledgerIds: 'LBAD', trades: false, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValueOnce({ error: ['EQuery:Invalid query'] });

      await expect(
        executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Invalid query');
    });

    it('should throw on HTTP failure', async () => {
      params = { operation: 'get', ledgerIds: 'L0', trades: false, additionalFields: {}, splitIntoItems: true };
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValueOnce(new Error('Network error'));

      await expect(
        executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Kraken request failed: Network error');
    });
  });

  it('should throw on unknown operation', async () => {
    params = { operation: 'nonexistent', splitIntoItems: true };

    await expect(
      executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
    ).rejects.toThrow('Unknown operation: nonexistent');
  });

  it('should throw when API secret is missing', async () => {
    params = { operation: 'get', ledgerIds: 'L0', trades: false, additionalFields: {}, splitIntoItems: true };
    mockExecuteFunctions.getCredentials.mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com/0' });

    await expect(
      executeLedgerOperations.call(mockExecuteFunctions, [{ json: {} }]),
    ).rejects.toThrow('Kraken API key and API secret are required');
  });
});

import * as crypto from 'crypto';

describe('Funding Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _index: number, fallback?: any) => (name in params ? params[name] : fallback),
    );
  };

  const krakenOk = (result: any) => ({ error: [], result });
  const krakenErr = (message: string) => ({ error: [message], result: {} });

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  const cases: Array<{
    operation: string;
    params: Record<string, any>;
    endpoint: string;
    apiResult: any;
    bodyIncludes: string[];
    expectedFirst: any;
    expectedCount: number;
  }> = [
    {
      operation: 'getDepositMethods',
      params: { asset: 'XBT', additionalFields: { aclass: 'currency' } },
      endpoint: 'DepositMethods',
      apiResult: [{ method: 'Bitcoin', limit: false, fee: '0.0000000000', 'gen-address': true }],
      bodyIncludes: ['asset=XBT', 'aclass=currency'],
      expectedFirst: { method: 'Bitcoin', limit: false, fee: '0.0000000000', 'gen-address': true },
      expectedCount: 1,
    },
    {
      operation: 'getDepositAddresses',
      params: { asset: 'XBT', method: 'Bitcoin', additionalFields: { generateNew: true } },
      endpoint: 'DepositAddresses',
      apiResult: [{ address: 'bc1qexample', expiretm: '0', new: true }],
      bodyIncludes: ['asset=XBT', 'method=Bitcoin', 'new=true'],
      expectedFirst: { address: 'bc1qexample', expiretm: '0', new: true },
      expectedCount: 1,
    },
    {
      operation: 'getDepositStatus',
      params: { returnAll: false, limit: 2, additionalFields: { asset: 'XBT' } },
      endpoint: 'DepositStatus',
      apiResult: {
        deposit: [{ refid: 'D1' }, { refid: 'D2' }, { refid: 'D3' }],
        next_cursor: 'abc',
      },
      bodyIncludes: ['asset=XBT', 'cursor=true', 'limit=2'],
      expectedFirst: { refid: 'D1' },
      expectedCount: 2,
    },
    {
      operation: 'getWithdrawMethods',
      params: { additionalFields: { asset: 'XBT', network: 'Bitcoin' } },
      endpoint: 'WithdrawMethods',
      apiResult: [{ asset: 'XXBT', method: 'Bitcoin', network: 'Bitcoin', minimum: '0.0004' }],
      bodyIncludes: ['asset=XBT', 'network=Bitcoin'],
      expectedFirst: { asset: 'XXBT', method: 'Bitcoin', network: 'Bitcoin', minimum: '0.0004' },
      expectedCount: 1,
    },
    {
      operation: 'getWithdrawAddresses',
      params: { additionalFields: { asset: 'XBT', verified: true, key: 'my-btc' } },
      endpoint: 'WithdrawAddresses',
      apiResult: [{ address: 'bc1qexample', asset: 'XXBT', method: 'Bitcoin', key: 'my-btc', verified: true }],
      bodyIncludes: ['asset=XBT', 'verified=true', 'key=my-btc'],
      expectedFirst: { address: 'bc1qexample', asset: 'XXBT', method: 'Bitcoin', key: 'my-btc', verified: true },
      expectedCount: 1,
    },
    {
      operation: 'getWithdrawInfo',
      params: { asset: 'XBT', key: 'my-btc', amount: '0.725' },
      endpoint: 'WithdrawInfo',
      apiResult: { method: 'Bitcoin', limit: '332.00956139', amount: '0.72485000', fee: '0.00015000' },
      bodyIncludes: ['asset=XBT', 'key=my-btc', 'amount=0.725'],
      expectedFirst: { method: 'Bitcoin', limit: '332.00956139', amount: '0.72485000', fee: '0.00015000' },
      expectedCount: 1,
    },
    {
      operation: 'createWithdrawal',
      params: { asset: 'XBT', key: 'my-btc', amount: '0.725', additionalFields: { maxFee: '0.0002' } },
      endpoint: 'Withdraw',
      apiResult: { refid: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg' },
      bodyIncludes: ['asset=XBT', 'key=my-btc', 'amount=0.725', 'max_fee=0.0002'],
      expectedFirst: { refid: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg' },
      expectedCount: 1,
    },
    {
      operation: 'getWithdrawStatus',
      params: { returnAll: false, limit: 50, additionalFields: {} },
      endpoint: 'WithdrawStatus',
      apiResult: [{ refid: 'W1', status: 'Success' }],
      bodyIncludes: ['cursor=true', 'limit=50'],
      expectedFirst: { refid: 'W1', status: 'Success' },
      expectedCount: 1,
    },
    {
      operation: 'cancelWithdrawal',
      params: { asset: 'XBT', refid: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg' },
      endpoint: 'WithdrawCancel',
      apiResult: true,
      bodyIncludes: ['asset=XBT', 'refid=FTQcuak-V6Za8qrWnhzTx67yYHz8Tg'],
      expectedFirst: { asset: 'XBT', refid: 'FTQcuak-V6Za8qrWnhzTx67yYHz8Tg', cancelled: true, result: true },
      expectedCount: 1,
    },
    {
      operation: 'walletTransfer',
      params: { asset: 'XBT', amount: '0.1', from: 'Spot Wallet', to: 'Futures Wallet' },
      endpoint: 'WalletTransfer',
      apiResult: { refid: 'BOG5AE5-KSCNR4-VPNPEV' },
      bodyIncludes: ['asset=XBT', 'amount=0.1', 'from=Spot%20Wallet', 'to=Futures%20Wallet'],
      expectedFirst: { refid: 'BOG5AE5-KSCNR4-VPNPEV' },
      expectedCount: 1,
    },
  ];

  describe.each(cases)('$operation', (testCase) => {
    it('should call the correct endpoint and return results on success', async () => {
      setParams({ operation: testCase.operation, ...testCase.params });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk(testCase.apiResult));

      const items = [{ json: {} }];
      const result = await executeFundingOperations.call(mockExecuteFunctions, items);

      expect(mockExecuteFunctions.getCredentials).toHaveBeenCalledWith('krakenexchangeApi');
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(1);
      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(options.method).toBe('POST');
      expect(options.url).toBe('https://api.example.com/0/private/' + testCase.endpoint);
      expect(options.headers['API-Key']).toBe('test-key');
      expect(typeof options.headers['API-Sign']).toBe('string');
      expect(options.headers['Content-Type']).toContain('application/x-www-form-urlencoded');
      expect(options.body).toMatch(/^nonce=\d+/);
      for (const fragment of testCase.bodyIncludes) {
        expect(options.body).toContain(fragment);
      }

      expect(result).toHaveLength(testCase.expectedCount);
      expect(result[0].json).toEqual(testCase.expectedFirst);
      expect(result[0].pairedItem).toEqual({ item: 0 });
    });

    it('should throw when Kraken returns a non-empty error array', async () => {
      setParams({ operation: testCase.operation, ...testCase.params });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenErr('EFunding:Unknown asset'));

      await expect(
        executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EFunding:Unknown asset');
    });

    it('should return the error as JSON when continueOnFail is enabled', async () => {
      setParams({ operation: testCase.operation, ...testCase.params });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenErr('EGeneral:Invalid arguments'));

      const result = await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.error).toContain('EGeneral:Invalid arguments');
      expect(result[0].pairedItem).toEqual({ item: 0 });
    });
  });

  describe('signing and transport', () => {
    it('should compute a valid HMAC-SHA512 API-Sign header', async () => {
      const secret = Buffer.from('super-secret-key-material').toString('base64');
      mockExecuteFunctions.getCredentials.mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: secret,
        baseUrl: 'https://api.example.com',
      });
      setParams({ operation: 'getDepositMethods', asset: 'XBT', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk([]));

      await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);

      const options = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      const nonce = /nonce=(\d+)/.exec(options.body)![1];
      const path = '/0/private/DepositMethods';
      const hash = crypto.createHash('sha256').update(nonce + options.body).digest();
      const expected = crypto
        .createHmac('sha512', Buffer.from(secret, 'base64'))
        .update(Buffer.concat([Buffer.from(path, 'utf8'), hash]))
        .digest('base64');
      expect(options.headers['API-Sign']).toBe(expected);
    });

    it('should strip a trailing /0 from the configured base URL', async () => {
      mockExecuteFunctions.getCredentials.mockResolvedValue({
        apiKey: 'test-key',
        baseUrl: 'https://api.kraken.com/0/',
      });
      setParams({ operation: 'getWithdrawMethods', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk([]));

      await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toBe(
        'https://api.kraken.com/0/private/WithdrawMethods',
      );
    });

    it('should use strictly increasing nonces across requests', async () => {
      setParams({ operation: 'getWithdrawMethods', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk([]));

      await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);
      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map((call: any[]) =>
        Number(/nonce=(\d+)/.exec(call[0].body)![1]),
      );
      expect(nonces).toHaveLength(3);
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });

    it('should include the otp parameter when provided', async () => {
      setParams({ operation: 'getDepositMethods', asset: 'XBT', otp: '123456', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk([]));

      await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('otp=123456');
    });

    it('should parse string JSON responses', async () => {
      setParams({ operation: 'createWithdrawal', asset: 'XBT', key: 'my-btc', amount: '1', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(JSON.stringify(krakenOk({ refid: 'ABC' })));

      const result = await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toEqual({ refid: 'ABC' });
    });

    it('should surface Kraken errors embedded in HTTP error responses', async () => {
      setParams({ operation: 'getWithdrawInfo', asset: 'XBT', key: 'my-btc', amount: '1' });
      const httpError: any = new Error('Request failed with status code 400');
      httpError.response = { body: JSON.stringify({ error: ['EAPI:Invalid nonce'] }) };
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(httpError);

      await expect(
        executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EAPI:Invalid nonce');
    });

    it('should wrap generic network errors', async () => {
      setParams({ operation: 'walletTransfer', asset: 'XBT', amount: '1' });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('socket hang up'));

      await expect(
        executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('socket hang up');
    });
  });

  describe('cursor pagination', () => {
    it('should follow next_cursor when returnAll is enabled for deposit status', async () => {
      setParams({ operation: 'getDepositStatus', returnAll: true, additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce(krakenOk({ deposit: [{ refid: 'A' }, { refid: 'B' }], next_cursor: 'cur-2' }))
        .mockResolvedValueOnce(krakenOk({ deposit: [{ refid: 'C' }], next_cursor: null }));

      const result = await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body).toContain('cursor=true');
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body).toContain('cursor=cur-2');
      expect(result.map((r: any) => r.json.refid)).toEqual(['A', 'B', 'C']);
    });

    it('should follow next_cursor when returnAll is enabled for withdrawal status', async () => {
      setParams({ operation: 'getWithdrawStatus', returnAll: true, additionalFields: { asset: 'XBT' } });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce(krakenOk({ withdrawals: [{ refid: 'W1' }], next_cursor: 'n2' }))
        .mockResolvedValueOnce(krakenOk({ withdrawals: [{ refid: 'W2' }] }));

      const result = await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result.map((r: any) => r.json.refid)).toEqual(['W1', 'W2']);
    });

    it('should convert ISO dates in start/end to Unix timestamps', async () => {
      setParams({
        operation: 'getDepositStatus',
        returnAll: false,
        limit: 10,
        additionalFields: { start: '2024-01-01T00:00:00Z', end: '1706745599' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(krakenOk([]));

      await executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]);
      const body = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body;
      expect(body).toContain('start=1704067200');
      expect(body).toContain('end=1706745599');
    });

    it('should reject invalid start dates', async () => {
      setParams({
        operation: 'getWithdrawStatus',
        returnAll: false,
        limit: 10,
        additionalFields: { start: 'not-a-date' },
      });

      await expect(
        executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('Invalid date/timestamp value');
      expect(mockExecuteFunctions.helpers.httpRequest).not.toHaveBeenCalled();
    });
  });

  it('should throw on an unknown operation', async () => {
    setParams({ operation: 'doesNotExist' });
    await expect(
      executeFundingOperations.call(mockExecuteFunctions, [{ json: {} }]),
    ).rejects.toThrow('Unknown operation: doesNotExist');
  });
});

// Assumes executeEarnOperations is exported from the Earn resource module.
import { executeEarnOperations } from '../nodes/KrakenExchange/resources/earn';

describe('Earn Resource', () => {
  let mockExecuteFunctions: any;

  const setParams = (params: Record<string, any>) => {
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _i: number, fallback?: any) => (name in params ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: Buffer.from('test-secret').toString('base64'),
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: { httpRequest: jest.fn(), requestWithAuthentication: jest.fn() },
    };
  });

  describe('getAll', () => {
    it('should list strategies with a limit and send signed request', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 1, filters: { asset: 'DOT', lockType: ['flex'] } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { items: [{ id: 'S1' }, { id: 'S2' }], next_cursor: 'abc' },
      });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json).toEqual({ id: 'S1' });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/private/Earn/Strategies');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(call.headers['API-Sign']).toBeDefined();
      const body = JSON.parse(call.body);
      expect(body.asset).toBe('DOT');
      expect(body.lock_type).toEqual(['flex']);
      expect(body.limit).toBe(1);
      expect(body.nonce).toBeDefined();
    });

    it('should paginate with cursor when returnAll is true', async () => {
      setParams({ operation: 'getAll', returnAll: true, filters: {} });
      mockExecuteFunctions.helpers.httpRequest
        .mockResolvedValueOnce({ error: [], result: { items: [{ id: 'S1' }], next_cursor: 'c2' } })
        .mockResolvedValueOnce({ error: [], result: { items: [{ id: 'S2' }], next_cursor: null } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(2);
      expect(mockExecuteFunctions.helpers.httpRequest).toHaveBeenCalledTimes(2);
      const secondBody = JSON.parse(mockExecuteFunctions.helpers.httpRequest.mock.calls[1][0].body);
      expect(secondBody.cursor).toBe('c2');
    });

    it('should throw on Kraken error array', async () => {
      setParams({ operation: 'getAll', returnAll: false, limit: 10, filters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'EGeneral:Invalid arguments',
      );
    });
  });

  describe('getAllocations', () => {
    it('should return allocations', async () => {
      setParams({
        operation: 'getAllocations',
        allocationOptions: { convertedAsset: 'EUR', hideZeroAllocations: true },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: { converted_asset: 'EUR', total_allocated: '100', items: [] },
      });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.converted_asset).toBe('EUR');
      const body = JSON.parse(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body);
      expect(body.converted_asset).toBe('EUR');
      expect(body.hide_zero_allocations).toBe(true);
    });

    it('should handle errors with continueOnFail', async () => {
      setParams({ operation: 'getAllocations', allocationOptions: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Network error'));

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.error).toBe('Network error');
    });
  });

  describe('create', () => {
    it('should allocate funds', async () => {
      setParams({ operation: 'create', strategyId: 'STRAT-1', amount: '10.5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.success).toBe(true);
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/Earn/Allocate');
      const body = JSON.parse(call.body);
      expect(body.strategy_id).toBe('STRAT-1');
      expect(body.amount).toBe('10.5');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'create', strategyId: 'STRAT-1', amount: '10.5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EEarnings:Insufficient funds'] });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'Insufficient funds',
      );
    });
  });

  describe('getAllocateStatus', () => {
    it('should return pending status', async () => {
      setParams({ operation: 'getAllocateStatus', strategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: true } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json).toEqual({ strategy_id: 'STRAT-1', pending: true });
    });

    it('should throw on HTTP failure', async () => {
      setParams({ operation: 'getAllocateStatus', strategyId: 'STRAT-1' });
      mockExecuteFunctions.helpers.httpRequest.mockRejectedValue(new Error('Request failed'));

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'Request failed',
      );
    });
  });

  describe('delete', () => {
    it('should deallocate funds', async () => {
      setParams({ operation: 'delete', strategyId: 'STRAT-1', amount: '5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: true });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.success).toBe(true);
      expect(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].url).toBe(
        'https://api.example.com/private/Earn/Deallocate',
      );
    });

    it('should surface invalid nonce errors', async () => {
      setParams({ operation: 'delete', strategyId: 'STRAT-1', amount: '5' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });

      await expect(executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }])).rejects.toThrow(
        'EAPI:Invalid nonce',
      );
    });
  });

  describe('getDeallocateStatus', () => {
    it('should return pending status', async () => {
      setParams({ operation: 'getDeallocateStatus', strategyId: 'STRAT-1', otp: '123456' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json).toEqual({ strategy_id: 'STRAT-1', pending: false });
      const body = JSON.parse(mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0].body);
      expect(body.otp).toBe('123456');
    });

    it('should return error item with continueOnFail', async () => {
      setParams({ operation: 'getDeallocateStatus', strategyId: 'STRAT-1' });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      const result = await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result[0].json.error).toContain('EGeneral:Permission denied');
    });
  });

  it('should send strictly increasing nonces', async () => {
    setParams({ operation: 'getAllocateStatus', strategyId: 'STRAT-1' });
    mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { pending: false } });

    await executeEarnOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);

    const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map(
      (c: any[]) => JSON.parse(c[0].body).nonce as number,
    );
    expect(nonces[1]).toBeGreaterThan(nonces[0]);
    expect(nonces[2]).toBeGreaterThan(nonces[1]);
  });
});

describe('Export Resource', () => {
  let mockExecuteFunctions: any;
  let params: Record<string, any>;

  const setParams = (values: Record<string, any>): void => {
    params = values;
    mockExecuteFunctions.getNodeParameter.mockImplementation(
      (name: string, _index: number, fallback?: any) => (params[name] !== undefined ? params[name] : fallback),
    );
  };

  beforeEach(() => {
    mockExecuteFunctions = {
      getNodeParameter: jest.fn(),
      getCredentials: jest.fn().mockResolvedValue({
        apiKey: 'test-key',
        apiSecret: Buffer.from('test-secret').toString('base64'),
        baseUrl: 'https://api.example.com',
      }),
      getInputData: jest.fn().mockReturnValue([{ json: {} }]),
      getNode: jest.fn().mockReturnValue({ name: 'Test Node' }),
      continueOnFail: jest.fn().mockReturnValue(false),
      helpers: {
        httpRequest: jest.fn(),
        requestWithAuthentication: jest.fn(),
        prepareBinaryData: jest.fn().mockImplementation(
          async (buffer: Buffer, fileName: string, mimeType: string) => ({
            data: buffer.toString('base64'),
            fileName,
            mimeType,
          }),
        ),
      },
    };
  });

  describe('create', () => {
    it('should create an export and sign the request', async () => {
      setParams({
        operation: 'create',
        report: 'trades',
        description: 'Q1 export',
        format: 'CSV',
        additionalFields: { fields: 'ordertxid, time ,price', starttm: '2024-01-01T00:00:00Z', endtm: '2024-03-31T00:00:00Z' },
      });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { id: 'TCJA' } });

      const result = await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]);

      expect(result).toHaveLength(1);
      expect(result[0].json.id).toBe('TCJA');
      expect(result[0].json.report).toBe('trades');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.method).toBe('POST');
      expect(call.url).toBe('https://api.example.com/private/AddExport');
      expect(call.headers['API-Key']).toBe('test-key');
      expect(typeof call.headers['API-Sign']).toBe('string');
      expect(call.headers['API-Sign'].length).toBeGreaterThan(0);
      expect(call.body).toContain('nonce=');
      expect(call.body).toContain('report=trades');
      expect(call.body).toContain('fields=ordertxid%2Ctime%2Cprice');
      expect(call.body).toContain('starttm=1704067200');
    });

    it('should throw when Kraken returns an error array', async () => {
      setParams({ operation: 'create', report: 'trades', description: 'Bad', format: 'CSV', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments'] });

      await expect(
        executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Invalid arguments');
    });

    it('should return error item when continueOnFail is enabled', async () => {
      setParams({ operation: 'create', report: 'ledgers', description: 'X', format: 'TSV', additionalFields: {} });
      mockExecuteFunctions.continueOnFail.mockReturnValue(true);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EAPI:Invalid nonce'] });

      const result = await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json.error).toContain('EAPI:Invalid nonce');
    });

    it('should use strictly increasing nonces', async () => {
      setParams({ operation: 'create', report: 'trades', description: 'N', format: 'CSV', additionalFields: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { id: 'A' } });

      await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }, { json: {} }, { json: {} }]);
      const nonces = mockExecuteFunctions.helpers.httpRequest.mock.calls.map(
        (c: any[]) => Number(new URLSearchParams(c[0].body).get('nonce')),
      );
      expect(nonces[1]).toBeGreaterThan(nonces[0]);
      expect(nonces[2]).toBeGreaterThan(nonces[1]);
    });
  });

  describe('getAll', () => {
    it('should list exports and apply status filter and limit', async () => {
      setParams({ operation: 'getAll', report: 'trades', returnAll: false, limit: 1, filters: { status: ['Processed'] } });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({
        error: [],
        result: [
          { id: 'A', status: 'Queued' },
          { id: 'B', status: 'Processed' },
          { id: 'C', status: 'Processed' },
        ],
      });

      const result = await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.id).toBe('B');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/ExportStatus');
      expect(call.body).toContain('report=trades');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'getAll', report: 'ledgers', returnAll: true, filters: {} });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Permission denied'] });

      await expect(
        executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Permission denied');
    });
  });

  describe('get', () => {
    it('should download the export as binary zip', async () => {
      setParams({ operation: 'get', id: 'TCJA', binaryPropertyName: 'data', fileName: '' });
      const zip = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0x01]);
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(zip);

      const result = await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result).toHaveLength(1);
      expect(result[0].json.fileName).toBe('kraken-export-TCJA.zip');
      expect(result[0].binary!.data).toBeDefined();
      expect(mockExecuteFunctions.helpers.prepareBinaryData).toHaveBeenCalledWith(zip, 'kraken-export-TCJA.zip', 'application/zip');
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/RetrieveExport');
      expect(call.encoding).toBe('arraybuffer');
    });

    it('should throw when JSON error is returned instead of zip', async () => {
      setParams({ operation: 'get', id: 'NOPE', binaryPropertyName: 'data', fileName: '' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue(
        Buffer.from(JSON.stringify({ error: ['EQuery:Unknown export'] })),
      );

      await expect(
        executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EQuery:Unknown export');
    });
  });

  describe('delete', () => {
    it('should delete an export', async () => {
      setParams({ operation: 'delete', id: 'TCJA', type: 'delete' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: [], result: { delete: true } });

      const result = await executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]);
      expect(result[0].json).toMatchObject({ id: 'TCJA', type: 'delete', delete: true, success: true });
      const call = mockExecuteFunctions.helpers.httpRequest.mock.calls[0][0];
      expect(call.url).toBe('https://api.example.com/private/RemoveExport');
      expect(call.body).toContain('id=TCJA');
      expect(call.body).toContain('type=delete');
    });

    it('should throw on API error', async () => {
      setParams({ operation: 'delete', id: 'TCJA', type: 'cancel' });
      mockExecuteFunctions.helpers.httpRequest.mockResolvedValue({ error: ['EGeneral:Invalid arguments:type'] });

      await expect(
        executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('EGeneral:Invalid arguments:type');
    });
  });

  describe('credentials', () => {
    it('should throw when API secret is missing', async () => {
      mockExecuteFunctions.getCredentials.mockResolvedValue({ apiKey: 'test-key', baseUrl: 'https://api.example.com' });
      setParams({ operation: 'getAll', report: 'trades', returnAll: true, filters: {} });

      await expect(
        executeExportOperations.call(mockExecuteFunctions, [{ json: {} }]),
      ).rejects.toThrow('API secret');
    });
  });
});
});
