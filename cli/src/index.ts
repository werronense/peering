import { io, type Socket } from "socket.io-client";
import readline from "readline";
import process from "process";

type User = {
  userID: string;
  username: string;
  self?: boolean;
};

const socket: Socket & { users?: Array<User> } = io("http://localhost:3000", {
  autoConnect: false,
});

socket.on("users", (users: Array<User>) => {
  users.forEach((user) => {
    user.self = user.userID === socket.id;
  });

  socket.users = users.sort((a, b) => {
    if (a.self) return -1;
    if (b.self) return 1;
    if (a.username < b.username) return -1;
    return a.username > b.username ? 1 : 0;
  });
});

socket.on("peer connection", (message) => {
  console.log(message);
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(balance: number = 0) {
  rl.question("> ", (answer) => {
    switch (answer) {
      case "exit":
        rl.close();
        console.log("Goodbye.");
        return process.exit(0);
      case "balance":
        console.log(balance);
        return prompt();
      default:
        console.log(`${answer} is not a valid command.`);
        prompt();
    }
  });
}

function selectPeer() {
  rl.question("Enter a name to connect.\n> ", (answer) => {
    const selected = socket.users?.find(({ username }) => username === answer);

    if (!selected) {
      console.log("Invalid username.");
      selectPeer();
    } else {
      const message = "Welcome to your peering relationship!";
      console.log(message);
      socket.emit("peer connection", { message, to: selected.userID });

      prompt();
    }
  });
}

function peerConnect() {
  rl.question("Would you like to connect? (y/n)\n> ", (answer) => {
    if (answer.toLowerCase() === "y") {
      console.log("Available connections:");
      console.log(socket.users?.map(({ username }) => username).join("\n"));
      selectPeer();
    } else if (answer.toLowerCase() === "n") {
      console.log("Available for peer connections.");
      prompt();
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
});

export default io;
