"use client";

import { AppProvider } from "./store";
import AppRouter from "./components/AppRouter";

export default function Home() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
