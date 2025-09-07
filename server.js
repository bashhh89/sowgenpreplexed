require('dotenv').config();
const express = require('express');
const axios = require('axios');
const { google } = require('googleapis');
const app = express();

app.use(express.json());
app.use(express.static('.'));  // THIS IS THE LINE THAT FIXES YOUR WEB PAGE

// Configuration from environment variables
const config = {
  anythingLLM: {
    baseUrl: process.env.ANYTHINGLLM_BASE_URL,
    apiKey: process.env.ANYTHINGLLM_API_KEY
  },
  google: {
    serviceAccountPath: './samsow-471202-b0572488cdac.json'
  },
  port: process.env.PORT || 3002
};

// Initialize Google Auth
const auth = new google.auth.GoogleAuth({
  keyFile: config.google.serviceAccountPath,
  scopes: [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.file'
  ]
});

// Main endpoint to generate SOW and push to Google Workspace
app.post('/generate-sow', async (req, res) => {
  try {
    const { 
      workspace_slug, 
      sow_prompt, 
      target_type = 'docs', 
      document_title,
      client_data = {}
    } = req.body;

    console.log('Generating SOW for:', { workspace_slug, target_type, client_data });

    // Generate SOW using AnythingLLM
    const sowContent = await generateSOWWithAnythingLLM(workspace_slug, sow_prompt);
    
    // Try to push to Google Workspace
    let result;
    try {
      if (target_type === 'docs') {
        result = await pushToGoogleDocs(sowContent, document_title, client_data);
      } else if (target_type === 'sheets') {
        result = await pushToGoogleSheets(sowContent, document_title, client_data);
      }
    } catch (googleError) {
      console.log('Google integration failed:', googleError.message);
    }

    res.json({
      success: true,
      sow_content: sowContent,
      google_result: result,
      message: result ? `SOW successfully created and pushed to Google ${target_type}` : 'SOW generated successfully'
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Failed to generate SOW'
    });
  }
});

// Generate SOW using AnythingLLM API
async function generateSOWWithAnythingLLM(workspaceSlug, prompt) {
  try {
    const response = await axios.post(
      `${config.anythingLLM.baseUrl}/api/v1/workspace/${workspaceSlug}/chat`,
      {
        message: `Please generate a comprehensive, professional Statement of Work (SOW) for: ${prompt}. 

Include the following sections:
1. Project Overview
2. Scope of Work  
3. Deliverables
4. Timeline
5. Payment Terms
6. Terms and Conditions

Format it professionally for client presentation.`,
        mode: "chat"
      },
      {
        headers: {
          'Authorization': `Bearer ${config.anythingLLM.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const sowContent = response.data.textResponse || response.data.response || response.data.message;
    
    if (!sowContent) {
      throw new Error('No response received from AnythingLLM');
    }

    return sowContent;

  } catch (error) {
    if (error.response) {
      throw new Error(`AnythingLLM API Error: ${error.response.status} - ${error.response.data.message || error.response.statusText}`);
    }
    throw new Error(`Failed to generate SOW: ${error.message}`);
  }
}

// Push to Google Docs
async function pushToGoogleDocs(content, title, clientData) {
  try {
    const docs = google.docs({ version: 'v1', auth });

    const documentTitle = title || `SOW - ${clientData.name || 'Client'} - ${new Date().toLocaleDateString()}`;
    
    const doc = await docs.documents.create({
      resource: {
        title: documentTitle
      }
    });

    const formattedContent = formatSOWContent(content, clientData);

    await docs.documents.batchUpdate({
      documentId: doc.data.documentId,
      resource: {
        requests: [{
          insertText: {
            location: { index: 1 },
            text: formattedContent
          }
        }]
      }
    });

    return {
      type: 'google_docs',
      title: doc.data.title,
      documentId: doc.data.documentId,
      url: `https://docs.google.com/document/d/${doc.data.documentId}/edit`,
      message: 'Document created successfully'
    };

  } catch (error) {
    throw new Error(`Google Docs error: ${error.message}`);
  }
}

// Format SOW content
function formatSOWContent(content, clientData) {
  const date = new Date().toLocaleDateString();
  const clientName = clientData.name || '[CLIENT NAME]';
  
  let formatted = `STATEMENT OF WORK\n`;
  formatted += `Client: ${clientName}\n`;
  formatted += `Date: ${date}\n`;
  formatted += `\n${'='.repeat(50)}\n\n`;
  formatted += content;
  formatted += `\n\n${'='.repeat(50)}\n`;
  formatted += `Document generated on: ${new Date().toLocaleString()}\n`;
  
  return formatted;
}

// Test endpoint
app.get('/test', async (req, res) => {
  try {
    const response = await axios.get(
      `${config.anythingLLM.baseUrl}/api/v1/workspaces`,
      {
        headers: {
          'Authorization': `Bearer ${config.anythingLLM.apiKey}`
        }
      }
    );

    res.json({
      success: true,
      message: 'Connection to AnythingLLM successful',
      workspaces: response.data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Failed to connect to AnythingLLM'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    config: {
      anythingLLM: config.anythingLLM.baseUrl,
      port: config.port,
      googleAuth: 'Service Account Configured'
    }
  });
});

app.listen(config.port, () => {
  console.log(`🚀 SOW Integration Server running on port ${config.port}`);
  console.log(`📋 Health check: http://localhost:${config.port}/health`);
  console.log(`�� Test endpoint: http://localhost:${config.port}/test`);
  console.log(`📄 Generate SOW: POST http://localhost:${config.port}/generate-sow`);
  console.log(`🌐 Web Interface: http://localhost:${config.port}/`);
});
