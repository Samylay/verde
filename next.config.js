/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['knex', 'pg', 'bcryptjs', 'jsonwebtoken', 'pdf-lib', 'csv-parse'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Knex tries to require all dialect drivers; ignore the ones we don't use
      config.externals = [...(config.externals || []), 'oracledb', 'pg-query-stream', 'tedious', 'mysql', 'mysql2', 'better-sqlite3', 'sqlite3', 'pg-native'];
    }
    return config;
  },
};

module.exports = nextConfig;
