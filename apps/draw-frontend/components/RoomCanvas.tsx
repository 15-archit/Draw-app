"use client";

import { useEffect, useState } from "react";
import { Canvas } from "./Canvas";
import { WS_URL } from "@/config";

interface RoomCanvasProps {
  roomId: string;
}

export default function RoomCanvas({
  roomId,
}: RoomCanvasProps) {
    console.log(" RoomCanvas roomId:", roomId);
  const [socket, setSocket] =
    useState<WebSocket | null>(null);

  useEffect(() => {
    console.log(
      "========== WebSocket Setup =========="
    );

    console.log(
      "RoomCanvas roomId:",
      roomId
    );

    /*
     * Get JWT from localStorage.
     */
    const token =
      localStorage.getItem("token");

    console.log(
      "Token exists:",
      !!token
    );

    if (!token) {
      console.error(
        "WebSocket: JWT token is missing"
      );
      return;
    }

    if (!roomId) {
      console.error(
        "WebSocket: roomId is missing"
      );
      return;
    }

    /*
     * Create WebSocket URL.
     */
    const wsUrl =
      `${WS_URL}?token=${encodeURIComponent(token)}`;

    console.log(
      "Connecting to:",
      wsUrl.replace(
        token,
        "[TOKEN]"
      )
    );

    const ws =
      new WebSocket(wsUrl);

    /*
     * Connection opened.
     */
    ws.onopen = () => {
      console.log(
        "WebSocket connected successfully"
      );

      console.log(
        "Joining room:",
        roomId
      );

      const joinMessage = {
        type: "join_room",
        roomId: String(roomId),
      };

      console.log(
        "Sending join message:",
        joinMessage
      );

      ws.send(
        JSON.stringify(joinMessage)
      );

      setSocket(ws);
    };

    /*
     * Connection error.
     */
    ws.onerror = (error) => {
      console.error(
        "WebSocket connection failed:",
        error
      );

      console.error(
        "WebSocket URL:",
        wsUrl.replace(
          token,
          "[TOKEN]"
        )
      );

      console.error(
        "WebSocket readyState:",
        ws.readyState
      );
    };

    /*
     * Connection closed.
     */
    ws.onclose = (event) => {
      console.log(
        "WebSocket connection closed"
      );

      console.log(
        "Close code:",
        event.code
      );

      console.log(
        "Close reason:",
        event.reason
      );

      console.log(
        "Was clean:",
        event.wasClean
      );

      setSocket(null);
    };

    /*
     * Cleanup.
     */
    return () => {
      console.log(
        "Cleaning up WebSocket..."
      );

      if (
        ws.readyState ===
        WebSocket.OPEN
      ) {
        ws.send(
          JSON.stringify({
            type: "leave_room",
            roomId: String(roomId),
          })
        );
      }

      if (
        ws.readyState ===
          WebSocket.OPEN ||
        ws.readyState ===
          WebSocket.CONNECTING
      ) {
        ws.close();
      }
    };
  }, [roomId]);

  /*
   * Wait for WebSocket connection.
   */
  if (!socket) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Connecting to room...
      </div>
    );
  }

  /*
   * Pass the SAME roomId to Canvas.
   */
  return (
    <Canvas
      roomId={roomId}
      socket={socket}
    />
  );
}