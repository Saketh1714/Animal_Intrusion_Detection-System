"use client";

import * as React from "react";
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

import { cn } from "./utils";

const AspectRatio = React.forwardRef(
  ({ className, children, ratio, ...props }, ref) => {
    return (
      <AspectRatioPrimitive.Root
        ref={ref}
        ratio={ratio}
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </AspectRatioPrimitive.Root>
    );
  }
);
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };
