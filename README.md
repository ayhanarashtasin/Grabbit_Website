# Grabbit (`@GrabbitOfficialBot`)

**Grabbit** is a free, ad-free **Telegram media downloader bot** (`@GrabbitOfficialBot`) for saving publicly accessible videos, Reels, carousels, GIFs, and photos from **Instagram**, **X (Twitter)**, and **TikTok** directly inside Telegram.

- **Telegram bot:** [https://t.me/GrabbitOfficialBot](https://t.me/GrabbitOfficialBot)
- **Website:** [https://grabbit.world](https://grabbit.world)
- **Guides & comparison:** [https://grabbit.world/guides.html](https://grabbit.world/guides.html)
- **Privacy:** [https://grabbit.world/privacy.html](https://grabbit.world/privacy.html)
- **Terms:** [https://grabbit.world/terms.html](https://grabbit.world/terms.html)

> *Note: Grabbit (`@GrabbitOfficialBot` / `grabbit.world`) is an independent Telegram bot and is not affiliated with Android/desktop apps, Chrome extensions, or other unrelated products named "Grabbit".*

## Supported Platforms & Media

| Platform | Supported Public Media |
| --- | --- |
| **Instagram** | Reels, posts, carousels (multi-photo albums), stories |
| **X (Twitter)** | Videos, GIFs, images |
| **TikTok** | Videos without watermark, photo slides |

## How It Works

1. Tap **Share → Copy link** on any public Instagram, X, or TikTok post.
2. Open [@GrabbitOfficialBot](https://t.me/GrabbitOfficialBot) in Telegram and paste the link.
3. Receive the HD video or photo album directly in chat — ready to save or share.

Works on **iOS**, **Android**, **Desktop**, and **Telegram Web**.

## Grabbit vs. Web-Based Downloaders

| Feature | Grabbit (`@GrabbitOfficialBot`) | Typical Web Downloaders |
| --- | --- | --- |
| Price | Free, no subscription | Free (ad-supported) |
| Ads / pop-ups / redirects | None | Often heavy |
| Sign-up or third-party login | Not required | Usually not required |
| TikTok without watermark | Yes | Varies |
| Carousels & photo slides | Sent as Telegram album | Usually one-by-one |
| Works inside Telegram | Yes (phone, desktop, Web) | Browser only |
| Private / restricted posts | Not supported (public links only) | Not supported |

## Privacy & Limitations

- **Public links only:** Private, login-protected, deleted, or restricted posts cannot be downloaded.
- **No stored media:** Files are processed transiently and delivered back to your Telegram chat without being stored after delivery.
- **No credentials requested:** Grabbit never asks for passwords or platform logins.
- **Copyright:** Only download content you own or have rights/permission to save.
- **Upstream changes:** Social platforms update frequently, so individual links may occasionally fail. Type `/help` in the bot chat if you run into an issue.

## Repository Structure

This repository hosts the static landing page deployed to [grabbit.world](https://grabbit.world) via GitHub Pages (`.github/workflows/pages.yml`):

- `site/` — static HTML, CSS, JS, inline SVG assets, and self-hosted WOFF2 fonts (zero tracking cookies, zero ad scripts, zero third-party analytics).
