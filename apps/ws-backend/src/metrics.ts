import { Counter, Gauge, Registry, collectDefaultMetrics } from "prom-client";

export const register = new Registry();

if (!process.env.VITEST) {
  collectDefaultMetrics({ register });
}

export const wsActiveConnections = new Gauge({
  name: "ws_active_connections",
  help: "Current number of active WebSocket connections",
  registers: [register],
});

export const wsActiveRooms = new Gauge({
  name: "ws_active_rooms",
  help: "Current number of active drawing/chat rooms with at least one connected user",
  registers: [register],
});

export const wsMessagesTotal = new Counter({
  name: "ws_messages_total",
  help: "Total number of WebSocket messages processed",
  labelNames: ["type"] as const,
  registers: [register],
});