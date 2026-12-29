import { io, type Socket } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_COMMUNITY_SOCKET_URL ?? "http://localhost:3001";

let socketInstance: Socket | null = null;

export function getCommunitySocket() {
  if (typeof window === "undefined") {
    return null;
  }

  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      reconnection: false,
      transports: ["websocket"],
    });
  }

  return socketInstance;
}
