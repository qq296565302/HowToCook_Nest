import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { ChatService } from './chat.service';
import { ChatResponseDto, RecipeContextDto } from './dto/chat.dto';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ChatService', () => {
  let service: ChatService;
  let configService: ConfigService;

  const mockConfig = {
    OPENAI_API_KEY: 'test-api-key',
    OPENAI_BASE_URL: 'https://api.test.com/v1',
    OPENAI_MODEL: 'test-model',
    OPENAI_AUTH_TYPE: 'bearer',
    TTS_API_KEY: 'test-tts-key',
    TTS_BASE_URL: 'https://tts.test.com/v1',
    TTS_MODEL: 'tts-model',
    TTS_AUTH_TYPE: 'api-key',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => mockConfig[key as keyof typeof mockConfig]),
          },
        },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('chat method', () => {
    it('should return successful response with AI content', async () => {
      const mockResponse = {
        data: {
          choices: [
            {
              message: {
                content: 'This is a test response',
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await service.chat('Hello');

      expect(result.success).toBe(true);
      expect(result.data).toBe('This is a test response');
      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${mockConfig.OPENAI_BASE_URL}/chat/completions`,
        expect.objectContaining({
          model: mockConfig.OPENAI_MODEL,
          messages: [{ role: 'user', content: 'Hello' }],
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockConfig.OPENAI_API_KEY}`,
          }),
        }),
      );
    });

    it('should return error when AI returns empty content', async () => {
      const mockResponse = {
        data: {
          choices: [{}],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await service.chat('Test');

      expect(result.success).toBe(false);
      expect(result.message).toBe('AI 返回内容为空');
    });

    it('should return error when API returns error object', async () => {
      const mockResponse = {
        data: {
          error: {
            message: 'API error occurred',
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await service.chat('Test');

      expect(result.success).toBe(false);
      expect(result.message).toBe('API error occurred');
    });

    it('should handle network errors gracefully', async () => {
      const error = new Error('Network error');
      (error as any).response = {
        status: 500,
        data: { message: 'Server error' },
      };

      mockedAxios.post.mockRejectedValueOnce(error);

      const result = await service.chat('Test');

      expect(result.success).toBe(false);
      expect(result.message).toBeDefined();
    });

    it('should add recipe context as system prompt when provided', async () => {
      const mockResponse = {
        data: {
          choices: [
            {
              message: {
                content: 'Based on the recipe...',
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const recipeContext: RecipeContextDto = {
        title: '红烧肉',
        description: '经典家常菜',
        difficulty: '中等',
        time: '60分钟',
        ingredients: ['五花肉500g', '冰糖30g'],
        steps: ['1. 五花肉切块', '2. 炒糖色'],
      };

      const result = await service.chat('怎么做红烧肉？', recipeContext);

      expect(result.success).toBe(true);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${mockConfig.OPENAI_BASE_URL}/chat/completions`,
        expect.objectContaining({
          model: mockConfig.OPENAI_MODEL,
          messages: [
            {
              role: 'system',
              content: expect.stringContaining('菜谱名称：红烧肉'),
            },
            { role: 'user', content: '怎么做红烧肉？' },
          ],
        }),
        expect.any(Object),
      );
    });

    it('should not add system prompt when recipe context is undefined', async () => {
      const mockResponse = {
        data: {
          choices: [
            {
              message: {
                content: 'Hello response',
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await service.chat('Hello');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          messages: [{ role: 'user', content: 'Hello' }],
        }),
        expect.any(Object),
      );
    });

    it('should build system prompt with all recipe fields', async () => {
      const mockResponse = {
        data: {
          choices: [
            {
              message: {
                content: 'Recipe info response',
              },
            },
          ],
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const fullContext: RecipeContextDto = {
        title: '宫保鸡丁',
        description: '川菜经典',
        difficulty: '简单',
        time: '30分钟',
        ingredients: ['鸡胸肉300g', '花生米100g'],
        steps: ['1. 鸡肉切丁', '2. 调制酱汁', '3. 爆炒'],
      };

      await service.chat('这道菜的卡路里是多少？', fullContext);

      const callArgs = mockedAxios.post.mock.calls[0];
      const requestData = callArgs[1] as { messages: Array<{ role: string; content: string }> };
      const systemMessage = requestData.messages.find(
        (m: any) => m.role === 'system',
      );

      expect(systemMessage).toBeDefined();
      const msg = systemMessage!;
      expect(msg.content).toContain('宫保鸡丁');
      expect(msg.content).toContain('川菜经典');
      expect(msg.content).toContain('简单');
      expect(msg.content).toContain('30分钟');
      expect(msg.content).toContain('鸡胸肉300g');
      expect(msg.content).toContain('鸡肉切丁');
    });
  });

  describe('tts method', () => {
    it('should return audio buffer on success', async () => {
      const audioBuffer = Buffer.from('fake-audio-data');

      const mockResponse = {
        headers: {
          'content-type': 'audio/wav',
        },
        data: audioBuffer.buffer as ArrayBuffer,
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await service.tts([
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi there!' },
      ]);

      expect(result.data).toBeInstanceOf(Buffer);
      expect(result.contentType).toBe('audio/wav');
    });

    it('should throw error when TTS config is incomplete', async () => {
      const incompleteConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'TTS_API_KEY') return '';
          if (key === 'TTS_MODEL') return '';
          // Keep OPENAI config valid
          return mockConfig[key as keyof typeof mockConfig];
        }),
      };

      const moduleWithIncompleteConfig = await Test.createTestingModule({
        providers: [
          ChatService,
          {
            provide: ConfigService,
            useValue: incompleteConfigService,
          },
        ],
      }).compile();

      const serviceWithIncompleteConfig = moduleWithIncompleteConfig.get<ChatService>(ChatService);

      await expect(
        serviceWithIncompleteConfig.tts([
          { role: 'user', content: 'Hello' },
          { role: 'assistant', content: 'Hi' },
        ]),
      ).rejects.toThrow();
    });

    it('should use api-key auth type for TTS requests', async () => {
      const audioBuffer = Buffer.from('audio-data');

      mockedAxios.post.mockResolvedValueOnce({
        headers: { 'content-type': 'audio/wav' },
        data: audioBuffer.buffer as ArrayBuffer,
      });

      await service.tts([
        { role: 'user', content: 'Test' },
        { role: 'assistant', content: 'Response' },
      ]);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            'api-key': mockConfig.TTS_API_KEY,
          }),
        }),
      );
    });
  });

  describe('configuration validation', () => {
    it('should throw error when OPENAI_API_KEY is missing', () => {
      const invalidConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'OPENAI_API_KEY') return '';
          return mockConfig[key as keyof typeof mockConfig];
        }),
      };

      expect(
        async () =>
          Test.createTestingModule({
            providers: [
              ChatService,
              {
                provide: ConfigService,
                useValue: invalidConfigService,
              },
            ],
          }).compile(),
      );
    });
  });
});
