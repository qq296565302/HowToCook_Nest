import {
  Controller,
  Post,
  Body,
  Res,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ChatService } from './chat.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ChatRequestDto,
  ChatResponseDto,
  TtsConversationDto,
} from './dto/chat.dto';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'AI chat interface' })
  async chat(@Body() chatRequestDto: ChatRequestDto): Promise<ChatResponseDto> {
    try {
      return await this.chatService.chat(
        chatRequestDto.question,
        chatRequestDto.recipe_context,
        chatRequestDto.messages,
      );
    } catch (error) {
      this.logger.error(
        'Chat request failed',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        error instanceof Error ? error.message : 'Chat request failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('tts')
  @ApiOperation({ summary: 'TTS voice synthesis interface' })
  async tts(
    @Body() ttsRequestDto: TtsConversationDto,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const result = await this.chatService.tts(ttsRequestDto.messages);

      res.setHeader('Content-Type', result.contentType);
      res.setHeader('Content-Length', result.data.length);
      res.send(result.data);
    } catch (error) {
      this.logger.error(
        'TTS request failed',
        error instanceof Error ? error : undefined,
      );

      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message:
          error instanceof Error ? error.message : 'TTS synthesis failed',
        timestamp: new Date().toISOString(),
      });
    }
  }
}
