# EchoParrot YouTube Extractor

A Chrome extension that extracts the transcript and metadata of a YouTube video and summarises it, either offline or with an AI model of your choice.

## Features

- **Metadata:** title, channel, views, duration, upload date and URL
- **Transcript:** full timestamped text of videos that have captions
- **Quick summary:** a local extractive summariser that needs no API key and makes no network request
- **AI summary:** optional, using your own Anthropic or OpenAI API key
- **Interface:** English, French, Spanish, German and Arabic

## How the quick summary works

The summariser counts the meaningful terms in the whole transcript, scores each caption line by the average importance of its words, then keeps the best lines in chronological order. Its stop-word list is English, so it works best on English videos.

## Getting started

```bash
git clone https://github.com/azizjenzri/ep_plugin-ytb.git
cd ep_plugin-ytb
npm install
npm run build
```

Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select the `dist` folder. Then open a YouTube video and click the extension icon.

## Development

| Command | Purpose |
|---|---|
| `npm run build` | Type-check and build the extension |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint the code |

## Built with

React 19, TypeScript, Vite, Tailwind CSS, Vitest and Manifest V3.

## Privacy

API keys are kept in the browser's local extension storage. When you request an AI summary, the video's title, channel, duration and the first 8,000 characters of its transcript are sent to the provider you selected. The quick summary sends nothing.

## Related

[EchoParrot-extension](https://github.com/azizjenzri/EchoParrot-extension) includes YouTube extraction alongside a dialer and a website scraper.
