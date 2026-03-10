import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RecipeDocument = HydratedDocument<Recipe>;

@Schema()
export class Ingredient {
  @Prop()
  name: string;

  // 可以在此处添加其他字段，如用量等
}

export const IngredientSchema = SchemaFactory.createForClass(Ingredient);

@Schema()
export class Recipe {
  @Prop()
  title: string;

  @Prop({ type: [IngredientSchema] })
  ingredients: Ingredient[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  category_cn: string;
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
