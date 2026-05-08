// React hook: connects to the Socket.io server and subscribes to a group's
// real-time activity. Cleans up on unmount.
//
// Usage:
//   useGroupSocket(groupId, {
//     onSubmission: ({ displayName, gameName, score, doubled }) => { ... },
//   });

import { useEffect, useRef } from "react";

export function useGroupSocket(groupId, handlers = {}) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers; // always call the latest version

  useEffect(() => {
    if (!groupId) return;

    let socket = null;
    let cancelled = false;

    // Lazy-load socket.io-client so non-group pages don't pay the cost.
    import("socket.io-client").then(({ io }) => {
      if (cancelled) return;
      socket = io(window.location.origin, {
        path: "/ws/",
        transports: ["websocket", "polling"],
      });

      socket.emit("join-group", { groupId });

      socket.on("submission", (data) => {
        handlersRef.current.onSubmission?.(data);
      });

      socket.on("connect_error", (err) => {
        // Silently ignore — the app works without real-time; polling-refresh
        // still shows updated scores when the user navigates back.
        console.debug("Socket connect error (non-fatal):", err.message);
      });
    }).catch(() => {
      // socket.io-client not installed or blocked — graceful degradation.
    });

    return () => {
      cancelled = true;
      socket?.disconnect();
    };
  }, [groupId]);
}
