'use client';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  motion,
  useInView,
} from 'framer-motion';
import type {
  Variant,
  Transition,
  UseInViewOptions,
} from 'framer-motion';

export type InViewProps = {
  children: ReactNode;
  variants?: {
    hidden: Variant;
    visible: Variant;
  };
  transition?: Transition;
  viewOptions?: UseInViewOptions;
  as?: React.ElementType;
  once?: boolean;
};

const defaultVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function InView({
  children,
  variants = defaultVariants,
  transition,
  viewOptions = { once: true, margin: "-10% 0px -10% 0px" },
  as = 'div',
  once = true,
}: InViewProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, viewOptions);

  const [isViewed, setIsViewed] = useState(false);

  const MotionComponent = motion[as as keyof typeof motion] as typeof motion.div;

  const shouldBeVisible = isInView || (once && isViewed);

  return (
    <MotionComponent
      ref={ref}
      initial='hidden'
      onAnimationComplete={() => {
        if (once && isInView) setIsViewed(true);
      }}
      animate={shouldBeVisible ? 'visible' : 'hidden'}
      variants={variants}
      transition={transition || { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </MotionComponent>
  );
}
