"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog@1.1.6";
import { XIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function Sheet({ ...props } SheetPrimitive.Root>) {
  return ;
}

function SheetTrigger({
  ...props
} SheetPrimitive.Trigger>) {
  return ;
}

function SheetClose({
  ...props
} SheetPrimitive.Close>) {
  return ;
}

function SheetPortal({
  ...props
} SheetPrimitive.Portal>) {
  return ;
}

function SheetOverlay({
  className,
  ...props
} SheetPrimitive.Overlay>) {
  return (
    
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
} SheetPrimitive.Content> & {
  side? | "right" | "bottom" | "left";
}) {
  return (
    
      
      
        {children}
        
          
          Close
        
      
    
  );
}

function SheetHeader({ className, ...props } {
  return (
    
  );
}

function SheetFooter({ className, ...props } {
  return (
    
  );
}

function SheetTitle({
  className,
  ...props
} SheetPrimitive.Title>) {
  return (
    
  );
}

function SheetDescription({
  className,
  ...props
} SheetPrimitive.Description>) {
  return (
    
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
