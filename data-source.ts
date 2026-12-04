import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';

const isLocal = process.env.NODE_ENV === 'local';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/**/*.ts'],
  synchronize: false,
  logging: false,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  migrationsTransactionMode: 'each',
});
