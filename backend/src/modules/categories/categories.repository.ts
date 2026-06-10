import sql from 'mssql';
import { getPool } from '../../config/db';

export interface CategoryRow {
  Id: number;
  Name: string;
  Description: string | null;
  IsActive: boolean;
  CreatedAt: Date;
}

export interface CreateCategoryData {
  name: string;
  description?: string;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
  isActive?: boolean;
}

const COLUMNS = 'Id, Name, Description, IsActive, CreatedAt';

export const categoriesRepository = {
  async findAll(): Promise<CategoryRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<CategoryRow>(`SELECT ${COLUMNS} FROM Categories`);
    return result.recordset;
  },

  async findById(id: string): Promise<CategoryRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query<CategoryRow>(`SELECT ${COLUMNS} FROM Categories WHERE Id = @Id`);
    return result.recordset[0] ?? null;
  },

  async create(data: CreateCategoryData): Promise<CategoryRow> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description ?? null)
      .query<CategoryRow>(`
        INSERT INTO Categories (Name, Description)
        OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Description, INSERTED.IsActive, INSERTED.CreatedAt
        VALUES (@Name, @Description)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: UpdateCategoryData): Promise<CategoryRow> {
    const pool = await getPool();
    const req = pool.request().input('Id', sql.Int, parseInt(id));
    const sets: string[] = [];

    if (data.name !== undefined) {
      req.input('Name', sql.NVarChar, data.name);
      sets.push('Name = @Name');
    }
    if (data.description !== undefined) {
      req.input('Description', sql.NVarChar, data.description);
      sets.push('Description = @Description');
    }
    if (data.isActive !== undefined) {
      req.input('IsActive', sql.Bit, data.isActive ? 1 : 0);
      sets.push('IsActive = @IsActive');
    }

    const result = await req.query<CategoryRow>(`
      UPDATE Categories
      SET ${sets.join(', ')}
      OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Description, INSERTED.IsActive, INSERTED.CreatedAt
      WHERE Id = @Id
    `);
    return result.recordset[0];
  },

  // Hard delete: entries keep existing but lose their category link
  // (CategoryId is nullable), then the category row is removed. XACT_ABORT
  // rolls the whole batch back on any error.
  async delete(id: string): Promise<void> {
    const pool = await getPool();
    await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query(`
        SET XACT_ABORT ON;
        BEGIN TRAN;
          UPDATE Entries SET CategoryId = NULL WHERE CategoryId = @Id;
          DELETE FROM Categories WHERE Id = @Id;
        COMMIT;
      `);
  },
};
