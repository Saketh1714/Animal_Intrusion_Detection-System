"use client";

import * as React from "react";
import * as MenubarPrimitive from "@radix-ui/react-menubar@1.1.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function Menubar({
  className,
  ...props
} MenubarPrimitive.Root>) {
  return (
    
  );
}

function MenubarMenu({
  ...props
} MenubarPrimitive.Menu>) {
  return ;
}

function MenubarGroup({
  ...props
} MenubarPrimitive.Group>) {
  return ;
}

function MenubarPortal({
  ...props
} MenubarPrimitive.Portal>) {
  return ;
}

function MenubarRadioGroup({
  ...props
} MenubarPrimitive.RadioGroup>) {
  return (
    
  );
}

function MenubarTrigger({
  className,
  ...props
} MenubarPrimitive.Trigger>) {
  return (
    
  );
}

function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
} MenubarPrimitive.Content>) {
  return (
    
      
    
  );
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
} MenubarPrimitive.Item> & {
  inset?
  variant? | "destructive";
}) {
  return (
    
  );
}

function MenubarCheckboxItem({
  className,
  children,
  checked,
  ...props
} MenubarPrimitive.CheckboxItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function MenubarRadioItem({
  className,
  children,
  ...props
} MenubarPrimitive.RadioItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function MenubarLabel({
  className,
  inset,
  ...props
} MenubarPrimitive.Label> & {
  inset?
}) {
  return (
    
  );
}

function MenubarSeparator({
  className,
  ...props
} MenubarPrimitive.Separator>) {
  return (
    
  );
}

function MenubarShortcut({
  className,
  ...props
} {
  return (
    
  );
}

function MenubarSub({
  ...props
} MenubarPrimitive.Sub>) {
  return ;
}

function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
} MenubarPrimitive.SubTrigger> & {
  inset?
}) {
  return (
    
      {children}
      
    
  );
}

function MenubarSubContent({
  className,
  ...props
} MenubarPrimitive.SubContent>) {
  return (
    
  );
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
};
