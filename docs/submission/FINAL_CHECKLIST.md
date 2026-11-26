# Final checklist — submit before Dec 4, 2026, 2:00 pm PT (6:00 pm Bolivia). Target: Dec 4 by noon Bolivia.

## Eligibility and accounts
- [ ] Eligibility for Bolivia confirmed with the Hackathon Manager (keep the email)
- [ ] Kiro credits requested before Dec 1, 12:00 pm PT (4:00 pm Bolivia)
- [ ] Exposed Supabase keys rotated; new keys only in Vercel and `.env.local`

## Repository
- [ ] Public GitHub repo; MIT LICENSE detected in the About section
- [ ] `.kiro/` at repo root with specs, steering and hooks; `git check-ignore -v .kiro` prints nothing
- [ ] No secrets in history (gitleaks clean)
- [ ] No editor-specific source-of-truth rule files
- [ ] THIRD_PARTY_NOTICES.md (Lucide ISC, fonts OFL)
- [ ] README final with live URL, GIF, screenshots, data licenses
- [ ] docs/KIRO.md honest and traceable to DEVLOG
- [ ] docs/AUDIT.md shows GO

## Live app
- [ ] Production URL loads in a private window on phone and desktop
- [ ] /en/demo → result in < 20 s without login
- [ ] Share link and PDF work from another device
- [ ] Map shows cells from the RPC (≥ 5 per cell)
- [ ] Hazard updates when moving the pin; source shown
- [ ] Disclaimer, "no prediction" and "pending professional review" visible
- [ ] Daily health cron active; hosting will not pause before Jan 29, 2027
- [ ] e2e + axe green against production; camera tested on iOS Safari and Android Chrome

## Video
- [ ] < 3:00, public on YouTube, English narration or subtitles
- [ ] Shows the app running end to end on its intended device
- [ ] Includes the live Kiro hook run
- [ ] No copyrighted music, no third-party logos; any quote is real and consented

## Devpost form
- [ ] Category: Frankenstein
- [ ] Text description, live URL, repo URL, video URL
- [ ] Kiro usage write-up pasted/linked
- [ ] Bonus fields only if real: blog URL, social post URL (#KiroweenHackathon26 at the start), startup info if eligible
- [ ] Submitted; confirmation email/screen saved
