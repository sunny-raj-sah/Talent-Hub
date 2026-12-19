export const createCacheUtils = (getRedisClient) => {
  const getCache = async (key) => {
    try {
      const redis = getRedisClient();

      if (!redis) return null;

      const cachedData = await redis.get(key);

      if (cachedData === null) return null;

      return JSON.parse(cachedData);
    } catch (error) {
      console.error("Redis cache read failed:", error.message);
      return null;
    }
  };

  const setCache = async (key, value, ttlSeconds = 300) => {
    try {
      const redis = getRedisClient();

      if (!redis) return false;

      await redis.set(key, JSON.stringify(value), {
        EX: ttlSeconds,
      });

      return true;
    } catch (error) {
      console.error("Redis cache write failed:", error.message);
      return false;
    }
  };

  const deleteCache = async (key) => {
    try {
      const redis = getRedisClient();

      if (!redis) return false;

      await redis.del(key);

      return true;
    } catch (error) {
      console.error("Redis cache deletion failed:", error.message);
      return false;
    }
  };

  const deleteCacheByPattern = async (pattern) => {
    try {
      const redis = getRedisClient();

      if (!redis) return false;

      for await (const keys of redis.scanIterator({
        MATCH: pattern,
        COUNT: 100,
      })) {
        if (keys.length > 0) {
          await redis.del(keys);
        }
      }

      return true;
    } catch (error) {
      console.error("Redis pattern deletion failed:", error.message);
      return false;
    }
  };

  const getOrSetCache = async (key, fetchData, ttlSeconds = 300) => {
    const cachedData = await getCache(key);

    if (cachedData !== null) {
      if (process.env.NODE_ENV === "development") {
        console.log(`[Redis] Cache HIT: ${key}`);
      }

      return cachedData;
    }

    if (process.env.NODE_ENV === "development") {
      console.log(`[Redis] Cache MISS: ${key}`);
    }

    const freshData = await fetchData();

    await setCache(key, freshData, ttlSeconds);

    return freshData;
  };

  return {
    getCache,
    setCache,
    deleteCache,
    deleteCacheByPattern,
    getOrSetCache,
  };
};