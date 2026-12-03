// Cross-platform Bun full-stack dev runner (API + Vite HMR)
const api = Bun.spawn(['bun', '--watch', 'server/index.js'], {
  stdout: 'inherit',
  stderr: 'inherit',
});

const web = Bun.spawn(['bunx', 'vite'], {
  stdout: 'inherit',
  stderr: 'inherit',
});

function shutdown() {
  api.kill();
  web.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await Promise.race([api.exited, web.exited]);
shutdown();
