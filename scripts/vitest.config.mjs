/** Unit specs for the repository scripts; run from any workspace package that has vitest installed (see `pnpm test:scripts`). */
export default {
  test: { root: new URL('..', import.meta.url).pathname, include: ['scripts/__tests__/**/*.spec.mjs'] },
}
