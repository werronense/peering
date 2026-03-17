import { io } from "socket.io-client";

console.log("Hello CLI tool!");

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("connected to server");
});

await fetch("http://localhost:3000/");
