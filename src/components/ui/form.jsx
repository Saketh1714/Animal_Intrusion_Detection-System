"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label@2.1.2";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form@7.55.0";

import { cn } from "./utils";
import { Label } from "./label";

const Form = FormProvider;



const FormFieldContext = React.createContext(
  {} as FormFieldContextValue,
);

const FormField =  = FieldPath,
>({
  ...props
}, TName>) => {
  return (
    
      
    
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name });
  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error("useFormField should be used within ");
  }

  const { id } = itemContext;

  return {
    id,
    name,
    formItemId}-form-item`,
    formDescriptionId}-form-item-description`,
    formMessageId}-form-item-message`,
    ...fieldState,
  };
};



const FormItemContext = React.createContext(
  {} as FormItemContextValue,
);

function FormItem({ className, ...props } {
  const id = React.useId();

  return (
    
      
    
  );
}

function FormLabel({
  className,
  ...props
} LabelPrimitive.Root>) {
  const { error, formItemId } = useFormField();

  return (
    
  );
}

function FormControl({ ...props } Slot>) {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    
  );
}

function FormDescription({ className, ...props } {
  const { formDescriptionId } = useFormField();

  return (
    
  );
}

function FormMessage({ className, ...props } {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? "") 

  if (!body) {
    return null;
  }

  return (
    
      {body}
    
  );
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
