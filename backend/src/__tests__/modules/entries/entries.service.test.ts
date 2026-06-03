import { entriesService } from '../../../modules/entries/entries.service';
import { entriesRepository } from '../../../modules/entries/entries.repository';

jest.mock('../../../modules/entries/entries.repository', () => ({
  entriesRepository: {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const repo = entriesRepository as jest.Mocked<typeof entriesRepository>;

beforeEach(() => jest.clearAllMocks());

describe('entriesService.deleteEntry()', () => {
  it('throws 404 when entry is not found', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(entriesService.deleteEntry('99')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('deactivates the entry when it exists', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);
    repo.delete.mockResolvedValue(true);

    await entriesService.deleteEntry('1');

    expect(repo.delete).toHaveBeenCalledWith('1');
  });
});
