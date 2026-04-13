import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import { ChatResponseDto, RecipeContextDto, ChatMessageDto } from './dto/chat.dto';

interface OpenAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  stream?: boolean;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
  };
}

type AuthType = 'bearer' | 'api-key';

interface ServiceConfig {
  apiKey: string;
  baseURL: string;
  model: string;
  authType: AuthType;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  private readonly chatConfig: ServiceConfig;
  private readonly ttsConfig: ServiceConfig;

  constructor(private readonly configService: ConfigService) {
    this.chatConfig = this.initServiceConfig('OPENAI');
    this.ttsConfig = this.initServiceConfig('TTS');

    this.validateRequiredConfigs();
  }

  private initServiceConfig(prefix: string): ServiceConfig {
    return {
      apiKey: this.configService.get<string>(`${prefix}_API_KEY`) || '',
      baseURL: this.configService.get<string>(`${prefix}_BASE_URL`) || '',
      model: this.configService.get<string>(`${prefix}_MODEL`) || '',
      authType: (this.configService.get<string>(`${prefix}_AUTH_TYPE`) ||
        'bearer') as AuthType,
    };
  }

  private validateRequiredConfigs(): void {
    const requiredFields = [{ config: this.chatConfig, name: 'OPENAI' }];

    for (const { config, name } of requiredFields) {
      if (!config.apiKey) {
        throw new Error(`${name}_API_KEY is not configured`);
      }
      if (!config.baseURL) {
        throw new Error(`${name}_BASE_URL is not configured`);
      }
      if (!config.model) {
        throw new Error(`${name}_MODEL is not configured`);
      }
    }

    if (this.ttsConfig.apiKey && !this.ttsConfig.model) {
      this.logger.warn('TTS_API_KEY is configured but TTS_MODEL is missing');
    }
  }

  private createAuthHeaders(config: ServiceConfig): Record<string, string> {
    if (config.authType === 'api-key') {
      return { 'api-key': config.apiKey };
    }
    return { Authorization: `Bearer ${config.apiKey}` };
  }

  async chat(
    question: string,
    recipeContext?: RecipeContextDto,
    messages?: ChatMessageDto[],
  ): Promise<ChatResponseDto> {
    try {
      this.logger.debug(
        `Processing chat request, model: ${this.chatConfig.model}`,
      );

      const assembledMessages: OpenAIMessage[] = [];

      if (recipeContext) {
        const systemPrompt = this.buildRecipeSystemPrompt(recipeContext);
        assembledMessages.push({
          role: 'system',
          content: systemPrompt,
        });
        this.logger.debug('Added recipe context as system prompt');
      }

      if (messages && messages.length > 0) {
        for (const msg of messages) {
          assembledMessages.push({
            role: msg.role,
            content: msg.content,
          });
        }
        this.logger.debug(
          `Added ${messages.length} history messages`,
        );
      }

      assembledMessages.push({
        role: 'user',
        content: question,
      });

      const requestData: OpenAIRequest = {
        model: this.chatConfig.model,
        messages: assembledMessages,
      };

      const url = `${this.chatConfig.baseURL}/chat/completions`;

      const response = await axios.post<OpenAIResponse>(url, requestData, {
        headers: {
          'Content-Type': 'application/json',
          ...this.createAuthHeaders(this.chatConfig),
        },
        timeout: 120000,
      });

      this.logger.debug(`Chat response status: ${response.status}`);

      if (response.data.error) {
        return {
          success: false,
          message: response.data.error.message,
        };
      }

      const content = response.data.choices?.[0]?.message?.content;

      if (!content) {
        return {
          success: false,
          message: 'AI 返回内容为空',
        };
      }

      return {
        success: true,
        data: content,
      };
    } catch (error) {
      return this.handleAxiosError(error, 'Chat');
    }
  }

  async tts(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<{ data: Buffer; contentType: string }> {
    try {
      if (
        !this.ttsConfig.apiKey ||
        !this.ttsConfig.baseURL ||
        !this.ttsConfig.model
      ) {
        throw new Error('TTS service is not properly configured');
      }

      const url = `${this.ttsConfig.baseURL}/chat/completions`;

      const requestData = {
        model: this.ttsConfig.model,
        messages,
        audio: {
          format: 'wav',
          voice: 'mimo_default',
        },
      };

      this.logger.debug(`TTS request to ${this.ttsConfig.model}`);

      const response = await axios.post(url, requestData, {
        headers: {
          'Content-Type': 'application/json',
          ...this.createAuthHeaders(this.ttsConfig),
        },
        responseType: 'arraybuffer',
        timeout: 120000,
      });

      const contentType =
        (response.headers['content-type'] as string) || 'audio/wav';

      return {
        data: Buffer.from(response.data as ArrayBuffer),
        contentType,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        this.logger.error(`TTS request failed`, error);

        throw new Error(
          `TTS 请求失败: ${axiosError.response?.status || axiosError.message}`,
        );
      }

      this.logger.error(
        'TTS unknown error',
        error instanceof Error ? error : undefined,
      );
      throw new Error('TTS 未知错误');
    }
  }

  private buildRecipeSystemPrompt(context: RecipeContextDto): string {
    const parts: string[] = [
      '你是一个烹饪助手。用户正在查看以下菜谱，请根据菜谱信息回答用户的问题。',
      '',
    ];

    if (context.title) {
      parts.push(`菜谱名称：${context.title}`);
    }

    if (context.description) {
      parts.push(`简介：${context.description}`);
    }

    if (context.difficulty) {
      parts.push(`难度：${context.difficulty}`);
    }

    if (context.time) {
      parts.push(`烹饪时间：${context.time}`);
    }

    if (context.ingredients && context.ingredients.length > 0) {
      parts.push('', '食材：');
      context.ingredients.forEach((ingredient) => {
        parts.push(`- ${ingredient}`);
      });
    }

    if (context.steps && context.steps.length > 0) {
      parts.push('', '步骤：');
      context.steps.forEach((step) => {
        parts.push(step);
      });
    }

    return parts.join('\n');
  }

  private handleAxiosError(error: unknown, context: string): ChatResponseDto {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      this.logger.error(
        `${context} request failed: ${axiosError.message}`,
        axiosError.stack,
      );

      const errorMessage =
        (axiosError.response?.data as any)?.message ||
        axiosError.message ||
        `请求${context}服务失败`;

      return {
        success: false,
        message: errorMessage,
      };
    }

    this.logger.error(
      `${context} unexpected error`,
      error instanceof Error ? error : undefined,
    );

    return {
      success: false,
      message: '未知错误',
    };
  }
}
