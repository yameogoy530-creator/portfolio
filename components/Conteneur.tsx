import type { ReactNode } from "react";

type ConteneurProps = {
  children: ReactNode;
  className?: string;
};

export default function Conteneur({
  children,
  className = "",
}: ConteneurProps) {
  return (
    <div className={`mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 ${className}`}>
      {children}
    </div>
  );
}
