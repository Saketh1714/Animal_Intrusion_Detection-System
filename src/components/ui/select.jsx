"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select@2.1.6";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "lucide-react@0.487.0";

import { cn } from "./utils";

function Select({
  ...props
} SelectPrimitive.Root>) {
  return ;
}

function SelectGroup({
  ...props
} SelectPrimitive.Group>) {
  return ;
}

function SelectValue({
  ...props
} SelectPrimitive.Value>) {
  return ;
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
} SelectPrimitive.Trigger> & {
  size? | "default";
}) {
  return (
    
      {children}
      
        
      
    
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
} SelectPrimitive.Content>) {
  return (
    
      
        
        
          {children}
        
        
      
    
  );
}

function SelectLabel({
  className,
  ...props
} SelectPrimitive.Label>) {
  return (
    
  );
}

function SelectItem({
  className,
  children,
  ...props
} SelectPrimitive.Item>) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function SelectSeparator({
  className,
  ...props
} SelectPrimitive.Separator>) {
  return (
    
  );
}

function SelectScrollUpButton({
  className,
  ...props
} SelectPrimitive.ScrollUpButton>) {
  return (
    
      
    
  );
}

function SelectScrollDownButton({
  className,
  ...props
} SelectPrimitive.ScrollDownButton>) {
  return (
    
      
    
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
