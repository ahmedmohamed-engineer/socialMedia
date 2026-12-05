import { Pool, PoolClient, QueryResult } from 'pg';

interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: number;
}

export class DatabaseService {
  private static instance: DatabaseService;
  private pool: Pool;

  private constructor(config?: DatabaseConfig) {
    this.pool = new Pool({
      host: config?.host || process.env.DB_HOST || 'localhost',
      user: config?.user || process.env.DB_USER || 'user',
      password: config?.password || process.env.DB_PASSWORD || 'password',
      database: config?.database || process.env.DB_NAME || 'mydb',
      port: config?.port || parseInt(process.env.DB_PORT || '5434', 10),
    });

    this.pool.on('connect', () => {
      console.log('Database connected successfully');
    });

    this.pool.on('error', (err: Error) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();
      client.release();
      console.log('Database connection verified');
    } catch (error) {
      console.error('Database connection failed:', error);
    }
  }

  async testConnection(): Promise<void> {
    const result = await this.query('SELECT NOW()');
    console.log('Database time:', result.rows[0]);
  }

  static getInstance(config?: DatabaseConfig): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService(config);
    }
    return DatabaseService.instance;
  }

  async query(text: string, params?: unknown[]): Promise<QueryResult> {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  async close(): Promise<void> {
    await this.pool.end();
    DatabaseService.instance = undefined as unknown as DatabaseService;
  }
}

export const db = DatabaseService.getInstance();
