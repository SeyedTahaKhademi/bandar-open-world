export default {
  base: './',
  build: {
    // The compat module contains the physics WASM so the standalone build can run from disk.
    chunkSizeWarningLimit: 2900,
    modulePreload: false,
  },
  server: { host: '127.0.0.1' },
}
