# Multi-Crypto Agent (LINEA, DEEP & SUI)

An AI-powered cryptocurrency information platform built with the Claude Agent SDK, featuring both a modern React web interface and a command-line interface for fetching real-time cryptocurrency data for LINEA, DEEP, and SUI.

## Features

### Web Interface
- 🎨 Modern, responsive React UI with dark theme
- 🔄 **Switch between LINEA, DEEP, and SUI** with a single click
- 💬 Natural language query interface
- 💰 Real-time price display with multiple currency support
- 📊 Detailed market data (market cap, volume, 24h changes)
- 🔄 Cryptocurrency comparison tool
- ⚡ Live API status indicator

### CLI & Agent Features
- 🤖 Conversational AI powered by Claude Opus 4.5
- 📈 All-time high/low information
- 🪙 Supply information (circulating, total, max)
- 🌍 Multi-currency support (USD, EUR, GBP, BTC, ETH, etc.)
- 🔧 MCP-based tool architecture

## Prerequisites

- Node.js (v18 or higher recommended)
- Yarn package manager
- Anthropic API key ([Get one here](https://console.anthropic.com/))

## Installation

1. Clone or navigate to this directory:
```bash
cd /Users/woodylewis/claude/agent2
```

2. Install dependencies:
```bash
yarn install
```

3. Set up your Anthropic API key:
```bash
export ANTHROPIC_API_KEY='your-api-key-here'
```

Or create a `.env` file:
```bash
echo "ANTHROPIC_API_KEY=your-api-key-here" > .env
```

## Usage

### Web Interface (Recommended)

Start both the backend API server and React frontend:
```bash
yarn start
```

This will launch:
- Backend API server at `http://localhost:3001`
- React frontend at `http://localhost:3000`

Open your browser and navigate to `http://localhost:3000` to use the web interface.

### Running Separately

**Start only the backend API:**
```bash
yarn server
```

**Start only the frontend:**
```bash
yarn dev
```

### Command Line Interface

Run the CLI agent with a default query:
```bash
yarn cli
```

Run example queries:
```bash
yarn examples
```

### Custom CLI Usage

Use the agent programmatically in your own code:

```typescript
import { runLineaAgent } from "./linea-agent";

// Ask any question about LINEA
await runLineaAgent("What is the current price of LINEA in EUR?");
```

## Project Structure

```
agent2/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── PriceCard.tsx        # Price display component
│   │   │   ├── QueryInterface.tsx   # Natural language query UI
│   │   │   └── ComparisonCard.tsx   # Crypto comparison UI
│   │   ├── styles/          # Component styles
│   │   ├── App.tsx          # Main App component
│   │   ├── main.tsx         # React entry point
│   │   └── index.css        # Global styles
│   └── index.html           # HTML template
├── server.ts                # Express API server
├── linea-agent.ts          # CLI agent implementation
├── examples.ts             # Example CLI usage
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## API Endpoints

The backend server exposes the following REST API endpoints:

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "LINEA Crypto Agent API is running"
}
```

### `POST /api/query`
Query the agent with natural language.

**Request:**
```json
{
  "query": "What is the current price of LINEA?"
}
```

**Response:**
```json
{
  "success": true,
  "response": "...",
  "cost": 0.0123,
  "duration": 1234,
  "turns": 2
}
```

### `GET /api/price?crypto=LINEA&currency=USD`
Get current cryptocurrency price.

**Query Parameters:**
- `crypto` (optional): Cryptocurrency symbol - LINEA, DEEP, or SUI (default: LINEA)
- `currency` (optional): Target currency (default: USD)

### `GET /api/detailed?crypto=DEEP&currency=USD`
Get detailed market information.

**Query Parameters:**
- `crypto` (optional): Cryptocurrency symbol - LINEA, DEEP, or SUI (default: LINEA)
- `currency` (optional): Target currency (default: USD)

### `GET /api/compare?baseCrypto=LINEA&compareWith=bitcoin&currency=USD`
Compare cryptocurrency with another.

**Query Parameters:**
- `baseCrypto` (optional): Base cryptocurrency - LINEA, DEEP, or SUI (default: LINEA)
- `compareWith` (required): Cryptocurrency to compare (e.g., "bitcoin", "ethereum")
- `currency` (optional): Target currency (default: USD)

## Available Agent Tools

The agent has access to three specialized MCP tools that support LINEA, DEEP, and SUI:

### 1. `get_crypto_price`
Fetches current cryptocurrency price and basic market data for LINEA, DEEP, or SUI.

**Parameters:**
- `crypto`: Cryptocurrency symbol (LINEA, DEEP, or SUI)
- `currency` (optional): Target currency (default: USD)

### 2. `get_crypto_detailed_info`
Retrieves comprehensive market information including:
- All-time high/low
- Market cap rank
- Supply information
- Description and links

**Parameters:**
- `crypto`: Cryptocurrency symbol (LINEA, DEEP, or SUI)
- `currency` (optional): Target currency (default: USD)

### 3. `compare_cryptos`
Compares LINEA, DEEP, or SUI with another cryptocurrency.

**Parameters:**
- `baseCrypto`: Base cryptocurrency (LINEA, DEEP, or SUI)
- `compareWith`: Cryptocurrency to compare (e.g., "bitcoin", "ethereum")
- `currency` (optional): Target currency (default: USD)

## Example Queries

The agent understands natural language queries for LINEA, DEEP, and SUI:

- "What is the current price of LINEA?"
- "Show me DEEP price in USD and EUR"
- "Give me detailed information about SUI"
- "Compare DEEP with Bitcoin"
- "How does SUI compare to Ethereum?"
- "What's the market cap and 24h volume for LINEA?"
- "Has DEEP gone up or down in the last 24 hours?"

Simply select your cryptocurrency of choice (LINEA, DEEP, or SUI) in the header, and all queries will automatically apply to that cryptocurrency!

## Technology Stack

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **CSS3** - Modern styling with CSS variables

### Backend
- **Express** - Web server framework
- **Claude Agent SDK** - AI agent orchestration
- **TypeScript** - Type safety
- **Node.js** - Runtime environment

### Data Source
- **CoinGecko API** - Free cryptocurrency data (no auth required)

## Available Scripts

| Command | Description |
|---------|-------------|
| `yarn start` | Start both frontend and backend concurrently |
| `yarn dev` | Start Vite development server (frontend only) |
| `yarn server` | Start backend API server with hot reload |
| `yarn server:start` | Start backend API server (no hot reload) |
| `yarn cli` | Run CLI agent with default query |
| `yarn examples` | Run example CLI queries |
| `yarn build` | Build React app for production |
| `yarn preview` | Preview production build |

## Environment Variables

Create a `.env` file in the root directory:

```env
# Required
ANTHROPIC_API_KEY=your-api-key-here

# Optional
PORT=3001
```

## Quick Tips

💡 **Getting Started**
- The app runs at `http://localhost:3000` after `yarn start`
- Backend API runs at `http://localhost:3001`

🔄 **Switching Cryptocurrencies**
- Use the dropdown in the header to instantly switch between LINEA, DEEP, and SUI
- All features auto-update when you change cryptocurrencies
- Price cards, queries, and comparisons all adapt to your selection

⚡ **Performance**
- Responses typically take 3-5 seconds with Claude Sonnet 4.5
- API costs and response times are displayed for transparency
- The agent uses up to 5 reasoning turns for complex queries

🔧 **Adding More Cryptocurrencies**
- Update the `CRYPTO_IDS` mapping in `server.ts:18`
- Add the new option to the dropdown in `client/src/App.tsx:44-46`
- Update TypeScript types in all component files
- That's it! The agent will automatically support the new crypto

💰 **Cost Management**
- Each query shows the exact API cost
- Sonnet 4.5 is more cost-effective than Opus while still being highly capable
- Simple queries (price checks) are cheaper than complex ones (analysis/predictions)

## Notes

- **LINEA** must be listed on CoinGecko with the identifier "linea"
- **DEEP** must be listed on CoinGecko with the identifier "deep"
- **SUI** must be listed on CoinGecko with the identifier "sui"
- If any cryptocurrency is not found, the CoinGecko ID may need to be adjusted in `server.ts` (see the `CRYPTO_IDS` mapping at line 18)
- Rate limits apply to the CoinGecko API (typically 10-30 requests/minute for free tier)
- The agent uses Claude Opus 4.5 model by default
- API costs are displayed for each query in the web interface

## Troubleshooting

### "Could not find LINEA/DEEP/SUI price data"
The cryptocurrency might not be listed on CoinGecko or has a different identifier:
1. Visit [CoinGecko](https://www.coingecko.com) and search for the cryptocurrency (LINEA, DEEP, or SUI)
2. Check the cryptocurrency's ID in the URL
3. Update the `CRYPTO_IDS` mapping in `server.ts:18` with the correct CoinGecko ID
   - Example: `LINEA: "linea"`, `DEEP: "deepcoin"`, or `SUI: "sui"` (adjust based on actual listing)

### API Key Not Found
Make sure your Anthropic API key is set:
```bash
echo $ANTHROPIC_API_KEY
```

If empty, export it:
```bash
export ANTHROPIC_API_KEY='your-key-here'
```

### Port Already in Use
If port 3000 or 3001 is already in use:
1. Change the port in `vite.config.ts` (frontend)
2. Set `PORT` environment variable for backend
3. Or kill the process using the port

### Rate Limiting
If you're making many requests, add delays between queries or consider upgrading to CoinGecko Pro API.

## Development

To contribute or modify:

1. **Frontend development:**
   - Components are in `client/src/components/`
   - Styles are in `client/src/styles/`
   - Run `yarn dev` for hot reload

2. **Backend development:**
   - Server logic is in `server.ts`
   - Agent tools are defined in the MCP server
   - Run `yarn server` for hot reload

3. **Agent development:**
   - CLI agent is in `linea-agent.ts`
   - Tool definitions can be modified in both `server.ts` and `linea-agent.ts`

## License

This project is provided as-is for educational and development purposes.

## Links

- [Claude Agent SDK Documentation](https://platform.claude.com/docs/en/agent-sdk/overview.md)
- [CoinGecko API](https://www.coingecko.com/api)
- [Anthropic Console](https://console.anthropic.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)
