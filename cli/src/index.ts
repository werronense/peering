import { io, type Socket } from "socket.io-client";
import readline from "readline";
import process from "process";

let balance = 0;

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

  socket.users = users
    .filter(({ self }) => !self)
    .sort((a, b) => {
      if (a.username < b.username) return -1;
      return a.username > b.username ? 1 : 0;
    });
});

socket.on("peer connection", ({ message, amount }) => {
  console.log(message);
  if (amount) balance += amount;
  prompt({});
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt({ userID }: { userID?: string | undefined }) {
  rl.question("> ", (answer) => {
    if (answer === "exit") {
      rl.close();
      console.log("Goodbye.");
      process.exit(0);
    } else if (answer === "balance") {
      console.log(balance);
      prompt({ userID });
    } else if (answer.startsWith("pay ")) {
      const amount = Number(answer.split(" ")[1]);

      if (!userID) {
        console.log("No peer connection.");
        prompt({});
      } else if (Number.isNaN(amount)) {
        console.log("Enter a valid number with 'pay'");
        prompt({ userID });
      } else {
        socket.emit("peer connection", {
          message: `You were paid ${amount}!`,
          amount,
          to: userID,
        });
        console.log("Sent");
        balance -= amount;
        prompt({ userID });
      }
    } else {
      console.log(answer.split(" ")[0]);
      console.log(`${answer} is not a valid command.`);
      prompt({ userID });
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

      prompt({ userID: selected.userID });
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
      prompt({});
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
