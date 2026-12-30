<a id="top"></a>

<div align="center">

![YouTube Podcast Telegram Bot — long conversations, interesting questions, detailed answers](docs/assets/banner.svg)

# 🎙️ YouTube Podcast Telegram Bot

### Turn the conversation into something you can come back to.

Send a YouTube link. Get the interesting questions, detailed answers, and a clear overview — inside Telegram.

[![Node.js](https://img.shields.io/badge/Node.js-22.1%2B-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Telegram](https://img.shields.io/badge/Telegram-Bot-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://core.telegram.org/bots)
[![Dependencies](https://img.shields.io/badge/npm_dependencies-zero-56e0cf?style=flat-square)](#requirements)
[![GitHub stars](https://img.shields.io/github/stars/pushyendra/youtube-podcast-telegram-bot?style=flat-square&color=f2c76b)](https://github.com/pushyendra/youtube-podcast-telegram-bot/stargazers)

[Quick start](#quick-start-on-windows) · [Preview](#a-peek-at-the-response) · [Providers](#ai-providers) · [Configuration](#configuration) · [Troubleshooting](#troubleshooting)

</div>

---

## More than a short summary

The best part of a podcast is often buried halfway through a long answer: a useful example, a surprising tradeoff, or the follow-up question that makes everything click. This bot is built to bring those details back into view.

It reads the episode’s captions with a **topic specialist’s perspective**, identifies substantive interview questions, and keeps the explanations that make the answers useful.

| 🧠 Questions with substance | 📖 Answers with context | 💬 A familiar place to read |
| --- | --- | --- |
| Mechanisms, misconceptions, evidence and practical lessons. | Examples, reasoning, qualifications and meaningful follow-ups from the episode. | A title, overview and detailed Q&A delivered to your Telegram chat. |

**No fixed question-count cap.** Questions stay in episode order. The bot aims to capture every interesting answered question it identifies, rather than stopping at a top-ten list. Caption quality and model behavior still affect completeness.

## A peek at the response

> **Illustrative example — invented to show the format, not output from a real episode.**
>
> **Building a study habit that survives busy weeks**
>
> **Summary**
>
> A conversation about making practice manageable, using feedback, and adjusting a routine when time is limited.
>
> **1. Q: Why start with a small daily session?**
>
> **A:** The guest describes a shorter session as easier to fit into an unpredictable day. In their example, they set aside ten minutes after breakfast instead of waiting for an uninterrupted evening. The goal is to establish a repeatable routine first, then expand it when the schedule allows.
>
> They also distinguish showing up from making progress: a small session still needs a specific task and feedback. Simply keeping a streak is not enough.
>
> **2. Q: What should change when the routine stops working?**
>
> **A:** The guest suggests identifying the obstacle before changing the whole plan. If timing is the problem, move the session; if the task is unclear, define a smaller next step. They describe reviewing the routine weekly and preserving what is already working.
>
> *The real response continues for as many interesting answered questions as the episode supports.*

## Small setup. Useful details.

- **🔐 Your chat, your bot:** access is restricted to your configured Telegram user.
- **🔌 Your AI provider:** OpenAI, Anthropic, Gemini, Groq, OpenRouter or a compatible endpoint.
- **📝 Captions to Q&A:** uses available YouTube captions, including automatic captions.
- **🧩 Answers across sections:** merges recognized continuations so later details can stay with the original question.
- **📬 Long replies welcome:** splits detailed output across Telegram messages automatically.
- **🛠️ Simple to run:** one Node.js script, a local `.env`, and no npm packages to install.
- **🔁 Recovery built in:** bounded rate-limit retries and validation of model responses.

<a id="requirements"></a>

## 🧰 Requirements

- Node.js **22.1 or newer** (`URL.parse` is required).
- [yt-dlp](https://github.com/yt-dlp/yt-dlp#installation), available on PATH or configured with `YTDLP_PATH`.
- A Telegram bot token from [@BotFather](https://t.me/BotFather).
- An API key and model ID from your chosen AI provider.
- Network access to Telegram, YouTube and your AI provider.

```powershell
node --version
yt-dlp --version
```

No `npm install` step is needed. Downloaded tools such as `yt-dlp.exe` are not distributed with this source repository.

<a id="quick-start-on-windows"></a>

## 🚀 Quick start on Windows

Clone the repository and enter the folder:

```powershell
git clone https://github.com/pushyendra/youtube-podcast-telegram-bot.git
cd youtube-podcast-telegram-bot
```

### 1. Configure the bot

Open PowerShell in the project folder. If `.env` does not already exist, create it from the template:

```powershell
Copy-Item .env.example .env
```

Edit `.env` locally. Fill in your token and API key. The template selects this Apinex endpoint and model:

```dotenv
TELEGRAM_BOT_TOKEN=your-botfather-token
TELEGRAM_USER_ID=
AI_API_KEY=your-provider-api-key
AI_PROVIDER=compatible
AI_BASE_URL=https://api.apinex.bond/v1
AI_MODEL=free/deepseek-v4.1-flash-1214
CAPTION_LANGUAGE=en
```

Model availability and quotas are controlled by the provider. Use a model ID supported by your account. Keep your actual `.env` private; only the blank `.env.example` belongs in Git.

If yt-dlp is not on PATH, set its full path, for example:

```dotenv
YTDLP_PATH=D:/youtube-podcast-telegram-bot/yt-dlp.exe
```

Use your actual installation path. Paths containing spaces can be quoted.

### 2. Find your Telegram user ID

Open your bot in Telegram and send `/start`. With the normal bot process stopped, run:

```powershell
node podcast-bot.mjs --find-chat
```

This prints user IDs from recent private messages received by the bot. With a fresh bot, do this before sharing its username. Set your own ID in `.env`:

```dotenv
TELEGRAM_USER_ID=123456789
```

This is **your user ID**, not the bot’s ID. If several IDs appear, do not choose one arbitrarily.

### 3. Start the bot

```powershell
node podcast-bot.mjs
```

Send a public YouTube podcast link in your private chat with the bot. The bot reads captions and replies with a title, summary, and interesting questions with detailed answers. Keep the process running; stop it with Ctrl+C.

Restart after editing `.env` or updating the code. Run only one polling process for a given bot token.

<a id="configuration"></a>

## ⚙️ Configuration

The bot loads `.env` from the script’s directory, even if you launch it from another working directory. Existing process environment variables take precedence. Old PowerShell settings can override changes in `.env`; remove those settings or open a terminal that does not inherit them. Values containing `#` should be quoted.

| Variable | Purpose | Default / requirement |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | BotFather API token | Required |
| `TELEGRAM_USER_ID` | Telegram user allowed to use the bot | Required for normal operation |
| `AI_PROVIDER` | Provider identifier | `openai` if unset; template uses `compatible` |
| `AI_API_KEY` | Selected provider’s API key | Required; OpenAI also accepts `OPENAI_API_KEY` |
| `AI_MODEL` | Provider-specific model ID | Required except for OpenAI |
| `AI_BASE_URL` | OpenAI-compatible API base URL | Required for `compatible` |
| `CAPTION_LANGUAGE` | Caption language, such as `en` or `hi` | `en` |
| `YTDLP_PATH` | Path to the yt-dlp executable | `yt-dlp` on PATH |
| `OPENAI_API_KEY` | Legacy OpenAI key setting | Used only when `AI_API_KEY` is unset |
| `OPENAI_MODEL` | Legacy OpenAI model setting | Used when `AI_MODEL` is unset for OpenAI |

Replies are in English regardless of caption language.

<a id="ai-providers"></a>

## 🔌 AI providers

Use a key and model ID from the same provider. To switch, edit `.env` and restart.

| `AI_PROVIDER` | Integration | Model configuration |
| --- | --- | --- |
| `openai` | OpenAI Responses API with a JSON schema | Defaults to `gpt-4.1-mini` |
| `anthropic` | Anthropic Messages API | Set `AI_MODEL` |
| `gemini` | Google’s OpenAI-compatible Chat Completions endpoint | Set `AI_MODEL` |
| `groq` | Groq Chat Completions endpoint | Set `AI_MODEL` |
| `openrouter` | OpenRouter Chat Completions endpoint | Set `AI_MODEL` |
| `compatible` | Custom Chat Completions endpoint | Set `AI_MODEL` and `AI_BASE_URL` |

Custom base URLs must use HTTPS, except local loopback HTTP endpoints. A URL such as `https://api.apinex.bond/v1` is accepted; a trailing `/chat/completions` is normalized automatically. Providers using a different protocol need a separate integration.

<a id="how-the-bot-works"></a>

## 🗺️ How the bot works

```mermaid
flowchart LR
    A[YouTube link] --> B[Episode captions]
    B --> C[Specialist Q&A extraction]
    C --> D[Detailed answers + overview]
    D --> E[Telegram messages]
```

1. Poll Telegram for private messages from the configured user.
2. Extract a supported YouTube video URL from the message or caption.
3. Ask yt-dlp for JSON captions in the configured language.
4. Number caption lines and process sections of roughly 6,500 characters with carry-in context.
5. Ask the AI to identify every substantive, interesting interview question and write detailed source-grounded answers. Merge recognized answer continuations across sections.
6. Generate a short title and overview separately, preserving all extracted answered questions.
7. Format Q&A in episode order and split replies at about 4,000 characters per message.

Temporary caption files are removed after reading. The bot sends caption text to the selected AI provider and sends generated notes to Telegram. It does not persist transcripts or summaries locally. Provider-side retention depends on that provider’s settings and policies.

<a id="troubleshooting"></a>

## 🩺 Troubleshooting

| Symptom | What to check |
| --- | --- |
| Missing token, key or user ID | Fill in `.env` next to the script and restart. Check for conflicting environment variables. |
| `Install yt-dlp...` | Install yt-dlp on PATH or set `YTDLP_PATH` to the executable. |
| Captions could not be fetched | Confirm the episode is public, captions are available, the language is correct, and yt-dlp is current. |
| No readable captions | Try the language actually available on the episode. Audio-only transcription is not implemented. |
| HTTP 401 or 403 | Check the provider key, endpoint and access permissions. |
| HTTP 429 | Check request/token rate limits, remaining quota and account credits. Other apps may share the same account limits. |
| JSON or incomplete-output error | Retry or use a model that reliably produces JSON. Output limits and model behavior can still prevent completion. |
| Bot does not reply | Confirm the process is running, chat is private and `TELEGRAM_USER_ID` matches the sender. |
| Telegram conflict or active webhook | Stop duplicate polling processes. This script expects a bot without an active webhook. |

<details>
<summary><strong>What happens when the provider rate-limits a request?</strong></summary>


AI requests retry HTTP 429 up to three times. The bot honors a valid `Retry-After` value when the wait is at most 60 seconds; otherwise it reports the longer delay. Without that header, waits are 5, 10 and 20 seconds. Recognized exhausted-quota or credit errors stop immediately. Retries cannot restore credits or increase account limits. Telegram calls do not use this AI retry policy.

</details>

<details>
<summary><strong>What happens when a model returns invalid JSON?</strong></summary>


Complete JSON objects wrapped in Markdown or introductory text are accepted and required fields are validated. Chat Completions integrations retry malformed, empty, incomplete or output-limited notes once from the original source. Missing completions and refusals produce separate errors. Apinex requests use temperature `0`. These format retries are not implemented for the separate OpenAI Responses or Anthropic paths.

</details>

Long episodes require multiple requests and can consume significant provider allowance. A failed episode currently has no checkpoint/resume support; resending its link starts processing again.

<a id="limitations-and-operation"></a>

## 📌 Limitations and operation

- Designed for one user and sequential processing, not a multi-user hosted service.
- Uses captions only; automatic captions and inferred speakers can be inaccurate.
- No intentional question-count cap, but AI output/context limits and extraction errors still apply.
- Questions without an extracted answer are omitted. Similar questions may remain if the model phrases them differently.
- Context across sections is limited, so long or ambiguous answer continuations may be missed.
- No persistent queue, cache or stored Telegram update offset. A crash or send failure can cause repeat processing or delivery.
- Some provider paths cap output at 4,500 tokens per request. A detailed section may exceed model limits.
- Run one instance on an always-on machine for continuous availability. GitHub stores the source; pushing it does not host the bot.

<a id="development-and-tests"></a>

## 🧪 Development and tests

```powershell
node --check podcast-bot.mjs
node --test podcast-bot.test.mjs
```

Tests use simulated AI responses; they do not spend API credits or send Telegram messages. They cover rate limits, JSON parsing, bounded retries, more than ten extracted questions, multi-section answer details and empty Q&A. They do not verify live provider availability or extraction quality.

| File | Role |
| --- | --- |
| `podcast-bot.mjs` | Telegram polling, captions, AI integrations and formatting |
| `podcast-bot.test.mjs` | Local automated tests |
| `.env.example` | Blank configuration template |
| `.gitignore` | Excludes private credentials, downloaded binaries and local artifacts |
| `README.md` | Setup, usage, architecture and troubleshooting |
| `docs/assets/banner.svg` | Repository banner, stored locally with the project |

Before publishing changes, run the checks above and review staged files. Never commit `.env`, API keys, Telegram tokens or downloaded executables.

## 🤝 Make it better

Found a missed question, a confusing answer, or a provider that behaves differently? [Open an issue](https://github.com/pushyendra/youtube-podcast-telegram-bot/issues) with the steps to reproduce, your provider and model name, and the error message. Leave out API keys, bot tokens and private transcripts.

Pull requests for caption handling, answer continuity, provider compatibility and documentation are welcome. Keep changes focused and run the local tests before submitting.

---

<div align="center">

**Good conversations deserve useful notes.**

If this bot helps you get more from your podcasts, [give it a star ⭐](https://github.com/pushyendra/youtube-podcast-telegram-bot).

[Back to top ↑](#top)

</div>
