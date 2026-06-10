import { entriesService } from '../../../modules/entries/entries.service';
import { entriesRepository } from '../../../modules/entries/entries.repository';

jest.mock('../../../modules/entries/entries.repository', () => ({
  entriesRepository: {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    setLogo: jest.fn(),
    getLogo: jest.fn(),
    clearLogo: jest.fn(),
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

  it('hard-deletes the entry when it exists', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);
    repo.delete.mockResolvedValue(true);

    await entriesService.deleteEntry('1');

    expect(repo.delete).toHaveBeenCalledWith('1');
  });
});

const pngFile = {
  buffer: Buffer.from('fake-png'),
  mimetype: 'image/png',
} as Express.Multer.File;

describe('entriesService.uploadLogo()', () => {
  it('throws 404 when the entry does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(entriesService.uploadLogo('99', pngFile)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(repo.setLogo).not.toHaveBeenCalled();
  });

  it('throws 400 when no file is provided', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);

    await expect(entriesService.uploadLogo('1', undefined)).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(repo.setLogo).not.toHaveBeenCalled();
  });

  it('throws 400 for a disallowed mime type', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);
    const pdf = { buffer: Buffer.from('x'), mimetype: 'application/pdf' } as Express.Multer.File;

    await expect(entriesService.uploadLogo('1', pdf)).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(repo.setLogo).not.toHaveBeenCalled();
  });

  it('stores the bytes and content type for a valid image', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);
    repo.setLogo.mockResolvedValue(true);

    await entriesService.uploadLogo('1', pngFile);

    expect(repo.setLogo).toHaveBeenCalledWith('1', pngFile.buffer, 'image/png');
  });
});

describe('entriesService.getLogo()', () => {
  it('returns the logo bytes when present', async () => {
    const logo = { data: Buffer.from('img'), contentType: 'image/png' };
    repo.getLogo.mockResolvedValue(logo);

    await expect(entriesService.getLogo('1')).resolves.toEqual(logo);
  });

  it('throws 404 when the entry has no logo', async () => {
    repo.getLogo.mockResolvedValue(null);

    await expect(entriesService.getLogo('1')).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});

describe('entriesService.removeLogo()', () => {
  it('throws 404 when the entry does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(entriesService.removeLogo('99')).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(repo.clearLogo).not.toHaveBeenCalled();
  });

  it('clears the logo when the entry exists', async () => {
    repo.findById.mockResolvedValue({ Id: 1 } as never);
    repo.clearLogo.mockResolvedValue(true);

    await entriesService.removeLogo('1');

    expect(repo.clearLogo).toHaveBeenCalledWith('1');
  });
});
