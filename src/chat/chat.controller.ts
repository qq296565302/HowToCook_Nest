import { Controller, Post, Body, Res } from '@nestjs/common';
import { Response } from 'express';
import { ChatService } from './chat.service';
import {
  ChatRequestDto,
  ChatResponseDto,
  TtsConversationDto,
} from './dto/chat.dto';
import { ApiOperation, ApiTags, ApiProduces } from '@nestjs/swagger';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'AI 对话接口' })
  async chat(@Body() chatRequestDto: ChatRequestDto): Promise<ChatResponseDto> {
    return this.chatService.chat(chatRequestDto.question);
  }

  @Post('tts')
  @ApiOperation({ summary: 'TTS 语音合成接口' })
  @ApiProduces('audio/wav')
  async tts(
    @Body() ttsRequestDto: TtsConversationDto,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.chatService.tts(ttsRequestDto.messages);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Length', result.data.length);
    res.send(result.data);
  }
}
