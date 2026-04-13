import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RecipeDocument = HydratedDocument<Recipe>;

@Schema()
export class Ingredient {
  @Prop()
  name: string;
}

export const IngredientSchema = SchemaFactory.createForClass(Ingredient);

@Schema()
export class Recipe {
  @Prop()
  title: string;

  @Prop()
  description: string;

  @Prop()
  difficulty: string;

  @Prop()
  time: string;

  @Prop({ type: [IngredientSchema] })
  ingredients: Ingredient[];

  @Prop({ type: [String], default: [] })
  steps: string[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  category_cn: string;

  @Prop()
  category_code: string;
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
