# Quick Start Guide

Get started with the LINEA Crypto Agent in 3 simple steps!

## 1. Set Up Your API Key

```bash
export ANTHROPIC_API_KEY='your-api-key-here'
```

Or create a `.env` file:
```bash
echo "ANTHROPIC_API_KEY=your-api-key-here" > .env
```

Get your API key from: https://console.anthropic.com/

## 2. Install Dependencies

```bash
yarn install
```

## 3. Start the Application

```bash
yarn start
```

This will start both the backend API server and the React frontend.

## Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the LINEA Crypto Agent dashboard!

## What You Can Do

### Web Interface
- Ask questions in natural language
- View real-time LINEA prices
- Compare LINEA with other cryptocurrencies
- See detailed market information

### Example Questions
- "What is the current price of LINEA?"
- "Compare LINEA with Bitcoin"
- "Show me detailed market information about LINEA"

## Troubleshooting

### API Not Running?
Make sure your Anthropic API key is set correctly:
```bash
echo $ANTHROPIC_API_KEY
```

### Port Already in Use?
Kill the process or change ports in `vite.config.ts` and `.env`

### Need Help?
Check the full README.md for detailed documentation.

## Next Steps

- Try the CLI version: `yarn cli`
- Run examples: `yarn examples`
- Customize the UI in `client/src/`
- Add more tools in `server.ts`

Enjoy exploring cryptocurrency data with AI! 🚀
