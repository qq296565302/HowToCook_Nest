# DbHelper 使用说明

`DbHelper` 是一个通用的 MongoDB 数据库操作封装类，提供了基本的增、删、改、查功能。

## 安装

无需额外安装，直接导入即可使用。

## 使用方法

首先，在你的 Service 中导入 `DbHelper` 和你的 Mongoose Model。

```typescript
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { DbHelper } from '../utils/db-helper';

@Injectable()
export class RecipesService {
  private dbHelper: DbHelper<RecipeDocument>;

  constructor(@InjectModel(Recipe.name) private recipeModel: Model<RecipeDocument>) {
    this.dbHelper = new DbHelper(this.recipeModel);
  }

  async create(createRecipeDto: any) {
    return this.dbHelper.create(createRecipeDto);
  }

  async findAll() {
    return this.dbHelper.findAll();
  }

  async findOne(id: string) {
    return this.dbHelper.findOne({ _id: id });
  }

  async update(id: string, updateRecipeDto: any) {
    return this.dbHelper.update({ _id: id }, updateRecipeDto);
  }

  async remove(id: string) {
    return this.dbHelper.delete({ _id: id });
  }
}
```

## API

### `create(data: any): Promise<T>`
创建一条新数据。

### `findAll(filter: FilterQuery<T> = {}): Promise<T[]>`
查询所有符合条件的数据。

### `findOne(filter: FilterQuery<T>): Promise<T | null>`
查询单条符合条件的数据。

### `update(filter: FilterQuery<T>, update: UpdateQuery<T>): Promise<T | null>`
更新符合条件的数据。

### `delete(filter: FilterQuery<T>): Promise<T | null>`
删除符合条件的数据。
