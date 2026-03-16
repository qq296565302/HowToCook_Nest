import { ApiProperty } from '@nestjs/swagger';

export class ChatRequestDto {
  @ApiProperty({
    description: '用户问题',
    example: '红烧肉怎么做？',
  })
  question: string;
}

export class ChatResponseDto {
  @ApiProperty({
    description: '是否成功',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'AI 回复内容',
    example: '红烧肉是一道经典的中式菜肴...',
    required: false,
  })
  data?: string;

  @ApiProperty({
    description: '错误信息',
    example: '请求失败',
    required: false,
  })
  message?: string;
}
