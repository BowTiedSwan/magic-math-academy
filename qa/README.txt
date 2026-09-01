QA harness (Node + Playwright, /Users/prometheus/node_modules).

The app is now a Vite build. Run QA against the preview server:

  npm run build
  npx vite preview --port 4173 &
  node qa/qa.mjs            # 75 checks: accounts flow, routes EN/BG, persistence, multi-user
  node qa/qa-interactive.mjs  # 18 checks: potion/boss/flight/cave/reset playthroughs
  node qa/probe3.mjs        # 55 checks: language purity + vocab SRS smoke

Override target with QA_APP=http://... env var.
node qa/lesson-smoke.mjs  # end-to-end L0 lesson flow: slides, all 8 exercises, hint ladder, stars
