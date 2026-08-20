import { useState, useEffect, useRef } from "react"

export default function useCountUp(targetValue, duration = 500) {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const frameRef = useRef();
  const startValueRef = useRef(targetValue);

  useEffect(() => {
    const startValue = startValueRef.current;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = startValue + (targetValue - startValue) * progress;
      setDisplayValue(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        startValueRef.current = targetValue;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [targetValue, duration]);

  return displayValue;
}