import os
import logging
from flask import Flask, request, jsonify, render_template
from google import genai

# Configure logging for debugging
logging.basicConfig(level=logging.DEBUG)

# Initialize Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key")

# Set up proxy if needed (for development environments)
proxy_url = os.environ.get("HTTP_PROXY")
if proxy_url:
    os.environ["http_proxy"] = proxy_url
    os.environ["https_proxy"] = proxy_url
    logging.info(f"Using proxy: {proxy_url}")

# Initialize Gemini client
try:
    client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", ""))
    logging.info("Gemini client initialized successfully")
except Exception as e:
    logging.error(f"Failed to initialize Gemini client: {e}")
    client = None

@app.route('/')
def index():
    """Serve the main chat interface"""
    return render_template('chat.html')

@app.route('/ask', methods=['POST'])
def ask():
    """Handle chat messages and get AI responses"""
    try:
        # Get the user's message
        data = request.get_json()
        if not data or 'prompt' not in data:
            return jsonify({'error': 'No prompt provided'}), 400
        
        prompt = data.get('prompt', '').strip()
        if not prompt:
            return jsonify({'error': 'Empty prompt provided'}), 400
        
        # Check if client is available
        if not client:
            return jsonify({'error': 'AI service is not available. Please check API key configuration.'}), 500
        
        logging.debug(f"Processing prompt: {prompt[:100]}...")
        
        # Generate response using Gemini
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        
        if not response or not response.text:
            return jsonify({'error': 'No response generated from AI'}), 500
        
        logging.debug(f"Generated response: {response.text[:100]}...")
        
        return jsonify({
            'response': response.text,
            'status': 'success'
        })
        
    except Exception as e:
        logging.error(f"Error in ask endpoint: {str(e)}")
        return jsonify({
            'error': f'服务器错误: {str(e)}',
            'status': 'error'
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Check if API key is available
    api_key = os.environ.get("GEMINI_API_KEY")

    if not api_key:
        logging.warning("GEMINI_API_KEY not found in environment variables")
        print("Warning: GEMINI_API_KEY not set. Please set it as an environment variable.")
    
    # Start the Flask development server
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )
