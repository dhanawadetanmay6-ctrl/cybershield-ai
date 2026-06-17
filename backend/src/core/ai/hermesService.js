const { execSync } = require('child_process');
const path = require('path');

/**
 * Hermes AI Service
 * Reuses the existing Hermes installation to process AI prompts
 * Uses the `hermes` CLI command to send prompts and receive responses
 */
class HermesService {
  constructor() {
    this.timeout = 30000; // 30 seconds
    this.maxRetries = 2;
  }

  /**
   * Analyze a message for cyber threats
   * @param {Object} messageData - { type, content, sender }
   * @returns {Promise<Object>} Analysis result
   */
  async analyzeMessage(messageData) {
    const { type, content, sender } = messageData;
    
    // Extract URLs from content
    const urls = this.extractURLs(content);
    
    // Build the analysis prompt
    const prompt = this.buildMessageAnalysisPrompt(type, content, sender, urls);
    
    // Send to Hermes AI
    const response = await this.sendToHermes(prompt);
    
    // Parse and validate the response
    return this.parseAnalysisResponse(response, content);
  }

  /**
   * Analyze a URL for threats
   * @param {Object} urlData - { url }
   * @returns {Promise<Object>} URL analysis result
   */
  async analyzeURL(urlData) {
    const { url } = urlData;
    
    const prompt = this.buildURLAnalysisPrompt(url);
    
    const response = await this.sendToHermes(prompt);
    
    return this.parseURLResponse(response, url);
  }

  /**
   * Ask the security mentor a question
   * @param {Object} questionData - { question, context }
   * @returns {Promise<Object>} Mentor response
   */
  async askMentor(questionData) {
    const { question, context } = questionData;
    
    const prompt = this.buildMentorPrompt(question, context);
    
    const response = await this.sendToHermes(prompt);
    
    return this.parseMentorResponse(response);
  }

  /**
   * Generate a threat report
   * @param {Object} scanData - Scan data to include in report
   * @returns {Promise<Object>} Report sections
   */
  async generateReport(scanData) {
    const prompt = this.buildReportPrompt(scanData);
    
    const response = await this.sendToHermes(prompt);
    
    return this.parseReportResponse(response);
  }

  /**
   * Send prompt to Hermes AI using the CLI
   * @param {string} prompt - The prompt to send
   * @returns {Promise<string>} AI response
   */
  async sendToHermes(prompt) {
    let lastError;
    
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        // Use the hermes CLI to send a prompt
        // The command sends a message and waits for response
        const result = execSync(
          `echo ${JSON.stringify(prompt)} | hermes chat --no-stream`,
          {
            timeout: this.timeout,
            encoding: 'utf-8',
            cwd: '/home/tanmay'
          }
        );
        
        return result.trim();
      } catch (error) {
        lastError = error;
        console.warn(`Hermes attempt ${attempt + 1} failed:`, error.message);
        
        if (attempt < this.maxRetries - 1) {
          await this.delay(1000 * (attempt + 1)); // Exponential backoff
        }
      }
    }
    
    throw new Error(`Hermes AI failed after ${this.maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * Build message analysis prompt
   */
  buildMessageAnalysisPrompt(type, content, sender, urls) {
    return `You are CyberShield AI, a Senior SOC Analyst with 10+ years of experience in threat intelligence and cybersecurity.

Analyze the following ${type} message for cyber threats. Do NOT use simple keyword matching. Analyze the COMPLETE context, intent, and manipulation tactics.

MESSAGE TO ANALYZE:
Type: ${type.toUpperCase()}
${sender ? `Sender: ${sender}` : ''}
Content: """
${content}
"""
${urls.length > 0 ? `Extracted URLs: ${urls.join(', ')}` : 'No URLs detected'}

Analyze for these threat indicators:
1. Social engineering tactics (manipulation, persuasion)
2. Urgency or fear-based pressure tactics
3. Credential harvesting attempts (asking for passwords, OTPs, PINs)
4. Financial fraud indicators (money transfers, payments, prizes)
5. Brand impersonation attempts (pretending to be banks, companies, government)
6. Malware distribution signs (suspicious attachments, downloads)
7. Suspicious URL patterns (shortened, obfuscated, IP-based)
8. Unusual sender behavior or spoofing

Return ONLY valid JSON in this exact format:
{
  "riskScore": 0-100,
  "threatType": "Phishing|Scam|Social Engineering|Credential Harvesting|Financial Fraud|Malware Distribution|Safe",
  "severity": "Critical|High|Medium|Low|None",
  "confidence": 0-100,
  "explanation": "Detailed technical analysis of why this is or isn't a threat. Explain the specific tactics used.",
  "indicators": [
    {
      "type": "urgency|impersonation|suspicious_url|credential_harvest|financial|malware|social_engineering|obfuscation",
      "description": "What was detected",
      "evidence": "The exact text or pattern that triggered this indicator"
    }
  ],
  "recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2"
  ]
}

IMPORTANT: 
- Be thorough and specific in your analysis
- If the message is safe, explain WHY it's safe (not just "no threats found")
- Provide evidence for each indicator (quote the suspicious text)
- Risk score should reflect real danger: 0-30=Safe, 31-50=Low, 51-70=Medium, 71-85=High, 86-100=Critical`;
  }

  /**
   * Build URL analysis prompt
   */
  buildURLAnalysisPrompt(url) {
    return `You are CyberShield AI, a Senior SOC Analyst specializing in URL threat analysis.

Analyze this URL for cyber threats: ${url}

Check for:
1. Brand impersonation / typosquatting (e.g., paypa1.com instead of paypal.com)
2. Suspicious TLDs (.tk, .ml, .xyz, .top, .click)
3. IP address-based URLs instead of domain names
4. Excessive subdomains (sub1.sub2.sub3.domain.com)
5. URL obfuscation or encoding
6. Known phishing patterns
7. HTTPS vs HTTP (but note HTTPS doesn't guarantee safety)
8. Domain age indicators (if apparent)

Return ONLY valid JSON:
{
  "riskScore": 0-100,
  "threatType": "Phishing|Scam|Malware Distribution|Safe",
  "severity": "Critical|High|Medium|Low|None",
  "confidence": 0-100,
  "domainAnalysis": {
    "domain": "extracted domain",
    "tld": "top level domain",
    "suspiciousIndicators": ["indicator 1", "indicator 2"]
  },
  "explanation": "Detailed analysis of the URL structure and why it is or isn't suspicious",
  "recommendations": ["recommendation 1", "recommendation 2"]
}`;
  }

  /**
   * Build mentor prompt
   */
  buildMentorPrompt(question, context) {
    return `You are CyberShield AI Security Mentor, an expert cybersecurity educator.

Answer this cybersecurity question in beginner-friendly language:

Question: ${question}
${context ? `Context from recent scan: ${context}` : ''}

Guidelines:
- Use simple analogies and real-world examples
- Provide actionable advice the user can follow immediately
- Keep the response concise but informative (under 300 words)
- If explaining a threat type, include: what it is, how it works, how to spot it, how to stay safe

Return ONLY valid JSON:
{
  "answer": "Your educational response here",
  "relatedTopics": ["topic 1", "topic 2"],
  "severity": "info|warning|critical"
}`;
  }

  /**
   * Build report generation prompt
   */
  buildReportPrompt(scanData) {
    return `You are CyberShield AI, generating a professional threat intelligence report.

Generate a structured threat report based on this scan data:

${JSON.stringify(scanData, null, 2)}

Return ONLY valid JSON:
{
  "executiveSummary": "Brief summary for non-technical stakeholders",
  "technicalAnalysis": "Detailed technical breakdown of the threat",
  "impactAssessment": "Potential impact if the threat succeeds",
  "mitigationSteps": ["step 1", "step 2", "step 3"],
  "indicators": ["indicator 1", "indicator 2"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}`;
  }

  /**
   * Parse analysis response from Hermes
   */
  parseAnalysisResponse(response, originalContent) {
    try {
      // Extract JSON from response (in case there's markdown or extra text)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate required fields
      if (typeof parsed.riskScore !== 'number') {
        parsed.riskScore = this.calculateFallbackRisk(originalContent);
      }
      
      if (!parsed.threatType) {
        parsed.threatType = 'Safe';
      }
      
      if (!parsed.severity) {
        parsed.severity = this.riskToSeverity(parsed.riskScore);
      }
      
      if (!parsed.indicators) {
        parsed.indicators = [];
      }
      
      if (!parsed.recommendations) {
        parsed.recommendations = ['Verify sender identity', 'Do not click suspicious links'];
      }
      
      // Ensure risk score is within bounds
      parsed.riskScore = Math.max(0, Math.min(100, Math.round(parsed.riskScore)));
      parsed.confidence = Math.max(0, Math.min(100, Math.round(parsed.confidence || 85)));
      
      return parsed;
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      
      // Return fallback analysis
      return this.generateFallbackAnalysis(originalContent);
    }
  }

  /**
   * Parse URL analysis response
   */
  parseURLResponse(response, url) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate and set defaults
      parsed.riskScore = Math.max(0, Math.min(100, Math.round(parsed.riskScore || 0)));
      parsed.confidence = Math.max(0, Math.min(100, Math.round(parsed.confidence || 80)));
      parsed.threatType = parsed.threatType || 'Safe';
      parsed.severity = parsed.severity || this.riskToSeverity(parsed.riskScore);
      
      if (!parsed.domainAnalysis) {
        parsed.domainAnalysis = {
          domain: new URL(url).hostname,
          tld: new URL(url).hostname.split('.').pop(),
          suspiciousIndicators: []
        };
      }
      
      return parsed;
    } catch (error) {
      console.error('Failed to parse URL response:', error);
      return this.generateFallbackURLAnalysis(url);
    }
  }

  /**
   * Parse mentor response
   */
  parseMentorResponse(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      return {
        answer: response.substring(0, 500),
        relatedTopics: ['Cybersecurity Basics'],
        severity: 'info'
      };
    }
  }

  /**
   * Parse report response
   */
  parseReportResponse(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      return {
        executiveSummary: 'Report generation failed. Please review the raw scan data.',
        technicalAnalysis: 'Unable to generate technical analysis.',
        impactAssessment: 'Unknown - manual review required.',
        mitigationSteps: ['Review scan results manually', 'Consult security team'],
        indicators: [],
        recommendations: ['Manual review required']
      };
    }
  }

  /**
   * Extract URLs from text
   */
  extractURLs(text) {
    const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\/[^\s]*)/g;
    const matches = text.match(urlRegex) || [];
    return matches;
  }

  /**
   * Convert risk score to severity
   */
  riskToSeverity(riskScore) {
    if (riskScore >= 86) return 'Critical';
    if (riskScore >= 71) return 'High';
    if (riskScore >= 51) return 'Medium';
    if (riskScore >= 31) return 'Low';
    return 'None';
  }

  /**
   * Calculate fallback risk score
   */
  calculateFallbackRisk(content) {
    const lowerContent = content.toLowerCase();
    let score = 0;
    
    // Simple heuristic scoring (fallback only)
    const indicators = [
      { pattern: /urgent|immediate|now|hurry|limited time|expires?/gi, weight: 15 },
      { pattern: /click here|click below|tap here|press here/gi, weight: 20 },
      { pattern: /verify|confirm|update|re-?activate/gi, weight: 15 },
      { pattern: /password|otp|pin|cvv|card number|account number/gi, weight: 25 },
      { pattern: /won|prize|lottery|reward|free|gift|bonus/gi, weight: 20 },
      { pattern: /suspended|blocked|restricted|unusual activity/gi, weight: 20 },
      { pattern: /bank|paypal|apple|google|microsoft|amazon|netflix/gi, weight: 10 },
      { pattern: /http:\/\//gi, weight: 15 },
      { pattern: /bit\.ly|tinyurl|t\.co|goo\.gl/gi, weight: 20 }
    ];
    
    indicators.forEach(indicator => {
      const matches = lowerContent.match(indicator.pattern);
      if (matches) {
        score += indicator.weight * matches.length;
      }
    });
    
    return Math.min(100, score);
  }

  /**
   * Generate fallback analysis when AI fails
   */
  generateFallbackAnalysis(content) {
    const riskScore = this.calculateFallbackRisk(content);
    const severity = this.riskToSeverity(riskScore);
    const isSafe = riskScore < 30;
    
    const indicators = [];
    
    if (content.toLowerCase().includes('urgent')) {
      indicators.push({
        type: 'urgency',
        description: 'Creates false time pressure',
        evidence: 'Message contains urgency language'
      });
    }
    
    if (content.toLowerCase().includes('password') || content.toLowerCase().includes('otp')) {
      indicators.push({
        type: 'credential_harvest',
        description: 'Requests sensitive credentials',
        evidence: 'Message asks for password or OTP'
      });
    }
    
    return {
      riskScore,
      threatType: isSafe ? 'Safe' : 'Scam',
      severity,
      confidence: 70,
      explanation: isSafe 
        ? 'No significant threat indicators detected in this message. The content appears legitimate.'
        : 'Multiple threat indicators detected. The message shows characteristics commonly associated with scam attempts.',
      indicators,
      recommendations: isSafe
        ? ['Continue normal operations', 'Remain vigilant for future threats']
        : ['Do not respond to this message', 'Do not click any links', 'Verify through official channels', 'Report to security team']
    };
  }

  /**
   * Generate fallback URL analysis
   */
  generateFallbackURLAnalysis(url) {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;
      const tld = hostname.split('.').pop();
      
      const suspiciousTLDs = ['tk', 'ml', 'ga', 'cf', 'xyz', 'top', 'click', 'link'];
      const isSuspiciousTLD = suspiciousTLDs.includes(tld);
      const isIP = /^\d+\.\d+\.\d+\.\d+$/.test(hostname);
      
      let riskScore = 0;
      const indicators = [];
      
      if (isSuspiciousTLD) {
        riskScore += 30;
        indicators.push(`Suspicious TLD: .${tld}`);
      }
      
      if (isIP) {
        riskScore += 40;
        indicators.push('IP address instead of domain name');
      }
      
      if (urlObj.protocol === 'http:') {
        riskScore += 15;
        indicators.push('Unencrypted HTTP connection');
      }
      
      const subdomainCount = hostname.split('.').length - 2;
      if (subdomainCount > 2) {
        riskScore += 20;
        indicators.push(`Excessive subdomains (${subdomainCount})`);
      }
      
      riskScore = Math.min(100, riskScore);
      const isSafe = riskScore < 30;
      
      return {
        riskScore,
        threatType: isSafe ? 'Safe' : 'Phishing',
        severity: this.riskToSeverity(riskScore),
        confidence: 75,
        domainAnalysis: {
          domain: hostname,
          tld,
          suspiciousIndicators: indicators
        },
        explanation: isSafe
          ? `The URL ${url} appears to be a legitimate domain with standard structure.`
          : `The URL ${url} exhibits suspicious characteristics that are commonly associated with phishing attempts.`,
        recommendations: isSafe
          ? ['URL appears safe but always verify the destination']
          : ['Do not visit this URL', 'Verify the intended website through a search engine', 'Report suspicious URLs']
      };
    } catch (error) {
      return {
        riskScore: 50,
        threatType: 'Unknown',
        severity: 'Medium',
        confidence: 50,
        domainAnalysis: { domain: url, tld: 'unknown', suspiciousIndicators: ['Invalid URL format'] },
        explanation: 'Unable to parse URL structure.',
        recommendations: ['Verify URL format', 'Use caution']
      };
    }
  }

  /**
   * Delay helper
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new HermesService();
