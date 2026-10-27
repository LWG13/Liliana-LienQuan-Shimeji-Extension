if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", async () => {
    const status = document.querySelector("#status");

    try {
      const response = await fetch("/healthz");
      if (!response.ok) throw new Error("Health check failed");

      const result = await response.json();
      status.textContent =
        result.status === "ok" ? "JavaScript is running." : "Server needs attention.";
    } catch {
      status.textContent = "Could not connect to the local server.";
    }
  });
} else {
  const http = require("node:http");
  const fs = require("node:fs");
  const path = require("node:path");

  const files = {
    "/": ["ui.html", "text/html; charset=utf-8"],
    "/ui.html": ["ui.html", "text/html; charset=utf-8"],
    "/index.js": ["index.js", "text/javascript; charset=utf-8"],
  };

  const server = http.createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" });
      response.end("Method not allowed");
      return;
    }

    const pathname = new URL(request.url, "http://localhost").pathname;

    if (pathname === "/healthz") {
      response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      });
      response.end(request.method === "HEAD" ? undefined : JSON.stringify({ status: "ok" }));
      return;
    }

    const file = files[pathname];
    if (!file) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    fs.readFile(path.join(__dirname, file[0]), (error, content) => {
      if (error) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Could not read the requested file");
        return;
      }

      response.writeHead(200, {
        "Content-Type": file[1],
        "X-Content-Type-Options": "nosniff",
      });
      response.end(request.method === "HEAD" ? undefined : content);
    });
  });

  const port = Number(process.env.PORT || 5000);
  server.listen(port, "0.0.0.0", () => {
    console.log(`Local server running on port ${port}`);
  });
}
