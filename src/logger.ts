type Level = 'info' | 'warn' | 'error';

function write(level: Level, msg: string, extra?: Record<string, unknown>): void {
  const line = extra
    ? `[iyzico-mcp] ${level} ${msg} ${JSON.stringify(extra)}`
    : `[iyzico-mcp] ${level} ${msg}`;
  process.stderr.write(`${line}\n`);
}

export const logger = {
  info: (msg: string, extra?: Record<string, unknown>) => write('info', msg, extra),
  warn: (msg: string, extra?: Record<string, unknown>) => write('warn', msg, extra),
  error: (msg: string, extra?: Record<string, unknown>) => write('error', msg, extra),
};
