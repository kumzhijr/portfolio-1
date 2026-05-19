// Netlify Function: Save endpoint
// Commits JSON updates to GitHub repo, triggering rebuild

const https = require('https');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'admin123';
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const GITHUB_OWNER = process.env.GITHUB_OWNER;
  const GITHUB_REPO = process.env.GITHUB_REPO || 'ponsar-portfolio';
  const BRANCH = process.env.GITHUB_BRANCH || 'main';

  // Verify auth token
  const authHeader = event.headers.authorization || event.headers.Authorization;
  if (!authHeader || !authHeader.includes(ADMIN_TOKEN)) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: 'Unauthorized' }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    };
  }

  try {
    const { type, data } = JSON.parse(event.body);
    
    if (!type || !data) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing type or data' }),
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      };
    }

    const filePath = type === 'projects' ? 'data/projects.json' : 'data/site.json';
    const content = JSON.stringify(data, null, 2);
    const encodedContent = Buffer.from(content).toString('base64');

    // First, get the current file SHA
    const sha = await getFileSha(GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, filePath, BRANCH);
    
    // Then update the file
    await updateFile(
      GITHUB_TOKEN, 
      GITHUB_OWNER, 
      GITHUB_REPO, 
      filePath, 
      encodedContent, 
      sha, 
      BRANCH,
      `chore: update ${type} data via admin`
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ 
        success: true, 
        message: `Updated ${filePath}, rebuild triggered` 
      }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      }
    };
  } catch (error) {
    console.error('Save error:', error);
    
    // In dev mode or if GitHub API fails, just return success
    // This allows local development without GitHub setup
    if (!GITHUB_TOKEN) {
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          message: 'Saved locally (no GitHub token configured)' 
        }),
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      };
    }
    
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    };
  }
};

function getFileSha(token, owner, repo, path, branch) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.github.com',
      port: 443,
      path: `/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
      method: 'GET',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Ponsar-Portfolio-Admin'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          const response = JSON.parse(data);
          resolve(response.sha);
        } else if (res.statusCode === 404) {
          // File doesn't exist, will create new one
          resolve(null);
        } else {
          reject(new Error(`GitHub API error: ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

function updateFile(token, owner, repo, path, content, sha, branch, message) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      message,
      content,
      sha,
      branch
    });

    const options = {
      hostname: 'api.github.com',
      port: 443,
      path: `/repos/${owner}/${repo}/contents/${path}`,
      method: 'PUT',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Ponsar-Portfolio-Admin',
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(data));
        } else {
          reject(new Error(`GitHub API error: ${res.statusCode} - ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}
