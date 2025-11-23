"use client";

import * as React from "react";
import { cn } from "./utils";

const ModeToggle = React.forwardRef(
  ({ className, checked, onCheckedChange, ...props }, ref) => (
    <div
      className="flex items-center gap-2 bg-gray-100 rounded-full p-1"
      {...props}
      ref={ref}
    >
      <button
        onClick={() => onCheckedChange(false)}
        className={cn(
          "px-3 py-1 rounded-full text-sm transition-colors",
          !checked
            ? "bg-white shadow-sm text-gray-900"
            : "text-gray-600 hover:text-gray-900"
        )}
      >
        👆 Manual
      </button>
      <button
        onClick={() => onCheckedChange(true)}
        className={cn(
          "px-3 py-1 rounded-full text-sm transition-colors",
          checked
            ? "bg-white shadow-sm text-gray-900"
            : "text-gray-600 hover:text-gray-900"
        )}
      >
        🤖 Auto
      </button>
    </div>
  )
);

ModeToggle.displayName = "ModeToggle";

export { ModeToggle };
