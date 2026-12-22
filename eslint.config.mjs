import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [{ ignores: ['futbol-ciencia-datos-2026/**'] }, ...nextVitals, ...nextTypescript];

export default config;
