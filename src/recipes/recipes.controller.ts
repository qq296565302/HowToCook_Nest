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

  @Get('randomRecipe')
  @ApiOperation({ summary: '随机获取一道菜谱' })
  async randomRecipe() {
    return this.recipesService.randomRecipe();
  }

  @Get('getBabyFood')
  @ApiOperation({ summary: '获取所有婴儿食品菜谱' })
  async getBabyFood() {
    return this.recipesService.getBabyFood();
  }

  @Get('getRecipeByTags')
  @ApiOperation({ summary: '根据标签获取随机菜谱' })
  @ApiQuery({
    name: 'tags',
    required: true,
    description: '标签关键字，如"煮"',
  })
  @ApiQuery({
    name: 'title',
    required: false,
    description: '排除的菜谱标题',
  })
  @ApiQuery({
    name: 'category_cn',
    required: false,
    description: '菜谱分类，用于获取同分类数据',
  })
  async getRecipeByTags(
    @Query('tags') tags: string,
    @Query('title') title?: string,
    @Query('category_cn') category_cn?: string,
  ) {
    return this.recipesService.findByTags(tags, title, category_cn);
  }

  @Get('getTips')
  @ApiOperation({ summary: '获取所有提示列表' })
  async getTips() {
    return this.recipesService.getTips();
  }

  @Get('tipsDetail')
  @ApiOperation({ summary: '获取提示详情' })
  @ApiQuery({
    name: 'id',
    required: true,
    description: '提示ID',
  })
  async getTipsDetail(@Query('id') id: string) {
    return this.recipesService.getTipsDetail(id);
  }
}
