"use client";

import * as React from "react";
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu@2.2.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function ContextMenu({
  ...props
} ContextMenuPrimitive.Root>) {
  return ;
}

function ContextMenuTrigger({
  ...props
} ContextMenuPrimitive.Trigger>) {
  return (
    
  );
}

function ContextMenuGroup({
  ...props
} ContextMenuPrimitive.Group>) {
  return (
    
  );
}

function ContextMenuPortal({
  ...props
} ContextMenuPrimitive.Portal>) {
  return (
    
  );
}

function ContextMenuSub({
  ...props
} ContextMenuPrimitive.Sub>) {
  return ;
}

function ContextMenuRadioGroup({
  ...props
} ContextMenuPrimitive.RadioGroup>) {
  return (
    
  );
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
} ContextMenuPrimitive.SubTrigger> & {
  inset?
}) {
  return (
    
      {children}
      
    
  );
}

function ContextMenuSubContent({
  className,
  ...props
} ContextMenuPrimitive.SubContent>) {
  return (
    
  );
}

function ContextMenuContent({
  className,
  ...props
} ContextMenuPrimitive.Content>) {
  return (
    
      
    
  );
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
} ContextMenuPrimitive.Item> & {
  inset?
  variant? | "destructive";
}) {
  return (
    
  );
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
} ContextMenuPrimitive.CheckboxItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
} ContextMenuPrimitive.RadioItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
} ContextMenuPrimitive.Label> & {
  inset?
}) {
  return (
    
  );
}

function ContextMenuSeparator({
  className,
  ...props
} ContextMenuPrimitive.Separator>) {
  return (
    
  );
}

function ContextMenuShortcut({
  className,
  ...props
} {
  return (
    
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};
