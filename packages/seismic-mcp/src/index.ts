#!/usr/bin/env node
/**
 * Minimal MCP stdio server for Grieta seismic tools.
 * Speaks MCP JSON-RPC over stdin/stdout (Content-Length framing).
 */
import { TOOL_DEFS, callTool } from "./tools.js";

type JsonRpc = {
  jsonrpc: "2.0";
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
  result?: unknown;
  error?: { code: number; message: string };
};

function send(msg: JsonRpc): void {
  const body = Buffer.from(JSON.stringify(msg), "utf8");
  process.stdout.write(`Content-Length: ${body.length}\r\n\r\n`);
  process.stdout.write(body);
}

async function handle(msg: JsonRpc): Promise<void> {
  if (!msg.method) return;
  const id = msg.id ?? null;

  if (msg.method === "initialize") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "seismic-mcp", version: "0.1.0" },
      },
    });
    return;
  }

  if (msg.method === "notifications/initialized") return;

  if (msg.method === "tools/list") {
    send({
      jsonrpc: "2.0",
      id,
      result: { tools: TOOL_DEFS },
    });
    return;
  }

  if (msg.method === "tools/call") {
    const name = String(msg.params?.name ?? "");
    const args = (msg.params?.arguments ?? {}) as unknown;
    try {
      const result = await callTool(name, args);
      send({ jsonrpc: "2.0", id, result });
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: err instanceof Error ? err.message : "Tool failed",
            },
          ],
          isError: true,
        },
      });
    }
    return;
  }

  if (id != null) {
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${msg.method}` },
    });
  }
}

async function main(): Promise<void> {
  let buffer = Buffer.alloc(0);
  process.stdin.on("data", (chunk: Buffer) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (true) {
      const headerEnd = buffer.indexOf("\r\n\r\n");
      if (headerEnd < 0) break;
      const header = buffer.slice(0, headerEnd).toString("utf8");
      const match = header.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        buffer = buffer.slice(headerEnd + 4);
        continue;
      }
      const len = Number(match[1]);
      const start = headerEnd + 4;
      if (buffer.length < start + len) break;
      const body = buffer.slice(start, start + len).toString("utf8");
      buffer = buffer.slice(start + len);
      void handle(JSON.parse(body) as JsonRpc);
    }
  });
}

void main();
