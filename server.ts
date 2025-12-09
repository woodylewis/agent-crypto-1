import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { query, createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Cryptocurrency ID mapping
const CRYPTO_IDS: Record<string, string> = {
  LINEA: "linea",
  DEEP: "deep", // This might need adjustment based on actual CoinGecko listing
  SUI: "sui"
};

/**
 * MCP Server with tools to fetch cryptocurrency price information
 */
const cryptoServer = createSdkMcpServer({
  name: "crypto-tools",
  version: "2.0.0",
  tools: [
    tool(
      "get_crypto_price",
      "Fetch current cryptocurrency price and market data for LINEA, DEEP, or SUI",
      {
        crypto: z.enum(["LINEA", "DEEP", "SUI"]).describe("Cryptocurrency symbol (LINEA, DEEP, or SUI)"),
        currency: z.string().optional().default("USD").describe("Target currency for price (USD, EUR, GBP, etc.)")
      },
      async (args) => {
        try {
          const vs = args.currency.toLowerCase();
          const cryptoId = CRYPTO_IDS[args.crypto];

          const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${cryptoId}&vs_currencies=${vs}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;

          if (!data[cryptoId]) {
            return {
              content: [{
                type: "text",
                text: `Could not find ${args.crypto} price data. The cryptocurrency might not be listed on CoinGecko or has a different identifier.`
              }]
            };
          }

          const priceData = data[cryptoId];
          const price = priceData[vs];
          const marketCap = priceData[`${vs}_market_cap`];
          const volume = priceData[`${vs}_24h_vol`];
          const change24h = priceData[`${vs}_24h_change`];

          const result = {
            symbol: args.crypto,
            currency: args.currency.toUpperCase(),
            price: price,
            marketCap: marketCap,
            volume24h: volume,
            change24h: change24h,
            formattedText: `${args.crypto} Price: ${args.currency.toUpperCase()} ${price?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) || 'N/A'}`
          };

          return {
            content: [{
              type: "text",
              text: JSON.stringify(result)
            }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `Error fetching ${args.crypto} price: ${error instanceof Error ? error.message : String(error)}`
            }]
          };
        }
      }
    ),

    tool(
      "get_crypto_detailed_info",
      "Fetch detailed market information about LINEA, DEEP, or SUI including all-time high, circulating supply, and more",
      {
        crypto: z.enum(["LINEA", "DEEP", "SUI"]).describe("Cryptocurrency symbol (LINEA, DEEP, or SUI)"),
        currency: z.string().optional().default("USD").describe("Target currency for price data")
      },
      async (args) => {
        try {
          const cryptoId = CRYPTO_IDS[args.crypto];
          const response = await fetch(
            `https://api.coingecko.com/api/v3/coins/${cryptoId}?localization=false&tickers=false&community_data=true&developer_data=false`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;
          const vs = args.currency.toLowerCase();

          const marketData = data.market_data;

          const detailedInfo = {
            symbol: args.crypto,
            name: data.name,
            currency: args.currency.toUpperCase(),
            currentPrice: marketData?.current_price?.[vs],
            marketCapRank: marketData?.market_cap_rank,
            marketCap: marketData?.market_cap?.[vs],
            totalVolume: marketData?.total_volume?.[vs],
            ath: marketData?.ath?.[vs],
            athChange: marketData?.ath_change_percentage?.[vs],
            atl: marketData?.atl?.[vs],
            atlChange: marketData?.atl_change_percentage?.[vs],
            circulatingSupply: marketData?.circulating_supply,
            totalSupply: marketData?.total_supply,
            maxSupply: marketData?.max_supply,
            priceChange24h: marketData?.price_change_percentage_24h,
            priceChange7d: marketData?.price_change_percentage_7d,
            priceChange30d: marketData?.price_change_percentage_30d,
            description: data.description?.en,
            homepage: data.links?.homepage?.[0],
            blockchainSite: data.links?.blockchain_site?.filter((site: string) => site)?.[0]
          };

          return {
            content: [{
              type: "text",
              text: JSON.stringify(detailedInfo)
            }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `Error fetching detailed ${args.crypto} information: ${error instanceof Error ? error.message : String(error)}`
            }]
          };
        }
      }
    ),

    tool(
      "compare_cryptos",
      "Compare LINEA, DEEP, or SUI with another cryptocurrency",
      {
        baseCrypto: z.enum(["LINEA", "DEEP", "SUI"]).describe("Base cryptocurrency (LINEA, DEEP, or SUI)"),
        compareWith: z.string().describe("Cryptocurrency to compare with (e.g., bitcoin, ethereum, cardano)"),
        currency: z.string().optional().default("USD").describe("Target currency for comparison")
      },
      async (args) => {
        try {
          const vs = args.currency.toLowerCase();
          const baseCryptoId = CRYPTO_IDS[args.baseCrypto];
          const compareId = args.compareWith.toLowerCase();

          const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${baseCryptoId},${compareId}&vs_currencies=${vs}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;

          if (!data[baseCryptoId]) {
            return {
              content: [{
                type: "text",
                text: `Could not find ${args.baseCrypto} price data.`
              }]
            };
          }

          if (!data[compareId]) {
            return {
              content: [{
                type: "text",
                text: `Could not find price data for ${args.compareWith}.`
              }]
            };
          }

          const baseData = data[baseCryptoId];
          const compareData = data[compareId];

          const comparison = {
            base: {
              symbol: args.baseCrypto,
              price: baseData[vs],
              marketCap: baseData[`${vs}_market_cap`],
              volume24h: baseData[`${vs}_24h_vol`],
              change24h: baseData[`${vs}_24h_change`]
            },
            comparison: {
              symbol: args.compareWith.toUpperCase(),
              price: compareData[vs],
              marketCap: compareData[`${vs}_market_cap`],
              volume24h: compareData[`${vs}_24h_vol`],
              change24h: compareData[`${vs}_24h_change`]
            },
            ratio: {
              oneComparisonInBase: compareData[vs] / baseData[vs],
              oneBaseInComparison: baseData[vs] / compareData[vs]
            },
            currency: args.currency.toUpperCase()
          };

          return {
            content: [{
              type: "text",
              text: JSON.stringify(comparison)
            }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `Error comparing cryptocurrencies: ${error instanceof Error ? error.message : String(error)}`
            }]
          };
        }
      }
    )
  ]
});

/**
 * Helper function to run the agent with a query
 */
async function runAgent(userQuery: string): Promise<any> {
  let finalResult: any = null;

  console.log(`[Agent] Starting query processing...`);

  for await (const message of query({
    prompt: userQuery,
    options: {
      mcpServers: { "crypto-tools": cryptoServer },
      allowedTools: [
        "mcp__crypto-tools__get_crypto_price",
        "mcp__crypto-tools__get_crypto_detailed_info",
        "mcp__crypto-tools__compare_cryptos"
      ],
      maxTurns: 5, // Reduced from 10 to speed up
      model: "claude-sonnet-4-5-20250929" // Using Sonnet instead of Opus for faster responses
    }
  })) {
    // Log message type for debugging
    if (message.type === "assistant") {
      console.log(`[Agent] Assistant message received`);
    } else if (message.type === "system") {
      console.log(`[Agent] System message: ${message.subtype}`);
    }

    if (message.type === "result") {
      if (message.subtype === "success") {
        console.log(`[Agent] Success! Duration: ${message.duration_ms}ms, Turns: ${message.num_turns}, Cost: $${message.total_cost_usd.toFixed(4)}`);
        finalResult = {
          success: true,
          response: message.result,
          cost: message.total_cost_usd,
          duration: message.duration_ms,
          turns: message.num_turns
        };
      } else {
        console.log(`[Agent] Error: ${message.subtype}`);
        finalResult = {
          success: false,
          error: message.errors?.join(", ") || "Unknown error",
          subtype: message.subtype
        };
      }
    }
  }

  return finalResult;
}

// API Routes

/**
 * GET /api/health - Health check endpoint
 */
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "Crypto Agent API is running" });
});

/**
 * POST /api/query - Query the agent with a natural language question
 */
app.post("/api/query", async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        success: false,
        error: "Query parameter is required and must be a string"
      });
    }

    console.log(`Received query: ${query}`);
    const result = await runAgent(query);

    res.json(result);
  } catch (error) {
    console.error("Error processing query:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error"
    });
  }
});

/**
 * GET /api/price - Get current cryptocurrency price
 */
app.get("/api/price", async (req: Request, res: Response) => {
  try {
    const crypto = (req.query.crypto as string) || "LINEA";
    const currency = (req.query.currency as string) || "USD";

    if (!["LINEA", "DEEP", "SUI"].includes(crypto.toUpperCase())) {
      return res.status(400).json({
        success: false,
        error: "Crypto parameter must be either LINEA, DEEP, or SUI"
      });
    }

    const query = `What is the current price of ${crypto} in ${currency}?`;
    const result = await runAgent(query);
    res.json(result);
  } catch (error) {
    console.error("Error fetching price:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error"
    });
  }
});

/**
 * GET /api/detailed - Get detailed cryptocurrency information
 */
app.get("/api/detailed", async (req: Request, res: Response) => {
  try {
    const crypto = (req.query.crypto as string) || "LINEA";
    const currency = (req.query.currency as string) || "USD";

    if (!["LINEA", "DEEP", "SUI"].includes(crypto.toUpperCase())) {
      return res.status(400).json({
        success: false,
        error: "Crypto parameter must be either LINEA, DEEP, or SUI"
      });
    }

    const query = `Give me detailed market information about ${crypto} in ${currency} including price, market cap, ATH, supply, and description.`;
    const result = await runAgent(query);
    res.json(result);
  } catch (error) {
    console.error("Error fetching detailed info:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error"
    });
  }
});

/**
 * GET /api/compare - Compare cryptocurrency with another
 */
app.get("/api/compare", async (req: Request, res: Response) => {
  try {
    const baseCrypto = (req.query.baseCrypto as string) || "LINEA";
    const compareWith = req.query.compareWith as string;
    const currency = (req.query.currency as string) || "USD";

    if (!["LINEA", "DEEP", "SUI"].includes(baseCrypto.toUpperCase())) {
      return res.status(400).json({
        success: false,
        error: "baseCrypto parameter must be either LINEA, DEEP, or SUI"
      });
    }

    if (!compareWith) {
      return res.status(400).json({
        success: false,
        error: "compareWith parameter is required"
      });
    }

    const query = `Compare ${baseCrypto} with ${compareWith} in ${currency}`;
    const result = await runAgent(query);

    res.json(result);
  } catch (error) {
    console.error("Error comparing cryptos:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error"
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Crypto Agent API Server running on http://localhost:${PORT}`);
  console.log(`\n📊 Available endpoints:`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`   POST /api/query - Query the agent with natural language`);
  console.log(`   GET  /api/price?crypto=LINEA&currency=USD - Get current price`);
  console.log(`   GET  /api/detailed?crypto=DEEP&currency=USD - Get detailed info`);
  console.log(`   GET  /api/compare?baseCrypto=LINEA&compareWith=bitcoin&currency=USD - Compare cryptos\n`);
});
