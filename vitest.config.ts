/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig() lets unit tests import modules that use Astro virtual modules (astro:env, astro:content).
export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts', 'scripts/**/*.test.ts'],
    passWithNoTests: true,
  },
});
