# AGENTS.md

Constraints for AI coding agents working in this repo.

- Stack: Expo (React Native) + TypeScript. Do not switch frameworks.
- Keep it small: only what README.md and SPEC.md describe. Do not add features that are out of scope (no login, no backend, no LLM).
- The night window is chosen by the user in Settings. Never hard-code night hours in logic or defaults.
- The preselected meditations come only from `data/meditations.json`, as links to free public content. Users may add their own audio files and YouTube links, but those stay on their device: never upload them to a server, and never commit audio or video files to the repo.
- Never put secrets (API keys, tokens, passwords) in the repo. Commit `.env.example` instead of `.env` if a setting is ever needed.
- One issue per branch and PR. Work on a branch and merge to `main` through a pull request. Use descriptive commit messages.
- Explain any command before running it.
- Add or update tests for `isNight` whenever the window logic changes.
