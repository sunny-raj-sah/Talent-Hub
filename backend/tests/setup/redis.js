
// export const createFakeRedis = () => {
//   // In-memory storage representing Redis key-value entries.
//   const storage = new Map();

//   const redis = {
//     isReady: true,

//     get: async (key) => {
//       return storage.get(key) ?? null;
//     },

//     set: async (key, value, options = {}) => {
//       storage.set(key, value);

//       return "OK";
//     },

//     del: async (keys) => {
//       const keyList = Array.isArray(keys) ? keys : [keys];

//       let deletedCount = 0;

//       for (const key of keyList) {
//         if (storage.delete(key)) {
//           deletedCount++;
//         }
//       }

//       return deletedCount;
//     },

//     scanIterator: async function* ({ MATCH = "*" } = {}) {
//       const escapedPattern = MATCH.replace(
//         /[.+^${}()|[\]\\]/g,
//         "\\$&"
//       );

//       const regex = new RegExp(
//         `^${escapedPattern.replace(/\*/g, ".*")}$`
//       );

//       const matchingKeys = [...storage.keys()].filter((key) =>
//         regex.test(key)
//       );

//       // Redis scanIterator yields batches of keys.
//       for (let i = 0; i < matchingKeys.length; i += 100) {
//         yield matchingKeys.slice(i, i + 100);
//       }
//     },
//   };

//   return {
//     redis,
//     storage,
//   };
// };
// --------------------------------------------------------------------------

export const createFakeRedis = () => {
  // In-memory Redis storage.
  const storage = new Map();

  // Track expiration timestamps separately.
  const expirations = new Map();

  const isExpired = (key) => {
    const expiresAt = expirations.get(key);

    if (expiresAt === undefined) return false;

    if (Date.now() >= expiresAt) {
      storage.delete(key);
      expirations.delete(key);
      return true;
    }

    return false;
  };

  const redis = {
    isReady: true,

    get: async (key) => {
      if (isExpired(key)) return null;

      return storage.get(key) ?? null;
    },

    set: async (key, value, options = {}) => {
      storage.set(key, value);

      if (options.EX !== undefined) {
        expirations.set(
          key,
          Date.now() + options.EX * 1000
        );
      } else {
        expirations.delete(key);
      }

      return "OK";
    },

    del: async (keys) => {
      const keyList = Array.isArray(keys) ? keys : [keys];

      let deletedCount = 0;

      for (const key of keyList) {
        if (storage.delete(key)) {
          deletedCount++;
        }

        expirations.delete(key);
      }

      return deletedCount;
    },

    scanIterator: async function* ({ MATCH = "*" } = {}) {
      const escapedPattern = MATCH.replace(
        /[.+^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(
        `^${escapedPattern.replace(/\*/g, ".*")}$`
      );

      const matchingKeys = [...storage.keys()].filter(
        (key) => !isExpired(key) && regex.test(key)
      );

      for (let i = 0; i < matchingKeys.length; i += 100) {
        yield matchingKeys.slice(i, i + 100);
      }
    },
  };

  return {
    redis,
    storage,
    expirations,
  };
};
