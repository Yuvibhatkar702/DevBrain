export const logger = {
  info: (msg: string) => console.log(`[INFO] ${new Date().toISOString()} - ${msg}`),
  warn: (msg: string) => console.warn(`\x1b[33m[WARN] ${new Date().toISOString()} - ${msg}\x1b[0m`),
  error: (msg: string) => console.error(`\x1b[31m[ERROR] ${new Date().toISOString()} - ${msg}\x1b[0m`),
  debug: (msg: string) => console.debug(`\x1b[34m[DEBUG] ${new Date().toISOString()} - ${msg}\x1b[0m`)
};
