const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

// Fallback analysis function (no AI dependency for now)
function analyzeMessageFallback(messageData) {
  const { type, content, sender } = messageData;
  const lowerContent = content.toLowerCase();
  
  let riskScore = 0;
  const indicators = [];
  
  // Check for urgency patterns
  const urgencyPatterns = ['urgent', 'immediately', 'now', 'hurry', 'limited time', 'expires', '24 hours', 'asap'];
  urgencyPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 10;
      if (!indicators.find(i => i.type === 'urgency')) {
        indicators.push({
          type: 'urgency',
          description: 'Creates false time pressure to rush decision',
          evidence: `Contains urgency word: "${pattern}"`
        });
      }
    }
  });
  
  // Check for credential requests
  const credentialPatterns = ['password', 'otp', 'pin', 'cvv', 'card number', 'account number', 'ssn', 'social security'];
  credentialPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 25;
      if (!indicators.find(i => i.type === 'credential_harvest')) {
        indicators.push({
          type: 'credential_harvest',
          description: 'Requests sensitive credentials or personal information',
          evidence: `Asks for: "${pattern}"`
        });
      }
    }
  });
  
  // Check for suspicious links
  const suspiciousURLPatterns = ['http://', 'bit.ly', 'tinyurl', 't.co', 'goo.gl', 'short.link'];
  suspiciousURLPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 15;
      if (!indicators.find(i => i.type === 'suspicious_url')) {
        indicators.push({
          type: 'suspicious_url',
          description: 'Contains suspicious or obfuscated URL',
          evidence: `Suspicious URL pattern: "${pattern}"`
        });
      }
    }
  });
  
  // Check for impersonation
  const impersonationPatterns = ['bank', 'paypal', 'apple', 'google', 'amazon', 'microsoft', 'netflix', 'facebook'];
  impersonationPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 8;
      if (!indicators.find(i => i.type === 'impersonation')) {
        indicators.push({
          type: 'impersonation',
          description: 'Impersonates well-known brand or service',
          evidence: `Mentions: "${pattern}"`
        });
      }
    }
  });
  
  // Check for fear tactics
  const fearPatterns = ['suspended', 'blocked', 'hacked', 'compromised', 'unauthorized', 'locked', 'disabled'];
  fearPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 12;
      if (!indicators.find(i => i.type === 'fear_tactics')) {
        indicators.push({
          type: 'fear_tactics',
          description: 'Uses fear or threats to manipulate user',
          evidence: `Fear word: "${pattern}"`
        });
      }
    }
  });
  
  // Check for financial fraud
  const financialPatterns = ['won', 'prize', 'lottery', 'free', 'claim your', 'congratulations', 'winner', 'cash'];
  financialPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 15;
      if (!indicators.find(i => i.type === 'financial_fraud')) {
        indicators.push({
          type: 'financial_fraud',
          description: 'Promises money, prizes, or unrealistic gains',
          evidence: `Financial trigger: "${pattern}"`
        });
      }
    }
  });
  
  // Check for social engineering
  const socialEngPatterns = ['click here', 'verify now', 'tap here', 'confirm now', 'update now', 'validate'];
  socialEngPatterns.forEach(pattern => {
    if (lowerContent.includes(pattern)) {
      riskScore += 10;
      if (!indicators.find(i => i.type === 'social_engineering')) {
        indicators.push({
          type: 'social_engineering',
          description: 'Uses social engineering to trick user into action',
          evidence: `Social engineering: "${pattern}"`
        });
      }
    }
  });
  
  // Cap risk score at 100
  riskScore = Math.min(100, riskScore);
  
  // Determine threat type and severity
  let threatType, severity, explanation;
  
  if (riskScore >= 80) {
    threatType = 'Phishing';
    severity = 'Critical';
    explanation = `CRITICAL THREAT! This message exhibits ${indicators.length} strong phishing indicators. Immediate action required - do not interact with this message under any circumstances.`;
  } else if (riskScore >= 60) {
    threatType = 'Scam';
    severity = 'High';
    explanation = `High risk detected! This message exhibits ${indicators.length} strong threat indicators commonly associated with scam attacks. Do not interact with this message.`;
  } else if (riskScore >= 40) {
    threatType = 'Social Engineering';
    severity = 'Medium';
    explanation = `Medium risk detected. This message shows ${indicators.length} suspicious characteristics that suggest social engineering tactics. Exercise caution.`;
  } else if (riskScore >= 20) {
    threatType = 'Suspicious';
    severity = 'Low';
    explanation = `Low risk detected. This message contains ${indicators.length} minor suspicious indicator(s). While not immediately dangerous, remain cautious.`;
  } else {
    threatType = 'Safe';
    severity = 'None';
    explanation = 'No significant threat indicators detected. This message appears safe based on current analysis.';
  }
  
  // Generate recommendations
  const recommendations = [];
  if (riskScore >= 60) {
    recommendations.push('Do NOT click any links in this message');
    recommendations.push('Do NOT provide any personal information or credentials');
    recommendations.push('Delete the message immediately');
    recommendations.push('Verify the sender through official channels');
    recommendations.push('Report this message to your security team');
  } else if (riskScore >= 40) {
    recommendations.push('Be cautious and double-check before taking action');
    recommendations.push('Verify the sender identity independently');
    recommendations.push('Do not share sensitive information');
    recommendations.push('Report if behavior seems unusual');
  } else if (riskScore >= 20) {
    recommendations.push('Exercise normal caution');
    recommendations.push('Verify unusual requests through known channels');
  } else {
    recommendations.push('Message appears safe, but always remain vigilant');
  }
  
  return {
    riskScore: Math.round(riskScore),
    threatType,
    severity,
    confidence: Math.min(95, 70 + Math.floor(riskScore / 5)),
    explanation,
    indicators,
    recommendations
  };
}

// POST /api/v1/analyze - Analyze a message for threats
router.post('/', async (req, res) => {
  try {
    const { type, content, sender } = req.body;
    
    // Validate input
    if (!type || !content) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields: type and content are required',
        error: 'VALIDATION_ERROR'
      });
    }
    
    const validTypes = ['sms', 'email', 'whatsapp', 'chat'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid type. Must be one of: ${validTypes.join(', ')}`,
        error: 'VALIDATION_ERROR'
      });
    }
    
    if (content.length > 10000) {
      return res.status(400).json({
        status: 'error',
        message: 'Content too long. Maximum 10,000 characters.',
        error: 'VALIDATION_ERROR'
      });
    }
    
    const startTime = Date.now();
    
    // Use fallback analysis (no AI dependency for now)
    const analysisResult = analyzeMessageFallback({ type, content, sender });
    
    const analysisTime = Date.now() - startTime;
    
    // Create scan record
    const scanRecord = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      inputType: type,
      inputContent: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
      fullContent: content,
      sender: sender || null,
      result: {
        riskScore: analysisResult.riskScore,
        threatType: analysisResult.threatType,
        severity: analysisResult.severity,
        confidence: analysisResult.confidence,
        explanation: analysisResult.explanation,
        indicators: analysisResult.indicators || [],
        recommendations: analysisResult.recommendations || []
      },
      metadata: {
        analysisTimeMs: analysisTime,
        engineVersion: '1.0.0',
        aiModel: 'cybershield-fallback-v1',
        fallback: true
      }
    };
    
    // Save to scans.json
    try {
      saveScan(scanRecord);
      console.log('Scan saved successfully:', scanRecord.id);
    } catch (saveError) {
      console.error('Failed to save scan:', saveError);
    }
    
    res.json({
      status: 'success',
      data: scanRecord
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Analysis failed. Please try again.',
      error: error.message
    });
  }
});

// Helper: Save scan to JSON file
function saveScan(scan) {
    const scansFile = path.join(__dirname, '../../../data/scans.json');
  
  try {
    // Ensure directory exists
    const dir = path.dirname(scansFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    let scans = [];
    try {
      const data = fs.readFileSync(scansFile, 'utf-8');
      scans = JSON.parse(data);
    } catch (err) {
      // File doesn't exist or is empty, start fresh
    }
    
    scans.unshift(scan); // Add to beginning
    
    // Keep only last 1000 scans
    if (scans.length > 1000) {
      scans = scans.slice(0, 1000);
    }
    
    fs.writeFileSync(scansFile, JSON.stringify(scans, null, 2));
    console.log('Scan saved to file, total scans:', scans.length);
  } catch (error) {
    console.error('Failed to save scan to file:', error);
    throw error;
  }
}

module.exports = router;