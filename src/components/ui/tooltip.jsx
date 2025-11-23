"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip@1.1.8";

import { cn } from "./utils";

function TooltipProvider({
  delayDuration = 0,
  ...props
} TooltipPrimitive.Provider>) {
  return (
    
  );
}

function Tooltip({
  ...props
} TooltipPrimitive.Root>) {
  return (
    
      
    
  );
}

function TooltipTrigger({
  ...props
} TooltipPrimitive.Trigger>) {
  return ;
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
} TooltipPrimitive.Content>) {
  return (
    
      
        {children}
        
      
    
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
