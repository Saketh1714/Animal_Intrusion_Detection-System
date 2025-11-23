"use client";

import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area@1.2.3";

import { cn } from "./utils";

function ScrollArea({
  className,
  children,
  ...props
} ScrollAreaPrimitive.Root>) {
  return (
    
      
        {children}
      
      
      
    
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
} ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    
      
    
  );
}

export { ScrollArea, ScrollBar };
