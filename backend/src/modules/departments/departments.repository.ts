import sql from 'mssql';
import { getPool } from '../../config/db';

export interface DepartmentRow {
  Id: number;
  Name: string;
  Description: string | null;
  ParentDepartmentId: number | null;
  IsActive: boolean;
  ImageUrl: string | null;
  CreatedAt: Date;
  UpdatedAt: Date;
}

export interface CreateDepartmentData {
  name: string;
  description?: string;
  parentDepartmentId?: number;
  isActive?: boolean;
  imageUrl?: string;
}

export interface UpdateDepartmentData {
  name?: string;
  description?: string;
  parentDepartmentId?: number;
  isActive?: boolean;
  imageUrl?: string;
}

const COLUMNS =
  'Id, Name, Description, ParentDepartmentId, IsActive, ImageUrl, CreatedAt, UpdatedAt';

export const departmentsRepository = {
  async findAll(): Promise<DepartmentRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<DepartmentRow>(`SELECT ${COLUMNS} FROM Departments`);
    return result.recordset;
  },

  async findById(id: string): Promise<DepartmentRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query<DepartmentRow>(`SELECT ${COLUMNS} FROM Departments WHERE Id = @Id`);
    return result.recordset[0] ?? null;
  },

  async findByName(name: string): Promise<DepartmentRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar, name)
      .query<DepartmentRow>(`SELECT ${COLUMNS} FROM Departments WHERE Name = @Name`);
    return result.recordset[0] ?? null;
  },

  async create(data: CreateDepartmentData): Promise<DepartmentRow> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description ?? null)
      .input('ParentDepartmentId', sql.Int, data.parentDepartmentId ?? null)
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : 1)
      .input('ImageUrl', sql.NVarChar, data.imageUrl ?? null)
      .query<DepartmentRow>(`
        INSERT INTO Departments (Name, Description, ParentDepartmentId, IsActive, ImageUrl)
        OUTPUT ${COLUMNS.split(', ').map(c => `INSERTED.${c}`).join(', ')}
        VALUES (@Name, @Description, @ParentDepartmentId, @IsActive, @ImageUrl)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: UpdateDepartmentData): Promise<DepartmentRow> {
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
    if (data.parentDepartmentId !== undefined) {
      req.input('ParentDepartmentId', sql.Int, data.parentDepartmentId);
      sets.push('ParentDepartmentId = @ParentDepartmentId');
    }
    if (data.isActive !== undefined) {
      req.input('IsActive', sql.Bit, data.isActive ? 1 : 0);
      sets.push('IsActive = @IsActive');
    }
    if (data.imageUrl !== undefined) {
      req.input('ImageUrl', sql.NVarChar, data.imageUrl);
      sets.push('ImageUrl = @ImageUrl');
    }

    const result = await req.query<DepartmentRow>(`
      UPDATE Departments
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
      .query('UPDATE Departments SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @Id');
  },
};
