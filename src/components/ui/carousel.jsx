"use client";

import * as React from "react";
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react@8.6.0";
import { ArrowLeft, ArrowRight } from "lucide-react@0.487.0";

import { cn } from "./utils";
import { Button } from "./button";







  setApi? CarouselApi) => void;
};


  api useEmblaCarousel>[1];
  scrollPrev => void;
  scrollNext => void;
  canScrollPrev
  canScrollNext
} & CarouselProps;

const CarouselContext = React.createContext(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a ");
  }

  return context;
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
} & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis === "horizontal" ? "x" ,
    },
    plugins,
  );
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const onSelect = React.useCallback((api => {
    if (!api) return;
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
  }, []);

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = React.useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const handleKeyDown = React.useCallback(
    (event => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext],
  );

  React.useEffect(() => {
    if (!api || !setApi) return;
    setApi(api);
  }, [api, setApi]);

  React.useEffect(() => {
    if (!api) return;
    onSelect(api);
    api.on("reInit", onSelect);
    api.on("select", onSelect);

    return () => {
      api?.off("select", onSelect);
    };
  }, [api, onSelect]);

  return (
    
      
        {children}
      
    
  );
}

function CarouselContent({ className, ...props } {
  const { carouselRef, orientation } = useCarousel();

  return (
    
      
    
  );
}

function CarouselItem({ className, ...props } {
  const { orientation } = useCarousel();

  return (
    
  );
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon",
  ...props
} Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();

  return (
    
      
      Previous slide
    
  );
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon",
  ...props
} Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel();

  return (
    
      
      Next slide
    
  );
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
};
