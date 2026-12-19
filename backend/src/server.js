
// import mongoose from "mongoose";
// import app from "./app.js";
// import connectDB from "./config/db.js";
// import { env } from "./config/env.js";

// const startServer = async () => {
//   try {
//     // Connect database before starting server
//     await connectDB();

//     const server = app.listen(env.PORT, () => {
//       console.log(
//         `TalentHub server running on port ${env.PORT}`
//       );

//       console.log(
//         `Environment: ${env.NODE_ENV}`
//       );
//     });

//     // Graceful shutdown
//     const shutdown = (signal) => {
//       console.log(`${signal} received. Closing server...`);

//     //   server.close(async () => {
//     //     await import("mongoose").then(({ default: mongoose }) =>
//     //       mongoose.disconnect()
//     //     );

//     //     console.log("Server and database disconnected");
//     //     process.exit(0);
//     //   });
// server.close(async () => {
//   await mongoose.disconnect();

//   console.log("Server and database disconnected");
//   process.exit(0);
// });    
// };

//     process.on("SIGINT", () => shutdown("SIGINT"));
//     process.on("SIGTERM", () => shutdown("SIGTERM"));
//   } catch (error) {
//     console.error("Failed to start TalentHub:", error.message);
//     process.exit(1);
//   }
// };

// startServer();
// ===========================================================================================



import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import { env } from "./config/env.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";
import { disconnectQueue } from "./config/queue.js";


const startServer = async () => {
  try {
    // MongoDB is required before starting the server.
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`TalentHub server running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });

    // Redis is optional. Its failure must not stop TalentHub.
    connectRedis().catch((error) => {
      console.error("Redis initialization failed:", error.message);
    });

    // Prevent multiple shutdown executions.
    let isShuttingDown = false;

    const shutdown = (signal) => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Closing server...`);

      server.close(async (error) => {
        if (error) {
          console.error("HTTP server shutdown failed:", error);
        }

        try {
          await disconnectRedis();
            await disconnectQueue();
          await mongoose.disconnect();

          console.log(    "Server, BullMQ, Redis and MongoDB disconnected.");
          process.exit(error ? 1 : 0);
        } catch (shutdownError) {
          console.error(
            "Error during graceful shutdown:",
            shutdownError.message
          );

          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start TalentHub:", error.message);
    process.exit(1);
  }
};

startServer();
