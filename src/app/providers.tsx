"use client";

import type { ComponentType, ReactNode } from "react";
// kelor:imports
// kelor:imports:end

const providers: ComponentType<{ children: ReactNode }>[] = [
  // kelor:wrappers
  // kelor:wrappers:end
];

export function Providers({ children }: { children: ReactNode }) {
  return providers.reduceRight(
    (inner, Provider) => <Provider>{inner}</Provider>,
    children,
  );
}
