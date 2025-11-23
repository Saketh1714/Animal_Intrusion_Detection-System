"use client";

import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

import { cn } from "./utils";
import { buttonVariants } from "./button";

const AlertDialog = React.forwardRef(({ children, ...props }, ref) => (
  <AlertDialogPrimitive.Root {...props} ref={ref}>
    {children}
  </AlertDialogPrimitive.Root>
));
AlertDialog.displayName = "AlertDialog";

const AlertDialogTrigger = React.forwardRef(({ children, ...props }, ref) => (
  <AlertDialogPrimitive.Trigger {...props} ref={ref}>
    {children}
  </AlertDialogPrimitive.Trigger>
));
AlertDialogTrigger.displayName = "AlertDialogTrigger";

const AlertDialogPortal = ({ children, ...props }) => (
  <AlertDialogPrimitive.Portal {...props}>
    {children}
  </AlertDialogPrimitive.Portal>
);

const AlertDialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-black/50", className)}
    {...props}
  />
));
AlertDialogOverlay.displayName = "AlertDialogOverlay";

const AlertDialogContent = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        ref={ref}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card p-6 shadow-lg",
          className
        )}
        {...props}
      >
        {children}
      </AlertDialogPrimitive.Content>
    </AlertDialogPortal>
  )
);
AlertDialogContent.displayName = "AlertDialogContent";

const AlertDialogHeader = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-0", className)}
      {...props}
    >
      {children}
    </div>
  )
);
AlertDialogHeader.displayName = "AlertDialogHeader";

const AlertDialogFooter = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center justify-end p-0 pt-4", className)}
      {...props}
    >
      {children}
    </div>
  )
);
AlertDialogFooter.displayName = "AlertDialogFooter";

const AlertDialogTitle = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AlertDialogPrimitive.Title
      ref={ref}
      className={cn("text-lg font-semibold", className)}
      {...props}
    >
      {children}
    </AlertDialogPrimitive.Title>
  )
);
AlertDialogTitle.displayName = "AlertDialogTitle";

const AlertDialogDescription = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AlertDialogPrimitive.Description
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    >
      {children}
    </AlertDialogPrimitive.Description>
  )
);
AlertDialogDescription.displayName = "AlertDialogDescription";

const AlertDialogAction = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AlertDialogPrimitive.Action asChild>
      <button
        ref={ref}
        className={cn(buttonVariants({ variant: "default" }), className)}
        {...props}
      >
        {children}
      </button>
    </AlertDialogPrimitive.Action>
  )
);
AlertDialogAction.displayName = "AlertDialogAction";

const AlertDialogCancel = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <AlertDialogPrimitive.Cancel asChild>
      <button
        ref={ref}
        className={cn(buttonVariants({ variant: "outline" }), className)}
        {...props}
      >
        {children}
      </button>
    </AlertDialogPrimitive.Cancel>
  )
);
AlertDialogCancel.displayName = "AlertDialogCancel";

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
