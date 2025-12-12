import { Controller, Get, Query } from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Recipes')
@Controller()
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Get('getRecipe')
  @ApiOperation({ summary: 'Search recipes by keyword' })
  @ApiQuery({
    name: 'keyword',
    required: false,
    description: 'Keyword to search in title or ingredients',
  })
  async getRecipe(@Query('keyword') keyword?: string) {
    return this.recipesService.findByKeyword(keyword);
  }
}
