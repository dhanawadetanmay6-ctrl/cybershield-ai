const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

// ============================================
// URL ANALYSIS ENGINE
// ============================================

function analyzeURLFallback(urlData) {
  const { url } = urlData;
  
  try {
    // Normalize URL
    let normalizedUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      normalizedUrl = 'https://' + url;
    }
    
    const urlObj = new URL(normalizedUrl);
    const hostname = urlObj.hostname.toLowerCase();
    const parts = hostname.split('.');
    const tld = parts[parts.length - 1];
    
    // Domain analysis
    const suspiciousTLDs = ['tk', 'ml', 'ga', 'cf', 'xyz', 'top', 'click', 'link', 'work', 'date', 'party', 'racing', 'win', 'bid', 'download', 'men', 'loan', 'accountant', 'trade', 'science', 'gdn'];
    const isSuspiciousTLD = suspiciousTLDs.includes(tld);
    const isIP = /^\d+\.\d+\.\d+\.\d+$/.test(hostname);
    
    // Brand impersonation detection
    const brandDomains = [
      { brand: 'PayPal', patterns: ['paypal', 'pay-pal', 'paypa1', 'paypall', 'paypaal'] },
      { brand: 'Apple', patterns: ['apple', 'app1e', 'aple', 'appleid', 'icloud'] },
      { brand: 'Google', patterns: ['google', 'g00gle', 'goog1e', 'gmail', 'googlemail'] },
      { brand: 'Microsoft', patterns: ['microsoft', 'msft', 'outlook', 'hotmail', 'live', 'office365'] },
      { brand: 'Amazon', patterns: ['amazon', 'amaz0n', 'amzon', 'prime', 'aws'] },
      { brand: 'Netflix', patterns: ['netflix', 'netf1ix', 'netflixx'] },
      { brand: 'Facebook', patterns: ['facebook', 'faceb00k', 'fb', 'meta'] },
      { brand: 'Instagram', patterns: ['instagram', 'insta', '1nstagram'] },
      { brand: 'Twitter/X', patterns: ['twitter', 'x', 'twtter'] },
      { brand: 'LinkedIn', patterns: ['linkedin', 'linked1n'] },
      { brand: 'Bank', patterns: ['bank', 'chase', 'wellsfargo', 'citi', 'hsbc', 'barclays', 'santander'] },
      { brand: 'Crypto', patterns: ['binance', 'coinbase', 'metamask', 'wallet', 'blockchain'] }
    ];
    
    let impersonatedBrand = null;
    let isImpersonation = false;
    
    for (const brand of brandDomains) {
      for (const pattern of brand.patterns) {
        if (hostname.includes(pattern)) {
          // Check if it's NOT the official domain
          const officialDomains = {
            'PayPal': ['paypal.com'],
            'Apple': ['apple.com', 'icloud.com'],
            'Google': ['google.com', 'gmail.com'],
            'Microsoft': ['microsoft.com', 'outlook.com', 'live.com'],
            'Amazon': ['amazon.com'],
            'Netflix': ['netflix.com'],
            'Facebook': ['facebook.com', 'fb.com', 'meta.com'],
            'Instagram': ['instagram.com'],
            'Twitter/X': ['twitter.com', 'x.com'],
            'LinkedIn': ['linkedin.com'],
            'Bank': ['chase.com', 'wellsfargo.com', 'citi.com'],
            'Crypto': ['binance.com', 'coinbase.com']
          };
          
          const official = officialDomains[brand.brand] || [];
          const isOfficial = official.some(domain => hostname === domain || hostname.endsWith('.' + domain));
          
          if (!isOfficial) {
            impersonatedBrand = brand.brand;
            isImpersonation = true;
          }
        }
      }
    }
    
    // Calculate risk score
    let riskScore = 0;
    const indicators = [];
    
    if (isSuspiciousTLD) {
      riskScore += 25;
      indicators.push({
        type: 'suspicious_tld',
        description: `Uses suspicious TLD: .${tld}`,
        evidence: `Domain ends with .${tld} which is commonly used for malicious sites`
      });
    }
    
    if (isIP) {
      riskScore += 30;
      indicators.push({
        type: 'ip_address',
        description: 'Uses IP address instead of domain name',
        evidence: `URL uses IP: ${hostname}`
      });
    }
    
    if (isImpersonation) {
      riskScore += 35;
      indicators.push({
        type: 'brand_impersonation',
        description: `Impersonates ${impersonatedBrand}`,
        evidence: `Domain contains "${impersonatedBrand.toLowerCase()}" but is not an official domain`
      });
    }
    
    if (url.startsWith('http://')) {
      riskScore += 10;
      indicators.push({
        type: 'unencrypted',
        description: 'Uses unencrypted HTTP connection',
        evidence: 'URL uses http:// instead of https://'
      });
    }
    
    if (hostname.length > 50) {
      riskScore += 15;
      indicators.push({
        type: 'long_domain',
        description: 'Unusually long domain name',
        evidence: `Domain is ${hostname.length} characters long`
      });
    }
    
    // Check for suspicious keywords in URL
    const suspiciousKeywords = ['login', 'verify', 'secure', 'update', 'confirm', 'account', 'password', 'credential', 'auth', 'signin'];
    const pathAndQuery = (urlObj.pathname + urlObj.search).toLowerCase();
    for (const keyword of suspiciousKeywords) {
      if (pathAndQuery.includes(keyword)) {
        riskScore += 5;
        if (!indicators.find(i => i.type === 'suspicious_path')) {
          indicators.push({
            type: 'suspicious_path',
            description: 'URL path contains suspicious keywords',
            evidence: `Path contains "${keyword}"`
          });
        }
      }
    }
    
    // Check for excessive subdomains
    if (parts.length > 3) {
      riskScore += 10;
      indicators.push({
        type: 'many_subdomains',
        description: 'Excessive number of subdomains',
        evidence: `Domain has ${parts.length} parts: ${hostname}`
      });
    }
    
    // Check for hyphenated domain (common in phishing)
    if (hostname.includes('-') && isImpersonation) {
      riskScore += 10;
      indicators.push({
        type: 'hyphenated_domain',
        description: 'Hyphenated domain with brand name',
        evidence: `Domain uses hyphens: ${hostname}`
      });
    }
    
    riskScore = Math.min(100, riskScore);
    
    // Determine threat classification
    let threatType, severity, explanation;
    
    if (riskScore >= 70) {
      threatType = 'Phishing';
      severity = 'Critical';
      explanation = `CRITICAL: This URL exhibits strong phishing characteristics. It ${isImpersonation ? `impersonates ${impersonatedBrand} and ` : ''}contains multiple suspicious indicators. Do not visit this site.`;
    } else if (riskScore >= 50) {
      threatType = 'Scam';
      severity = 'High';
      explanation = `HIGH RISK: This URL shows significant scam indicators. ${isImpersonation ? `It appears to impersonate ${impersonatedBrand}. ` : ''}Exercise extreme caution.`;
    } else if (riskScore >= 30) {
      threatType = 'Suspicious';
      severity = 'Medium';
      explanation = `MEDIUM RISK: This URL has some suspicious characteristics. While not confirmed malicious, proceed with caution.`;
    } else if (riskScore >= 10) {
      threatType = 'Suspicious';
      severity = 'Low';
      explanation = `LOW RISK: This URL has minor suspicious indicators. Verify the destination before proceeding.`;
    } else {
      threatType = 'Safe';
      severity = 'None';
      explanation = `This URL appears to be a legitimate domain with standard structure.`;
    }
    
    // Generate recommendations
    const recommendations = [];
    if (riskScore >= 50) {
      recommendations.push('Do NOT visit this URL');
      recommendations.push('Do NOT enter any credentials or personal information');
      recommendations.push('Report this URL to your security team');
      recommendations.push('Use official websites only for sensitive transactions');
    } else if (riskScore >= 30) {
      recommendations.push('Verify the URL carefully before visiting');
      recommendations.push('Check for HTTPS and valid certificate');
      recommendations.push('Do not enter sensitive information');
    } else if (riskScore >= 10) {
      recommendations.push('Proceed with caution');
      recommendations.push('Verify the website legitimacy');
    } else {
      recommendations.push('URL appears safe but always verify the destination');
    }
    
    return {
      riskScore: Math.round(riskScore),
      threatType,
      severity,
      confidence: Math.min(95, 60 + Math.floor(riskScore / 3)),
      explanation,
      indicators,
      domainAnalysis: {
        domain: hostname,
        tld,
        hasSubdomains: parts.length > 2,
        subdomainCount: Math.max(0, parts.length - 2),
        isSuspiciousTLD,
        isIP,
        isImpersonation,
        impersonatedBrand,
        isHTTPS: url.startsWith('https://'),
        suspiciousIndicators: indicators.map(i => i.description)
      },
      recommendations
    };
    
  } catch (error) {
    // Invalid URL format
    return {
      riskScore: 50,
      threatType: 'Invalid URL',
      severity: 'Medium',
      confidence: 80,
      explanation: 'The provided URL could not be parsed. This may indicate an attempt to obfuscate the destination.',
      indicators: [{
        type: 'invalid_url',
        description: 'URL format is invalid or malformed',
        evidence: 'Could not parse: ' + url
      }],
      domainAnalysis: {
        domain: url,
        tld: 'unknown',
        hasSubdomains: false,
        subdomainCount: 0,
        isSuspiciousTLD: true,
        isIP: false,
        isImpersonation: false,
        impersonatedBrand: null,
        isHTTPS: false,
        suspiciousIndicators: ['Invalid URL format']
      },
      recommendations: [
        'Do not visit this URL',
        'Verify the URL format and source',
        'Use official websites for sensitive transactions'
      ]
    };
  }
}

// POST /api/v1/url/analyze - Analyze a URL
router.post('/analyze', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        status: 'error',
        message: 'URL is required',
        error: 'VALIDATION_ERROR'
      });
    }
    
    const startTime = Date.now();
    const analysisResult = analyzeURLFallback({ url });
    const analysisTime = Date.now() - startTime;
    
    // Create scan record
    const scanRecord = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      inputType: 'url',
      inputContent: url.length > 100 ? url.substring(0, 100) + '...' : url,
      fullContent: url,
      result: {
        riskScore: analysisResult.riskScore,
        threatType: analysisResult.threatType,
        severity: analysisResult.severity,
        confidence: analysisResult.confidence,
        explanation: analysisResult.explanation,
        indicators: analysisResult.indicators || [],
        domainAnalysis: analysisResult.domainAnalysis,
        recommendations: analysisResult.recommendations || []
      },
      metadata: {
        analysisTimeMs: analysisTime,
        engineVersion: '1.0.0',
        aiModel: 'cybershield-url-v1'
      }
    };
    
    // Save to scans.json
    try {
      saveScan(scanRecord);
      console.log('URL scan saved successfully:', scanRecord.id);
    } catch (saveError) {
      console.error('Failed to save URL scan:', saveError);
    }
    
    res.json({
      status: 'success',
      data: scanRecord
    });
  } catch (error) {
    console.error('URL analysis error:', error);
    res.status(500).json({
      status: 'error',
      message: 'URL analysis failed. Please try again.',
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
    console.log('URL scan saved to file, total scans:', scans.length);
  } catch (error) {
    console.error('Failed to save URL scan to file:', error);
    throw error;
  }
}

module.exports = router;