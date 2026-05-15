import { useState, type UIEvent } from 'react';

export function useScrollHeader(threshold = 8) {
  const [isScrolled, setIsScrolled] = useState(false);

  function handleScroll(event: UIEvent<HTMLElement>) {
    setIsScrolled(event.currentTarget.scrollTop > threshold);
  }

  return { isScrolled, handleScroll };
}
