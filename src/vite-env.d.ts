/// <reference types="vite/client" />

declare module '*.txt' {
  const src: string;
  export default src;
}

declare module '*.txt?raw' {
  const src: string;
  export default src;
}
