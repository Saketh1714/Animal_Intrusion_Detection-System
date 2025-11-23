"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider@1.2.3";

import { cn } from "./utils";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
} SliderPrimitive.Root>) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        
          ? defaultValue
          , max],
    [value, defaultValue, min, max],
  );

  return (
    
      
        
      
      {Array.from({ length }, (_, index) => (
        
      ))}
    
  );
}

export { Slider };
