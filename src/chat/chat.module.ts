import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from '../recipes/recipes.controller';

@Module({
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
