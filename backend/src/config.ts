const SECRET = process.env.JWT_SECRET ?? '';

if (!SECRET.trim()) {
  throw new Error('JWT_SECRET is not configured. Set it in .env');
}

export { SECRET };
