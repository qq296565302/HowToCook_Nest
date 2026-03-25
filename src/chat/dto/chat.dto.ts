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

export class TtsRequestDto {
  @ApiProperty({
    description: '要转换为语音的文本',
    example: '你好，欢迎使用语音合成服务',
  })
  text: string;
}

export class TtsMessageDto {
  @ApiProperty({
    description: '消息角色',
    example: 'user',
    enum: ['user', 'assistant'],
  })
  role: 'user' | 'assistant';

  @ApiProperty({
    description: '消息内容',
    example: '你好',
  })
  content: string;
}

export class TtsConversationDto {
  @ApiProperty({
    description: '对话消息列表（必须包含 assistant 角色的消息）',
    type: [TtsMessageDto],
    example: [
      { role: 'user', content: '你好，今天天气怎么样？' },
      { role: 'assistant', content: '今天天气很好，阳光明媚。' },
    ],
  })
  messages: TtsMessageDto[];
}
