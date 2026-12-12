import http from "http";
import { WebSocket, WebSocketServer } from "ws";
import { checkUser } from "./auth";
import { prismaClient } from "@repo/db/client";
import {
  register,
  wsActiveConnections,
  wsActiveRooms,
  wsMessagesTotal,
} from "./metrics";


interface User {
  ws: WebSocket;
  rooms: string[];
  userId: string;
}

export function createWebSocketServer(port: number) {
  const users: User[] = [];

  const syncWsMetrics = () => {
  wsActiveConnections.set(users.length);
  const activeRooms = new Set(users.flatMap((u) => u.rooms));
  wsActiveRooms.set(activeRooms.size);
};

  const server = http.createServer(async(req, res) => {
    if (req.url === "/healthz") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
      return;
    }

    if (req.url === "/metrics") {
    res.writeHead(200, { "Content-Type": register.contentType });
    res.end( await register.metrics());
    return;
  }
    res.writeHead(404);
    res.end();
  });

  const wss = new WebSocketServer({ server });

  server.on("listening", () => {
    wss.emit("listening");
  });

  const originalClose = wss.close.bind(wss);
  wss.close = (cb?: (err?: Error) => void) => {
    wss.clients.forEach((client) => client.terminate());
    originalClose((wssErr) => {
      if (!server.listening) {
        cb?.(wssErr);
        return;
      }
      server.closeAllConnections();
      server.close((serverErr) => {
        cb?.(wssErr ?? serverErr);
      });
    });
  };

  wss.on(
    "connection",
    function connection(ws, request) {
      const url = request.url;

      if (!url) {
        ws.close();
        return;
      }

      const queryParams = new URLSearchParams(
        url.split("?")[1]
      );

      const token =
        queryParams.get("token") || "";

      const userId = checkUser(token);

      if (userId == null) {
        console.log(
          "Invalid WebSocket token"
        );

        ws.close();
        return;
      }

      users.push({
        userId,
        rooms: [],
        ws,
      });
      syncWsMetrics();

      console.log(
        "WebSocket user connected:",
        userId
      );

      ws.on(
        "message",
        async function message(data) {
          try {
            const parsedData =
              JSON.parse(data.toString());
              wsMessagesTotal.inc({ type: String(parsedData.type || "unknown") });

            console.log(
              "Message received:",
              parsedData
            );

            const user = users.find(
              (x) => x.ws === ws
            );

            if (!user) {
              return;
            }

            /*
             * JOIN ROOM
             */
            if (
              parsedData.type ===
              "join_room"
            ) {
              const roomId =
                String(parsedData.roomId);

              if (!user.rooms.includes(roomId)) {
                user.rooms.push(roomId);
                syncWsMetrics();
              }

              console.log(
                `User ${userId} joined room ${roomId}`
              );

              return;
            }

            /*
             * LEAVE ROOM
             */
            if (
              parsedData.type ===
              "leave_room"
            ) {
              const roomId =
                String(parsedData.roomId);

              user.rooms =
                user.rooms.filter(
                  (room) => room !== roomId
                );
                syncWsMetrics();

              console.log(
                `User ${userId} left room ${roomId}`
              );

              return;
            }

            /*
             * DRAWING
             *
             * Drawing does NOT go into
             * the Chat table.
             */
            if (
              parsedData.type === "draw"
            ) {
              const roomId =
                String(parsedData.roomId);

              const shape =
                parsedData.shape;

              if (!shape) {
                console.log(
                  "Invalid drawing data"
                );

                return;
              }

              users.forEach(
                (connectedUser) => {
                  if (
                    connectedUser.rooms.includes(
                      roomId
                    )
                  ) {
                    connectedUser.ws.send(
                      JSON.stringify({
                        type: "draw",
                        roomId,
                        shape,
                      })
                    );
                  }
                }
              );

              return;
            }

            /*
             * CHAT
             *
             * Only actual chat messages
             * are saved in Prisma.
             */
            if (
              parsedData.type === "chat"
            ) {
              const roomSlug =
                String(parsedData.roomId);

              const message =
                String(parsedData.message);

              if (!message.trim()) {
                return;
              }

              /*
               * The frontend is using the
               * room slug, while Prisma's
               * Chat.roomId is an Int.
               *
               * Resolve slug -> numeric ID.
               */
              const room =
                await prismaClient.room.findUnique(
                  {
                    where: {
                      slug: roomSlug,
                    },
                  }
                );

              if (!room) {
                console.log(
                  `Room not found: ${roomSlug}`
                );

                return;
              }

              /*
               * Save chat message.
               */
              await prismaClient.chat.create({
                data: {
                  roomId: room.id,
                  message,
                  userId,
                },
              });

              /*
               * Broadcast chat message.
               */
              users.forEach(
                (connectedUser) => {
                  if (
                    connectedUser.rooms.includes(
                      roomSlug
                    )
                  ) {
                    connectedUser.ws.send(
                      JSON.stringify({
                        type: "chat",
                        roomId: roomSlug,
                        message,
                        userId,
                      })
                    );
                  }
                }
              );

              return;
            }

            console.log(
              "Unknown message type:",
              parsedData.type
            );
          } catch (error) {
            console.error(
              "WebSocket message error:",
              error
            );
          }
        }
      );

      ws.on("close", () => {
        console.log(
          "WebSocket user disconnected:",
          userId
        );

        const index =
          users.findIndex(
            (user) => user.ws === ws
          );

        if (index !== -1) {
          users.splice(index, 1);
          syncWsMetrics();
        }
      });

      ws.on("error", (error) => {
        console.error(
          "WebSocket error:",
          error
        );
      });
    }
  );

  server.listen(port);

  return wss;
}