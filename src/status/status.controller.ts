import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StatusService } from './status.service';
import { StatusResponseDto } from './status.dto';

@ApiTags('Status')
@Controller('status')
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  @Get()
  @ApiOperation({ summary: '获取服务运行状态' })
  async getStatus(): Promise<StatusResponseDto> {
    return this.statusService.getStatus();
  }
}
