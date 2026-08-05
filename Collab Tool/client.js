// client.js
// handles the websocket connection and updates the page

var ws;
var myId = null;
var myColor = null;
var ignoreNextInput = false; // used so we don't send our own updates back to server
var otherCursors = {}; // id -> {name, pos}

var editor = document.getElementById("editor");
var joinBtn = document.getElementById("joinBtn");

joinBtn.onclick = function () {
  var name = document.getElementById("nameInput").value || "Anonymous";
  var room = document.getElementById("roomInput").value || "default";

  document.getElementById("loginBox").style.display = "none";
  document.getElementById("editorBox").style.display = "block";
  document.getElementById("roomLabel").innerHTML = room;

  connect(room, name);
};

function connect(room, name) {
  var url = "ws://" + window.location.host + "?room=" + encodeURIComponent(room) + "&name=" + encodeURIComponent(name);
  ws = new WebSocket(url);

  ws.onopen = function () {
    document.getElementById("connStatus").innerHTML = "connected";
  };

  ws.onclose = function () {
    document.getElementById("connStatus").innerHTML = "disconnected - trying to reconnect";
    setTimeout(function () {
      connect(room, name);
    }, 2000);
  };

  ws.onmessage = function (event) {
    var data = JSON.parse(event.data);

    if (data.type === "init") {
      myId = data.id;
      myColor = data.color;
      ignoreNextInput = true;
      editor.value = data.text;
      updateUsersList(data.users);
    }

    if (data.type === "text") {
      // someone else changed the text, update our box too
      var cursorPos = editor.selectionStart;
      ignoreNextInput = true;
      editor.value = data.text;
      // try to keep cursor roughly where it was (not perfect but good enough)
      editor.selectionStart = cursorPos;
      editor.selectionEnd = cursorPos;
    }

    if (data.type === "users") {
      updateUsersList(data.users);
    }

    if (data.type === "cursor") {
      otherCursors[data.id] = { name: data.name, pos: data.pos };
      updateCursorInfo();
    }
  };
}

editor.addEventListener("input", function () {
  if (ignoreNextInput) {
    ignoreNextInput = false;
    return;
  }
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: "text", text: editor.value }));
  }
});

// send cursor position when user clicks or moves around, every time they let go of a key
editor.addEventListener("keyup", sendCursorPos);
editor.addEventListener("click", sendCursorPos);

function sendCursorPos() {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: "cursor", pos: editor.selectionStart }));
  }
}

function updateUsersList(users) {
  var html = "";
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    html += '<span style="background-color:' + u.color + '">' + u.name + "</span> ";
  }
  document.getElementById("usersList").innerHTML = html;
}

function updateCursorInfo() {
  var text = "";
  for (var id in otherCursors) {
    text += otherCursors[id].name + " is at position " + otherCursors[id].pos + "  |  ";
  }
  document.getElementById("cursorInfo").innerHTML = text;
}

// mode buttons - just toggle a css class, doesnt need to be synced perfectly
document.getElementById("codeModeBtn").onclick = function () {
  editor.classList.add("codeMode");
};
document.getElementById("notesModeBtn").onclick = function () {
  editor.classList.remove("codeMode");
};
