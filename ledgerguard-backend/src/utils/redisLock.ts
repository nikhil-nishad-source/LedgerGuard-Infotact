
import { randomUUID } from "crypto";
import redisClient from "../config/redis";

const LOCK_TTL_MS = 10000;

export interface RedisLock {
  key: string;
  token: string;
}

export const acquireLock = async (
  key: string,
): Promise<RedisLock | null> => {
  const token = randomUUID();

  const result = await redisClient.set(key, token, {
    NX: true,
    PX: LOCK_TTL_MS,
  });

  if (result !== "OK") {
    return null;
  }

  return { key, token };
};

export const releaseLock = async (
  lock: RedisLock,
): Promise<boolean> => {
  const script = `
    if redis.call("GET", KEYS[1]) == ARGV[1] then
      return redis.call("DEL", KEYS[1])
    else
      return 0
    end
  `;

  const result = await redisClient.eval(script, {
    keys: [lock.key],
    arguments: [lock.token],
  });

  return result === 1;
};
