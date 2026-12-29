process.env.JWT_SECRET='a-local-test-secret-with-at-least-thirty-two-characters';
process.env.DATABASE_URL=process.env.TEST_DATABASE_URL||'postgresql://devconnect:devconnect_local@localhost:5432/devconnect_test?schema=public';
process.env.NODE_ENV='test';
process.env.CLIENT_URL='http://localhost:5173';
process.env.API_URL='http://localhost:4000';
process.env.COOKIE_SECURE='false';
process.env.COOKIE_SAME_SITE='lax';
