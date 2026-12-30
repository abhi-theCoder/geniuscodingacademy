// Receives blog articles from GrowTell and shows them on the website.
// Netlify passes /blog/<slug>, /blog-posts.json and /blog-sitemap.xml to this server (frontend/_redirects).
const express = require("express");
const { createHmac, timingSafeEqual } = require("crypto");
const Article = require("../models/Article");

const SITE = "https://geniuscodingacademy.netlify.app";
const WHATSAPP = "https://wa.me/917596933495?text=Hi%2C%20I%20want%20to%20book%20a%20free%20demo%20class%20at%20Genius%20Coding%20Academy.";
const router = express.Router();

// The original posts, which are files in frontend/blog/. Listed here so the blog sitemap has every article.
const FILE_POSTS_DATE = "2026-12-31";
const FILE_POSTS = [
  "isc-cbse-wbchse-class-12-computer-science",
  "which-programming-language-to-learn-first",
  "pointers-in-c-explained",
  "full-stack-web-development-roadmap",
  "data-analytics-vs-machine-learning",
  "best-coding-classes-in-madhyamgram-kolkata",
  "python-programming-for-beginners",
  "how-to-become-an-ai-engineer",
  "isc-class-12-java-programs",
  "dsa-roadmap-beginner-to-advanced",
  "best-computer-courses-after-class-12",
  "java-interview-questions-for-freshers",
  "ai-vs-machine-learning-vs-deep-learning",
  "cbse-class-12-sql-queries",
];

const escapeHtml = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const articleUrl = (article) => `${SITE}/blog/${article.slug}`;

function isSigned(req) {
  const parts = Object.fromEntries((req.get("X-Webhook-Signature") ?? "").split(",").map((p) => p.trim().split("=")));
  const { t, v1 = "" } = parts;
  if (!(Math.abs(Date.now() / 1000 - Number(t)) < 300)) return false;
  const expected = Buffer.from(createHmac("sha256", process.env.GROWTELL_KEY).update(`${t}.`).update(req.body).digest("hex"));
  const received = Buffer.from(v1);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

// The signature needs the raw body, so server.js must load this router before express.json().
router.post("/api/growtell", express.raw({ type: "application/json", limit: "2mb" }), async (req, res) => {
  if (!process.env.GROWTELL_KEY) return res.status(503).json({ message: "GROWTELL_KEY is not set on the server" });
  if (!Buffer.isBuffer(req.body) || !isSigned(req)) return res.sendStatus(401);

  try {
    const { type, data = {} } = JSON.parse(req.body);

    if (type === "article.published" || type === "article.updated") {
      const { articleId, slug, title, metaTitle, description, html } = data;
      if (!articleId || !title || !html || !/^[\w-]+$/.test(slug ?? "")) {
        return res.status(422).json({ message: "articleId, slug, title and html are required" });
      }
      const article = await Article.findOneAndUpdate(
        { articleId: String(articleId) },
        { $set: { slug, title, metaTitle, description, html } },
        { upsert: true, new: true, runValidators: true }
      );
      return res.json({ ok: true, url: articleUrl(article) });
    }

    if (type === "article.unpublished") {
      if (!data.articleId) return res.status(422).json({ message: "articleId is required" });
      await Article.deleteOne({ articleId: String(data.articleId) });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("GrowTell webhook:", err.message);
    res.status(500).json({ message: "Error saving article" }); // GrowTell tries again
  }
});

// Cards for the blog page
router.get("/blog-posts.json", async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 }).select("slug title description createdAt -_id").lean();
    res.json(articles);
  } catch (err) { res.status(500).json({ message: "Error" }); }
});

router.get("/blog-sitemap.xml", async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 }).select("slug updatedAt").lean();
    const entry = (url, date) => `  <url><loc>${url}</loc><lastmod>${date}</lastmod></url>`;
    const urls = [
      `  <url><loc>${SITE}/blog/</loc></url>`,
      ...articles.map((a) => entry(articleUrl(a), a.updatedAt.toISOString())),
      ...FILE_POSTS.map((slug) => entry(`${SITE}/blog/${slug}.html`, FILE_POSTS_DATE)),
    ];
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
  } catch (err) { res.status(500).send("Error"); }
});

router.get("/blog/:slug", async (req, res) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug }).sort({ updatedAt: -1 }).lean();
    // Articles are text only. This stops any script inside one from running on the website.
    res.set("Content-Security-Policy", "script-src 'none'; object-src 'none'; base-uri 'none'");
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    if (!article) return res.status(404).send(layout({ title: "Article not found", heading: "Article not found", head: '<meta name="robots" content="noindex">' }));
    res.send(articlePage(article));
  } catch (err) { res.status(500).send("Something went wrong. Please try again."); }
});

function articlePage(article) {
  const url = articleUrl(article);
  const image = `${SITE}/images/og-image.jpg`;
  const title = article.metaTitle || article.title;
  const date = article.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  const publisher = { "@type": "EducationalOrganization", "@id": `${SITE}/#organization`, name: "Genius Coding Academy", url: `${SITE}/` };
  const schema = JSON.stringify({
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: article.title, description: article.description, image, url, mainEntityOfPage: url,
    datePublished: article.createdAt, dateModified: article.updatedAt, author: publisher, publisher,
  }).replace(/</g, "\\u003c");

  return layout({
    title,
    heading: article.title,
    intro: article.description,
    head: `<meta name="description" content="${escapeHtml(article.description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Genius Coding Academy">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(article.description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${schema}</script>`,
    // The page already shows the title as its H1
    body: `<p class="text-gray-600">By Genius Coding Academy · <time datetime="${article.createdAt.toISOString()}">${date}</time></p>
            <div class="article-body">${article.html.replace(/^\s*<h1[\s\S]*?<\/h1>/i, "")}</div>`,
  });
}

// Same look as the posts in frontend/blog/. Run tools/build-css.sh after using new Tailwind classes here.
function layout({ title, heading, intro = "", head, body = "" }) {
  return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    ${head}
    <link rel="icon" type="image/png" href="/images/logo1.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&family=Roboto:wght@400;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/tailwind.css">
</head>

<body class="bg-gray-100 text-gray-900">
    <nav class="bg-blue-700 p-4 text-white flex justify-between items-center shadow-lg">
        <div class="logo"><a href="/"><img id="logo-img" src="/images/logo1.png" alt="Genius Coding Academy logo" width="50" height="50"></a></div>
        <ul class="flex gap-4 sm:gap-6 sm:text-lg font-medium">
            <li><a href="/" class="inline-block py-2 hover:text-yellow-300 transition">Home</a></li>
            <li><a href="/#course" class="inline-block py-2 hover:text-yellow-300 transition">Courses</a></li>
            <li><a href="/blog/" class="inline-block py-2 hover:text-yellow-300 transition">Blog</a></li>
            <li><a href="/contact.html" class="inline-block py-2 hover:text-yellow-300 transition">Contact</a></li>
        </ul>
    </nav>

    <main>
        <header class="bg-gradient-to-r from-blue-700 to-indigo-700 text-white py-16 px-4 text-center">
            <h1 class="text-3xl md:text-5xl font-bold max-w-4xl mx-auto">${escapeHtml(heading)}</h1>
            <p class="mt-4 text-lg max-w-2xl mx-auto">${escapeHtml(intro)}</p>
            <a href="${WHATSAPP}" target="_blank" rel="noopener"
                class="mt-8 inline-block px-8 py-3 text-lg font-semibold bg-yellow-400 text-gray-900 rounded-full shadow-lg transition hover:bg-yellow-300">Book a Free Demo Class</a>
        </header>

        <div class="max-w-3xl mx-auto px-4 py-12 space-y-10 leading-relaxed">
            ${body}
            <p><a class="text-blue-700 underline" href="/blog/">All blog posts</a></p>
        </div>
    </main>

    <footer class="bg-blue-900 text-white py-10 px-4 text-center">
        <address class="not-italic">
            <strong>Genius Coding Academy</strong><br>
            Madhyamgram, North 24 Parganas, Kolkata, West Bengal, India<br>
            <a href="tel:+917596933495" class="inline-block py-2 hover:underline">+91 7596933495</a>
        </address>
    </footer>
</body>

</html>`;
}

module.exports = router;
