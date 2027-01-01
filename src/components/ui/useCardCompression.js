import { useEffect, useRef, useState } from "react";

export function useCardCompression() {
  const ref = useRef(null);
  const [isCompressedH, setIsCompressedH] = useState(false);
  const [isCompressedV, setIsCompressedV] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setIsCompressedH(width <= 65);
        setIsCompressedV(height <= 65);
      }
    });
    resizeObserver.observe(ref.current);
    return () => resizeObserver.disconnect();
  }, []);

  return { ref, isCompressedH, isCompressedV };
}
