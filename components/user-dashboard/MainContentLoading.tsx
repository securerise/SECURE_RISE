"use client";

import { createContext } from "react";

export const MainContentLoadingContext = createContext<
  (pending: boolean) => void
>(() => {});
