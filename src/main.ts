import 'dotenv/config';
import Server from './server.js';
import { db } from './services/database.js';

export class App {
  private server: Server;

  constructor() {
    this.server = new Server();
  }

  async start(): Promise<void> {
    await db.connect();
    await db.testConnection();
    await this.server.start();
    this.setupSignalHandlers();
  }

  private setupSignalHandlers(): void {
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received. Shutting down gracefully...');
      await this.shutdown();
    });

    process.on('SIGINT', async () => {
      console.log('SIGINT received. Shutting down gracefully...');
      await this.shutdown();
    });
  }

  private async shutdown(): Promise<void> {
    await this.server.stop();
    await db.close();
    process.exit(0);
  }
}

const app = new App();
app.start().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
