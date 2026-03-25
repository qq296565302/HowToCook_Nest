import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import * as os from 'os';
import {
  StatusResponseDto,
  ServerStatusDto,
  ProcessStatusDto,
  DatabaseStatusDto,
  HealthStatus,
} from './status.dto';

@Injectable()
export class StatusService {
  private lastCpuUsage: NodeJS.CpuUsage;
  private lastCheckTime: number;

  constructor(@InjectConnection() private readonly connection: Connection) {
    this.lastCpuUsage = process.cpuUsage();
    this.lastCheckTime = Date.now();
  }

  async getStatus(): Promise<StatusResponseDto> {
    const server = this.getServerStatus();
    const processStatus = this.getProcessStatus();
    const database = await this.getDatabaseStatus();

    const healthStatus = this.calculateHealthStatus(
      server.memory_usage_percent,
      processStatus.memory_usage_percent,
      database.status,
    );

    return {
      health_status: healthStatus,
      timestamp: new Date().toISOString(),
      server,
      process: processStatus,
      database,
    };
  }

  private getServerStatus(): ServerStatusDto {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryUsagePercent = (usedMemory / totalMemory) * 100;

    let loadAverage: number[] | null = null;
    try {
      const loadAvg = os.loadavg();
      if (loadAvg && loadAvg.length === 3) {
        loadAverage = loadAvg.map((v) => Math.round(v * 100) / 100);
      }
    } catch {
      loadAverage = null;
    }

    return {
      uptime_seconds: Math.round(os.uptime()),
      node_version: process.version,
      platform: process.platform,
      os_type: os.type(),
      os_version: os.release(),
      cpu_cores: os.cpus().length,
      cpu_model: os.cpus()[0]?.model || 'Unknown',
      total_memory_bytes: totalMemory,
      free_memory_bytes: freeMemory,
      memory_usage_percent: Math.round(memoryUsagePercent * 100) / 100,
      load_average: loadAverage,
    };
  }

  private getProcessStatus(): ProcessStatusDto {
    const memUsage = process.memoryUsage();
    const totalMemory = os.totalmem();

    const memoryUsagePercent = (memUsage.rss / totalMemory) * 100;
    const cpuUsagePercent = this.calculateCpuUsagePercent();

    return {
      pid: process.pid,
      uptime_seconds: Math.round(process.uptime()),
      memory_rss_bytes: memUsage.rss,
      heap_total_bytes: memUsage.heapTotal,
      heap_used_bytes: memUsage.heapUsed,
      external_bytes: memUsage.external,
      memory_usage_percent: Math.round(memoryUsagePercent * 100) / 100,
      cpu_usage_percent: cpuUsagePercent,
    };
  }

  private calculateCpuUsagePercent(): number {
    const currentTime = Date.now();
    const currentCpuUsage = process.cpuUsage();

    const timeDiffMs = currentTime - this.lastCheckTime;
    const timeDiffMicros = timeDiffMs * 1000;

    if (timeDiffMicros <= 0) {
      return 0;
    }

    const userDiff = currentCpuUsage.user - this.lastCpuUsage.user;
    const systemDiff = currentCpuUsage.system - this.lastCpuUsage.system;
    const totalCpuMicros = userDiff + systemDiff;

    const cpuCores = os.cpus().length;
    const cpuPercent = ((totalCpuMicros / timeDiffMicros) * 100) / cpuCores;

    this.lastCpuUsage = currentCpuUsage;
    this.lastCheckTime = currentTime;

    return Math.round(Math.min(cpuPercent, 100) * 100) / 100;
  }

  private async getDatabaseStatus(): Promise<DatabaseStatusDto> {
    const startTime = Date.now();

    let status: 'connected' | 'disconnected' | 'connecting' | 'error' =
      'disconnected';
    let name = '';

    try {
      const readyState = this.connection.readyState as number;
      switch (readyState) {
        case 1:
          status = 'connected';
          name = this.connection.name || '';
          break;
        case 2:
          status = 'connecting';
          break;
        case 0:
        default:
          status = 'disconnected';
          break;
      }
    } catch {
      status = 'error';
    }

    const latencyMs = Math.round((Date.now() - startTime) * 100) / 100;

    return {
      status,
      name,
      latency_ms: latencyMs,
    };
  }

  private calculateHealthStatus(
    serverMemoryPercent: number,
    processMemoryPercent: number,
    dbStatus: string,
  ): HealthStatus {
    if (dbStatus !== 'connected') {
      return 'critical';
    }

    if (serverMemoryPercent > 90 || processMemoryPercent > 90) {
      return 'critical';
    }

    if (serverMemoryPercent > 80 || processMemoryPercent > 80) {
      return 'warning';
    }

    return 'healthy';
  }
}
