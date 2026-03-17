import { type Socket } from "socket.io";

export type CustomSocket = Socket & { username?: string };
