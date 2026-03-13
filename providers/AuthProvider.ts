"use client";

import { logout, setToken } from "@/redux/services/authSlice";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket";

export default function AuthProvider({ children }: any) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      dispatch(logout());
      setLoading(false);
      return;
    }

    try {
      const decoded: any = jwtDecode(token);
      const decodedUserId = decoded?._id || decoded?.id || decoded?.userId;
      const isExpired = decoded.exp * 1000 < Date.now();

      if (isExpired) {
        localStorage.removeItem("token");
        dispatch(logout());
        router.replace("/login");
      } else {
        dispatch(setToken(token));

        socket.auth = { token };

        socket.connect();

        const handleConnect = () => {
          console.log("Socket connected:", socket.id);
          if (decodedUserId) {
            socket.emit("join_chat", decodedUserId);
          }
        };

        const handleConnectError = (err: Error) => {
          console.log("Socket error:", err.message);
        };

        socket.on("connect", handleConnect);
        socket.on("connect_error", handleConnectError);
      }
    } catch (err) {
      localStorage.removeItem("token");
      dispatch(logout());
      router.replace("/login");
    }

    setLoading(false);

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, [dispatch, router]);

  if (loading) return null;

  return children;
}
