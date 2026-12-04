import "dotenv/config";
import { performance } from "perf_hooks";

const API_URL = `${process.env.API_URL || 'http://localhost:5000'}/api/billing?page=1&limit=10`;
const TOKEN = process.env.BENCHMARK_TOKEN;

const WARMUP_REQUESTS = 5;
const TOTAL_REQUESTS = 100;

if (!TOKEN) {
  throw new Error("Please provide BENCHMARK_TOKEN in your environment.");
}

const queryTimes: number[] = [];
let successfulRequests = 0;

const percentile = (values: number[], p: number): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
};

const sendRequest = async (): Promise<number> => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  const queryTimeHeader = response.headers.get("x-db-query-time-ms");

  if (!response.ok || queryTimeHeader === null) {
    throw new Error(`Request failed: HTTP ${response.status}`);
  }

  await response.text(); // Consume body to free resources
  return Number(queryTimeHeader);
};

const runBenchmark = async (): Promise<void> => {
  console.log("Starting billing API benchmark...");

  for (let i = 0; i < WARMUP_REQUESTS; i++) {
    await sendRequest();
  }

  console.log("Warm-up completed.");

  const start = performance.now();
  for (let i = 0; i < TOTAL_REQUESTS; i++) {
    const queryTime = await sendRequest();
    queryTimes.push(queryTime);
    successfulRequests++;
  }
  const totalTime = performance.now() - start;

  const average =
    queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length;

  console.log("\n===== BILLING QUERY BENCHMARK =====");
  console.log(`Successful requests: ${successfulRequests}`);
  console.log(`Average query time: ${average.toFixed(3)} ms`);
  console.log(`Minimum query time: ${Math.min(...queryTimes).toFixed(3)} ms`);
  console.log(`Maximum query time: ${Math.max(...queryTimes).toFixed(3)} ms`);
  console.log(`P95 query time: ${percentile(queryTimes, 95).toFixed(3)} ms`);
  console.log(`Total benchmark duration: ${totalTime.toFixed(3)} ms`);
  console.log("===================================");
};

runBenchmark().catch((error: unknown) => {
  console.error("Benchmark failed:", error);
  process.exitCode = 1;
});