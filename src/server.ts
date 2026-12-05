import express, { type Application, type Request, type Response } from 'express';
import { DatabaseService, db } from './services/database.js';
import http from 'http';



export class Server {
  private db: DatabaseService;
  private app: Application;
  private port: number;
  private httpServer?: http.Server;

  constructor(port: number = parseInt(process.env.PORT || '3000', 10), dbInstance: DatabaseService = db) {
    this.db = dbInstance;
    this.app = express();
    this.port = port;
    this.initializeMiddleware();
    this.initializeRoutes();
  }

  private initializeMiddleware(): void {
    this.app.use(express.json());
  }

  private initializeRoutes(): void {
    this.app.get('/health', async (_req: Request, res: Response) => {
      try {
        await db.query('SELECT 1');
        res.status(200).json({ status: 'ok', database: 'connected' });
      } catch (error) {
        res.status(500).json({ status: 'error', database: 'disconnected' });
      }
    });
  }

  getApp(): Application {
    return this.app;
  }

  getPort(): number {
    return this.port;
  }

  async start(): Promise<void> {
    return new Promise((resolve) => {
      this.httpServer = this.app.listen(this.port, () => {
        console.log(`Server running on port ${this.port}`);
        resolve();
      });
    });
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.httpServer) {
        this.httpServer.close(() => {
          console.log('HTTP server closed');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

export default Server;
