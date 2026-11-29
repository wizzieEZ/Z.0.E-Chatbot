# Frontend Setup Manual - Z.O.E Chatbot (React Client)

This manual documents the **offline installation and usage** of the chatbot frontend. It assumes the backend (Node.js/Express + Socket.IO, using `intents.json` + `IntentMatcher.js` for keyword-based intent matching) is already set up separately - see the backend setup manual for that part.

---

## 1. Project Structure

```
frontend/
├── index.html            # Vite entry HTML - loads /src/main.jsx as a module
├── package.json           # Dependencies & npm scripts
├── vite.config.js         # Vite config (React plugin only - no dev proxy configured)
└── src/
    ├── main.jsx            # App entry point, mounts <App /> to #root
    ├── App.jsx             # Root component: manages chat state & Socket.IO connection
    ├── App.css             # Styling for chat UI, layout, responsive rules
    ├── index.css           # Global/base styling
    ├── MessageContainer.jsx  # Renders the scrolling list of messages
    ├── MessageInput.jsx      # Textarea input, handles Enter-to-send
    ├── SendButton.jsx        # Submit button for the message form
    ├── ResetButton.jsx       # Clears chat history + emits 'reset' to backend
    └── ExportButton.jsx      # Exports chat history as a downloadable .json file
```

If your project has an `assets/` folder (referenced in `App.css` as `./assets/thd.bg.2.jpg`), make sure that image exists at `src/assets/thd.bg.2.jpg` - otherwise the background image fails silently.

---

## 2. How the Frontend Connects to the Backend

In `App.jsx`, the Socket.IO client is created with:

```js
const newSocket = io()
```

Calling `io()` with **no arguments** means the client connects to whatever origin (host + port) served the page - it does not point at any specific backend address. Combined with the fact that `vite.config.js` only registers the React plugin and defines **no dev proxy**, this tells us the intended setup is:

> **The backend (Express) serves the built frontend and the Socket.IO endpoint from the same origin.** There is no separate frontend server in the deployed/running setup.

So this affects how you actually run things:

- **`npm run build` → backend serves the result** - this is the supported path. `io()` correctly connects because everything is on one origin/port.
- **`npm run dev`** - Vite's dev server runs on its own port (typically `5173`), separate from the backend's port. Since there's no proxy and no CORS configuration visible on the backend, **Socket.IO won't be able to reach the backend this way.** Use `npm run dev` only for quickly checking UI/layout changes without a live backend connection - not for testing full chatbot functionality - if you need dev mode to talk to a live backend, add a proxy in vite.config.js or enable CORS on the backend.

---

## 3. Usage

1. **Starting a conversation** - the chat opens with a greeting from the bot ("Hello! How can I help you today? Type 'hi' to start!"). Type a message and press **Enter** (or click **Send**).
2. **Multi-line input** - Shift+Enter inserts a newline instead of submitting.
3. **Message display** - bot messages appear on the left (blue), user messages on the right (grey), each with a timestamp.
4. **Typing indicator** - a "Bot is typing…" message appears while waiting for a reply.
5. **Reset button** - clears the visible conversation and emits a `reset` event so the backend also clears its session state (fallback count, history, stage) for that connection. The greeting message reappears.
6. **Export button** - downloads the current conversation as `chat_history.json`, including sender, message text, and timestamp for every message.
7. **Responsive layout** - the chat window adapts for mobile/tablet screens (see the `@media (max-width: 768px)` rules in `App.css`).

---

## 4. Troubleshooting

| Symptom | Likely Cause |
|---|---|
| Blank page / React errors in console | Check `index.html` still points to `/src/main.jsx` and `#root` exists. |
| Chat loads but bot never replies | Most likely running `npm run dev` without a proxy/CORS - see §2. Confirm the backend is actually running. |
| Background image missing | `src/assets/thd.bg.2.jpg` doesn't exist at that path. |
| Reset button doesn't clear backend memory | Confirm the backend's socket handler listens for the `reset` event and clears the session (context, fallbackCount, responseCount, lastIntentID) for that socket id. |
| Export button does nothing | Check the browser console - likely a download/pop-up blocker. |

---
