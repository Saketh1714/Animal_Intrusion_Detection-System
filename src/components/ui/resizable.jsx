"use client";

import * as React from "react";
import { GripVerticalIcon } from "lucide-react@0.487.0";
import * as ResizablePrimitive from "react-resizable-panels@2.1.7";

import { cn } from "./utils";

function ResizablePanelGroup({
  className,
  ...props
} ResizablePrimitive.PanelGroup>) {
  return (
    
  );
}

function ResizablePanel({
  ...props
} ResizablePrimitive.Panel>) {
  return ;
}

function ResizableHandle({
  withHandle,
  className,
  ...props
} ResizablePrimitive.PanelResizeHandle> & {
  withHandle?
}) {
  return (
    div]:rotate-90",
        className,
      )}
      {...props}
    >
      {withHandle && (
        
          
        
      )}
    
  );
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
