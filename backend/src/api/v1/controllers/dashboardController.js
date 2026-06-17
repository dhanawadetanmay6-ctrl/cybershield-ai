const fs = require('fs');
const path = require('path');

// Load real scan data from scans.json
async function loadScans() {
    const scansFile = path.join(__dirname, '../../../data/scans.json');
  let scans = [];
  
  try {
    const data = fs.readFileSync(scansFile, 'utf-8');
    scans = JSON.parse(data);
  } catch (err) {
    // File doesn't exist or is empty
  }
  
  return scans;
}

// Calculate stats from scans array
const calculateStats = (scans) => {
  const totalScans = scans.length;
  const threatsDetected = scans.filter(s => s.result.threatType !== 'Safe').length;
  const safeMessages = scans.filter(s => s.result.threatType === 'Safe').length;
  const criticalAlerts = scans.filter(s => s.result.severity === 'Critical').length;
  const threatRate = totalScans > 0 ? Math.round((threatsDetected / totalScans) * 100) : 0;
  
  return {
    totalScans,
    threatsDetected,
    safeMessages,
    criticalAlerts,
    threatRate
  };
};

// Get activity for last 7 days
const getActivity = (scans) => {
  const days = [];
  const now = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayScans = scans.filter(s => s.timestamp.startsWith(dateStr));
    const dayThreats = dayScans.filter(s => s.result.threatType !== 'Safe').length;
    
    days.push({
      date: dateStr,
      scans: dayScans.length,
      threats: dayThreats
    });
  }
  
  return days;
};

// Get threat distribution
const getDistribution = (scans) => {
  const threatTypes = {};
  
  scans.forEach(scan => {
    const type = scan.result.threatType || 'Unknown';
    threatTypes[type] = (threatTypes[type] || 0) + 1;
  });
  
  return Object.entries(threatTypes).map(([name, value]) => ({
    name,
    value,
    color: getThreatColor(name)
  }));
};

const getThreatColor = (type) => {
  const colors = {
    'Phishing': '#ef4444',
    'Scam': '#f97316',
    'Social Engineering': '#eab308',
    'Suspicious': '#f59e0b',
    'Credential Harvesting': '#dc2626',
    'Malware Distribution': '#7c3aed',
    'Financial Fraud': '#ec4899',
    'Safe': '#22c55e'
  };
  return colors[type] || '#6b7280';
};

// Get recent scans (last 10)
const getRecentScans = (scans) => {
  return scans
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10)
    .map(scan => ({
      id: scan.id,
      timestamp: scan.timestamp,
      type: scan.inputType,
      content: scan.inputContent,
      threatType: scan.result.threatType,
      riskScore: scan.result.riskScore,
      severity: scan.result.severity
    }));
};

// GET /api/v1/dashboard - Get dashboard data
exports.getDashboard = async (req, res) => {
  try {
    const scans = await loadScans();
    
    // Force reload from disk every time
    const freshScans = await loadScans();
    const stats = calculateStats(freshScans);
    const activity = getActivity(freshScans);
    const distribution = getDistribution(freshScans);
    const recentScans = getRecentScans(freshScans);
    
    res.json({
      status: 'success',
      data: {
        period: '7d',
        generatedAt: new Date().toISOString(),
        stats,
        activity,
        distribution,
        recentScans
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve dashboard data',
      error: error.message
    });
  }
};
