import ProtectedRoute from "@/component/ProtectedRoute";
import React from "react";
import ChatLayout from "./ChatLayout ";

export default function page() {
  return (
    <>
      <ProtectedRoute>
        <ChatLayout />
      </ProtectedRoute>
    </>
  );
}
