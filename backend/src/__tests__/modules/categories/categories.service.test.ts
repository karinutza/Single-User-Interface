import { categoriesService } from '../../../modules/categories/categories.service';
import { categoriesRepository } from '../../../modules/categories/categories.repository';

jest.mock('../../../modules/categories/categories.repository', () => ({
  categoriesRepository: {
    findById: jest.fn(),
    delete: jest.fn(),
  },
}));

const repo = categoriesRepository as jest.Mocked<typeof categoriesRepository>;

const mockCategory = {
  Id: 1,
  Name: 'Test',
  Description: null,
  IsActive: true,
  CreatedAt: new Date(),
};

beforeEach(() => jest.clearAllMocks());

// ─── deleteCategory ─────────────────────────────────────────────────────────────
describe('deleteCategory()', () => {
  it('throws 404 when category is not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(categoriesService.deleteCategory('99')).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('hard-deletes via delete() with the correct id', async () => {
    repo.findById.mockResolvedValue(mockCategory);
    repo.delete.mockResolvedValue();

    await categoriesService.deleteCategory('1');
    expect(repo.delete).toHaveBeenCalledWith('1');
  });
});
