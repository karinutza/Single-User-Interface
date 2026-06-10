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
  HasImage?: boolean;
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

// HasImage is a computed flag the frontend uses to decide whether to load the served logo.
// Selecting it (instead of ImageData) keeps the raw bytes out of list/detail JSON.
const SELECT_COLUMNS =
  `${COLUMNS}, CAST(CASE WHEN ImageData IS NOT NULL THEN 1 ELSE 0 END AS BIT) AS HasImage`;

// Same set for OUTPUT INSERTED on create/update (aliased to the INSERTED table).
const INSERTED_COLUMNS =
  `${COLUMNS.split(', ').map(c => `INSERTED.${c}`).join(', ')}, ` +
  `CAST(CASE WHEN INSERTED.ImageData IS NOT NULL THEN 1 ELSE 0 END AS BIT) AS HasImage`;

export const departmentsRepository = {
  async findAll(): Promise<DepartmentRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<DepartmentRow>(`SELECT ${SELECT_COLUMNS} FROM Departments`);
    return result.recordset;
  },

  async findById(id: string): Promise<DepartmentRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query<DepartmentRow>(`SELECT ${SELECT_COLUMNS} FROM Departments WHERE Id = @Id`);
    return result.recordset[0] ?? null;
  },

  async findByName(name: string): Promise<DepartmentRow | null> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar, name)
      .query<DepartmentRow>(`SELECT ${SELECT_COLUMNS} FROM Departments WHERE Name = @Name`);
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
        OUTPUT ${INSERTED_COLUMNS}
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
      OUTPUT ${INSERTED_COLUMNS}
      WHERE Id = @Id
    `);
    return result.recordset[0];
  },

  // Hard delete with full cascade over the department subtree (the department
  // plus all descendants via ParentDepartmentId). For every department in the
  // subtree we delete its entries (and the favorites/usage logs that reference
  // them), unassign any users (DepartmentId -> NULL, users are kept), then
  // delete the departments themselves. The final set-based DELETE removes the
  // whole self-referential subtree in one statement, so no FK is left dangling.
  // XACT_ABORT rolls the entire batch back on any error.
  async delete(id: string): Promise<void> {
    const pool = await getPool();
    await pool
      .request()
      .input('Id', sql.Int, parseInt(id))
      .query(`
        SET XACT_ABORT ON;
        BEGIN TRAN;
          DECLARE @Subtree TABLE (Id INT PRIMARY KEY);
          WITH Tree AS (
            SELECT Id FROM Departments WHERE Id = @Id
            UNION ALL
            SELECT d.Id FROM Departments d
              INNER JOIN Tree t ON d.ParentDepartmentId = t.Id
          )
          INSERT INTO @Subtree (Id) SELECT Id FROM Tree;

          DELETE fe FROM FavoriteEntries fe
            INNER JOIN Entries e ON fe.EntryId = e.Id
            WHERE e.DepartmentId IN (SELECT Id FROM @Subtree);

          DELETE eul FROM EntryUsageLogs eul
            INNER JOIN Entries e ON eul.EntryId = e.Id
            WHERE e.DepartmentId IN (SELECT Id FROM @Subtree);

          DELETE FROM Entries WHERE DepartmentId IN (SELECT Id FROM @Subtree);

          UPDATE AppUsers SET DepartmentId = NULL, UpdatedAt = GETDATE()
            WHERE DepartmentId IN (SELECT Id FROM @Subtree);

          DELETE FROM Departments WHERE Id IN (SELECT Id FROM @Subtree);
        COMMIT;
      `);
  },

  async setImage(id: string, buffer: Buffer, contentType: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Data', sql.VarBinary(sql.MAX), buffer)
      .input('Type', sql.NVarChar, contentType)
      .query(`
        UPDATE Departments
        SET ImageData = @Data,
            ImageContentType = @Type,
            UpdatedAt = GETDATE()
        WHERE Id = @Id
      `);
    return true;
  },

  async getImage(id: string): Promise<{ data: Buffer; contentType: string } | null> {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT ImageData, ImageContentType FROM Departments WHERE Id = @Id');
    const row = result.recordset[0];
    if (!row || !row.ImageData) return null;
    return { data: row.ImageData as Buffer, contentType: row.ImageContentType as string };
  },

  async clearImage(id: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query(`
        UPDATE Departments
        SET ImageData = NULL,
            ImageContentType = NULL,
            UpdatedAt = GETDATE()
        WHERE Id = @Id
      `);
    return true;
  },
};
