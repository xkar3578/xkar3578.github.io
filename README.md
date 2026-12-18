# Syed Usman Shah’s portfolio

[Live portfolio](https://xkar3578.github.io/) · [Download CV (PDF)](https://xkar3578.github.io/Syed-Usman-Shah-CV.pdf) · [GitHub profile](https://github.com/xkar3578) · [LinkedIn](https://www.linkedin.com/in/syed-usman-shah-4826a3286/)

I’m a senior full-stack developer in Faisalabad, Pakistan. This site brings together 11 projects I’ve worked on across web, mobile and desktop. Each case study describes the parts I contributed, from resolving conflicting edits to managing speech playback on Linux and Windows.

<a href="https://xkar3578.github.io/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/night.jpg">
    <img width="100%" src="docs/day.jpg" alt="Portfolio home page with project navigation, CV download and a pixel-art mountain landscape">
  </picture>
</a>

[Day screenshot](docs/day.jpg) · [Night screenshot](docs/night.jpg)

## Project guide

The links open individual case studies. This repository contains the portfolio source and illustrations. Client code stays private.

| Project | My contribution | Technologies |
| --- | --- | --- |
| [HyperSpin](https://xkar3578.github.io/#hyperspin) | Kept gallery covers in sync with published themes and improved game launching | Angular, Electron, ASP.NET Core |
| [Fluuz](https://xkar3578.github.io/#fluuz) | Connected account reviews to the API and grouped transaction totals by currency | Next.js, React Native, ASP.NET Core, SQL Server |
| [Mercado Express](https://xkar3578.github.io/#mercado-express) | Built related-product suggestions from the API to the mobile screen | React Native, React, ASP.NET Core, PostgreSQL |
| [HyperTheme Designer](https://xkar3578.github.io/#hypertheme) | Worked on draft recovery, upload retries and animation timing | Angular, TypeScript, PixiJS |
| [HyperList](https://xkar3578.github.io/#hyperlist) | Protected newer revisions from conflicting saves and tested the editor | Angular, ASP.NET Core, SQL Server, Redis, Playwright |
| [POCO Dashboard](https://xkar3578.github.io/#poco) | Added building filters and improved cost reports, charts and exports | React, Vite, ApexCharts, ASP.NET Core |
| [Buggernaut](https://xkar3578.github.io/#buggernaut) | Fixed video attachments in bug reports and restored notifications | Next.js, TypeScript, ASP.NET Core |
| [HyperSpeech](https://xkar3578.github.io/#hyperspeech) | Built a plugin that announces game titles and stops speaking when the selection changes | C#, .NET, text-to-speech |

I also built test ordering and report screens for [CheckPup](https://xkar3578.github.io/#checkpup), collection and ownership dashboards for [Pengwyn BINC](https://xkar3578.github.io/#pengwyn), and staking and rewards interfaces for [Yeti Strong Club](https://xkar3578.github.io/#yeti-strong-club).

## How the site works

The portfolio runs on **HTML, CSS and JavaScript** with no build step. Open [index.html](index.html) locally or run the following command from the repository root and visit [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

- [index.html](index.html) holds the project cards, case study templates and [developer toolkit](https://xkar3578.github.io/#toolkit), including how I use OpenAI Codex and Claude Code.
- [style.css](style.css) defines the responsive layouts, day and night palettes, keyboard focus and reduced motion preferences.
- [portfolio.js](portfolio.js) handles gallery navigation, theme storage and the project dialog. The URL fragment matches a card’s `data-slug`, so shared links open the right project without a server route.

## Browser tests

The [Playwright tests](tests/portfolio.spec.js) check all 11 case study links, keyboard focus, theme persistence and the contents of both CV downloads at mobile and desktop widths. To run them with Node.js 20 or newer, start in the repository root.

```sh
cd tests
npm ci
npx playwright install chromium
npm test
```

The tests open the local HTML by default. Set `PORTFOLIO_URL` to `https://xkar3578.github.io/` to check the deployed site.

## Publishing

GitHub Pages publishes the root of `main`. Keep existing project slugs stable because the CV and profile link to them. To replace the CV, keep [Syed-Usman-Shah-CV.pdf](Syed-Usman-Shah-CV.pdf) at the root and update the version query on both download links.

The [fonts](assets/fonts) include DM Sans and Space Grotesk. The [icons](assets/icons) include work from Devicon and Lobe Icons. Their license notices are bundled with the assets. The project covers are original illustrations.
