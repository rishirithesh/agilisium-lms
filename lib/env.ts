export function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Set ${name} in your environment or .env.local before starting the server.`
    );
  }
  return value;
}

export function getEnvFallback(name: string, fallbackNames: string[]): string {
  const value = process.env[name] ?? fallbackNames.map((key) => process.env[key]).find((val) => !!val);
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Set ${name} or one of ${fallbackNames.join(', ')}.`
    );
  }
  return value;
}
