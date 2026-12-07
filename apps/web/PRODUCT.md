# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two equal audiences: hiring managers and recruiters judging seniority and deciding whether to make contact, and engineers reading technical posts. Both arrive cold, often on mobile, and skim before committing.

## Product Purpose
A personal portfolio and technical blog for Dival Sehgal. It presents experience, projects and skills, and publishes deep production-focused engineering articles. Success: a recruiter reaches the contact form; an engineer finishes a post and takes its quiz.

## Positioning
Writing and visible engineering craft together: the site is itself evidence of how the author builds (architecture widget, chatbot, quizzes, reading tools), alongside the articles.

## Operating Context
Next.js 16 / React 19 app in a Turborepo monorepo, deployed to Vercel. Content from Contentful (posts, quizzes); view analytics in Upstash Redis; contact submissions to Notion; an AI chatbot on a Cloudflare Worker. Quizzes are authored via the separate `apps/contentful-quiz-app` Contentful app.

## Capabilities and Constraints
Essential, to preserve: blog and quizzes (posts, reading mode, table of contents, BlogQuiz), experience/projects/skills, contact form and chatbot.
Not confirmed as essential (candidates to cut when simplifying): terminal, StackGame, SkillSphere, particles, command palette, other decorative extras.

## Brand Commitments
None recorded beyond the author's name and existing copy.

## Evidence on Hand
Real posts and portfolio config live in Contentful and `portfolioService`. No testimonials or metrics were provided; do not fabricate any.

## Product Principles
- Content first: posts and experience lead; interface recedes.
- Every element earns its place; cut what is decorative.
- Skimmable on mobile within seconds.
- Engineering craft shows in details, not effects.
