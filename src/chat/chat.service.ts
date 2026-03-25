import { Injectable } from '@nestjs/common';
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

type AuthType = 'bearer' | 'api-key';

@Injectable()
export class ChatService {
  private readonly apiKey: string;
  private readonly baseURL: string;
  private readonly model: string;
  private readonly authType: AuthType;

  private readonly ttsApiKey: string;
  private readonly ttsBaseURL: string;
  private readonly ttsModel: string;
  private readonly ttsAuthType: AuthType;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENAI_API_KEY') || '';
    this.baseURL = this.configService.get<string>('OPENAI_BASE_URL') || '';
    this.model = this.configService.get<string>('OPENAI_MODEL') || '';
    this.authType = (this.configService.get<string>('OPENAI_AUTH_TYPE') ||
      'bearer') as AuthType;

    this.ttsApiKey = this.configService.get<string>('TTS_API_KEY') || '';
    this.ttsBaseURL = this.configService.get<string>('TTS_BASE_URL') || '';
    this.ttsModel = this.configService.get<string>('TTS_MODEL') || '';
    this.ttsAuthType = (this.configService.get<string>('TTS_AUTH_TYPE') ||
      'bearer') as AuthType;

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

  private getAuthHeaders(): Record<string, string> {
    if (this.authType === 'api-key') {
      return { 'api-key': this.apiKey };
    }
    return { Authorization: `Bearer ${this.apiKey}` };
  }

  private getTtsAuthHeaders(): Record<string, string> {
    if (this.ttsAuthType === 'api-key') {
      return { 'api-key': this.ttsApiKey };
    }
    return { Authorization: `Bearer ${this.ttsApiKey}` };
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

      const response = await axios.post<OpenAIResponse>(url, requestData, {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
        timeout: 120000,
      });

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
          axiosError.response?.data || axiosError.message || '请求 AI 服务失败';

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

  async tts(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<{ data: Buffer; contentType: string }> {
    try {
      const url = `${this.ttsBaseURL}/chat/completions`;

      const requestData = {
        model: this.ttsModel,
        messages: messages,
        audio: {
          format: 'wav',
          voice: 'mimo_default',
        },
      };

      console.log('[TTS] Request URL:', url);
      console.log('[TTS] Request Data:', JSON.stringify(requestData, null, 2));

      const response = await axios.post(url, requestData, {
        headers: {
          'Content-Type': 'application/json',
          ...this.getTtsAuthHeaders(),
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
        console.error('[TTS] Error status:', axiosError.response?.status);
        console.error(
          '[TTS] Error data:',
          axiosError.response?.data?.toString(),
        );
        throw new Error(
          `TTS 请求失败: ${axiosError.response?.status || axiosError.message}`,
        );
      }
      throw new Error('TTS 未知错误');
    }
  }
}
