import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RecipeQueryDto, RecipeByTagsQueryDto } from '../chat/dto/chat.dto';

@ApiTags('Recipes')
@Controller()
export class RecipesController {
  private readonly logger = new Logger(RecipesController.name);

  constructor(private readonly recipesService: RecipesService) {}

  @Get('getRecipe')
  @ApiOperation({ summary: 'Search recipes by keyword' })
  async getRecipe(@Query() query: RecipeQueryDto) {
    try {
      return await this.recipesService.findByKeyword(
        query.keyword,
        query.category_cn,
        query.tag,
        query.page,
        query.limit,
      );
    } catch (error) {
      this.logger.error(
        'Failed to search recipes',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        error instanceof Error ? error.message : 'Search failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('randomRecipe')
  @ApiOperation({
    summary:
      'Get 2 random non-repeating recipes (exclude semi-finished and seasoning)',
  })
  async randomRecipe() {
    try {
      return await this.recipesService.randomRecipe();
    } catch (error) {
      this.logger.error(
        'Failed to get random recipe',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get random recipe',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('getBabyFood')
  @ApiOperation({ summary: 'Get all baby food recipes' })
  async getBabyFood() {
    try {
      return await this.recipesService.getBabyFood();
    } catch (error) {
      this.logger.error(
        'Failed to get baby food',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get baby food recipes',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('getRecipeByTags')
  @ApiOperation({ summary: 'Get random recipes by tags' })
  async getRecipeByTags(@Query() query: RecipeByTagsQueryDto) {
    try {
      return await this.recipesService.findByTags(
        query.tags,
        query.title,
        query.category_cn,
      );
    } catch (error) {
      this.logger.error(
        'Failed to get recipes by tags',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get recipes by tags',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('getTips')
  @ApiOperation({ summary: 'Get all tips list' })
  async getTips() {
    try {
      return await this.recipesService.getTips();
    } catch (error) {
      this.logger.error(
        'Failed to get tips',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get tips',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('tipsDetail')
  @ApiOperation({ summary: 'Get tip details' })
  async getTipsDetail(@Query('id') id: string) {
    if (!id) {
      throw new HttpException('ID is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.recipesService.getTipsDetail(id);

      if (!result) {
        throw new HttpException('Tip not found', HttpStatus.NOT_FOUND);
      }

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        'Failed to get tip detail',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get tip detail',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('getCategories')
  @ApiOperation({ summary: 'Get all recipe categories' })
  async getCategories() {
    try {
      return await this.recipesService.getCategoryStats();
    } catch (error) {
      this.logger.error(
        'Failed to get categories',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get categories',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('getTags')
  @ApiOperation({ summary: 'Get all recipe tags' })
  async getTags() {
    try {
      return await this.recipesService.getTagsStats();
    } catch (error) {
      this.logger.error(
        'Failed to get tags',
        error instanceof Error ? error : undefined,
      );
      throw new HttpException(
        'Failed to get tags',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
