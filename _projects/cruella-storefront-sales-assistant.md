---
title: "Cruella: Storefront-to-Sales Assistant"
date: 2026-12-11
status: "Working prototype"
field: "AI"
tools:
  - Python
  - Flask
  - MongoDB
  - Gemini API
  - Schema.org / JSON-LD
  - BeautifulSoup
  - Automated testing
excerpt: "A generalized storefront onboarding and bilingual Egyptian-Arabic/English sales assistant prototype with zero-LLM URL-path clustering, resumable per-store MongoDB isolation, and a three-role Gemini Flash Lite conversation loop."
header:
  teaser: /assets/images/cruella/cruella-abuauf-chat.png
---

## From One Storefront Link to a Grounded Sales Assistant

Most e-commerce chatbots open with *"How may I assist you today?"* and break the moment a shopper speaks naturally, mixes Arabic and English, or asks a follow-up budget question. Earlier, I built a single-store fragrance assistant (Flowry) on top of my local crawler ([Scroopy Luu v2](/projects/scroopy-luu-v2/)). That worked because one clean catalog was already in hand.

I built **Cruella** to test a harder engineering question: what does it take to accept **only a public store's homepage URL** — without product spreadsheets, a hand-written knowledge base, or a custom scraper per site — and turn it into a grounded bilingual sales assistant for that specific store?

<figure>
  <img src="/assets/images/cruella/cruella-workflow.svg" alt="Cruella three-band system workflow showing zero-LLM store onboarding, isolated per-store MongoDB storage with 5-minute context cache, and the three-agent live sales conversation loop" loading="lazy">
  <figcaption>Cruella's three-stage architecture: deterministic Python onboarding (zero LLM calls), isolated per-store MongoDB storage, and a three-role Gemini Flash Lite conversation loop.</figcaption>
</figure>

## Four Engineering Problems Across Ten Egyptian Storefronts

Testing the pipeline across ten real Egyptian online stores — **Abu Auf, Mazaya, Raya Shop, Homzmart, 2B, Elghazawy, IKEA Egypt, Seif, Concrete, and Gourmet Egypt** — forced four practical design decisions:

**1. Work with stores, not against them.** Early tests hit immediate `HTTP 429` rate limits on product pages even when sitemaps were public. Instead of brute-forcing targets, Cruella checks `robots.txt`, honors crawl cooldowns, and supports verified seller catalog exports when automated HTTP reads are restricted.

**2. 20,000+ sitemap URLs do not mean 20,000 products.** Sitemaps on large stores like Raya Shop and Homzmart exposed more than 20,000 URLs, many of which were empty filter combinations or non-product templates. Crawling linearly wastes bandwidth and time. Drawing from unsupervised clustering ideas, Cruella normalizes URL paths (stripping locale prefixes such as `/eg/en/...` and decoding percent-encoded Arabic slugs), groups URLs by structural pattern, probes **three sample pages per cluster**, and skips empty clusters automatically.

**3. Not every stage needs an LLM.** Sitemap discovery, brand/context-first prioritization (reading Homepage, About, Contact, and policy pages first, plus selecting a visible header logo and favicon), URL-cluster sampling, Schema.org JSON-LD product/offer extraction, and SHA-256 verification all run in deterministic Python with **zero AI calls**. Keeping ingestion LLM-free makes onboarding predictable, fast, and independent of token budgets.

**4. Checkpoint everything for real network conditions.** Every fetched page is compressed, hashed, and checkpointed into a dedicated MongoDB database named after the store (`abuauf`, `mazaya`, `rayashop`, and so on). If a connection drops mid-crawl, Cruella resumes from the exact checkpoint rather than starting over. On multi-thousand-page catalogs, **Preview Chat** unlocks automatically once **500 verified products** are stored while collection continues in the background.

## Inside the Live Conversation Loop

Once a store's catalog is ready (or reaches the 500-product preview threshold), three lightweight **Gemini Flash Lite** roles sit around deterministic local catalog retrieval:

- **Agent 1 — Request Planner:** Interprets English, Egyptian Arabic, typos, slang, and cross-script brand names, while maintaining shopping context across turns. On Abu Auf, asking *"عندكم بروتين"* followed turns later by *"انا عايز حاجة حوالي 50 جنيه"* keeps the protein-snack filter active without repeating the category. It also enforces store scope: asking Abu Auf *"what is Egypt's location"* or *"do u sell t-shirts"* is declined cleanly.
- **Deterministic Local Search + Agent 2 (Product Sales Responder) & Agent 3 (Store Info Responder):** Retrieval filters verified catalog items by resolved terms, stock status, and price constraints before Agent 2 writes a concise 2–4 sentence response in the shopper's language and attaches up to three verified product cards with direct links to the seller's product page. When a detail (such as unlisted nutritional values) is absent from the scraped product record, Cruella states honestly that the detail is unavailable instead of guessing.
- **Credit discipline:** A **5-minute context cache** avoids re-planning identical active contexts, and **"Show more / المزيد"** pagination pulls the next verified matches directly from cached search state with **zero LLM calls**.

## Walkthrough Screenshots

<figure>
  <img src="/assets/images/cruella/cruella-abuauf-chat.png" alt="Cruella chat on Abu Auf answering an Egyptian Arabic 50 EGP follow-up query with three verified protein snack cards and a zero-LLM Show More button" loading="lazy">
  <figcaption>Abu Auf (452 verified products): multi-turn Egyptian Arabic budget follow-up ("انا عايز حاجة حوالي 50 جنيه") retaining earlier protein-snack context and surfacing verified 45–50 EGP options with direct product links.</figcaption>
</figure>

<figure>
  <img src="/assets/images/cruella/cruella-mazaya-preview.png" alt="Cruella preview mode on Mazaya matching an Arabic query for Assaf Wild Colt to the English catalog item Wild Colt Elixir Eau de Parfum Unisex 200ml" loading="lazy">
  <figcaption>Mazaya in 500+ Preview Mode (3,190 products loaded across 4,692 pages): matching an Arabic query ("عندكم عساف وايلد كولت") to the English-titled catalog entry ("Wild Colt Elixir Eau de Parfum Unisex 200ml") with live price and source URL.</figcaption>
</figure>

## Evidence and Current Limits

I validated the end-to-end onboarding and bilingual chat flow across live Egyptian storefronts — including full verification on Abu Auf (**452 products across 514 pages**) and high-volume preview onboarding on Mazaya (**3,190+ loaded products**) — alongside an **87-test offline `unittest` suite** covering branding extraction, locale and Arabic URL normalization, cluster sampling, page identity checks, per-store MongoDB naming/isolation, and Flask workspace routes.

Cruella is a local Flask and MongoDB working prototype developed and iterated with AI coding assistance and live storefront testing. No commercial seller partnership, multi-tenant cloud deployment, or live conversion lift is claimed:

- Storefronts that block automated HTTP requests or render product data exclusively through client-side JavaScript without structured metadata still require verified seller catalog exports.
- Local retrieval currently relies on structured filters and normalized lexical matching; open-ended mood or gift queries across very large catalogs would benefit from hybrid vector search (`pgvector`), which is planned next alongside seller webhook sync and an embeddable storefront widget.

## Links and Related Work

- [Recorded walkthrough and write-up on LinkedIn](https://www.linkedin.com/in/muhammad-abdulsalam-b127641b9/)
- [Earlier data-collection foundation: Scroopy Luu v2](/projects/scroopy-luu-v2/)
- [Earlier single-catalog RAG pipeline: Product Conversation Hub](/projects/ai-product-conversation-hub/)
