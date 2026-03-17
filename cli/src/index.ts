import { io } from "socket.io-client";
import readline from "readline";
import * as process from "node:process";

console.log("Hello CLI tool!");

const socket = io("http://localhost:3000", { autoConnect: false });

socket.on("connect", () => {
  // console.log("connected to server");
});

socket.onAny((event, ...args) => {
  console.log(event, args);
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt() {
  rl.question("> ", (answer) => {
    if (answer === "exit") {
      rl.close();
      process.exit(0);
    } else {
      console.log(answer);
      prompt();
    }
  });
}

rl.question("Choose a username > ", (username) => {
  socket.auth = { username };
  socket.connect();

  prompt();
});

export default io;
