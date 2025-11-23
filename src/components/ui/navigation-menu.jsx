import * as React from "react";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu@1.2.5";
import { cva } from "class-variance-authority@0.7.1";
import { ChevronDownIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
} NavigationMenuPrimitive.Root> & {
  viewport?
}) {
  return (
    
      {children}
      {viewport && }
    
  );
}

function NavigationMenuList({
  className,
  ...props
} NavigationMenuPrimitive.List>) {
  return (
    
  );
}

function NavigationMenuItem({
  className,
  ...props
} NavigationMenuPrimitive.Item>) {
  return (
    
  );
}

const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=open]:hover:bg-accent data-[state=open]:text-accent-foreground data-[state=open]:focus:bg-accent data-[state=open]:bg-accent/50 focus-visible:ring-ring/50 outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1",
);

function NavigationMenuTrigger({
  className,
  children,
  ...props
} NavigationMenuPrimitive.Trigger>) {
  return (
    
      {children}{" "}
      
    
  );
}

function NavigationMenuContent({
  className,
  ...props
} NavigationMenuPrimitive.Content>) {
  return (
    
  );
}

function NavigationMenuViewport({
  className,
  ...props
} NavigationMenuPrimitive.Viewport>) {
  return (
    
      
    
  );
}

function NavigationMenuLink({
  className,
  ...props
} NavigationMenuPrimitive.Link>) {
  return (
    
  );
}

function NavigationMenuIndicator({
  className,
  ...props
} NavigationMenuPrimitive.Indicator>) {
  return (
    
      
    
  );
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
};
