// Node 21+ defines a global `navigator`. lottie-web 5.8 treats that as "running in a browser"
// and touches `window` on import, which crashes server rendering. Hide it on the server only.
if (typeof window === 'undefined' && typeof globalThis !== 'undefined' && 'navigator' in globalThis) {
  try {
    Object.defineProperty(globalThis, 'navigator', { value: undefined, configurable: true, writable: true })
  } catch (e) {
    // ignore: older Node versions have no global navigator
  }
}

export {}
