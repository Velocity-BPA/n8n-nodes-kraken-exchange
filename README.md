# n8n-nodes-kraken-exchange

> **[Velocity BPA Licensing Notice]**
>
> This n8n node is licensed under the Business Source License 1.1 (BSL 1.1).
>
> Use of this node by for-profit organizations in production environments requires a commercial license from Velocity BPA.
>
> For licensing information, visit https://velobpa.com/licensing or contact licensing@velobpa.com.

This n8n community node integrates with the Kraken cryptocurrency exchange REST API. It provides 8 resources (Market, Order, Trade, Account, Ledger, Funding, Earn, and Export) covering public market data, order placement and management, trade history, balances, ledger queries, deposits and withdrawals, Earn staking strategies, and data export reports. It lets you build crypto trading, monitoring, reconciliation, and reporting workflows in n8n.

![n8n Community Node](https://img.shields.io/badge/n8n-Community%20Node-blue)
![License](https://img.shields.io/badge/license-BSL--1.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Kraken](https://img.shields.io/badge/Kraken-REST%20API-5741d9)
![Crypto Exchange](https://img.shields.io/badge/Crypto-Exchange-orange)
![Trading](https://img.shields.io/badge/Trading-Automation-green)

## Features

- **Public Market Data** - Access server time, system status, assets, tradable pairs, tickers, OHLC candles, order books, recent trades, and spreads without exposing trading permissions
- **Full Order Lifecycle** - Place, batch, edit, and cancel orders, including cancel-all and the cancel-all-after dead man's switch
- **Trade & Position Insights** - Query trade history, specific trades, open positions, and fee/volume tiers
- **Account Balances** - Retrieve balances, extended balances, and trade balance (margin) information
- **Ledger Queries** - List and query ledger entries for accounting, auditing, and reconciliation
- **Funding Management** - Manage deposit methods and addresses, check deposit and withdrawal status, withdraw funds, and make wallet transfers
- **Earn Strategies** - List strategies, allocate and deallocate funds, and monitor allocation status
- **Data Exports** - Request, check, download, and delete trade and ledger export reports
- **Secure Authentication** - API key and private key signing handled automatically, with optional two-factor (OTP) support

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

Create an API key in your Kraken account under **Security** → **API**. Grant only the permissions your workflows need (for example, Query Funds, Create & Modify Orders, or Withdraw Funds).

| Field | Description | Required |
|-------|-------------|----------|
| API Key | Your Kraken API key, sent in the `API-Key` header | Yes (private endpoints) |
| API Secret | Your base64-encoded Kraken private key, used to sign requests (HMAC-SHA512) | Yes (private endpoints) |
| OTP | Two-factor password, only if two-factor authentication is enabled for the API key | No |

> Public Market endpoints do not require authentication, but credentials must still be selected on the node. Never share your API secret, and use IP whitelisting and minimal permissions where possible.

## Resources & Operations

### 1. Market

| Operation | Description |
|-----------|-------------|
| Get Server Time | Get the Kraken server time |
| Get System Status | Get the current system status and trading mode |
| Get Asset Info | Get information about available assets |
| Get Tradable Asset Pairs | Get tradable asset pairs and their details |
| Get Ticker Information | Get ticker data for one or more pairs |
| Get OHLC Data | Get OHLC candle data for a pair |
| Get Order Book | Get order book depth for a pair |
| Get Recent Trades | Get the most recent public trades for a pair |
| Get Recent Spreads | Get recent spread data for a pair |

### 2. Order

| Operation | Description |
|-----------|-------------|
| Add Order | Place a new order (market, limit, stop-loss, take-profit, etc.) |
| Add Order Batch | Place multiple orders in a single request |
| Edit Order | Modify the price or volume of an open order |
| Cancel Order | Cancel an open order by transaction ID or user reference |
| Cancel Order Batch | Cancel multiple orders in a single request |
| Cancel All Orders | Cancel all open orders |
| Cancel All Orders After | Set a dead man's switch timer to cancel all orders after a timeout |
| Get Open Orders | List currently open orders |
| Get Closed Orders | List closed orders |
| Query Orders Info | Retrieve details for specific orders |

### 3. Trade

| Operation | Description |
|-----------|-------------|
| Get Trades History | List executed trades with optional filters |
| Query Trades Info | Retrieve details for specific trades |
| Get Open Positions | List open margin positions |
| Get Trade Volume | Get 30-day trade volume and fee tier information |

### 4. Account

| Operation | Description |
|-----------|-------------|
| Get Account Balance | Get balances for all assets |
| Get Extended Balance | Get extended balances, including held amounts and credit |
| Get Trade Balance | Get trade balance and margin information |
| Get WebSockets Token | Generate a token for authenticated WebSocket connections |

### 5. Ledger

| Operation | Description |
|-----------|-------------|
| Get Ledgers | List ledger entries with optional asset, type, and time filters |
| Query Ledgers | Retrieve specific ledger entries by ID |

### 6. Funding

| Operation | Description |
|-----------|-------------|
| Get Deposit Methods | List available deposit methods for an asset |
| Get Deposit Addresses | Get or generate deposit addresses |
| Get Deposit Status | Get the status of recent deposits |
| Get Withdrawal Methods | List available withdrawal methods for an asset |
| Get Withdrawal Addresses | List withdrawal addresses on the account |
| Get Withdrawal Information | Get fee and limit information for a withdrawal |
| Withdraw Funds | Submit a withdrawal request |
| Get Withdrawal Status | Get the status of recent withdrawals |
| Cancel Withdrawal | Cancel a pending withdrawal |
| Wallet Transfer | Transfer funds from the Spot wallet to the Futures wallet |

### 7. Earn

| Operation | Description |
|-----------|-------------|
| List Strategies | List available Earn strategies |
| List Allocations | List current allocations to Earn strategies |
| Allocate Funds | Allocate funds to an Earn strategy |
| Deallocate Funds | Deallocate funds from an Earn strategy |
| Get Allocation Status | Check the status of a pending allocation |
| Get Deallocation Status | Check the status of a pending deallocation |

### 8. Export

| Operation | Description |
|-----------|-------------|
| Request Export Report | Request a trades or ledgers export report |
| Get Export Status | Get the status of requested export reports |
| Retrieve Export | Download a processed export report |
| Delete Export Report | Cancel or delete an export report |

## Usage Examples

### Get Ticker Information for BTC/USD

```javascript
// Node configuration
{
  "resource": "market",
  "operation": "getTickerInformation",
  "pair": "XBTUSD"
}

// Example output
{
  "XXBTZUSD": {
    "a": ["64250.10000", "1", "1.000"],
    "b": ["64250.00000", "2", "2.000"],
    "c": ["64250.10000", "0.00200000"],
    "v": ["1520.43210000", "5120.98760000"]
  }
}
```

### Place a Limit Order

```javascript
{
  "resource": "order",
  "operation": "addOrder",
  "pair": "XBTUSD",
  "type": "buy",
  "orderType": "limit",
  "volume": "0.05",
  "price": "60000.0",
  "additionalFields": {
    "timeInForce": "GTC",
    "userref": 1001,
    "validate": false
  }
}
```

### Set a Dead Man's Switch

```javascript
{
  "resource": "order",
  "operation": "cancelAllOrdersAfter",
  "timeout": 60
}
// Re-run on a schedule (e.g., every 30 seconds) to keep orders alive.
// Set timeout to 0 to disable the timer.
```

### Request a Ledger Export Report

```javascript
{
  "resource": "export",
  "operation": "requestExportReport",
  "report": "ledgers",
  "description": "Monthly ledger export",
  "format": "CSV",
  "fields": "all",
  "starttm": 1706745600,
  "endtm": 1709251199
}
```

## Error Handling

| Error | Description | Solution |
|-------|-------------|----------|
| EAPI:Invalid key | The API key is invalid or malformed | Verify the API key in your credentials and make sure it has not been deleted |
| EAPI:Invalid signature | The request signature could not be validated | Check that the API secret is correct and copied in full without extra whitespace |
| EAPI:Invalid nonce | The nonce was not higher than the previous request | Avoid sending parallel requests with the same key; use a dedicated API key per workflow |
| EAPI:Rate limit exceeded | Too many API calls in a short period | Add delays or reduce the request frequency; check your account's verification tier limits |
| EGeneral:Permission denied | The API key lacks the required permission | Enable the needed permission for the key in Kraken's API settings |
| EOrder:Insufficient funds | The account has insufficient balance for the order | Check the balance and reduce the order volume |
| EService:Unavailable | Kraken is temporarily unavailable or in maintenance | Check the System Status operation and retry later |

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