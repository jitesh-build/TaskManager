import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const getSocketUrl = () => {
  // Set VITE_SOCKET_URL when VITE_API_URL is a relative, proxied "/api"
  const socketUrl = import.meta.env.VITE_SOCKET_URL;
  if (socketUrl) return socketUrl;

  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    return apiUrl.replace(/\/api\/?$/, ''); // "https://.../api" -> "https://..."
  }
  return "http://localhost:5000"; // Fallback for local dev
};

// Connected only once a session is confirmed (see the effect below)
export const socket = io(getSocketUrl(), {
  transports: ["websocket", "polling"],
  autoConnect: false,
  // Runs on every (re)connection attempt, so the short-lived token is always fresh
  auth: (cb) => {
    api.getSocketToken()
      .then(({ token }) => cb({ token }))
      .catch(() => cb({}));
  },
});

interface NotificationPayload {
  _id: string;
  type: string;
  message: string;
}

const SocketManager = () => {
  const queryClient = useQueryClient();
  const { user, refreshSession } = useAuth();

  // --- CONNECTION LIFECYCLE ---
  // Tied to login state (a plain boolean), not to the `user` object
  // reference — refreshSession() creates a new user object on every room/
  // permission update, and we don't want to tear the socket down and
  // reconnect every time that happens.
  const isLoggedIn = !!user;

  useEffect(() => {
    if (isLoggedIn) {
      socket.connect();
    } else {
      socket.disconnect();
    }

    return () => {
      socket.disconnect();
    };
  }, [isLoggedIn]);

  // --- CONNECTION LOGGING + TASK CACHE INVALIDATION ---
  useEffect(() => {
    const handleConnect = () => console.log("🟢 Socket Connected:", socket.id);
    let retry: ReturnType<typeof setTimeout> | undefined;
    const handleConnectError = (err: Error) => {
      console.error("🔴 Socket Connection Error:", err.message);
      if (!socket.active) {
        clearTimeout(retry);
        retry = setTimeout(() => socket.connect(), 5000);
      }
    };

    const handleTaskUpdate = () => {
      console.log("🔔 Real-time update received! Refreshing data...");
      queryClient.invalidateQueries({ queryKey: ['assignedTasks'] });
      queryClient.invalidateQueries({ queryKey: ['createdTasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("tasks-updated", handleTaskUpdate);

    return () => {
      clearTimeout(retry);
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("tasks-updated", handleTaskUpdate);
    };
  }, [queryClient, isLoggedIn]);

  // --- ROOM MEMBERSHIP EVENTS ---
  // These change req.user server-side, so the client needs a fresh session
  // (not just a cache invalidation) to pick up the new roomStatus/roomId.
  useEffect(() => {
    if (!user) return;

    const handleApproved = async () => {
      await refreshSession();
    };

    const handleRejected = async () => {
      await refreshSession();
    };

    // New — nothing previously listened for this on the frontend, so a
    // removed member never found out until they happened to refresh.
    const handleRemoved = async () => {
      toast.error('You have been removed from the room.');
      await refreshSession();
    };

    socket.on(`room-approved-${user._id}`, handleApproved);
    socket.on(`room-rejected-${user._id}`, handleRejected);
    socket.on(`room-removed-${user._id}`, handleRemoved);

    return () => {
      socket.off(`room-approved-${user._id}`, handleApproved);
      socket.off(`room-rejected-${user._id}`, handleRejected);
      socket.off(`room-removed-${user._id}`, handleRemoved);
    };
  }, [user, refreshSession]);

  // --- LIVE NOTIFICATIONS — feeds the bell + a toast preview ---
  useEffect(() => {
    if (!user) return;

    const handleNotification = (notification: NotificationPayload) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      // Whatever triggered this notification almost always touched task or
      // room data the rest of the app is displaying too — refresh broadly
      // rather than mapping every notification type to a specific query.
      queryClient.invalidateQueries({ queryKey: ['assignedTasks'] });
      queryClient.invalidateQueries({ queryKey: ['createdTasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
      queryClient.invalidateQueries({ queryKey: ['pendingRequests'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['myRoom'] });

      toast(notification.message, { icon: '🔔' });
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
    };
  }, [user, queryClient]);

  return null; 
};

export default SocketManager;