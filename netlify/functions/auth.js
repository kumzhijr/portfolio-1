// Netlify Function: Auth endpoint
// Validates admin password and returns token

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'admin123';
  
  try {
    const { password } = JSON.parse(event.body);
    
    if (password === ADMIN_TOKEN) {
      // Generate a simple token (in production, use JWT or similar)
      const token = Buffer.from(`${Date.now()}-${ADMIN_TOKEN}`).toString('base64');
      
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          token: token 
        }),
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Allow-Methods': 'POST, OPTIONS'
        }
      };
    } else {
      return {
        statusCode: 401,
        body: JSON.stringify({ success: false, error: 'Invalid password' }),
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    };
  }
};
