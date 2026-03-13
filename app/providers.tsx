"use client";

import Footer from "@/component/Footer";
import Header from "@/component/Header";
import AuthProvider from "@/providers/AuthProvider";
import { store } from "@/redux/store";
import { HeroUIProvider } from "@heroui/react";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";

export default function HeroProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Provider store={store}>
        <AuthProvider>
          <Header/>
          <HeroUIProvider>{children}</HeroUIProvider>
          <Footer/>
          <Toaster />
        </AuthProvider>
      </Provider>
    </>
  );
}
