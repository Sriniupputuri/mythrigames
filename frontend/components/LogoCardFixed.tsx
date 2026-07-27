"use client";

import { useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import LogoCard from "./LogoCard";

interface Props {
  onSearch?: (q: string) => void;
  searchQuery?: string;
}

export default function LogoCardFixed({ onSearch, searchQuery }: Props) {
  const phantomRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ width: number; left: number; top: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const el = phantomRef.current;
    if (!el) return;

    // top is the phantom's document-absolute offset (viewport-relative top + current
    // scroll), so it matches wherever this is mounted instead of a page-specific constant.
    const update = () => {
      const r = el.getBoundingClientRect();
      setRect({ width: r.width, left: r.left, top: r.top + window.scrollY });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      {/* Invisible placeholder — reserves the 2×2 grid space */}
      <div
        ref={phantomRef}
        className="col-span-2 row-span-2 aspect-square"
        style={{ visibility: "hidden", pointerEvents: "none" }}
      />

      {/* Fixed card — portalled to <body>, stays on screen on any scroll depth */}
      {mounted && rect &&
        createPortal(
          <div
            style={{
              position: "fixed",
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.width,
              borderRadius: 16,
              overflow: "hidden",
              zIndex: 50,
            }}
          >
            <LogoCard onSearch={onSearch} searchQuery={searchQuery} />
          </div>,
          document.body
        )}
    </>
  );
}
