import "dotenv/config";

const API_URL = `${process.env.API_URL || 'http://localhost:5000'}/api/billing/`;
const TOKEN: string | undefined = process.env.BENCHMARK_TOKEN;

if (!TOKEN) {
  throw new Error("Set BENCHMARK_TOKEN before running the test.");
}

const idempotencyKey: string = `concurrency-${Date.now()}`;

interface InvoiceResponse {
  status: number;
  body: unknown;
}

const sendRequest = async (clientName: string): Promise<InvoiceResponse> => {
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

const runTest = async (): Promise<void> => {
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