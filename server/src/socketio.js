// Socket.io singleton. Created once in index.js and imported by route
// handlers that need to emit events.
//
// Exports:
//   initSocketIO(httpServer) → call once on startup
//   getIO()                  → returns the io instance (null before init)
//   emitToGroup(groupId, event, data) → emit to all clients in the group's room

let io = null;

export function initSocketIO(httpServer) {
  // Dynamic import so the server starts normally even if socket.io is not
  // installed (graceful degradation for environments that stripped it).
  import("socket.io").then(({ Server }) => {
    io = new Server(httpServer, {
      cors: { origin: "*", methods: ["GET", "POST"] },
      path: "/ws/",
    });

    io.on("connection", (socket) => {
      // Client sends { groupId } to subscribe to that group's activity.
      socket.on("join-group", ({ groupId } = {}) => {
        if (groupId) {
          // Leave any previously joined group rooms so a client only
          // ever listens to one group at a time.
          socket.rooms.forEach((room) => {
            if (room !== socket.id) socket.leave(room);
          });
          socket.join(`group:${groupId}`);
        }
      });
    });

    console.log("🔌 Socket.io ready on /ws/");
  }).catch((e) => {
    console.warn("⚠️  Socket.io not available, real-time activity disabled:", e.message);
  });
}

export function getIO() { return io; }

// Emit a real-time event to all clients watching a specific group.
// Silently a no-op if Socket.io is not initialized.
export function emitToGroup(groupId, event, data) {
  if (io) io.to(`group:${groupId}`).emit(event, data);
}
