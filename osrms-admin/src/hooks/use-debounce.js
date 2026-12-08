import { useState, useEffect } from "react";

/**
 * Delays updating the returned value until `delay` ms have passed
 * without the input value changing. Use this in queryKeys instead of
 * raw search state so a new API request is not fired on every keystroke.
 *
 * @param {any}    value - The value to debounce.
 * @param {number} delay - Milliseconds to wait (default: 400).
 * @returns {any}  The debounced value.
 */
export function useDebounce(value, delay = 400) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);

    return debounced;
}
