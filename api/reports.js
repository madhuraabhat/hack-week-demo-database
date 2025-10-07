// Import from Azure SQL (change to './database.js' for SQLite)
import { getReports, getReportById, addReport, updateReport, deleteReport, searchReports } from './database-azure.js';

/**
 * API handler for reports endpoints
 */
export default async function handler(req, res) {
  const { method, url } = req;
  const urlObj = new URL(url, `http://${req.headers.host}`);
  const searchParams = urlObj.searchParams;

  try {
    // GET /api/reports - Get all reports or search
    if (method === 'GET' && urlObj.pathname === '/api/reports') {
      const searchTerm = searchParams.get('search');
      
      const reports = searchTerm 
        ? await searchReports(searchTerm)
        : await getReports();
      
      // Transform to match existing frontend format
      const formattedReports = reports.map(report => ({
        id: report.Id,
        title: report.Title,
        description: report.Description,
        author: report.Author,
        updated: formatDate(report.Modified_Date),
        category: report.Category,
        icon: report.Icon
      }));
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(formattedReports));
      return;
    }

    // GET /api/reports/:id - Get single report
    if (method === 'GET' && urlObj.pathname.match(/^\/api\/reports\/\d+$/)) {
      const id = parseInt(urlObj.pathname.split('/').pop());
      const report = await getReportById(id);
      
      if (!report) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Report not found' }));
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(report));
      return;
    }

    // POST /api/reports - Create new report
    if (method === 'POST' && urlObj.pathname === '/api/reports') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const newReport = JSON.parse(body);
          const id = await addReport(newReport);
          
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ id, message: 'Report created successfully' }));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid request body', message: err.message }));
        }
      });
      return;
    }

    // PUT /api/reports/:id - Update report
    if (method === 'PUT' && urlObj.pathname.match(/^\/api\/reports\/\d+$/)) {
      const id = parseInt(urlObj.pathname.split('/').pop());
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const updates = JSON.parse(body);
          await updateReport(id, updates);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Report updated successfully' }));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid request', message: err.message }));
        }
      });
      return;
    }

    // DELETE /api/reports/:id - Delete report
    if (method === 'DELETE' && urlObj.pathname.match(/^\/api\/reports\/\d+$/)) {
      const id = parseInt(urlObj.pathname.split('/').pop());
      await deleteReport(id);
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Report deleted successfully' }));
      return;
    }

    // Not found
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint not found' }));
  } catch (error) {
    console.error('API Error:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error', message: error.message }));
  }
}

/**
 * Format date to relative time
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString();
}
