"use client";

import { useTheme } from "next-themes@0.4.6";
import { Toaster as Sonner, ToasterProps } from "sonner@2.0.3";

const Toaster = ({ ...props } => {
  const { theme = "system" } = useTheme();

  return (
    
  );
};

export { Toaster };
