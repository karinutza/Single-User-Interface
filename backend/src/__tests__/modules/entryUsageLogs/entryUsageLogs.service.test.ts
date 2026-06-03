import { entryUsageLogsService } from '../../../modules/entryUsageLogs/entryUsageLogs.service';
import { entriesRepository } from '../../../modules/entries/entries.repository';
import { entryUsageLogsRepository } from '../../../modules/entryUsageLogs/entryUsageLogs.repository';

jest.mock('../../../modules/entries/entries.repository', () => ({
  entriesRepository: {
    findById: jest.fn(),
  },
}));

jest.mock('../../../modules/entryUsageLogs/entryUsageLogs.repository', () => ({
  entryUsageLogsRepository: {
    create: jest.fn(),
    findAll: jest.fn(),
    findMostUsed: jest.fn(),
  },
}));

const entriesRepo = entriesRepository as jest.Mocked<typeof entriesRepository>;
const usageRepo = entryUsageLogsRepository as jest.Mocked<typeof entryUsageLogsRepository>;

beforeEach(() => jest.clearAllMocks());

describe('entryUsageLogsService.createEntryUsageLog()', () => {
  it('throws 400 when entryId is missing', async () => {
    await expect(entryUsageLogsService.createEntryUsageLog(0, 1)).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('throws 404 when entry does not exist', async () => {
    entriesRepo.findById.mockResolvedValue(null);

    await expect(entryUsageLogsService.createEntryUsageLog(12, 1)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('creates usage log when entry exists', async () => {
    const created = {
      Id: 10,
      EntryId: 12,
      UserId: 4,
      OpenedAt: new Date(),
      EntryName: null,
      UserFirstName: null,
      UserLastName: null,
      UserEmail: null,
    };

    entriesRepo.findById.mockResolvedValue({ Id: 12 } as never);
    usageRepo.create.mockResolvedValue(created);

    const result = await entryUsageLogsService.createEntryUsageLog(12, 4);

    expect(usageRepo.create).toHaveBeenCalledWith({ entryId: 12, userId: 4 });
    expect(result).toEqual(created);
  });
});

describe('entryUsageLogsService.getMostUsedEntryUsage()', () => {
  it('returns ranked rows from repository', async () => {
    const rows = [
      {
        EntryId: 12,
        EntryName: 'QCLot',
        DepartmentName: 'Materials',
        OpenCount: 17,
        LastOpenedAt: new Date(),
      },
    ];
    usageRepo.findMostUsed.mockResolvedValue(rows);

    const result = await entryUsageLogsService.getMostUsedEntryUsage(10);

    expect(usageRepo.findMostUsed).toHaveBeenCalledWith(10);
    expect(result).toEqual(rows);
  });
});
