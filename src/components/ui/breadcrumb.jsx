import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "./utils";

function Breadcrumb({ className, children, ...props }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex", className)} {...props}>
      {children}
    </nav>
  );
}

function BreadcrumbList({ className, children, ...props }) {
  return (
    <ol className={cn("flex items-center space-x-2", className)} {...props}>
      {children}
    </ol>
  );
}

function BreadcrumbItem({ className, children, ...props }) {
  return (
    <li className={cn("inline-flex items-center", className)} {...props}>
      {children}
    </li>
  );
}

function BreadcrumbLink({ asChild = false, className, children, ...props }) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      className={cn(
        "text-sm text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}

function BreadcrumbPage({ className, children, ...props }) {
  return (
    <span className={cn("text-sm font-medium", className)} {...props}>
      {children}
    </span>
  );
}

function BreadcrumbSeparator({ className, children, ...props }) {
  return (
    <span className={cn("mx-1 text-muted-foreground", className)} {...props}>
      {children ?? <ChevronRight className="h-3.5 w-3.5" />}
    </span>
  );
}

function BreadcrumbEllipsis({ className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center rounded-md p-1 text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
    </button>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
