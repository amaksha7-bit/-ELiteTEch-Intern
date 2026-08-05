# Real-Time Collaboration Tool

Task 3 - collaborative editor for notes/code using WebSocket.

## How to run

1. Install dependencies:
```
npm install
```

2. Start the server:
```
npm start
```

3. Open http://localhost:3000 in your browser. Open it in a second tab too
   (or on another computer on the same network) and join with the same room
   name to test the real-time sync.

## Files

- `server.js` - express server + websocket server, keeps track of rooms and
  broadcasts changes to everyone in the same room
- `public/index.html` - the page
- `public/style.css` - styling
- `public/client.js` - connects to the websocket and updates the textarea
  when other users type

## Notes

- Whoever's text change arrives last "wins" if two people type at the exact
  same time (no fancy merging, just overwrites).
- Cursor positions of other users are shown as a text line below the editor
  (name + position number) instead of drawing it on the actual text, this
  was simpler to build.
- Room data is only kept in memory, so restarting the server clears
  everything.
