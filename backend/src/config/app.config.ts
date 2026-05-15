export default () => ({
  app: {
    port: parseInt(process.env.PORT ?? '3000', 10),
    apiPrefix: process.env.API_PREFIX ?? 'api/v1',
    nodeEnv: process.env.NODE_ENV ?? 'development',
    webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },
  mongo: {
    uri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/pawcare_dev',
  },
  redis: {
    enabled: process.env.QUEUE_ENABLED === 'true',
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD ?? undefined,
  },
  upload: {
    destination: process.env.UPLOAD_DESTINATION ?? 'storage/uploads',
    baseUrl: process.env.UPLOAD_BASE_URL ?? 'http://localhost:3000/uploads',
  },
});
