import { useState } from 'react';

export function useStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(`aria_${key}`);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const set = (newValue) => {
    try {
      const v = typeof newValue === 'function' ? newValue(value) : newValue;
      setValue(v);
      localStorage.setItem(`aria_${key}`, JSON.stringify(v));
    } catch (e) {
      console.error(e);
    }
  };

  return [value, set];
}
