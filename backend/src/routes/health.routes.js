
// import express from "express";
// import mongoose from "mongoose";

// const router = express.Router();

// router.get("/", (req, res) => {
//   const databaseConnected =
//     mongoose.connection.readyState === 1;

//   return res.status(200).json({
//     success: true,
//     message: "TalentHub API is running",
//     data: {
//       server: "running",
//       database: databaseConnected
//         ? "connected"
//         : "disconnected",
//     },
//   });
// });

// export default router;

// ------------------------------------------------

import express from "express";
import mongoose from "mongoose";

const router = express.Router();

// Liveness: Is the Node.js application running?
router.get("/live", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "TalentHub API is running",
    data: {
      server: "running",
    },
  });
});

// Readiness: Can the application access its database?
const readinessHandler = (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  if (!databaseConnected) {
    return res.status(503).json({
      success: false,
      message: "TalentHub API is not ready",
      data: {
        server: "running",
        database: "disconnected",
      },
    });
  }

  return res.status(200).json({
    success: true,
    message: "TalentHub API is ready",
    data: {
      server: "running",
      database: "connected",
    },
  });
};

router.get("/ready", readinessHandler);

// Backward compatibility with the existing endpoint.
router.get("/", readinessHandler);

export default router;
