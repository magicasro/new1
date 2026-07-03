import { createServer } from "http";
import next from "next";
import { parse } from "url";
import { WebSocketServer } from "ws";
import {
  handleAutoOpsWsMessage,
  sendSessionHistory,
} from "./lib/autoops/ws-handler";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME ?? "localhost";
const port = Number(process.env.PORT ?? 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url ?? "", true);
    handle(req, res, parsedUrl);
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (req, socket, head) => {
    const { pathname } = parse(req.url ?? "", true);
    if (pathname === "/api/autoops") {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", (ws, req) => {
    const { query } = parse(req.url ?? "", true);
    const sessionId = (query.sessionId as string) ?? "default";

    ws.send(
      JSON.stringify({
        type: "connected",
        content: "AutoOps AI Agent pripojený. Ako vám môžem pomôcť?",
      })
    );

    void sendSessionHistory(sessionId, (msg) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(msg));
      }
    });

    ws.on("message", (data) => {
      void handleAutoOpsWsMessage(data.toString(), (msg) => {
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify(msg));
        }
      });
    });
  });

  server.listen(port, () => {
    console.log(`> Vesper ready on http://${hostname}:${port}`);
    console.log(`> AutoOps WebSocket: ws://${hostname}:${port}/api/autoops`);
  });
});
