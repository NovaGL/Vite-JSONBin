# Deployment Guide

## Deploy to Render

### Option 1: Using the Dashboard (Recommended)

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for Render deployment"
   git push
   ```

2. **Create a new Web Service on Render**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will auto-detect the `render.yaml` configuration

3. **Configure (auto-detected from render.yaml)**
   - **Name**: jsonbin-powerapps-codeapp
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run serve`
   - **Node Version**: 18

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy your app
   - Your app will be live at: `https://your-app-name.onrender.com`

### Option 2: Using Render Blueprint (render.yaml)

The `render.yaml` file is already configured. Just:

1. Push to GitHub
2. Go to Render Dashboard → "New +" → "Blueprint"
3. Select your repository
4. Render will use the `render.yaml` configuration automatically

### Local Testing

Before deploying, test the production build locally:

```bash
# Build the app
npm run build

# Serve the built app
npm run serve
```

Then open http://localhost:3000

### Environment Variables

If you need to add environment variables (API keys, etc.):

1. Go to your Render service dashboard
2. Navigate to "Environment" tab
3. Add your variables (they'll be available at build time and runtime)

### Custom Domain

To use a custom domain:

1. Go to your Render service dashboard
2. Click "Settings" → "Custom Domains"
3. Add your domain and follow the DNS configuration instructions

### Troubleshooting

**Build fails:**
- Check build logs in Render dashboard
- Ensure all dependencies are in `package.json`
- Verify Node version compatibility

**App doesn't load:**
- Check that `dist/` folder was created during build
- Verify the start command is using `serve dist`
- Check application logs for runtime errors

**CORS or API issues:**
- Configure JSONBIN.io API keys if needed
- Check browser console for errors

### Render Free Tier Notes

- Apps on the free tier will spin down after 15 minutes of inactivity
- First request after spin-down may take 30-60 seconds
- Upgrade to paid tier for 24/7 availability
