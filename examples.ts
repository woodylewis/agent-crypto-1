import { runLineaAgent } from "./linea-agent";

/**
 * Example queries to demonstrate the LINEA cryptocurrency agent capabilities
 */

async function runExamples() {
  console.log("╔═══════════════════════════════════════════════════════════╗");
  console.log("║        LINEA Cryptocurrency Agent - Examples            ║");
  console.log("╚═══════════════════════════════════════════════════════════╝\n");

  // Example 1: Basic price query
  console.log("\n📌 Example 1: Basic Price Query\n");
  await runLineaAgent("What is the current price of LINEA in USD?");

  // Wait a bit between queries to avoid rate limiting
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Example 2: Price in multiple currencies
  console.log("\n📌 Example 2: Price in Multiple Currencies\n");
  await runLineaAgent("Show me the LINEA price in USD and EUR");

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Example 3: Detailed information
  console.log("\n📌 Example 3: Detailed Market Information\n");
  await runLineaAgent("Give me detailed market information about LINEA including all-time high, supply, and market cap");

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Example 4: Comparison with other cryptocurrencies
  console.log("\n📌 Example 4: Compare LINEA with Bitcoin\n");
  await runLineaAgent("Compare LINEA with Bitcoin");

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Example 5: Compare with Ethereum
  console.log("\n📌 Example 5: Compare LINEA with Ethereum\n");
  await runLineaAgent("How does LINEA compare to Ethereum in terms of price and market cap?");

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Example 6: Investment analysis
  console.log("\n📌 Example 6: Investment Analysis Query\n");
  await runLineaAgent("Should I invest in LINEA? What's the 24-hour price change and current market position?");

  console.log("\n✅ All examples completed!\n");
}

// Run all examples
if (require.main === module) {
  runExamples()
    .catch(error => {
      console.error("\n❌ Error running examples:", error);
      process.exit(1);
    });
}

export { runExamples };
