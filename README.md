# Ponsar Kumzhi Portfolio

A 100% free, self-hosted portfolio website built with Astro, featuring a custom terminal-style admin dashboard.

## Tech Stack

- **Framework:** Astro (SSG)
- **Styling:** Vanilla CSS with CSS Variables
- **Scripting:** Vanilla JavaScript (ES Modules)
- **Data:** Local JSON files (`/data/projects.json`, `/data/site.json`)
- **Admin Persistence:** Netlify Serverless Functions + GitHub REST API
- **Hosting:** Netlify Free Tier

## Project Structure

```
/workspace
├── astro.config.mjs          # Astro configuration
├── netlify.toml              # Netlify build config & redirects
├── package.json              # Dependencies
├── data/
│   ├── projects.json         # Projects data
│   └── site.json             # Site settings
├── src/
│   ├── components/           # Astro components
│   │   ├── Navbar.astro
│   │   ├── Hero.astro
│   │   ├── ProjectGrid.astro
│   │   ├── About.astro
│   │   ├── Contact.astro
│   │   ├── Footer.astro
│   │   └── ProjectModal.astro
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── pages/
│   │   ├── index.astro       # Homepage
│   │   ├── admin.astro       # Admin dashboard
│   │   └── work/
│   │       └── [slug].astro  # Dynamic project pages
│   ├── scripts/
│   │   ├── main.js           # Public site JS
│   │   └── admin.js          # Admin dashboard JS
│   └── styles/
│       └── global.css        # Global styles
├── netlify/functions/
│   ├── auth.js               # Auth endpoint
│   └── save.js               # Save/commit endpoint
└── public/
    └── images/               # Static images
```

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start dev server:**
   ```bash
   npm run dev
   ```

3. **Access the site:** `http://localhost:4321`
4. **Access admin:** `http://localhost:4321/admin`
5. **Default admin password:** `admin123` (change in production!)

## Netlify Deployment

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ponsar-portfolio.git
git push -u origin main
```

### Step 2: Create GitHub Personal Access Token
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with `repo` scope
3. Copy the token

### Step 3: Configure Netlify
1. Create new site from Git (connect your GitHub repo)
2. Add environment variables:
   - `ADMIN_TOKEN`: Your secure admin password
   - `GITHUB_TOKEN`: Your GitHub personal access token
   - `GITHUB_OWNER`: Your GitHub username
   - `GITHUB_REPO`: `ponsar-portfolio`
   - `GITHUB_BRANCH`: `main`

### Step 4: Build Settings
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Functions directory:** `netlify/functions`

## Admin Dashboard Features

- **Projects Management:**
  - View all projects in table format
  - Add new projects
  - Edit existing projects
  - Delete projects
  - Toggle featured/published status
  - Set sort order

- **Site Settings:**
  - Update bio, location, established year
  - Manage contact info (email, Instagram)
  - Update skills and software lists
  - Configure PDF download links

## Data Schema

### projects.json
```json
{
  "id": "string (slugified title)",
  "title": "string",
  "category": "Fashion|Events|Branding|Misc",
  "client": "string",
  "industry": "string",
  "country": "string",
  "coverImage": "string URL",
  "caseImages": ["string URLs"],
  "brief": "string",
  "solution": "string",
  "result": "string",
  "featured": boolean,
  "published": boolean,
  "sortOrder": number,
  "status": "Live|Concept Only|Never Produced"
}
```

### site.json
```json
{
  "bio": "string",
  "photoUrl": "string URL",
  "location": "string",
  "established": "string",
  "projectCount": number,
  "contactEmail": "string",
  "instagram": "string",
  "resumePdf": "string URL",
  "portfolioPdf": "string URL",
  "software": ["strings"],
  "skills": ["strings"],
  "navLinks": [{"label": "string", "href": "string"}]
}
```

## Customization

### Colors (CSS Variables)
Edit `/src/styles/global.css`:
```css
:root {
  --bg: #F2F2F0;
  --text: #0D0D0D;
  --border: #0D0D0D;
  /* ... */
}
```

### Dark Mode
Click `[DARK]` in navigation to toggle. Preference saved in localStorage.

### Images
Place images in `/public/images/` and reference with relative paths like `/images/project.jpg`.

## Security Notes

1. **Change ADMIN_TOKEN** from default before deploying
2. **Protect GitHub token** - use minimal scopes needed
3. **Admin route** is protected by token validation
4. **Netlify Functions** validate auth on each request

## Cost Breakdown

- **Astro:** Free (open source)
- **Netlify Hosting:** Free tier (100GB bandwidth/month)
- **Netlify Functions:** Free tier (125k requests/month)
- **GitHub Storage:** Free (within repo limits)
- **Total:** $0/month

## Troubleshooting

### Admin save not working
- Check Netlify function logs in Netlify dashboard
- Verify GITHUB_TOKEN has correct permissions
- Ensure environment variables are set correctly

### Build fails
- Check Node version (requires Node 18+)
- Run `npm install` to ensure dependencies
- Check for JSON syntax errors in data files

### Images not loading
- Verify images are in `/public/images/`
- Check file paths are correct (case-sensitive)
- Ensure images are committed to git

## License

MIT License - Feel free to use this template for your own portfolio!
