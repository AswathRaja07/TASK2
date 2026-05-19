# Video Competitor Intelligence & Report Generator

Production-ready Next.js application that turns public YouTube channel and video metadata into a strategic competitor report with charts, insight cards, and a downloadable PowerPoint deck.

## Features

- Real YouTube channel discovery from company names
- Public metadata analysis with no mock outputs
- Strategic comparison across up to four competitors
- Executive summary, ranking, gaps, and recommendations
- Recharts-based analytics dashboard
- Animated loading state with progress messaging
- Dark and light mode
- Copy-insights action
- Client-ready PowerPoint export with 10 slides
- Responsive SaaS-style UI

## Tech Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- shadcn-style UI primitives
- Recharts
- Framer Motion
- next-themes
- pptxgenjs
- YouTube Data API v3

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Create your environment file.

```bash
copy .env.example .env.local
```

3. Add your YouTube Data API key to `.env.local`.

4. Run the app.

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## API Setup

The app uses the YouTube Data API v3. Create a key in Google Cloud, enable the YouTube Data API, and store the key in `YOUTUBE_API_KEY`.

The implementation uses:

- `search.list` to discover likely official channels
- `channels.list` to fetch channel statistics and the uploads playlist
- `playlistItems.list` to fetch recent uploads
- `videos.list` to fetch per-video statistics and durations

## Deployment

Deploy on Vercel after setting the environment variable:

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Add `YOUTUBE_API_KEY` in the project environment settings.
4. Deploy.

The app is configured for server-side YouTube fetching and PowerPoint generation in Node runtime routes.

## Architecture

- `src/app` contains the App Router pages and API routes.
- `src/lib/youtube.ts` handles YouTube API access and channel matching.
- `src/lib/analysis.ts` performs metric aggregation, scoring, and strategic insight generation.
- `src/lib/pptx.ts` builds the client-ready PowerPoint deck.
- `src/components` contains the dashboard UI, charts, theme toggle, and shadcn-style primitives.
- `src/types/report.ts` defines the shared report data model.

## Screenshots

- Homepage: add screenshot after first launch.
- Results dashboard: add screenshot after generating a report.
- PowerPoint export: add screenshot after downloading the deck.

## Notes

- If a channel hides likes, comments, or subscriber counts, the app preserves the report and degrades gracefully.
- Channel matching is confidence-based, so review the resolved channel names before external use.
