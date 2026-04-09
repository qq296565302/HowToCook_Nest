import { Test, TestingModule } from '@nestjs/testing';
import { RecipesService } from './recipes.service';
import { DbHelper } from '../utils/db-helper';

describe('RecipesService', () => {
  let service: RecipesService;
  let mockDbHelper: jest.Mocked<DbHelper<any>>;

  const mockRecipe = {
    _id: '507f1f77bcf86cd799439011',
    title: 'Test Recipe',
    category_cn: '家常菜',
    category_code: 'home_cooking',
    tags: ['easy', 'quick'],
    ingredients: [{ name: 'salt', amount: '1g' }],
  };

  beforeEach(async () => {
    mockDbHelper = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      sample: jest.fn(),
      sampleWithFilter: jest.fn(),
    } as any;

    service = new RecipesService(
      { name: 'Recipe' } as any,
      { name: 'Tips' } as any,
    );

    (service as any).dbHelper = mockDbHelper;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('randomRecipe', () => {
    it('should return array of recipes', async () => {
      mockDbHelper.sampleWithFilter.mockResolvedValueOnce([mockRecipe, { ...mockRecipe, _id: 'id2' }]);

      const result = await service.randomRecipe();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
      expect(mockDbHelper.sampleWithFilter).toHaveBeenCalledWith(
        expect.objectContaining({
          category_cn: { $nin: ['半成品', '调料'] },
        }),
        2,
      );
    });

    it('should handle empty results gracefully', async () => {
      mockDbHelper.sampleWithFilter.mockResolvedValueOnce([]);

      const result = await service.randomRecipe();

      expect(result).toEqual([]);
    });

    it('should return empty array when result is null/undefined', async () => {
      mockDbHelper.sampleWithFilter.mockResolvedValueOnce(undefined as any);

      const result = await service.randomRecipe();

      expect(result).toEqual([]);
    });
  });

  describe('findByTags', () => {
    it('should return empty array for empty tags input', async () => {
      const result = await service.findByTags('');

      expect(result).toEqual([]);
      expect(mockDbHelper.findAll).not.toHaveBeenCalled();
    });

    it('should return empty array for whitespace-only tags', async () => {
      const result = await service.findByTags('   ');

      expect(result).toEqual([]);
      expect(mockDbHelper.findAll).not.toHaveBeenCalled();
    });

    it('should limit results to 5 items', async () => {
      const mockRecipes = Array(10)
        .fill(null)
        .map((_, i) => ({ ...mockRecipe, title: `Recipe ${i}` }));

      mockDbHelper.findAll.mockResolvedValueOnce(mockRecipes);

      const result = await service.findByTags('test');

      expect(result.length).toBeLessThanOrEqual(5);
    });

    it('should call findAll with correct filter', async () => {
      mockDbHelper.findAll.mockResolvedValueOnce([mockRecipe]);

      await service.findByTags('煮');

      expect(mockDbHelper.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          tags: { $regex: /煮/i },
        }),
      );
    });

    it('should exclude specified title from results', async () => {
      mockDbHelper.findAll.mockResolvedValueOnce([mockRecipe]);

      await service.findByTags('test', 'Exclude This');

      expect(mockDbHelper.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          title: { $ne: 'Exclude This' },
        }),
      );
    });

    it('should filter by category when provided', async () => {
      mockDbHelper.findAll.mockResolvedValueOnce([mockRecipe]);

      await service.findByTags('test', undefined, '家常菜');

      expect(mockDbHelper.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          category_cn: '家常菜',
        }),
      );
    });
  });

  describe('getBabyFood', () => {
    it('should call findAll with baby_food category code', async () => {
      mockDbHelper.findAll.mockResolvedValueOnce([]);

      await service.getBabyFood();

      expect(mockDbHelper.findAll).toHaveBeenCalledWith({ category_code: 'baby_food' });
    });
  });

  describe('shuffleArray (private method)', () => {
    it('should shuffle array and maintain same length', async () => {
      const originalArray = [1, 2, 3, 4, 5];
      
      const mockRecipes = Array(3)
        .fill(null)
        .map((_, i) => ({ ...mockRecipe, _id: `id-${i}` }));

      mockDbHelper.findAll.mockResolvedValueOnce(mockRecipes);

      const result = await service.findByTags('test');

      expect(result.length).toBe(3);
    });

    it('should return all elements when count is less than max', async () => {
      const mockRecipes = Array(3)
        .fill(null)
        .map((_, i) => ({ ...mockRecipe, _id: `id-${i}` }));

      mockDbHelper.findAll.mockResolvedValueOnce(mockRecipes);

      const result = await service.findByTags('test');

      expect(result.length).toBe(3);
    });
  });
});
