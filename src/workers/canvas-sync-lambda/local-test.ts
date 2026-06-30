import { handler } from "./handler";

async function main() {
  const result = await handler({ syncType: "FULL", source: "mock" });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Lambda local test failed.");
  process.exit(1);
});
