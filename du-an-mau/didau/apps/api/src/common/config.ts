function need(name: string, minimum = 1) {
  const value = process.env[name] ?? '';
  if (value.length < minimum) throw new Error(`Thiếu biến môi trường ${name}`);
  return value;
}

export const config = {
  mongo: need('MONGO_URL'),
  secret: need('APP_SECRET', 24),
  smtp: need('SMTP_URL'),
  site: process.env.SITE_URL ?? 'http://localhost:8090',
  port: Number(process.env.PORT ?? 4100),
  holdMinutes: Number(process.env.HOLD_MINUTES ?? 15),
};
