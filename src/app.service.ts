import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as os from 'os';
import * as mongoose from 'mongoose';

@Injectable()
export class AppService {
  constructor(private readonly configService: ConfigService) {}

  getHello(): string {
    return JSON.stringify({
      message: 'Hello World!',
      timestamp: new Date().toLocaleString('zh-CN', {
        timeZone: 'Asia/Shanghai',
      }),
      status: 'success',
      code: 200,
    });
  }

  getStatus() {
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    let dbStatus = 'disconnected';
    let dbName = '';
    try {
      const conn = mongoose.connection;
      const readyState = conn.readyState as number;
      if (readyState === 1) {
        dbStatus = 'connected';
        dbName = conn.name || '';
      } else if (readyState === 2) {
        dbStatus = 'connecting';
      } else {
        dbStatus = 'disconnected';
      }
    } catch {
      dbStatus = 'error';
    }

    return {
      success: true,
      data: {
        server: {
          uptime: process.uptime(),
          nodeVersion: process.version,
          platform: process.platform,
          cpuCores: os.cpus().length,
          totalMemory: `${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
          freeMemory: `${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
        },
        process: {
          memory: {
            rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)} MB`,
            heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
            heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
            external: `${(memUsage.external / 1024 / 1024).toFixed(2)} MB`,
          },
          cpu: {
            user: cpuUsage.user,
            system: cpuUsage.system,
          },
        },
        database: {
          status: dbStatus,
          name: dbName,
        },
        timestamp: new Date().toLocaleString('zh-CN', {
          timeZone: 'Asia/Shanghai',
        }),
      },
    };
  }
}
