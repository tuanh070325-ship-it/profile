# PhapLe

**Full-stack Developer · AI Integration Engineer**

Hà Nội, Vietnam

I build full-stack web products and integrate AI into practical workflows, from retrieval-augmented chatbots to n8n automation and production deployment.

[Vercel](https://profile-tuanh070325.vercel.app/) · [GitHub Pages](https://tuanh070325-ship-it.github.io/profile/) · [LinkedIn](https://www.linkedin.com/in/ph%C3%A1p-l%C3%AA-v%C4%83n-302994412/) · [Email](mailto:phap.lv1106@gmail.com)

![PhapLe portfolio demo showing the interactive 3D portrait, technical skills, AI thực chiến 2026, and the light theme](docs/media/portfolio-preview.gif)

## Selected work

| Project or role | Contribution |
| --- | --- |
| **ARCANIC** · Full-stack Developer | Built application features with Next.js and NestJS, created reusable n8n workflows, and integrated retrieval-augmented generation for contextual answers. |
| **Chạm Vân** · Full-stack Developer | Built a storefront for handcrafted wooden products, implemented product and order APIs, and integrated a customer support chatbot. |
| **3BOW DIGITAL** · Web Developer | Developed responsive websites and REST APIs, then deployed them with Docker, Linux, and Nginx. |
| **Telegram Ads AI Bot** · Personal project | Built a Telegram bot for SEO and advertising workflows using OpenClaw AI and AI APIs. |

**AI thực chiến 2026 · Group 7 participant.** The portfolio includes the participant introduction and a VTV2 broadcast still from Season 2, Episode 9.

## Explore the portfolio

Scroll or use the on-screen arrows to move between chapters. On desktop, use **↑ / ↓** or **Space**. Hover over the portrait to reveal an animated 3D avatar. On touchscreens, tap the portrait. Hold the theme control to switch between light and dark, or drag it to reposition it. The interface is available in English and Vietnamese.

**Portfolio stack** · HTML, CSS, JavaScript, Three.js, Playwright

## Run locally

Requires Node.js 22+, npm, and Python 3.9+.

```bash
npm ci
npm run dev
```

Open [localhost:8766](http://localhost:8766/). Direct links include `#expertise`, `#community`, and `#contact`.

<details>
<summary><strong>Build, test, and deploy</strong></summary>

```bash
npx playwright install chromium
npm run check
```

The check runs JavaScript syntax validation, builds the static site into `dist/profile/`, and tests navigation and mobile behavior under the same `/profile/` subpath used by GitHub Pages.

GitHub Pages publishes the built static site from the root of the `gh-pages` branch.

</details>
