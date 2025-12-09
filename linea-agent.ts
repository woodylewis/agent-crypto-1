import { query, tool, createSdkMcpServer } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";

/**
 * MCP Server with tools to fetch LINEA cryptocurrency price information
 */
const lineaCryptoServer = createSdkMcpServer({
  name: "linea-crypto-tools",
  version: "1.0.0",
  tools: [
    tool(
      "get_linea_price",
      "Fetch current LINEA cryptocurrency price and market data",
      {
        currency: z.string().optional().default("USD").describe("Target currency for price (USD, EUR, GBP, etc.)")
      },
      async (args) => {
        try {
          const vs = args.currency.toLowerCase();

          // LINEA's CoinGecko ID - this might need adjustment based on the actual listing
          const lineaId = "linea";

          const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${lineaId}&vs_currencies=${vs}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;

          if (!data[lineaId]) {
            return {
              content: [{
                type: "text",
                text: `Could not find LINEA price data. The cryptocurrency might not be listed on CoinGecko or has a different identifier.`
              }]
            };
          }

          const priceData = data[lineaId];
          const price = priceData[vs];
          const marketCap = priceData[`${vs}_market_cap`];
          const volume = priceData[`${vs}_24h_vol`];
          const change24h = priceData[`${vs}_24h_change`];

          const result = `
LINEA (LINEA) Price Information:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Price: ${args.currency.toUpperCase()} ${price?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) || 'N/A'}
• Market Cap: ${args.currency.toUpperCase()} ${marketCap ? marketCap.toLocaleString(undefined, {maximumFractionDigits: 0}) : 'N/A'}
• 24h Volume: ${args.currency.toUpperCase()} ${volume ? volume.toLocaleString(undefined, {maximumFractionDigits: 0}) : 'N/A'}
• 24h Change: ${change24h !== undefined ? (change24h > 0 ? '+' : '') + change24h.toFixed(2) + '%' : 'N/A'}
          `.trim();

          return {
            content: [{ type: "text", text: result }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `Error fetching LINEA price: ${error instanceof Error ? error.message : String(error)}`
            }]
          };
        }
      }
    ),

    tool(
      "get_linea_detailed_info",
      "Fetch detailed market information about LINEA including all-time high, circulating supply, and more",
      {
        currency: z.string().optional().default("USD").describe("Target currency for price data")
      },
      async (args) => {
        try {
          const lineaId = "linea";

          const response = await fetch(
            `https://api.coingecko.com/api/v3/coins/${lineaId}?localization=false&tickers=false&community_data=true&developer_data=false`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;
          const vs = args.currency.toLowerCase();

          const marketData = data.market_data;
          const price = marketData?.current_price?.[vs];
          const ath = marketData?.ath?.[vs];
          const athChange = marketData?.ath_change_percentage?.[vs];
          const atl = marketData?.atl?.[vs];
          const atlChange = marketData?.atl_change_percentage?.[vs];
          const marketCap = marketData?.market_cap?.[vs];
          const marketCapRank = marketData?.market_cap_rank;
          const totalVolume = marketData?.total_volume?.[vs];
          const circulatingSupply = marketData?.circulating_supply;
          const totalSupply = marketData?.total_supply;
          const maxSupply = marketData?.max_supply;

          const result = `
LINEA (LINEA) Detailed Market Information:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 CURRENT PRICE:
  • Price: ${price ? args.currency.toUpperCase() + ' ' + price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) : 'N/A'}
  • Market Cap Rank: #${marketCapRank || 'N/A'}

💰 MARKET DATA:
  • Market Cap: ${marketCap ? args.currency.toUpperCase() + ' ' + marketCap.toLocaleString(undefined, {maximumFractionDigits: 0}) : 'N/A'}
  • 24h Volume: ${totalVolume ? args.currency.toUpperCase() + ' ' + totalVolume.toLocaleString(undefined, {maximumFractionDigits: 0}) : 'N/A'}

📈 ALL-TIME HIGH:
  • ATH: ${ath ? args.currency.toUpperCase() + ' ' + ath.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) : 'N/A'}
  • ATH Change: ${athChange !== undefined ? (athChange > 0 ? '+' : '') + athChange.toFixed(2) + '%' : 'N/A'}

📉 ALL-TIME LOW:
  • ATL: ${atl ? args.currency.toUpperCase() + ' ' + atl.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) : 'N/A'}
  • ATL Change: ${atlChange !== undefined ? '+' + atlChange.toFixed(2) + '%' : 'N/A'}

🪙 SUPPLY:
  • Circulating Supply: ${circulatingSupply ? circulatingSupply.toLocaleString(undefined, {maximumFractionDigits: 0}) + ' LINEA' : 'N/A'}
  • Total Supply: ${totalSupply ? totalSupply.toLocaleString(undefined, {maximumFractionDigits: 0}) + ' LINEA' : 'N/A'}
  • Max Supply: ${maxSupply ? maxSupply.toLocaleString(undefined, {maximumFractionDigits: 0}) + ' LINEA' : 'Unlimited'}

📝 DESCRIPTION:
${data.description?.en ? data.description.en.substring(0, 300) + '...' : 'No description available'}

🔗 LINKS:
  • Homepage: ${data.links?.homepage?.[0] || 'N/A'}
  • Blockchain Site: ${data.links?.blockchain_site?.filter((site: string) => site)?.[0] || 'N/A'}
          `.trim();

          return {
            content: [{ type: "text", text: result }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `Error fetching detailed LINEA information: ${error instanceof Error ? error.message : String(error)}`
            }]
          };
        }
      }
    ),

    tool(
      "compare_linea_with_crypto",
      "Compare LINEA price with another cryptocurrency",
      {
        compareWith: z.string().describe("Cryptocurrency to compare with (e.g., bitcoin, ethereum, cardano)"),
        currency: z.string().optional().default("USD").describe("Target currency for comparison")
      },
      async (args) => {
        try {
          const vs = args.currency.toLowerCase();
          const lineaId = "linea";
          const compareId = args.compareWith.toLowerCase();

          const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${lineaId},${compareId}&vs_currencies=${vs}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`
          );

          if (!response.ok) {
            throw new Error(`CoinGecko API returned ${response.status}: ${response.statusText}`);
          }

          const data = await response.json() as any;

          if (!data[lineaId]) {
            return {
              content: [{
                type: "text",
                text: `Could not find LINEA price data.`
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

          const lineaData = data[lineaId];
          const compareData = data[compareId];

          const result = `
LINEA vs ${args.compareWith.toUpperCase()} Comparison:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 LINEA:
  • Price: ${args.currency.toUpperCase()} ${lineaData[vs]?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) || 'N/A'}
  • Market Cap: ${args.currency.toUpperCase()} ${lineaData[`${vs}_market_cap`]?.toLocaleString(undefined, {maximumFractionDigits: 0}) || 'N/A'}
  • 24h Volume: ${args.currency.toUpperCase()} ${lineaData[`${vs}_24h_vol`]?.toLocaleString(undefined, {maximumFractionDigits: 0}) || 'N/A'}
  • 24h Change: ${lineaData[`${vs}_24h_change`] !== undefined ? (lineaData[`${vs}_24h_change`] > 0 ? '+' : '') + lineaData[`${vs}_24h_change`].toFixed(2) + '%' : 'N/A'}

📊 ${args.compareWith.toUpperCase()}:
  • Price: ${args.currency.toUpperCase()} ${compareData[vs]?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6}) || 'N/A'}
  • Market Cap: ${args.currency.toUpperCase()} ${compareData[`${vs}_market_cap`]?.toLocaleString(undefined, {maximumFractionDigits: 0}) || 'N/A'}
  • 24h Volume: ${args.currency.toUpperCase()} ${compareData[`${vs}_24h_vol`]?.toLocaleString(undefined, {maximumFractionDigits: 0}) || 'N/A'}
  • 24h Change: ${compareData[`${vs}_24h_change`] !== undefined ? (compareData[`${vs}_24h_change`] > 0 ? '+' : '') + compareData[`${vs}_24h_change`].toFixed(2) + '%' : 'N/A'}

🔍 PRICE RATIO:
  • 1 ${args.compareWith.toUpperCase()} = ${(compareData[vs] / lineaData[vs]).toFixed(4)} LINEA
  • 1 LINEA = ${(lineaData[vs] / compareData[vs]).toFixed(8)} ${args.compareWith.toUpperCase()}
          `.trim();

          return {
            content: [{ type: "text", text: result }]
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
 * Run the LINEA cryptocurrency agent with a custom query
 */
async function runLineaAgent(userQuery: string) {
  console.log(`\n🤖 Running LINEA Crypto Agent...\n`);
  console.log(`Query: "${userQuery}"\n`);

  for await (const message of query({
    prompt: userQuery,
    options: {
      mcpServers: { "linea-crypto-tools": lineaCryptoServer },
      allowedTools: [
        "mcp__linea-crypto-tools__get_linea_price",
        "mcp__linea-crypto-tools__get_linea_detailed_info",
        "mcp__linea-crypto-tools__compare_linea_with_crypto"
      ],
      maxTurns: 10,
      model: "claude-opus-4-5-20251101"
    }
  })) {
    if (message.type === "result") {
      if (message.subtype === "success") {
        console.log("\n" + "=".repeat(60));
        console.log("🎯 AGENT RESULT");
        console.log("=".repeat(60));
        console.log(message.result);
        console.log("\n" + "─".repeat(60));
        console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
        console.log(`⏱️  Duration: ${message.duration_ms}ms`);
        console.log(`🔄 Turns: ${message.num_turns}`);
        console.log("=".repeat(60) + "\n");
      } else {
        console.error(`\n❌ ERROR (${message.subtype})`);
        message.errors?.forEach(err => console.error(`  • ${err}`));
      }
    } else if (message.type === "assistant") {
      // Optionally log assistant messages for debugging
      // console.log("Assistant:", message.message.content);
    }
  }
}

// Main execution
if (require.main === module) {
  // Default query if run directly
  const defaultQuery = "What is the current price of LINEA and give me detailed market information about it?";

  runLineaAgent(defaultQuery)
    .catch(error => {
      console.error("\n❌ Fatal Error:", error);
      process.exit(1);
    });
}

// Export for use as a module
export { runLineaAgent, lineaCryptoServer };
