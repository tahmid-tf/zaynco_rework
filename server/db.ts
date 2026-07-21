import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../src/db/schema';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.dev.vars' });
dotenv.config();

const connectionUri = process.env.DATABASE_URL || 'mysql://root:@127.0.0.1:3306/zaynco_db';

const poolConfig: mysql.PoolOptions = connectionUri.startsWith('mysql://')
  ? { uri: connectionUri }
  : {
      host: '127.0.0.1',
      port: 3306,
      user: 'root',
      password: '',
      database: 'zaynco_db',
    };

export const pool = mysql.createPool({
  ...poolConfig,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  idleTimeout: 30000, // 30 seconds idle timeout
  connectTimeout: 10000, // 10 seconds connection timeout
});

export const db = drizzle(pool, { schema, mode: 'default' });
