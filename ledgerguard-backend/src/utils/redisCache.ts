import redisClient from "../config/redis";

export const getCache = async <T>(key: string): Promise<T | null> => {
  try {
    const data = await redisClient.get(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch (error) {
    console.error("Redis Cache Get Error:", error);
    return null;
  }
};

export const setCache = async (key: string, value: unknown, ttlSeconds = 60): Promise<void> => {
  try {
    await redisClient.set(key, JSON.stringify(value), {
      EX: ttlSeconds,
    });
  } catch (error) {
    console.error("Redis Cache Set Error:", error);
  }
};

export const deleteCache = async (key: string): Promise<void> => {
  try {
    await redisClient.del(key);
  } catch (error) {
    console.error("Redis Cache Delete Error:", error);
  }
};