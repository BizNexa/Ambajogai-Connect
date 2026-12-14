# Ambajogai-Connect

A community application for Ambajogai, with local news, offers, events, jobs, properties, and buy/sell listings.

## Applications

| Directory | Application |
| --- | --- |
| `Ambajogai_Connect_Backend-create-edit-page/` | Laravel 12 API and browser administration panel |
| `Ambajogai_Connect_Frontend-ambajogai-project-change-password-screen/` | Expo 53 / React Native mobile application |

See [PROJECT.md](PROJECT.md) for the technology stack, folder structure, API routes, database overview, setup instructions, build commands, and known integration gaps.

The backend and frontend have separate dependency installation and startup steps. Run their commands from the appropriate application directory.

## Deployment status

This repository contains application source. No production deployment workflow is configured in this snapshot. The Laravel API needs a PHP/MySQL host; mobile builds use the frontend's Expo/EAS configuration. An optional web export requires validation before hosting.
