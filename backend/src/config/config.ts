const SECRET = process.env.JWT_SECRET ?? '';

if (!SECRET.trim()) {
  throw new Error('JWT_SECRET is not configured. Set it in .env');
}

const PORT = Number(process.env.PORT || 3000);

const HOST = '0.0.0.0';

const FRONTEND_ORIGIN =
    process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

export { SECRET, PORT, HOST, FRONTEND_ORIGIN };
