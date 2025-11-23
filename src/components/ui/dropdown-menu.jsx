"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu@2.1.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function DropdownMenu({
  ...props
} DropdownMenuPrimitive.Root>) {
  return ;
}

function DropdownMenuPortal({
  ...props
} DropdownMenuPrimitive.Portal>) {
  return (
    
  );
}

function DropdownMenuTrigger({
  ...props
} DropdownMenuPrimitive.Trigger>) {
  return (
    
  );
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
} DropdownMenuPrimitive.Content>) {
  return (
    
      
    
  );
}

function DropdownMenuGroup({
  ...props
} DropdownMenuPrimitive.Group>) {
  return (
    
  );
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
} DropdownMenuPrimitive.Item> & {
  inset?
  variant? | "destructive";
}) {
  return (
    
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
} DropdownMenuPrimitive.CheckboxItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function DropdownMenuRadioGroup({
  ...props
} DropdownMenuPrimitive.RadioGroup>) {
  return (
    
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
} DropdownMenuPrimitive.RadioItem>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
} DropdownMenuPrimitive.Label> & {
  inset?
}) {
  return (
    
  );
}

function DropdownMenuSeparator({
  className,
  ...props
} DropdownMenuPrimitive.Separator>) {
  return (
    
  );
}

function DropdownMenuShortcut({
  className,
  ...props
} {
  return (
    
  );
}

function DropdownMenuSub({
  ...props
} DropdownMenuPrimitive.Sub>) {
  return ;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
} DropdownMenuPrimitive.SubTrigger> & {
  inset?
}) {
  return (
    
      {children}
      
    
  );
}

function DropdownMenuSubContent({
  className,
  ...props
} DropdownMenuPrimitive.SubContent>) {
  return (
    
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
