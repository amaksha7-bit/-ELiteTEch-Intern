// server.js
// Real time collaborative editor
// uses express to serve the html/css/js and ws for the websocket part

const express = require("express");
const http = require("http");
const path = require("path");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

// store rooms in memory (not saved anywhere, resets when server restarts)
let rooms = {};

// list of colors to assign to users
const colors = ["red", "blue", "green", "orange", "purple", "teal", "brown"];
let colorIndex = 0;

function getRoom(roomName) {
  if (!rooms[roomName]) {
    rooms[roomName] = {
      text: "",
      users: {} // key = user id, value = {name, color}
    };
  }
  return rooms[roomName];
}

function makeId() {
  return Math.random().toString(36).substring(2, 10);
}

function sendToRoom(room, roomName, data, skipId) {
  wss.clients.forEach(function (client) {
    if (
      client.readyState === WebSocket.OPEN &&
      client.roomName === roomName &&
      client.userId !== skipId
    ) {
      client.send(JSON.stringify(data));
    }
  });
}

function getUserList(room) {
  let list = [];
  for (let id in room.users) {
    list.push({ id: id, name: room.users[id].name, color: room.users[id].color });
  }
  return list;
}

wss.on("connection", function (ws, req) {
  // get room name from url, like ?room=test
  const params = new URLSearchParams(req.url.split("?")[1]);
  const roomName = params.get("room") || "default";
  let userName = params.get("name") || "Anonymous";

  const room = getRoom(roomName);
  const userId = makeId();
  const userColor = colors[colorIndex % colors.length];
  colorIndex++;

  ws.userId = userId;
  ws.roomName = roomName;

  room.users[userId] = { name: userName, color: userColor };

  // send current state to the new user
  ws.send(
    JSON.stringify({
      type: "init",
      id: userId,
      color: userColor,
      text: room.text,
      users: getUserList(room)
    })
  );

  // tell everyone else that someone new joined
  sendToRoom(room, roomName, { type: "users", users: getUserList(room) }, userId);

  ws.on("message", function (message) {
    let data;
    try {
      data = JSON.parse(message);
    } catch (e) {
      console.log("bad message", e);
      return;
    }

    if (data.type === "text") {
      room.text = data.text;
      sendToRoom(room, roomName, { type: "text", text: room.text, id: userId }, userId);
    }

    if (data.type === "cursor") {
      sendToRoom(
        room,
        roomName,
        {
          type: "cursor",
          id: userId,
          name: userName,
          color: userColor,
          pos: data.pos
        },
        userId
      );
    }
  });

  ws.on("close", function () {
    delete room.users[userId];
    sendToRoom(room, roomName, { type: "users", users: getUserList(room) }, userId);
  });
});

server.listen(PORT, function () {
  console.log("server running on http://localhost:" + PORT);
});
