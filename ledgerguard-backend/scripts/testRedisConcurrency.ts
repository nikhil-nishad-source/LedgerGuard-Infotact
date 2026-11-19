const API_URL = "http://localhost:5000/api/billing/";
const TOKEN = process.env.BENCHMARK_TOKEN;

if (!TOKEN) {
  throw new Error("Set BENCHMARK_TOKEN before running the test.");
}

const idempotencyKey = `concurrency-${Date.now()}`;

const sendRequest = async (clientName: string) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({
      clientName,
      amount: 1000,
      idempotencyKey,
    }),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
};

const runTest = async () => {
  console.log("Sending two simultaneous invoice requests...");

  const results = await Promise.all([
    sendRequest("Redis Concurrent Test A"),
    sendRequest("Redis Concurrent Test B"),
  ]);

  results.forEach((result, index) => {
    console.log(`Request ${index + 1}:`, result.status, result.body);
  });
};

runTest().catch(console.error);
