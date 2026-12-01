// `ellipsize` ships its own types, but its `exports` map has no `types`
// condition, so TypeScript (moduleResolution: "bundler") cannot resolve them.
declare module 'ellipsize' {
  export type EllipsizeOptions = {
    ellipse?: string;
    chars?: string[];
    max?: number;
    truncate?: 'middle' | boolean;
  };

  const ellipsize: (str: string, max: number, opts?: EllipsizeOptions) => string;
  export default ellipsize;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

interface Window {
  __INITIAL_LOCALE?: 'en' | 'es';
}
