// React functional component for the main index page
// Purpose: Showcase all custom components with example usage
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import CopilotDashboard from './CopilotDashboard';
import { SectionTitle } from './components/SectionTitle';
import { Subtitle } from './components/Subtitle';
import { TabBar } from './components/TabBar';
import { SearchInput } from './components/SearchInput';
import { ReportCard } from './components/ReportCard';
import { ChatSidecar } from './components/ChatSidecar';

// Icon components for reports
const reportIcons = {
  chart: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="10" fill="#E0E7FF"/><rect x="8" y="8" width="16" height="16" rx="4" fill="#C7D2FE"/><path d="M12 20h8M16 12v8" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round"/></svg>
  ),
  impact: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="10" fill="#F3E8FF"/><polygon points="16,8 24,24 8,24" fill="#A78BFA"/><polygon points="16,12 21,22 11,22" fill="#C4B5FD"/></svg>
  ),
  sales: (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="10" fill="#F3E8FF"/><path d="M16 10a6 6 0 100 12 6 6 0 000-12z" fill="#A78BFA"/><circle cx="16" cy="16" r="3" fill="#C4B5FD"/></svg>
  ),
};

export default function IndexPage() {
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState('Copilot dashboard');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch reports from database
  useEffect(() => {
    if (activeSection === 'Reports') {
      fetchReports();
    }
  }, [activeSection]);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/reports');
      if (!response.ok) throw new Error('Failed to fetch reports');
      const data = await response.json();
      setReports(data);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-tr from-indigo-50 via-white to-purple-50 flex flex-col" style={{fontFamily:'Segoe UI, Arial, sans-serif'}}>
      <Navbar userName="User" />
      <div className="flex flex-1 min-h-0">
        <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
        <main className="flex-1 px-12 py-10 overflow-auto relative">
          {activeSection === 'Copilot dashboard' ? (
            <CopilotDashboard />
          ) : (
            <>
              <SectionTitle>Reports</SectionTitle>
              <Subtitle>A centralized collection of reports from your organization.</Subtitle>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
                <TabBar />
                <SearchInput value={search} onChange={setSearch} />
              </div>
              
              {loading && (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600">Loading reports...</p>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  Error: {error}
                </div>
              )}
              
              {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8 w-full max-w-[1200px] mx-auto">
                  {filteredReports.map((report) => (
                    <div className="flex" key={report.id}>
                      <ReportCard 
                        title={report.title}
                        author={report.author}
                        updated={report.updated}
                        description={report.description}
                        icon={reportIcons[report.icon] || reportIcons.chart}
                        onView={() => alert('View report: ' + report.title)} 
                        className="flex-1 w-full min-w-0" 
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
      
      {/* AI Assistant Sidecar */}
      <ChatSidecar />
      
      {/* Full-screen Chat Button in Navbar area */}
      <button
        onClick={() => navigate('/chat')}
        className="fixed top-4 right-4 bg-white text-blue-600 border border-blue-600 rounded-lg px-4 py-2 shadow-sm hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all z-40 flex items-center gap-2"
        title="Open full-screen chat"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span className="text-sm font-medium">AI Assistant</span>
      </button>
    </div>
  );
}
