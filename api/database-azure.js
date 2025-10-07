import sql from 'mssql';

// Azure SQL Database Configuration with SQL Authentication
const config = {
  server: process.env.AZURE_SQL_SERVER,
  database: process.env.AZURE_SQL_DATABASE,
  user: process.env.AZURE_SQL_USER,
  password: process.env.AZURE_SQL_PASSWORD,
  options: {
    encrypt: true, // Required for Azure
    trustServerCertificate: false,
    enableArithAbort: true,
    connectTimeout: 30000,
    requestTimeout: 30000
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool;

/**
 * Connect to Azure SQL Database
 */
export async function connectDB() {
  try {
    if (!pool) {
      pool = await sql.connect(config);
      console.log('✅ Connected to Azure SQL Database');
    }
    return pool;
  } catch (error) {
    console.error('❌ Azure SQL Connection Error:', error.message);
    throw error;
  }
}

/**
 * Get all reports from Azure SQL
 */
export async function getReports() {
  try {
    const pool = await connectDB();
    const result = await pool.request()
      .query(`
        SELECT 
          Id,
          Title,
          Description,
          Author,
          Modified_Date,
          Created_Date,
          Category,
          Status,
          Icon
        FROM Reports
        WHERE Status = 'Active'
        ORDER BY Modified_Date DESC
      `);
    return result.recordset;
  } catch (error) {
    console.error('Error fetching reports:', error);
    throw error;
  }
}

/**
 * Get a single report by ID
 */
export async function getReportById(id) {
  try {
    const pool = await connectDB();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM Reports WHERE Id = @id');
    return result.recordset[0];
  } catch (error) {
    console.error('Error fetching report:', error);
    throw error;
  }
}

/**
 * Add a new report
 */
export async function addReport(report) {
  try {
    const pool = await connectDB();
    const result = await pool.request()
      .input('title', sql.NVarChar, report.title)
      .input('description', sql.NVarChar, report.description)
      .input('author', sql.NVarChar, report.author)
      .input('category', sql.NVarChar, report.category)
      .input('icon', sql.NVarChar, report.icon || null)
      .query(`
        INSERT INTO Reports (Title, Description, Author, Category, Icon)
        OUTPUT INSERTED.Id
        VALUES (@title, @description, @author, @category, @icon)
      `);
    return result.recordset[0].Id;
  } catch (error) {
    console.error('Error adding report:', error);
    throw error;
  }
}

/**
 * Update a report
 */
export async function updateReport(id, updates) {
  try {
    const fields = [];
    const pool = await connectDB();
    const request = pool.request();
    
    request.input('id', sql.Int, id);
    
    if (updates.title) {
      fields.push('Title = @title');
      request.input('title', sql.NVarChar, updates.title);
    }
    if (updates.description) {
      fields.push('Description = @description');
      request.input('description', sql.NVarChar, updates.description);
    }
    if (updates.author) {
      fields.push('Author = @author');
      request.input('author', sql.NVarChar, updates.author);
    }
    if (updates.category) {
      fields.push('Category = @category');
      request.input('category', sql.NVarChar, updates.category);
    }
    
    if (fields.length === 0) {
      throw new Error('No fields to update');
    }
    
    fields.push('Modified_Date = GETDATE()');
    
    const result = await request.query(`
      UPDATE Reports
      SET ${fields.join(', ')}
      WHERE Id = @id
    `);
    
    return result.rowsAffected[0];
  } catch (error) {
    console.error('Error updating report:', error);
    throw error;
  }
}

/**
 * Delete a report (soft delete)
 */
export async function deleteReport(id) {
  try {
    const pool = await connectDB();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Reports
        SET Status = 'Inactive',
            Modified_Date = GETDATE()
        WHERE Id = @id
      `);
    return result.rowsAffected[0];
  } catch (error) {
    console.error('Error deleting report:', error);
    throw error;
  }
}

/**
 * Search reports
 */
export async function searchReports(searchTerm) {
  try {
    const pool = await connectDB();
    const result = await pool.request()
      .input('searchTerm', sql.NVarChar, `%${searchTerm}%`)
      .query(`
        SELECT * FROM Reports
        WHERE Status = 'Active'
          AND (Title LIKE @searchTerm 
               OR Description LIKE @searchTerm 
               OR Author LIKE @searchTerm)
        ORDER BY Modified_Date DESC
      `);
    return result.recordset;
  } catch (error) {
    console.error('Error searching reports:', error);
    throw error;
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    if (pool) {
      await pool.close();
      console.log('Azure SQL connection closed');
    }
    process.exit(0);
  } catch (error) {
    console.error('Error closing connection:', error);
    process.exit(1);
  }
});

export default sql;
