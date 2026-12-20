TONED: deploy free on Cloudflare Pages (site + AI function in one project)

1. Make a free GitHub account, create a new repo "toned", upload everything in this folder
   (index.html and functions/api/estimate.js, keep the folder structure).
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick the repo.
   Build command: none. Output directory: / (leave blank). Deploy.
3. Project > Settings > Variables and Secrets > add SECRET named ANTHROPIC_API_KEY
   (get a key at console.anthropic.com, set a monthly spend limit there). Redeploy.
4. Optional daily limit: create a KV namespace, bind it as RL (Settings > Bindings),
   and set variable DAILY_LIMIT (default 30 lookups per person per day).
5. Your site: https://toned.pages.dev (rename the project to change it).
   Later you can attach a custom domain such as toned.io under Custom domains.
