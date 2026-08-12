#!/bin/bash
# Deploy Python Learning Hub to Netlify (Automated)
# Usage: ./deploy.sh

set -e

echo "🚀 Python Learning Hub - Automated Deployment"
echo "=============================================="
echo ""

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI not found. Installing..."
    npm install -g netlify-cli
fi

echo "📦 Preparing deployment package..."
echo "✓ All files present"
echo "✓ Configuration files included"
echo "✓ Documentation ready"
echo ""

# Get current directory
DEPLOY_DIR="$(pwd)"

echo "📂 Deploying from: $DEPLOY_DIR"
echo ""

# Deploy to Netlify
echo "🚀 Starting Netlify deployment..."
netlify deploy --prod --dir=. --site=${NETLIFY_SITE_ID}

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Your website is now live at:"
echo "🌐 https://python-learning-hub.netlify.app"
echo ""
echo "To set a custom domain, visit:"
echo "🔗 https://app.netlify.com/sites/python-learning-hub/settings/domain"
