import React, { useState, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

function ExportDashboard({ dashboardRef, kpiData, alerts, recommendations, timeline }) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState('pdf');
  const [showExportModal, setShowExportModal] = useState(false);

  // Mock data for export (in a real app, this would come from your actual data)
  const exportData = {
    kpiData: kpiData || {
      totalRevenue: 245680,
      activeClients: 142,
      pendingOrders: 23,
      monthlyGrowth: 12,
      performance: 94
    },
    alerts: alerts || [
      { id: 1, type: 'critical', message: 'Order #CMD-045 overdue by 2 days', timestamp: '2 hours ago' },
      { id: 2, type: 'info', message: 'New client "TechCorp" added', timestamp: '4 hours ago' },
      { id: 3, type: 'insight', message: '15% increase in design requests', timestamp: '1 day ago' }
    ],
    recommendations: recommendations || [
      { id: 1, action: 'Follow up with client "Marie Dubois"', reason: 'Last contact: 3 days ago', priority: 'high' },
      { id: 2, action: 'Review pending quote #DV-023', reason: 'Created: Today', priority: 'medium' },
      { id: 3, action: 'Create monthly report', reason: 'Due this week', priority: 'low' }
    ],
    timeline: timeline || [
      { id: 1, action: 'Added', item: 'Client "ABC Company"', timestamp: '2 hours ago', status: 'success' },
      { id: 2, action: 'Edited', item: 'Order #CMD-042', timestamp: '4 hours ago', status: 'warning' },
      { id: 3, action: 'Deleted', item: 'Quote #DV-021', timestamp: '1 day ago', status: 'error' }
    ]
  };

  const exportToPDF = async () => {
    if (!dashboardRef.current) return;
    
    setIsExporting(true);
    
    try {
      const element = dashboardRef.current;
      const opt = {
        margin: 10,
        filename: `smart-dashboard-${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setIsExporting(false);
      setShowExportModal(false);
    }
  };

  const exportToExcel = () => {
    setIsExporting(true);
    
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // KPI Data Sheet
      const kpiSheet = XLSX.utils.json_to_sheet([{
        'Total Revenue (DH)': exportData.kpiData.totalRevenue,
        'Active Clients': exportData.kpiData.activeClients,
        'Pending Orders': exportData.kpiData.pendingOrders,
        'Monthly Growth (%)': exportData.kpiData.monthlyGrowth,
        'Performance (%)': exportData.kpiData.performance
      }]);
      XLSX.utils.book_append_sheet(wb, kpiSheet, 'KPI Summary');
      
      // Alerts Sheet
      const alertsSheet = XLSX.utils.json_to_sheet(
        exportData.alerts.map(alert => ({
          'Type': alert.type,
          'Message': alert.message,
          'Timestamp': alert.timestamp,
          'Priority': alert.priority || 'medium'
        }))
      );
      XLSX.utils.book_append_sheet(wb, alertsSheet, 'Alerts');
      
      // Recommendations Sheet
      const recommendationsSheet = XLSX.utils.json_to_sheet(
        exportData.recommendations.map(rec => ({
          'Action': rec.action,
          'Reason': rec.reason,
          'Priority': rec.priority,
          'Confidence': rec.confidence || 'N/A'
        }))
      );
      XLSX.utils.book_append_sheet(wb, recommendationsSheet, 'Recommendations');
      
      // Timeline Sheet
      const timelineSheet = XLSX.utils.json_to_sheet(
        exportData.timeline.map(item => ({
          'Action': item.action,
          'Item': item.item,
          'Timestamp': item.timestamp,
          'Status': item.status
        }))
      );
      XLSX.utils.book_append_sheet(wb, timelineSheet, 'Timeline');
      
      // Export file
      XLSX.writeFile(wb, `smart-dashboard-${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Excel export failed:', error);
    } finally {
      setIsExporting(false);
      setShowExportModal(false);
    }
  };

  const exportScreenshot = async () => {
    if (!dashboardRef.current) return;
    
    setIsExporting(true);
    
    try {
      const element = dashboardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: null
      });
      
      const link = document.createElement('a');
      link.download = `smart-dashboard-screenshot-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Screenshot export failed:', error);
    } finally {
      setIsExporting(false);
      setShowExportModal(false);
    }
  };

  const handleExport = () => {
    switch (exportType) {
      case 'pdf':
        exportToPDF();
        break;
      case 'excel':
        exportToExcel();
        break;
      case 'screenshot':
        exportScreenshot();
        break;
      default:
        break;
    }
  };

  return (
    <>
      {/* Export Button */}
      <button
        onClick={() => setShowExportModal(true)}
        className="px-3 py-2 sm:px-4 sm:py-2 bg-gradient-to-r from-purple-main to-purple-dark text-white rounded-lg hover:from-purple-dark hover:to-purple-dark transition-all shadow-md text-sm sm:text-base flex items-center gap-1 sm:gap-2"
      >
        <i className="ri-download-2-line"></i>
        <span className="hidden xs:inline">Export</span>
      </button>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-navy dark:text-white">Export Dashboard</h3>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Choose how you want to export your dashboard data
              </p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Export Format
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => setExportType('pdf')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        exportType === 'pdf'
                          ? 'border-purple-main bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-purple-main'
                      }`}
                    >
                      <div className="text-2xl mb-2">📄</div>
                      <div className="font-medium text-gray-900 dark:text-white">PDF</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Complete report</div>
                    </button>
                    
                    <button
                      onClick={() => setExportType('excel')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        exportType === 'excel'
                          ? 'border-purple-main bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-purple-main'
                      }`}
                    >
                      <div className="text-2xl mb-2">📊</div>
                      <div className="font-medium text-gray-900 dark:text-white">Excel</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Data analysis</div>
                    </button>
                    
                    <button
                      onClick={() => setExportType('screenshot')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        exportType === 'screenshot'
                          ? 'border-purple-main bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-purple-main'
                      }`}
                    >
                      <div className="text-2xl mb-2">📸</div>
                      <div className="font-medium text-gray-900 dark:text-white">Screenshot</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Visual copy</div>
                    </button>
                  </div>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <i className="ri-information-line text-blue-500 text-xl mt-0.5"></i>
                    <div>
                      <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                        {exportType === 'pdf' && 'Export PDF'}
                        {exportType === 'excel' && 'Export Excel'}
                        {exportType === 'screenshot' && 'Screenshot'}
                      </h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        {exportType === 'pdf' && 'Generate a professional PDF report with all dashboard data and visualizations'}
                        {exportType === 'excel' && 'Export raw data to Excel for detailed analysis and reporting'}
                        {exportType === 'screenshot' && 'Capture the current dashboard view as a high-resolution image'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-main to-purple-dark text-white rounded-lg hover:from-purple-dark hover:to-purple-dark transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isExporting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <i className="ri-download-line"></i>
                      Export {exportType.toUpperCase()}
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ExportDashboard;