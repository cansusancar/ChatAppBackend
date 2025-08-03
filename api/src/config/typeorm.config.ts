import { DataSource } from 'typeorm';
import * as config from 'config';

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: config.get('database.database'),
  synchronize: config.get('database.synchronize'),
  logging: config.get('database.logging'),
  entities: ['dist/**/*.entity{.ts,.js}'],
  migrations: ['dist/migrations/*{.ts,.js}'],
  subscribers: ['dist/subscriber/*{.ts,.js}'],
});
