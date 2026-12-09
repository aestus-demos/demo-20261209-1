import { createServer } from "node:http";
import { createApi } from "./api/handler.js";
import { TicketStore } from "./tickets/store.js";

const handle = createApi(new TicketStore());
const port = Number(process.env.PORT ?? 3000);

createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (chunk: Buffer) => chunks.push(chunk));
  req.on("end", () => {
    let status = 500;
    let body: unknown = { error: "internal error" };
    let headers: Record<string, string> = { "content-type": "application/json" };
    try {
      const raw = Buffer.concat(chunks).toString("utf8");
      const result = handle(req.method ?? "GET", req.url ?? "/", raw ? JSON.parse(raw) : undefined);
      status = result.status;
      body = result.body;
      if (result.headers) headers = result.headers;
    } catch (error) {
      if (error instanceof SyntaxError) {
        status = 400;
        body = { error: "invalid JSON" };
      } else {
        console.error(error);
      }
    }
    res.writeHead(status, headers);
    res.end(typeof body === "string" ? body : JSON.stringify(body));
  });
}).listen(port, () => {
  console.log(`Northwind Desk API listening on http://localhost:${port}`);
});
