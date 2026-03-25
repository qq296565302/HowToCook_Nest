import { ApiProperty } from '@nestjs/swagger';

export type HealthStatus = 'healthy' | 'warning' | 'critical';

export class ServerStatusDto {
  @ApiProperty({ description: '服务器运行时间（秒）', example: 3600.5 })
  uptime_seconds: number;

  @ApiProperty({ description: 'Node.js 版本', example: 'v20.10.0' })
  node_version: string;

  @ApiProperty({ description: '操作系统平台', example: 'win32' })
  platform: string;

  @ApiProperty({ description: '操作系统类型', example: 'Windows_NT' })
  os_type: string;

  @ApiProperty({ description: '操作系统版本', example: '10.0.19045' })
  os_version: string;

  @ApiProperty({ description: 'CPU 核心数', example: 4 })
  cpu_cores: number;

  @ApiProperty({
    description: 'CPU 型号',
    example: 'Intel(R) Core(TM) i7-10700',
  })
  cpu_model: string;

  @ApiProperty({ description: '总内存（字节）', example: 17179869184 })
  total_memory_bytes: number;

  @ApiProperty({ description: '空闲内存（字节）', example: 8589934592 })
  free_memory_bytes: number;

  @ApiProperty({ description: '内存使用率（百分比，0-100）', example: 50.0 })
  memory_usage_percent: number;

  @ApiProperty({
    description: '系统负载（1/5/15分钟），Windows下可能为null',
    example: [1.5, 1.2, 1.0],
    required: false,
  })
  load_average: number[] | null;
}

export class ProcessStatusDto {
  @ApiProperty({ description: '进程ID', example: 12345 })
  pid: number;

  @ApiProperty({ description: '进程运行时间（秒）', example: 1800.5 })
  uptime_seconds: number;

  @ApiProperty({ description: '进程内存占用（字节）', example: 125829120 })
  memory_rss_bytes: number;

  @ApiProperty({ description: '堆内存总量（字节）', example: 83886080 })
  heap_total_bytes: number;

  @ApiProperty({ description: '堆内存已用（字节）', example: 47185920 })
  heap_used_bytes: number;

  @ApiProperty({ description: '外部内存（字节）', example: 2097152 })
  external_bytes: number;

  @ApiProperty({
    description: '进程内存使用率（百分比，0-100）',
    example: 45.5,
  })
  memory_usage_percent: number;

  @ApiProperty({ description: 'CPU 使用率（百分比，0-100）', example: 25.5 })
  cpu_usage_percent: number;
}

export class DatabaseStatusDto {
  @ApiProperty({
    description: '数据库连接状态',
    enum: ['connected', 'disconnected', 'connecting', 'error'],
  })
  status: 'connected' | 'disconnected' | 'connecting' | 'error';

  @ApiProperty({ description: '数据库名称', example: 'HowToCook' })
  name: string;

  @ApiProperty({ description: '数据库响应延迟（毫秒）', example: 5.2 })
  latency_ms: number;
}

export class StatusResponseDto {
  @ApiProperty({
    description: '综合健康状态',
    enum: ['healthy', 'warning', 'critical'],
  })
  health_status: HealthStatus;

  @ApiProperty({
    description: '响应时间戳（ISO 8601格式）',
    example: '2026-03-17T21:30:00.000Z',
  })
  timestamp: string;

  @ApiProperty({ description: '服务器状态' })
  server: ServerStatusDto;

  @ApiProperty({ description: '进程状态' })
  process: ProcessStatusDto;

  @ApiProperty({ description: '数据库状态' })
  database: DatabaseStatusDto;
}
