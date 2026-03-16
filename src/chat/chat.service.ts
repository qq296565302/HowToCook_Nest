import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import { ChatResponseDto } from './dto/chat.dto';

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

@Injectable()
export class ChatService {
  private readonly apiKey: string;
  private readonly baseURL: string;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENAI_API_KEY') || '';
    this.baseURL = this.configService.get<string>('OPENAI_BASE_URL') || '';
    this.model = this.configService.get<string>('OPENAI_MODEL') || '';

    if (!this.apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    if (!this.baseURL) {
      throw new Error('OPENAI_BASE_URL is not configured');
    }
    if (!this.model) {
      throw new Error('OPENAI_MODEL is not configured');
    }
  }

  async chat(question: string): Promise<ChatResponseDto> {
    try {
      console.log(`[ChatService] Requesting AI model: ${this.model}`);
      console.log(`[ChatService] Base URL: ${this.baseURL}`);
      console.log(`[ChatService] Question: ${question}`);

      const requestData: OpenAIRequest = {
        model: this.model,
        messages: [
          {
            role: 'user',
            content: question,
          },
        ],
      };

      const url = `${this.baseURL}/chat/completions`;
      console.log(`[ChatService] Request URL: ${url}`);

      const response = await axios.post<OpenAIResponse>(
        url,
        requestData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
          timeout: 120000,
        },
      );

      console.log(`[ChatService] Response status: ${response.status}`);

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
      console.error('[ChatService] Error occurred:', error);

      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        console.error('[ChatService] Axios error details:', {
          message: axiosError.message,
          code: axiosError.code,
          status: axiosError.response?.status,
          data: axiosError.response?.data,
        });

        const errorMessage =
          axiosError.response?.data ||
          axiosError.message ||
          '请求 AI 服务失败';

        return {
          success: false,
          message: errorMessage as string,
        };
      }

      return {
        success: false,
        message: '未知错误',
      };
    }
  }
}
