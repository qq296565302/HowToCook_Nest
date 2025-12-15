import { Controller, Get, Query } from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Recipes')
@Controller()
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get('getRecipe')
  @ApiOperation({ summary: '根据关键字搜索菜谱' })
  @ApiQuery({
    name: 'keyword',
    required: false,
    description: '搜索关键字（支持多关键字，以逗号、空格或顿号分隔）',
  })
  async getRecipe(@Query('keyword') keyword?: string) {
    return this.recipesService.findByKeyword(keyword);
  }
}
