import { departmentsService } from '../../../modules/departments/departments.service';
import { departmentsRepository } from '../../../modules/departments/departments.repository';
import { ApiError } from '../../../utils/ApiError';

jest.mock('../../../modules/departments/departments.repository');

const mockRepo = departmentsRepository as jest.Mocked<typeof departmentsRepository>;

const fakeDept = {
  Id: 1, Name: 'IT', Description: null, ParentDepartmentId: null,
  IsActive: true, ImageUrl: null, CreatedAt: new Date(), UpdatedAt: new Date(),
};

const pngFile = {
  buffer: Buffer.from('x'),
  mimetype: 'image/png',
} as Express.Multer.File;

beforeEach(() => jest.clearAllMocks());

describe('departmentsService.uploadLogo', () => {
  it('stores the file and returns the refreshed department', async () => {
    mockRepo.findById.mockResolvedValue(fakeDept as never);
    mockRepo.setImage.mockResolvedValue(true as never);
    const result = await departmentsService.uploadLogo('1', pngFile);
    expect(mockRepo.setImage).toHaveBeenCalledWith('1', pngFile.buffer, 'image/png');
    expect(result).toEqual(fakeDept);
  });

  it('404s when the department does not exist', async () => {
    mockRepo.findById.mockResolvedValue(null as never);
    await expect(departmentsService.uploadLogo('99', pngFile)).rejects.toThrow(ApiError);
  });

  it('400s when no file is provided', async () => {
    mockRepo.findById.mockResolvedValue(fakeDept as never);
    await expect(departmentsService.uploadLogo('1', undefined)).rejects.toThrow(ApiError);
  });

  it('400s on an unsupported file type', async () => {
    mockRepo.findById.mockResolvedValue(fakeDept as never);
    const pdf = { buffer: Buffer.from('x'), mimetype: 'application/pdf' } as Express.Multer.File;
    await expect(departmentsService.uploadLogo('1', pdf)).rejects.toThrow(ApiError);
  });
});

describe('departmentsService.getLogo', () => {
  it('returns the stored bytes', async () => {
    mockRepo.getImage.mockResolvedValue({ data: Buffer.from('x'), contentType: 'image/png' } as never);
    const result = await departmentsService.getLogo('1');
    expect(result.contentType).toBe('image/png');
  });

  it('404s when there is no logo', async () => {
    mockRepo.getImage.mockResolvedValue(null as never);
    await expect(departmentsService.getLogo('1')).rejects.toThrow(ApiError);
  });
});

describe('departmentsService.removeLogo', () => {
  it('clears the logo and returns the refreshed department', async () => {
    mockRepo.findById.mockResolvedValue(fakeDept as never);
    mockRepo.clearImage.mockResolvedValue(true as never);
    const result = await departmentsService.removeLogo('1');
    expect(mockRepo.clearImage).toHaveBeenCalledWith('1');
    expect(result).toEqual(fakeDept);
  });

  it('404s when the department does not exist', async () => {
    mockRepo.findById.mockResolvedValue(null as never);
    await expect(departmentsService.removeLogo('99')).rejects.toThrow(ApiError);
  });
});
