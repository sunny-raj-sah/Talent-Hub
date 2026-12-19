
import http from "node:http";

// Start the existing BullMQ background worker process.
// This starts notification processing, AI insights processing,
// and the outbox dispatcher.
import "./worker.js";

const PORT = process.env.PORT || 10000;

const server = http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json",
    });

    res.end(
      JSON.stringify({
        success: true,
        service: "talenthub-worker",
        status: "running",
      })
    );

    return;
  }

  res.writeHead(404, {
    "Content-Type": "application/json",
  });

  res.end(
    JSON.stringify({
      success: false,
      message: "Not found",
    })
  );
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`TalentHub worker health server listening on port ${PORT}`);
});
