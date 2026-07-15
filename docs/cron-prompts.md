# Cron Job Prompts for Clawdbot

These are the exact agent prompts used in the Clawdbot cron config.
When moving to Oogie, copy these into Oogie's cron config.

---

## 1. EDM Opportunity Radar (daily, 8:00 AM ET)

**Cron:** `0 8 * * *`
**Channel:** #contest-machine (1505115932454944838)

```
EDM OPPORTUNITY RADAR DAILY — Run the EDM contest/source opportunity scanner and post the digest.

1. cd ~/.clawdbot/workspace/edm-opportunity-radar
2. Run: npm run discover
3. Run: npm run digest
4. Post the digest output to Discord channel 1505115932454944838 (#contest-machine).

Notes: This is a daily automation/reminder for EDM remix contests, open decks, DJ slots,
artist submissions, festival applications, and label/demo opportunities. The digest filters
expired deadlines and ranks by career value, urgency, credibility, and scam risk.
```

---

## 2. DAS Trend Machine (daily, 9:00 AM ET)

**Cron:** `0 9 * * *`
**Channel:** #content-machine (1505115064905109614)

Pure agent prompt — no standalone source code. Runs web searches for trending
TikTok/Reels/YouTube formats and scores them for DAS content opportunities.

---

## 3. DAS Daily Remix Scout (daily, 9:30 AM ET)

**Cron:** `30 9 * * *`
**Channel:** #remix-machine (1510842786058997900)

Pure agent prompt. Uses Kworb, Deezer, iTunes, MusicBrainz, TheAudioDB, and SearXNG
to find songs worth remixing for DAS. The prompt IS the code — no repo needed.

---

## 4. Daily Opportunity Gameplan (weekdays, 8:30 AM ET)

**Cron:** `30 8 * * 1-5`
**Channel:** #mixed-machine (1510843587628367877)

Synthesizes the three feeds above into a 3-card quest format (Main Quest + 2 Side Quests)
for DAS each weekday morning.

---

## Transitioning to Oogie

1. Clone this repo to Oogie's workspace (`~/.clawdbot/workspace/edm-opportunity-radar`)
2. Add the cron jobs above to Oogie's Clawdbot config (adjust paths as needed)
3. Disable the corresponding crons on Jake's Mac mini to avoid duplicates
4. Verify Oogie can post to the Discord channels (needs Discord bot token)
5. Trend Machine, Remix Scout, and Gameplan don't need the repo — they're self-contained prompts
