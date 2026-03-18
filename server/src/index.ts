import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { Server } from "socket.io";
import type { Server as HTTPServer } from "http";
import type { CustomSocket } from "./types.js";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

const server = serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);

const io = new Server(server as HTTPServer);

io.on("connection", (socket: CustomSocket) => {
  console.log(`${socket.id} connected`);

  socket.join(socket.id);

  const users = [];

  for (let [id, socket] of io.of("/").sockets as Map<string, CustomSocket>) {
    users.push({
      userID: id,
      username: socket.username,
    });
  }
  socket.emit("users", users);

  socket.on("peer connection", ({ message, amount, to }) => {
    socket.to(to).emit("peer connection", { message, amount });
  });
});

io.use((socket: CustomSocket & { username?: string }, next) => {
  const username = socket.handshake.auth.username;

  if (!username) {
    return next(new Error("Invalid username"));
  }

  socket.username = username;
  next();
});

process.on("SIGINT", () => {
  server.close();
  process.exit(0);
});
process.on("SIGTERM", () => {
  server.close((err) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    process.exit(0);
  });
});
