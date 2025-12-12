import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { DbHelper } from '../utils/db-helper';

@Injectable()
export class RecipesService {
  private dbHelper: DbHelper<RecipeDocument>;

  constructor(
    @InjectModel(Recipe.name || 'Recipe')
    private recipeModel: Model<RecipeDocument>,
  ) {
    this.dbHelper = new DbHelper(this.recipeModel as any);
  }

  /**
   * 根据关键字模糊查询菜谱
   * @param keyword 搜索关键字
   * @returns 匹配的菜谱列表
   */
  async findByKeyword(keyword?: string): Promise<Recipe[]> {
    const filter: any = {};
    if (keyword) {
      const regex = new RegExp(keyword, 'i');
      (filter as { $or?: any[] }).$or = [
        { title: { $regex: regex } },
        { 'ingredients.name': { $regex: regex } },
      ];
      const results = await this.dbHelper.findAll(filter);
      return results.sort((a, b) => {
        const aTitleMatch = regex.test(a.title);
        const bTitleMatch = regex.test(b.title);
        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        return 0;
      });
    }
    return this.dbHelper.findAll(filter);
  }

  // 可以暴露 dbHelper 以供其他操作，或者封装其他 CRUD 方法
  getHelper() {
    return this.dbHelper;
  }
}
