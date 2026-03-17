import { io, type Socket } from "socket.io-client";
import readline from "readline";
import * as process from "node:process";

console.log("Hello CLI tool!");

const socket: Socket & { users?: Array<Record<string, string | boolean>> } = io(
  "http://localhost:3000",
  { autoConnect: false },
);

socket.on("connect", () => {
  // console.log("connected to server");
});

socket.on(
  "users",
  (users: Array<{ userId: string; username: string; self?: boolean }>) => {
    users.forEach((user) => {
      user.self = user.userId === socket.id;
    });

    socket.users = users.sort((a, b) => {
      if (a.self) return -1;
      if (b.self) return 1;
      if (a.username < b.username) return -1;
      return a.username > b.username ? 1 : 0;
    });
  },
);

// socket.onAny((event, ...args) => {
//   console.log(event, args);
// });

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

function peerConnect() {
  rl.question("Would you like to connect? (y/n)\n> ", (answer) => {
    if (answer.toLowerCase() === "y") {
      console.log("Available connections:");
      console.log(socket.users?.map(({ username }) => username).join("\n"));
    } else if (answer.toLowerCase() === "n") {
      console.log("Available for peer connections.");
    } else {
      console.log("Chose a valid response.");
      peerConnect();
    }
  });
}

rl.question("Choose a username > ", (username) => {
  socket.auth = { username };
  socket.connect();

  peerConnect();

  prompt();
});

export default io;
