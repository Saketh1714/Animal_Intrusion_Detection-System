"use client";

import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp@1.4.2";
import { MinusIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function InputOTP({
  className,
  containerClassName,
  ...props
} OTPInput> & {
  containerClassName?
}) {
  return (
    
  );
}

function InputOTPGroup({ className, ...props } {
  return (
    
  );
}

function InputOTPSlot({
  index,
  className,
  ...props
} & {
  index
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    
      {char}
      {hasFakeCaret && (
        
          
        
      )}
    
  );
}

function InputOTPSeparator({ ...props } {
  return (
    
      
    
  );
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
