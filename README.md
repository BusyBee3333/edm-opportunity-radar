# EDM Opportunity Radar

Daily scanner for EDM remix contests, DJ competitions, label submissions, festival applications, and support slot opportunities.

## What It Does

Every day at 8 AM ET, a Clawdbot cron job:
1. Runs `npm run discover` → generates a structured search plan (known hubs + 20+ targeted search queries)
2. The agent executes those searches via `web_search`
3. Runs `npm run digest` → formats results into a ranked Markdown digest
4. Posts the digest to Discord (#contest-machine)

## Quick Start

```bash
npm install   # no deps required, but harmless
npm run discover   # generates data/raw-opportunities.json
npm run digest     # generates data/digest-YYYY-MM-DD.md
npm run run        # discover + digest in one command
```

## Project Structure

```
edm-opportunity-radar/
├── package.json
├── README.md
├── config/
│   └── sources.json          # Add/remove search queries and hubs here
├── src/
│   ├── discover.js           # Generates the search plan
│   └── digest.js             # Formats raw data into Markdown digest
├── data/
│   ├── raw-opportunities.json  # Output of discover step
│   └── digest-YYYY-MM-DD.md    # Output of digest step
└── examples/
    └── digest-example.md     # Sample digest output
```

## Setup for Oogie (or any Clawdbot node)

### 1. Clone the repo
```bash
cd ~/.clawdbot/workspace
git clone https://github.com/BusyBee3333/edm-opportunity-radar.git
```

### 2. Create a Clawdbot cron job
In the Clawdbot config on Oogie, add a cron job:

```json
{
  "name": "edm-opportunity-radar-daily",
  "schedule": "0 8 * * *",
  "tz": "America/New_York",
  "sessionTarget": "isolated",
  "payload": {
    "kind": "agentTurn",
    "message": "EDM OPPORTUNITY RADAR DAILY — Run the EDM contest scanner and post the digest.\n\n1. cd ~/.clawdbot/workspace/edm-opportunity-radar\n2. Run: npm run discover\n3. Run: npm run digest\n4. Read the digest file and execute the search queries using web_search\n5. Format the results into the final digest (urgent/high-value/moderate sections)\n6. Post to Discord channel 1505115932454944838 (#contest-machine)\n\nScoring: urgency by deadline proximity, credibility by label/platform, filter scams.\nDAS fit: melodic bass, bedroom pop, emotional vocal-forward lane.",
    "channel": "discord",
    "to": "channel:1505115932454944838"
  }
}
```

### 3. Disable the old cron on Jake's Mac mini
Once Oogie is running it, remove the `edm-opportunity-radar-daily` cron from the main machine to avoid duplicates.

## Customization

### Adding Search Queries
Edit `src/discover.js` → `SEARCH_QUERIES` array. Templates support `{YEAR}` and `{MONTH}` placeholders.

### Adding Known Hubs
Edit `src/discover.js` → `KNOWN_HUBS` array.

### Credibility Scoring
Edit `src/discover.js` → `CREDIBLE_SIGNALS` and `SCAM_SIGNALS` arrays.

## Related Systems

This repo is just the contest/opportunity scanner. Two sibling systems (currently cron-prompt-based, no standalone code) exist:

- **DAS Trend Machine** — Scrapes trending TikTok/Reels/YouTube formats for DAS content opportunities
- **DAS Daily Remix Scout** — Finds songs worth remixing for DAS using Spotify/YouTube/Deezer charts

Those are pure agent prompts in the cron config. If you want to extract them into repos too, they'd follow the same pattern.

## License

MIT
