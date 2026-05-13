import sql from 'mssql';
import { getPool } from '../../config/db';

export interface EntryRow {
  Id: number;
  Name: string;
  Description: string | null;
  LogoUrl: string | null;
  TargetUrl: string;
  EntryType: string;
  DepartmentId: number;
  CategoryId: number | null;
  IsActive: boolean;
  CreatedAt: Date;
  UpdatedAt: Date;
}

export interface EntryWithJoinsRow extends EntryRow {
  DepartmentName: string;
  CategoryName: string | null;
}

export interface CreateEntryData {
  name: string;
  description?: string;
  logoUrl?: string;
  targetUrl: string;
  entryType: string;
  departmentId: number;
  categoryId?: number;
}

export interface UpdateEntryData {
  name?: string;
  description?: string;
  logoUrl?: string;
  targetUrl?: string;
  entryType?: string;
  departmentId?: number;
  categoryId?: number;
  isActive?: boolean;
}

const COLUMNS =
  'Id, Name, Description, LogoUrl, TargetUrl, EntryType, DepartmentId, CategoryId, IsActive, CreatedAt, UpdatedAt';

export const entriesRepository = {
  async findAll(): Promise<EntryWithJoinsRow[]> {
    const pool = await getPool();
    const result = await pool.request().query<EntryWithJoinsRow>(`
      SELECT e.${COLUMNS.split(', ').join(', e.')}, d.Name AS DepartmentName, c.Name AS CategoryName
      FROM Entries e
      LEFT JOIN Departments d ON e.DepartmentId = d.Id
      LEFT JOIN Categories c ON e.CategoryId = c.Id
    `);
    return result.recordset;
  },

  async findById(id: string): Promise<EntryRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query<EntryRow>(`SELECT ${COLUMNS} FROM Entries WHERE Id = @Id`);
    return result.recordset[0] ?? null;
  },

  async create(data: CreateEntryData): Promise<EntryRow> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description ?? null)
      .input('LogoUrl', sql.NVarChar, data.logoUrl ?? null)
      .input('TargetUrl', sql.NVarChar, data.targetUrl)
      .input('EntryType', sql.NVarChar, data.entryType)
      .input('DepartmentId', sql.Int, data.departmentId)
      .input('CategoryId', sql.Int, data.categoryId ?? null)
      .query<EntryRow>(`
        INSERT INTO Entries (Name, Description, LogoUrl, TargetUrl, EntryType, DepartmentId, CategoryId)
        OUTPUT ${COLUMNS.split(', ').map(c => `INSERTED.${c}`).join(', ')}
        VALUES (@Name, @Description, @LogoUrl, @TargetUrl, @EntryType, @DepartmentId, @CategoryId)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: UpdateEntryData): Promise<EntryRow> {
    const pool = await getPool();
    const req = pool.request().input('Id', sql.Int, parseInt(id));
    const sets: string[] = ['UpdatedAt = GETDATE()'];

    if (data.name !== undefined) {
      req.input('Name', sql.NVarChar, data.name);
      sets.push('Name = @Name');
    }
    if (data.description !== undefined) {
      req.input('Description', sql.NVarChar, data.description);
      sets.push('Description = @Description');
    }
    if (data.logoUrl !== undefined) {
      req.input('LogoUrl', sql.NVarChar, data.logoUrl);
      sets.push('LogoUrl = @LogoUrl');
    }
    if (data.targetUrl !== undefined) {
      req.input('TargetUrl', sql.NVarChar, data.targetUrl);
      sets.push('TargetUrl = @TargetUrl');
    }
    if (data.entryType !== undefined) {
      req.input('EntryType', sql.NVarChar, data.entryType);
      sets.push('EntryType = @EntryType');
    }
    if (data.departmentId !== undefined) {
      req.input('DepartmentId', sql.Int, data.departmentId);
      sets.push('DepartmentId = @DepartmentId');
    }
    if (data.categoryId !== undefined) {
      req.input('CategoryId', sql.Int, data.categoryId);
      sets.push('CategoryId = @CategoryId');
    }
    if (data.isActive !== undefined) {
      req.input('IsActive', sql.Bit, data.isActive ? 1 : 0);
      sets.push('IsActive = @IsActive');
    }

    const result = await req.query<EntryRow>(`
      UPDATE Entries
      SET ${sets.join(', ')}
      OUTPUT ${COLUMNS.split(', ').map(c => `INSERTED.${c}`).join(', ')}
      WHERE Id = @Id
    `);
    return result.recordset[0];
  },

  async deactivate(id: string): Promise<void> {
    const pool = await getPool();
    await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query('UPDATE Entries SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @Id');
  },
};
