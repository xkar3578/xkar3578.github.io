# Syed Usman Shah

[Portfolio](https://syedusmanshah.netlify.app/) · [GitHub](https://github.com/xkar3578) · [LinkedIn](https://www.linkedin.com/in/syed-usman-shah-4826a3286/)

I’m a senior full-stack developer in Faisalabad, Pakistan, with 6+ years of experience. My portfolio covers 16 projects, including [seven websites I built independently](projects.html#websites).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/night.jpg">
  <img src="docs/day.jpg" width="100%" alt="Syed Usman Shah’s homepage with a reflective copper S over TypeScript code">
</picture>

## Project guide

| Project | My contribution | Technologies |
| --- | --- | --- |
| [HyperSpin](work/hyperspin.html) | Kept gallery covers in sync with published themes and improved game launching | Angular, Electron, ASP.NET Core |
| [HyperHQ](work/hyperhq.html) | Improved the Wheel Manager, game filtering and theme assignment for collections | Angular, TypeScript, Electron |
| [Fluuz](work/fluuz.html) | Connected account reviews to the API and grouped transaction totals by currency | Next.js, React Native, ASP.NET Core, SQL Server |
| [Mercado Express](work/mercado-express.html) | Built related-product suggestions from the API to the mobile screen | React Native, React, ASP.NET Core, PostgreSQL |
| [HyperTheme Designer](work/hypertheme.html) | Worked on draft recovery, upload retries and animation timing | Angular, TypeScript, PixiJS |
| [POCO Dashboard](work/poco.html) | Added building filters and improved cost reports, charts and exports | React, Vite, ApexCharts, ASP.NET Core |
| [Buggernaut](work/buggernaut.html) | Fixed video attachments in bug reports and restored notifications | Next.js, TypeScript, ASP.NET Core |
| [HyperSpeech](work/hyperspeech.html) | Built a plugin that announces game titles and stops speaking when the selection changes | C#, .NET, text-to-speech |
| [Shine In](work/shine-in.html) | Built responsive campaign layouts and filterable clothing collections | Shopify |
| [Spark Commerce](work/spark-commerce.html) | Created separate paths for courses, agency packages and inquiries | React, JavaScript |
| [BrightShelf Books](work/brightshelf-books.html) | Organized the catalog by subject and edition and added bulk ordering and tracking links | Shopify |
| [Same Day Trainers](work/same-day-trainers.html) | Built brand menus, department pages and product search | WordPress, WooCommerce, Divi |
| [Tested Peptides](work/tested-peptides.html) | Built a responsive product catalog with links to certificates of analysis | WordPress, WooCommerce, Elementor, WoodMart |
| [Next Day Needles](work/next-day-needles.html) | Developed retail and wholesale navigation and a mobile shopping toolbar | WordPress, WooCommerce, Elementor, WoodMart |
| [Sila Pharma](work/sila-pharma.html) | Built responsive catalog pages with bundles, account access and documentation | WordPress, WooCommerce, Elementor, WoodMart |

I also built test ordering and report screens for [CheckPup](work/checkpup.html).

## Screenshots and demos

The homepage features six [selected projects](index.html#work). Browse [all projects](projects.html) or [filter by website](projects.html#websites). The seven website galleries include desktop and mobile screenshots, plus four additional catalog and service views. Each website case study links to the live site.

Three short recordings show local builds with sample data. Watch [HyperHQ’s Wheel Manager](assets/demos/hyperhq.mp4), [the HyperSpin game wheel](assets/demos/hyperspin.mp4) and [HyperTheme Designer’s animation preview](assets/demos/hypertheme.mp4).

The application galleries contain another 22 screenshots. HyperHQ opens on the Systems screen with Sega Genesis selected and the ROM covers visible. Collection rules and the Wheel Manager use example data. HyperSpin opens on the Atari 7800 system wheel, followed by the local game wheel renderer with sample titles and two search views. HyperTheme Designer shows editing, playback and the animation timeline. HyperSpeech shows the plugin configuration in the local HyperHQ settings component. Two public [CheckPup](https://checkpup.com/) pages show the product and ordering process.

## Local preview

Run `node _src/preview.cjs` from this folder with Node.js 20 or newer. Open [the local preview](http://127.0.0.1:43117/). The server binds to the loopback interface. Set `PORT` to change the port.

The project brief form posts to `/api/inquiries` on this computer. The preview saves test messages in `%LOCALAPPDATA%/PortfolioPreview/inbox/inquiries.jsonl` on Windows, or under the home directory if `LOCALAPPDATA` is unset. Set `INQUIRY_DIR` to use a different private folder outside the site. The preview sends no email. Opening [index.html](index.html) directly works for browsing with form submission disabled.

## Contact on a static host

The [contact page](https://syedusmanshah.netlify.app/contact.html) submits through [FormSubmit](https://formsubmit.co/documentation) over HTTPS. Visitors stay on the page. The subject includes the selected service and the reply address belongs to the visitor. The form clears only after the service confirms acceptance. FormSubmit retains submissions for 30 days. No Gmail credentials are required.

If the destination address or site origin changes, submit a test inquiry and activate the new pairing through the recipient’s inbox. Keep activation links out of source control. The automated tests intercept delivery requests.

To use a separate backend, set `INQUIRY_ENDPOINT` to an HTTPS URL ending in `/api/inquiries` before rebuilding. The endpoint should accept JSON fields `name`, `email`, `type` and `message`, and return `{"ok":true}` after saving a message. Allow requests from the exact portfolio origin.

## Services and process

The homepage highlights Angular, React, Shopify and WordPress with links into [Services](services.html). All six services include examples and links to preselected project briefs. The technology counts come from the project data. A single project can use more than one technology.

The [Process page](process.html) describes what happens at each milestone.

## Editing

- Edit [_src/websites.json](_src/websites.json) for the seven websites, their links, screenshots and CV summaries.
- Edit [_src/projects.json](_src/projects.json) for application copy and [_src/content.cjs](_src/content.cjs) for metadata, services and FAQs. [_src/work.cjs](_src/work.cjs) holds application case studies and video descriptions.
- To use a portrait in the introduction and About page, add `assets/usman.jpg` and rebuild. Both sections use the Copper monogram by default.
- Edit [_src/build.cjs](_src/build.cjs) for shared layouts and [_src/home.cjs](_src/home.cjs) for homepage sections, project selections, platform details and the process. Run `node _src/build.cjs` from the repository root after changing the source. The checked-in HTML is ready for GitHub Pages.
- [style.css](style.css) and [assets/sections.css](assets/sections.css) define both Copper themes, responsive layouts, page transitions and reduced motion support. [portfolio.js](portfolio.js) handles navigation, filtering, galleries, video dialogs, pointer effects and the project brief form.
- [cursor.js](assets/cursor.js) and [cursor.css](assets/cursor.css) add two fine copper trails behind the normal mouse pointer. They fade when the pointer stops and stay out of the way on form controls and dialogs. Touch, reduced motion and forced colors disable the effect.
- The homepage layers the [3D copper S](assets/monogram.js) over [terminal.webp](assets/terminal.webp). The S tracks the pointer, spins on click and shrinks into the navigation as you scroll. It uses [a still image](assets/monogram.webp) when WebGL is unavailable or reduced motion is on.
- In the [toolkit](index.html#tools), select a technology or use the arrow keys to see related projects. The names, counts, thumbnails and case study links come from the project data. Edit the short descriptions in [_src/home.cjs](_src/home.cjs). The [interaction code](assets/showcase.js) also handles the project deck.
- Visitors can swipe the deck or use its arrow buttons. The seven website galleries include a draggable desktop and phone comparison. Append `#compare` to a website case study link to open that view directly.
- Open the [portfolio terminal](assets/terminal.js) from the header or with Ctrl+K or Command+K. Try `projects Angular`, `skills` or `contact`. It searches the built-in project data locally. It has no shell access and discards command history on page navigation.
- The interactive sections share [interactive.css](assets/interactive.css).
- Scroll reveals use IntersectionObserver in [portfolio.js](portfolio.js). The animation styles live in [assets/sections.css](assets/sections.css). Cards in the same row appear in sequence, and scrolling a section completely below the viewport prepares it to play again. Keyboard focus and reduced motion skip the entrance.
- Keep existing project slugs stable. The homepage forwards previous fragment links to the new project pages. The PDF at the site root remains available to external profiles through their existing direct links.

## Tests

Run `npm ci`, `npx playwright install chromium` and `npm test` in [tests](tests). Set `PORTFOLIO_URL` to a preview server URL to test it over HTTP. The default uses local HTML files.

## Credits

DM Sans and Space Grotesk are included in [fonts](assets/fonts). Devicon and Lobe Icons license notices are included in [icons](assets/icons). Shopify and WordPress symbols are from [Simple Icons](https://github.com/simple-icons/simple-icons) and remain trademarks of their respective owners.
