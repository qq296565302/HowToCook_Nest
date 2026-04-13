import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsArray,
  ValidateNested,
  IsOptional,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RecipeContextDto {
  @ApiProperty({
    description: 'Recipe name',
    example: '红烧肉',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Recipe description/introduction',
    example: '经典家常菜，肥而不腻',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Difficulty level',
    example: '中等',
  })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiProperty({
    description: 'Cooking time',
    example: '60分钟',
  })
  @IsOptional()
  @IsString()
  time?: string;

  @ApiProperty({
    description: 'Ingredients list',
    example: ['五花肉500g', '冰糖30g', '生抽2勺', '老抽1勺'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ingredients?: string[];

  @ApiProperty({
    description: 'Cooking steps',
    example: [
      '1. 五花肉切成3cm见方的块',
      '2. 锅中放油，加入冰糖炒糖色',
      '3. 放入五花肉翻炒上色',
      '4. 加入生抽、老抽、料酒',
      '5. 加水没过肉块，大火烧开转小火炖煮1小时',
    ],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  steps?: string[];
}

export class ChatMessageDto {
  @ApiProperty({
    description: 'Message role',
    example: 'user',
    enum: ['user', 'assistant'],
  })
  @IsString()
  @IsNotEmpty()
  role: 'user' | 'assistant';

  @ApiProperty({
    description: 'Message content',
    example: '红烧肉怎么做？',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class ChatRequestDto {
  @ApiProperty({
    description: 'User question (current turn)',
    example: '这道菜可以少放点糖吗？',
  })
  @IsNotEmpty()
  @IsString()
  question: string;

  @ApiProperty({
    description: 'Conversation history messages',
    type: [ChatMessageDto],
    required: false,
    example: [
      { role: 'user', content: '红烧肉怎么做？' },
      { role: 'assistant', content: '红烧肉的做法如下...' },
      { role: 'user', content: '需要准备哪些调料？' },
      { role: 'assistant', content: '主要需要冰糖、生抽...' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages?: ChatMessageDto[];

  @ApiProperty({
    description: 'Recipe context information (optional)',
    required: false,
    oneOf: [{ $ref: '#/components/schemas/RecipeContextDto' }],
    example: {
      title: '红烧肉',
      description: '经典家常菜',
      difficulty: '中等',
      time: '60分钟',
      ingredients: ['五花肉500g', '冰糖30g'],
      steps: ['1. 五花肉切块', '2. 炒糖色', '3. 炖煮1小时'],
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => RecipeContextDto)
  recipe_context?: RecipeContextDto;
}

export class ChatResponseDto {
  @ApiProperty({
    description: 'Request success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'AI response content',
    example: 'Braised pork is a classic Chinese dish...',
    required: false,
  })
  data?: string;

  @ApiProperty({
    description: 'Error message',
    example: 'Request failed',
    required: false,
  })
  message?: string;
}

export class TtsMessageDto {
  @ApiProperty({
    description: 'Message role',
    example: 'user',
    enum: ['user', 'assistant'],
  })
  @IsString()
  @IsNotEmpty()
  role: 'user' | 'assistant';

  @ApiProperty({
    description: 'Message content',
    example: 'Hello',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class TtsConversationDto {
  @ApiProperty({
    description: 'Conversation messages (must include assistant role message)',
    type: [TtsMessageDto],
    example: [
      { role: 'user', content: 'Hello, how is the weather today?' },
      {
        role: 'assistant',
        content: 'The weather is great today, sunny and bright.',
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TtsMessageDto)
  messages: TtsMessageDto[];
}

export class RecipeQueryDto {
  @ApiProperty({
    description:
      'Search keyword (supports multiple keywords separated by comma, space or Chinese comma)',
    required: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({
    description: 'Recipe category',
    required: false,
  })
  @IsOptional()
  @IsString()
  category_cn?: string;

  @ApiProperty({
    description: 'Recipe tag',
    required: false,
  })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiProperty({
    description: 'Page number (starting from 1)',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiProperty({
    description: 'Items per page',
    required: false,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class RecipeByTagsQueryDto {
  @ApiProperty({
    description: 'Tag keyword, e.g. "boil"',
    example: 'boil',
  })
  @IsNotEmpty()
  @IsString()
  tags: string;

  @ApiProperty({
    description: 'Exclude recipe title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Recipe category for same-category results',
    required: false,
  })
  @IsOptional()
  @IsString()
  category_cn?: string;
}
