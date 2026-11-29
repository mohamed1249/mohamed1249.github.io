---
title: "TUTU: Egyptian Arabic Voice Ordering"
date: 2026-11-29
status: "Working prototype"
field: "AI"
tools:
  - Python
  - Gemini API
  - FastAPI
  - Asterisk / SIP
  - PostgreSQL / SQLite
  - Browser audio
github: "https://github.com/mohamed1249/tutu-showcase"
excerpt: "An Egyptian Arabic voice-ordering prototype with multi-turn order changes, branch-aware delivery, returning-caller details, a kitchen board and a tested local smartphone call flow."
---

## From a Conversation to a Kitchen Ticket

I built TUTU to handle the parts of restaurant phone ordering that make a simple voice chatbot insufficient: missing sizes, changed quantities, delivery questions, saved addresses and the final confirmation.

The current prototype connects an Egyptian Arabic conversation to a structured order, a delivery checkout and a persistent kitchen ticket. I tested it through the browser and through a smartphone using Linphone on a local Wi-Fi/SIP connection.

## The Customer Experience

A caller can ask about the menu, choose items, clarify missing details and change an order over several turns. The system maintains the order state and uses application logic for item, modifier and delivery totals. It collects delivery details and asks for explicit confirmation before finalizing an order.

The restaurant profiles support different catalogs, sizes, modifiers, branch coverage and delivery fees. When coverage is configured, the system matches the address to a configured zone or asks for clarification. Returning callers can confirm previously saved delivery details instead of repeating them.

The browser interface provides hands-free and push-to-talk modes, a visible conversation and an itemized order. Pressing keypad **4** interrupts spoken playback. Confirmed orders and escalation tickets appear on a kitchen board, where staff can filter by restaurant or branch and update preparation status.

## Engineering Decisions

**Keep language understanding separate from order rules.** Gemini interprets the customer's speech and extracts structured intent. Python handles the order state, validation, arithmetic and confirmation conditions. This makes order behavior testable independently of speech recognition.

**Reduce unnecessary waiting.** The fast pipeline combines transcription and intent extraction in one model request. Repeated speech can reuse a local cache, and the terminal interface supports streamed audio playback. Development telemetry records stage timings and estimated API usage; those estimates are not a claim about full operating costs.

**Connect the conversation to operations.** A FastAPI backend serves the call interface and kitchen board. PostgreSQL stores restaurant, customer and order information, with SQLite available as a local fallback. Two restaurant configurations are implemented; public examples use the fictional TUTU brand.

**Test the phone path, not just the browser.** The local Asterisk/SIP bridge handles audio exchange, keypad interruption and call completion. Live smartphone testing led to fixes for audio keepalives, Docker network/media addressing and reliable call hangup.

## Evidence and Current Limits

I completed end-to-end browser voice tests and a six-turn smartphone ordering test that persisted the resulting order. Automated checks cover order changes, delivery and branch rules, returning-caller behavior, web endpoints, audio handling and a local TCP bridge simulation. These checks do not establish production speech accuracy or large-scale reliability.

The phone demonstration uses local Wi-Fi/SIP; it is not a commercial carrier deployment or an operating restaurant hotline. Requests for a human are recorded as escalation tickets; an actual connection to a live human agent has not been demonstrated. Saved caller details are a convenience feature, not identity verification.

I developed and iterated the prototype with AI coding assistance, using my live-call testing to identify and resolve practical failures. TUTU remains a prototype being explored as a potential service, with no claimed restaurant partnership, production adoption or measured staffing savings.

## Demonstration and Availability

The application source and operational configuration remain private. The [public TUTU showcase](https://github.com/mohamed1249/tutu-showcase) describes the current system. A demonstration video is being prepared, and a guided walkthrough is available on request.

If your organization handles repetitive telephone orders, [contact me](https://www.linkedin.com/in/muhammad-abdulsalam-b127641b9/) to discuss the workflow and what a controlled pilot would need to prove.
