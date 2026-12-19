# MedFlow product page

Standalone React, TypeScript and Vite site. Run with Node 24 and npm.

- Install with `npm ci`.
- Start with `npm run dev`.
- Build with `npm run build`. Preview the resulting site with `npm run preview`.
- For manual Netlify deployment, upload the generated `dist` folder. For a GitHub-connected site, the root `netlify.toml` specifies the build command and output folder.

## Editing content

Home and the roadmap live in `src/main.tsx`. The fictional questions and replies are in `src/Call.tsx`. The recorded walkthrough at `/demonstration/` uses `src/demonstration.tsx`. The separate `/architecture/` page uses `src/architecture.tsx` and `src/FlowDiagram.tsx`. Navigation is shared through `src/Layout.tsx`. Keep all three HTML entry points in the build so direct section links work without a server rewrite.

All page data is public, including hidden sections and everything in `public/`. The site never connects to the desktop app, captures audio or sends edits to a server. Copy summary writes to the clipboard on request.

## Updating the demonstration

Use a reviewed copy of the recording. Keep the original outside the project and the deployment folder. The current public version excludes meeting details, terminal paths and file dialogs. The interview is simulated. The live overlay is enlarged for readability.

- Export `public/product-demonstration.mp4` as H.264 video with AAC audio and fast start. Keep the audio timing aligned with the captions.
- Save a reviewed 16:9 frame as `public/demonstration-cover.jpg`. Update both the displayed runtime and play button label if the duration changes.
- Set chapter start times in seconds in `src/demonstration.tsx`. Keep them in ascending order starting at zero.
- Use `public/product-demonstration.en.vtt` for the native English captions and searchable transcript. Use simple WebVTT blocks separated by a blank line, with an HH:MM:SS.mmm timing line followed by plain text. Omit cue identifiers and styling.
- In the production preview, test playback from a chapter before pressing play, caption timing, transcript search, fullscreen, and the return link to `/#demo`. Upload only the newly built `dist` directory for manual Netlify deployment.

## Performance data

The chart uses the Dec 18, 2026 backend run `reports/product-api-20261218-222526.json`. One local session was prepared with the three public synthetic PDFs. Twenty distinct sequential candidate questions were timed from HTTP POST through receipt of the entire response, excluding setup. The p95 is the 19th sorted result. The graph retains the 435 ms speech-to-API p95 from `reports/recruiter-speech-to-display-latency.md`. Adding that baseline to the new 1,139 ms API p95 gives a 1,574 ms display estimate. The sum of component percentiles is not a measured end-to-end percentile. Verify any updated figures against the corresponding benchmark before publishing. Keep raw reports outside this site.

The MedFlow logo and Outfit fonts come from the desktop frontend. The font license is in `public/Fonts/OFL.txt`.

