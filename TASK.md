=== TASK ===
Audit first: D:\projects\my-portfolio\, D:\projects\study-guides\,
HANDOFF.md, OVERNIGHT_LOG.md. Do not redo finished work.
Keep all existing project cards.

Deliverables, in order:
1. DeepGuard card and modal. Use only deepguard-real.png and
   deepguard-ai.png. Pipeline: Upload -> Analyze -> Explain -> Decide.
   Do not search for DeepGuard code.
2. PC/CV projects. Search only D:\projects\. Use clearly labeled mockups
   for missing ones. No fake metrics or private info.
3. Python data analysis in D:\projects\data-analysis-demo\.
   Dark charts to my-portfolio\public\images\data-analysis\. Add to site.
4. Saudi Power BI demo in D:\projects\saudi-powerbi-demo\: CSV (labeled
   sample data), DAX_MEASURES.md, DATA_MODEL.md. Previews to
   my-portfolio\public\images\saudi-bi\. Add interactive preview to site.
5. Category filters, responsive dark layout, no broken images,
   `npm run build` exits 0.
6. A .txt study guide per showcased project in D:\projects\study-guides\
   (never inside my-portfolio).
7. Privacy and GitHub: .gitignore covers node_modules/, .env, dist/,
   cv-public.txt and raw CV files. Check files, images and git history
   for phone, address or ID numbers. Stop if found. Commit, then push to
   a PRIVATE repo named my-portfolio. Confirm it is private.
8. Vercel: run `vercel whoami`. If authenticated, deploy a preview only:
   `vercel deploy --yes --non-interactive`. Otherwise log the error.
9. OVERNIGHT_LOG.md: done, skipped, file paths, build status, GitHub URL,
   preview URL.