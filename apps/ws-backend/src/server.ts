import "./tracing";
import { createWebSocketServer } from "./index";

const port = Number(process.env.PORT) || 8080;

createWebSocketServer(port);

console.log(`WebSocket server running on port ${port}`);