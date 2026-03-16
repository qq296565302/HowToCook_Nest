import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { Tips, TipsDocument } from '../schemas/tips.schema';
import { DbHelper } from '../utils/db-helper';

@Injectable()
export class RecipesService {
  private dbHelper: DbHelper<RecipeDocument>;

  constructor(
    @InjectModel(Recipe.name || 'Recipe')
    private recipeModel: Model<RecipeDocument>,
    @InjectModel(Tips.name || 'Tips')
    private tipsModel: Model<TipsDocument>,
  ) {
    this.dbHelper = new DbHelper(this.recipeModel as any);
  }

  /**
   * 根据关键字模糊查询菜谱
   * 支持多关键字，分隔符支持：, ， 空格 、
   * 查询逻辑：Title 同时包含所有关键字 OR Ingredients 列表同时包含所有关键字
   * @param keyword 搜索关键字
   * @returns 匹配的菜谱列表
   */
  async findByKeyword(keyword?: string): Promise<Recipe[]> {
    const filter: any = {};
    if (keyword) {
      // 分割关键字并过滤空字符串
      const keywords = keyword
        .split(/[,，\s、]+/)
        .filter((k) => k.trim().length > 0);
      if (keywords.length > 0) {
        const regexes = keywords.map((k) => new RegExp(k, 'i'));

        // 构造查询条件
        // 1. Title 必须包含所有关键字
        // 2. Ingredients 列表必须包含所有关键字 (即列表中至少有一个元素的 name 匹配 k1，且至少有一个匹配 k2...)
        const ingredientConditions = regexes.map((r) => ({
          'ingredients.name': { $regex: r },
        }));

        (filter as { $or?: any[] }).$or = [
          { title: { $all: regexes } },
          { $and: ingredientConditions },
        ];

        const results = await this.dbHelper.findAll(filter);

        // 内存排序：优先显示 Title 匹配所有关键字的数据
        return results.sort((a, b) => {
          const aTitleMatch = regexes.every((r) => r.test(a.title));
          const bTitleMatch = regexes.every((r) => r.test(b.title));

          if (aTitleMatch && !bTitleMatch) return -1;
          if (!aTitleMatch && bTitleMatch) return 1;
          return 0;
        });
      }
    }
    return this.dbHelper.findAll(filter);
  }

  // 可以暴露 dbHelper 以供其他操作，或者封装其他 CRUD 方法
  getHelper() {
    return this.dbHelper;
  }

  /**
   * 随机获取一道菜谱
   * @returns 随机菜谱对象
   */
  async randomRecipe(): Promise<Recipe | null> {
    const results = await this.dbHelper.sample(1);
    return results?.[0] || null;
  }

  /**
   * 获取所有婴儿食品菜谱
   * @returns 婴儿食品菜谱列表
   */
  async getBabyFood(): Promise<Recipe[]> {
    return this.dbHelper.findAll({ category_code: 'baby_food' });
  }

  async findByTags(
    tags: string,
    excludeTitle?: string,
    category_cn?: string,
  ): Promise<Recipe[]> {
    if (!tags || tags.trim().length === 0) {
      return [];
    }

    const filter: any = {
      tags: { $regex: tags, $options: 'i' },
    };

    if (excludeTitle) {
      filter.title = { $ne: excludeTitle };
    }

    if (category_cn) {
      filter.category_cn = category_cn;
    }

    const allMatches = await this.dbHelper.findAll(filter);

    const maxCount = Math.min(allMatches.length, 5);
    if (maxCount === 0) {
      return [];
    }

    const shuffled = allMatches.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, maxCount);
  }

  async getTips(): Promise<Tips[]> {
    return this.tipsModel
      .find({})
      .select('_id category_cn description title')
      .lean()
      .exec();
  }

  async getTipsDetail(id: string): Promise<Tips | null> {
    return this.tipsModel.findOne({ _id: id }).lean().exec();
  }
}
