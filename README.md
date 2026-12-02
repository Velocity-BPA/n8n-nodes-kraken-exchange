# n8n-nodes-kraken-exchange

> **[Velocity BPA Licensing Notice]**
>
> This n8n node is licensed under the Business Source License 1.1 (BSL 1.1).
>
> Use of this node by for-profit organizations in production environments requires a commercial license from Velocity BPA.
>
> For licensing information, visit https://velobpa.com/licensing or contact licensing@velobpa.com.

This n8n community node integrates with the Kraken Exchange REST API. It provides 8 resources (Market, Order, Trade, Account, Ledger, Deposit, Withdrawal, and Earn) so you can retrieve market data, place and manage orders, review trade and ledger history, manage funding, and allocate funds to Earn strategies from your n8n workflows. Authentication uses a Kraken API key and private key pair, and request signing is handled by the node.

![n8n Community Node](https://img.shields.io/badge/n8n-Community%20Node-blue)
![License](https://img.shields.io/badge/license-BSL--1.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Kraken](https://img.shields.io/badge/Kraken-Exchange-blueviolet)
![Crypto Trading](https://img.shields.io/badge/Crypto-Trading-orange)
![API Key Auth](https://img.shields.io/badge/auth-API%20Key-green)

## Features

- **Market Data** - Access server time, system status, assets, tradable pairs, tickers, OHLC candles, order books, recent trades, and spreads
- **Order Management** - Place, edit, and cancel orders individually or in batches, and query open and closed orders
- **Trade History** - Retrieve trade history, query specific trades, view open positions, and check fee volume
- **Account Balances** - Fetch account balances, extended balances (including held amounts), and trade balance
- **Ledger & Reports** - Query ledger entries and request, check, retrieve, or delete export reports
- **Funding Operations** - Look up deposit methods, addresses, and statuses, and manage withdrawals and wallet transfers
- **Earn Strategies** - List Earn strategies and allocations, and allocate or deallocate funds with status tracking
- **Secure Authentication** - API key and private key signing, with optional two-factor password support

## Installation

### Community Nodes (Recommended)

1. Open n8n
2. Go to **Settings** → **Community Nodes**
3. Click **Install a community node**
4. Enter `n8n-nodes-kraken-exchange`
5. Click **Install**

### Manual Installation

```bash
cd ~/.n8n
npm install n8n-nodes-kraken-exchange
```

### Development Installation

```bash
git clone https://github.com/Velocity-BPA/n8n-nodes-kraken-exchange.git
cd n8n-nodes-kraken-exchange
npm install
npm run build
mkdir -p ~/.n8n/custom
ln -s $(pwd) ~/.n8n/custom/n8n-nodes-kraken-exchange
n8n start
```

## Credentials Setup

Create an API key in your Kraken account under **Security** → **API**. Grant only the permissions your workflows need (for example, Query Funds, Query Open Orders & Trades, Create & Modify Orders, Withdraw Funds).

| Field | Description | Required |
|-------|-------------|----------|
| API Key | Your Kraken API key, sent in the `API-Key` header | Yes |
| API Secret | Your Kraken base64-encoded private key, used to sign private requests (`API-Sign`) | Yes |
| Two-Factor Password | Static two-factor password (`otp`), only needed if 2FA is enabled for the API key | No |

> **Security tip:** Never enable withdrawal permissions on a key unless your workflow requires it. Restrict the key by IP address where possible.

## Resources & Operations

### 1. Market

| Operation | Description |
|-----------|-------------|
| Get Server Time | Get the Kraken server time |
| Get System Status | Get the current system status and trading mode |
| Get Asset Info | Get information about available assets |
| Get Tradable Asset Pairs | Get tradable asset pairs and their details |
| Get Ticker Information | Get ticker data for one or more pairs |
| Get OHLC Data | Get OHLC candle data for a pair and interval |
| Get Order Book | Get the order book depth for a pair |
| Get Recent Trades | Get recent public trades for a pair |
| Get Recent Spreads | Get recent spread data for a pair |

### 2. Order

| Operation | Description |
|-----------|-------------|
| Add Order | Place a new order (market, limit, stop-loss, take-profit, etc.) |
| Add Order Batch | Place multiple orders for a single pair in one request |
| Edit Order | Edit the price or volume of an existing open order |
| Cancel Order | Cancel an open order by transaction ID or user reference |
| Cancel Order Batch | Cancel multiple orders in one request |
| Cancel All Orders | Cancel all open orders |
| Cancel All Orders After | Set a dead man's switch timer to cancel all orders after a timeout |
| Get Open Orders | Retrieve currently open orders |
| Get Closed Orders | Retrieve closed orders |
| Query Orders Info | Retrieve information about specific orders |

### 3. Trade

| Operation | Description |
|-----------|-------------|
| Get Trades History | Retrieve the account's trade history |
| Query Trades Info | Retrieve information about specific trades |
| Get Open Positions | Retrieve open margin positions |
| Get Trade Volume | Get 30-day trade volume and fee tier information |

### 4. Account

| Operation | Description |
|-----------|-------------|
| Get Account Balance | Retrieve all cash balances, net of pending withdrawals |
| Get Extended Balance | Retrieve extended balances, including credits and held amounts |
| Get Trade Balance | Retrieve a summary of collateral balances, margin position valuations, and equity |

### 5. Ledger

| Operation | Description |
|-----------|-------------|
| Get Ledgers | Retrieve ledger entries with optional filters |
| Query Ledgers | Retrieve information about specific ledger entries |
| Request Export Report | Request an export of trades or ledgers data |
| Get Export Report Status | Get the status of requested data exports |
| Retrieve Export Report | Download a processed data export |
| Delete Export Report | Cancel or delete a data export |

### 6. Deposit

| Operation | Description |
|-----------|-------------|
| Get Deposit Methods | Retrieve available deposit methods for an asset |
| Get Deposit Addresses | Retrieve or generate deposit addresses for a method |
| Get Deposit Status | Retrieve information about recent deposits |

### 7. Withdrawal

| Operation | Description |
|-----------|-------------|
| Get Withdrawal Methods | Retrieve available withdrawal methods for an asset |
| Get Withdrawal Addresses | Retrieve the withdrawal addresses on file |
| Get Withdrawal Information | Retrieve fee and limit information for a prospective withdrawal |
| Withdraw Funds | Submit a withdrawal request to a saved address key |
| Get Withdrawal Status | Retrieve information about recent withdrawals |
| Cancel Withdrawal | Cancel a pending withdrawal |
| Wallet Transfer | Transfer funds from the Spot wallet to the Futures wallet |

### 8. Earn

| Operation | Description |
|-----------|-------------|
| List Strategies | List the available Earn strategies |
| List Allocations | List the account's Earn allocations |
| Allocate Funds | Allocate funds to an Earn strategy |
| Deallocate Funds | Deallocate funds from an Earn strategy |
| Get Allocation Status | Get the status of the last allocation request for a strategy |
| Get Deallocation Status | Get the status of the last deallocation request for a strategy |

## Usage Examples

### Get Ticker Information for BTC/USD

```javascript
{
  "resource": "market",
  "operation": "getTickerInformation",
  "pair": "XBTUSD"
}
```

### Place a Limit Buy Order

```javascript
{
  "resource": "order",
  "operation": "addOrder",
  "pair": "XBTUSD",
  "type": "buy",
  "ordertype": "limit",
  "volume": "0.01",
  "price": "60000.0",
  "additionalFields": {
    "validate": true,
    "userref": 1001
  }
}
```

Setting `validate` to `true` validates the order without submitting it, which is useful for testing.

### Retrieve Account Balance

```javascript
{
  "resource": "account",
  "operation": "getAccountBalance"
}

// Example output
{
  "ZUSD": "2500.0000",
  "XXBT": "0.1250000000",
  "XETH": "3.2000000000"
}
```

### Request a Ledger Export Report

```javascript
{
  "resource": "ledger",
  "operation": "requestExportReport",
  "report": "ledgers",
  "description": "Monthly ledger export",
  "format": "CSV",
  "additionalFields": {
    "starttm": 1704067200,
    "endtm": 1706745600
  }
}
```

## Error Handling

| Error | Description | Solution |
|-------|-------------|----------|
| EAPI:Invalid key | The API key is invalid or malformed | Verify the API key in your credentials and confirm it has not been deleted |
| EAPI:Invalid signature | The request signature could not be verified | Check that the API Secret is copied correctly in full (base64 string) |
| EAPI:Invalid nonce | The nonce was not higher than previously used values | Avoid using the same API key in multiple concurrent workflows, or enable a nonce window on the key |
| EGeneral:Permission denied | The API key lacks the required permission | Update the key permissions in Kraken's Security → API settings |
| EOrder:Insufficient funds | Not enough available balance to place the order | Check available balance with Get Extended Balance and reduce the volume |
| EAPI:Rate limit exceeded | Too many requests in a short period | Add delays between requests or use Wait/batch operations in your workflow |

## Development

```bash
npm install
npm run build
npm test
npm run lint
npm run dev
```

## Author

**Velocity BPA**
- Website: [velobpa.com](https://velobpa.com)
- GitHub: [Velocity-BPA](https://github.com/Velocity-BPA)

## Licensing

This n8n community node is licensed under the **Business Source License 1.1**.

### Free Use
Permitted for personal, educational, research, and internal business use.

### Commercial Use
Use of this node within any SaaS, PaaS, hosted platform, managed service, or paid automation offering requires a commercial license.

For licensing inquiries: **licensing@velobpa.com**

See [LICENSE](LICENSE), [COMMERCIAL_LICENSE.md](COMMERCIAL_LICENSE.md), and [LICENSING_FAQ.md](LICENSING_FAQ.md) for details.

## Contributing

Contributions are welcome! Please ensure:

1. Code follows existing style conventions
2. All tests pass (`npm test`)
3. Linting passes (`npm run lint`)
4. Documentation is updated for new features
5. Commit messages are descriptive

## Support

- **Issues**: [GitHub Issues](https://github.com/Velocity-BPA/n8n-nodes-kraken-exchange/issues)
- **Kraken API Documentation**: [docs.kraken.com/api](https://docs.kraken.com/api/)
- **n8n Community**: [community.n8n.io](https://community.n8n.io)