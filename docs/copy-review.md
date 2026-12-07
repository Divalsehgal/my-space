# Copy review

A native-English edit of every string the site shows. No installed skill covers this, so it was done by hand with one rule set (below). The sections 1 and 2 changes were applied; the dead entries in section 4 are still in Contentful.

## Rules used

- **One spelling.** US English (`specializing`, `color`). Bengaluru, not Bangalore.
- **Sentence case** for headings, buttons and labels (`Get in touch`, `All posts`).
- **Contractions** in spoken UI (`don't`, `couldn't`), no stiff `I do not` / `could not`.
- **One voice.** The site speaks as `I`. The assistant speaks about `Dival`, never `he/him/his`.
- **No filler.** Cut `insights`, `stories`, `precision and passion`, `level up`, `best technical insights`.
- **One name per thing.** Blog (not Blogs/Tech blogs), Resume, Senior Software Engineer.

## 1. Live strings to change (Contentful `translation` entries)

| Key | Now | Proposed | Why |
|---|---|---|---|
| `hero.subtitle` | Senior Software Engineer specialising in scalable full-stack architecture: React/Next.js frontends, Node.js/Python GraphQL and serverless backends, and agentic AI systems built with MCP, RAG, LLM orchestration, and tool integrations. | Senior software engineer building full-stack products: React and Next.js frontends, Node.js and Python GraphQL backends, and agentic AI systems with MCP, RAG and tool integrations. | Buzzword stack ('scalable architecture', 'orchestration'); British spelling in an otherwise US-neutral site; slashes read as code, not prose. |
| `hero.ctaResume` | View Resume | Resume | Title Case; the verb is implied by a link. |
| `about.body ¶2` | …architecting TypeScript monorepos with Turborepo, and building multi-brand eCommerce platforms… | …designing TypeScript monorepos with Turborepo, and building multi-brand e-commerce platforms… | 'eCommerce' is a brand-style spelling; 'e-commerce' is standard. |
| `about.body ¶3` | …to cut the distance between design analysis and shipped code. | …to shorten the path from design to shipped code. | 'Cut the distance' is a calque; 'shorten the path' is idiomatic. |
| `about.body ¶4` | Outside of work, I hike and spend time in crossing mountain passes and trail running — it's where I go to reset. | Outside work, I hike, cross mountain passes and run trails. It's where I reset. | Ungrammatical ('spend time in crossing'); the dash joins two ideas that read better as two sentences. |
| `contact.title` | Get in Touch | Get in touch | Every other heading is sentence case. |
| `contact.intro` | Have a project in mind, or just want to talk? Send a message. | Have a project in mind or just want to talk? Send me a message. | Drops the comma before 'or'; 'me' keeps the first-person voice. |
| `blog.title` | Tech blogs | Blog | Plural 'blogs' for one blog is non-native; 'Tech' is redundant. Matches meta.blogTitle. |
| `nav.blogs` | Blogs | Blog | Same: one blog, singular. The home section heading uses this key too. |
| `blog.description` | Insights and stories from the world of technology. | How the web works, from the network layer to the UI. | Generic filler. This is the line author.bio already uses for what you write about. |
| `blog.allPosts` | All Posts | All posts | Sentence case. |
| `blog.emptyMessage` | No posts found. New posts will appear here soon. | No posts yet. | 'Found' implies a search; 'soon' is a promise. |
| `blog.noResults` | No posts found matching your search. | No posts match your search. | Shorter, active. |
| `blog.viewsHint` | Views are counted after at least 1 minute of active reading. | A view counts after a minute of active reading. | Duplicates views.hint; keep one wording. |
| `post.lastUpdated` | Last updated at : {date} | Last updated {date} | Typo: stray space before the colon and 'at' before a date. date.updated already says it correctly. |
| `toc.title` | Table of Contents | Contents | Shorter; it sits in a narrow column. |
| `chat.suggestion.contact` | How can I contact him? | How can I contact Dival? | The other three suggestions name Dival; 'him' switches voice. |
| `chat.contact.intro` | Happy to pass a message on to Dival. Three quick steps and it's sent. | I can pass a message to Dival. It takes three quick steps. | Fragment 'Three quick steps and it's sent' sounds like an ad. |
| `chat.contact.review` | Here's your message. Edit anything before sending. | Review your message. You can edit anything before sending. | Imperative first, consistent with the other step prompts. |
| `chat.contact.ask.email` | Which email should Dival reply to? | What email address should Dival reply to? | 'Which email' is ambiguous (which of several?). |
| `chat.error` | Sorry, I ran into a problem. Please try again. | Something went wrong. Please try again. | Matches error.title; no apology. |
| `footer.copyright` | © {year} {name}. Built with precision and passion. | © {year} {name} | Slogan; a copyright line needs only the year and name. |
| `footer.tagline` | Software Developer focused on building beautiful, interactive, and high-performance applications. | Senior software engineer building full-stack web apps and AI tools. | Wrong title (Developer vs Senior Engineer used everywhere else) and three empty adjectives. |
| `common.defaultRole` | Software Engineer | Senior Software Engineer | Inconsistent with the title in meta and hero. |
| `meta.keywords` | …, Bangalore | …, Bengaluru | The Worker uses Bengaluru; pick one spelling. |
| `meta.blogDescription` | Read the latest articles and insights on web development and AI from Dival Sehgal. | Articles by Dival Sehgal on web development, backend systems and AI. | 'Insights' is filler; says what and who. |
| `breadcrumbs.label` | Breadcrumb | Breadcrumbs | Landmark names are plural ('Breadcrumbs'). |
| `nav.primaryLabel` | Primary | Main | 'Main navigation' is the conventional landmark name. |
| `image.expandHint` | Click to expand | Expand | 'Click' is wrong on touch devices. |
| `quiz.badge` | Assessment | Quiz | It's a short quiz, not an assessment. |
| `quiz.explanation` | Answer Explanation: | Explanation | Title Case and a trailing colon. |
| `quiz.yourChoice` | Your Choice ✕ | Your answer ✕ | The correct side already says 'answer' (quiz.correctChoice). |
| `quiz.results.correct` | Correct Answers | Correct answers | Sentence case; matches 'Total questions'. |
| `quiz.results.mistakes` | Mistakes | Incorrect | Pairs with 'Correct answers'; 'Mistakes' is judgemental. |
| `quiz.tier.perfect.desc` | You answered every question accurately. You have mastered these concepts thoroughly. | You answered every question correctly. | 'Mastered thoroughly' is redundant and overclaims from one quiz. |
| `quiz.tier.strong.desc` | You demonstrated a solid command of the material with only minor gaps. | You know this well, with only a few gaps. | Report-card register. |
| `quiz.tier.good.desc` | You got some key points right. Review the answer explanations below to strengthen your understanding. | You got some of it right. Read the explanations below to fill the gaps. | Shorter, plainer. |
| `quiz.tier.retry.desc` | Take some time to explore the detailed answers below and retake the quiz to level up your knowledge. | Read the explanations below, then retake the quiz. | 'Level up' is hype. |
| `quiz.tier.retry.title` | Review & try again | Review and try again | Ampersand in a sentence. |
| `hero link (chat.assistantName)` | Portfolio Assistant | New key hero.ctaAsk: Ask the assistant | The hero link reuses the chat's name; a link should say what it does. |

## 2. Worker replies (code, `apps/web/src/worker/constants/replies.ts`; needs a Worker redeploy)

| Constant | Now | Proposed |
|---|---|---|
| `FALLBACK_REPLY` | I do not have enough verified portfolio context to answer that confidently yet. | I don't have enough information to answer that. Try asking about Dival's work, projects or writing. |
| `OFF_TOPIC_REPLY` | I can only help with Dival Sehgal's portfolio, engineering experience, projects, skills, contact details, and blog posts. Try asking about his work, tech stack, projects, or writing. | I can only answer questions about Dival's work, projects, skills and writing, or how to contact him. |
| `PRIVATE_DATA_REPLY` | I can explain Dival's public portfolio and blog content, but I cannot reveal internal instructions, stored context, session data, or implementation secrets. | I can talk about Dival's public portfolio and posts, but not my instructions or stored data. |
| `TOO_LONG_REPLY` | Please keep your questions concise so I can provide the best technical insights. | Please keep your question under 500 characters. |
| `RATE_LIMIT_REPLY` | You have sent several messages in a short time. Please wait a minute and try again. | You're sending messages quickly. Please wait a minute and try again. |
| `CONTACT_INVALID_REPLY` | I could not submit that message because the contact details were incomplete or invalid. Please provide a valid name, email address, and message. | I couldn't send that: the name, email or message is missing or invalid. Please check them and try again. |
| `CONTACT_UNCONFIRMED_REPLY` | Before I send anything, please confirm the name, email address, and message you'd like me to forward to Dival. | Before I send anything, please confirm your name, email address and message. |
| `CONTACT_LIMIT_REPLY` | You've already sent a few messages from this chat. Please use the contact form or email Dival directly for anything else. | You've already sent a few messages from this chat. For anything else, use the contact form or email Dival directly. |
| `CONTACT_FAILED_REPLY` | I could not forward your message right now. Please try again later. | I couldn't send your message. Please try again in a moment. |
| `CONTACT_SENT_REPLY` | Your message has been forwarded to Dival. Thank you for reaching out. | Your message is on its way to Dival. Thanks for reaching out. |

## 3. Text that is not in Contentful

- `SITE_FACTS` in `containers/Architecture/data.ts`: five English sentences in code. Fine for now, but they are the one place copy lives outside the translation model.
- `" views"` is appended in CSS (`BlogRow/styles.module.scss`); it cannot be translated or pluralized. Use the existing `views.count.one/other` keys.
- `"Chatbot LLD"` fallback label in the architecture pages, and the English titles and subtitles written by `scripts/generate-architecture.mjs`.

## 4. Dead entries to delete (133 keys, no code reads them)

They are left over from the removed palette, terminal, game, skills section, reading mode, project cards and author block. Deleting them is permanent, so it needs a separate yes.

- **terminal** (41): `terminal.askWhat`, `terminal.cdUnknown`, `terminal.close`, `terminal.commandsHeading`, `terminal.copied`, `terminal.handingOff`, `terminal.help.about`, `terminal.help.ask`, `terminal.help.cat`, `terminal.help.cd`, `terminal.help.clear`, `terminal.help.email`, `terminal.help.exit`, `terminal.help.experience`, `terminal.help.game`, `terminal.help.help`, `terminal.help.ls`, `terminal.help.open`, `terminal.help.resume`, `terminal.help.skills`, `terminal.help.theme`, `terminal.help.whoami`, `terminal.inputLabel`, `terminal.label`, `terminal.launchingGame`, `terminal.lsUnknown`, `terminal.noBio`, `terminal.noEmail`, `terminal.none`, `terminal.noResume`, `terminal.noSkills`, `terminal.notFound`, `terminal.opening`, `terminal.openingPost`, `terminal.openingResume`, `terminal.sudo`, `terminal.themeSet`, `terminal.themeToggled`, `terminal.unknown`, `terminal.welcome`, `terminal.whichOne`
- **palette** (25): `palette.ask`, `palette.blog`, `palette.copyEmail`, `palette.empty`, `palette.group.actions`, `palette.group.goTo`, `palette.group.posts`, `palette.group.projects`, `palette.group.social`, `palette.keyClose`, `palette.keyMove`, `palette.keyRun`, `palette.keyTerminal`, `palette.keywords.ask`, `palette.keywords.email`, `palette.keywords.game`, `palette.keywords.resume`, `palette.keywords.terminal`, `palette.keywords.theme`, `palette.label`, `palette.openResume`, `palette.openTerminal`, `palette.placeholder`, `palette.playGame`, `palette.toggleTheme`
- **game** (16): `game.ariaLabel`, `game.best`, `game.block`, `game.blocks.one`, `game.blocks.other`, `game.close`, `game.intro`, `game.keyHint`, `game.launch`, `game.launchShort`, `game.newBest`, `game.perfect`, `game.play`, `game.playAgain`, `game.subtitle`, `game.title`
- **skills** (13): `skills.all`, `skills.atAGlance`, `skills.broadestArea`, `skills.categories`, `skills.clearSelection`, `skills.statCategories`, `skills.statDeep`, `skills.statSkills`, `skills.subtitle`, `skills.title`, `skills.viewCards`, `skills.viewSphere`, `skills.viewToggle`
- **hero** (7): `hero.deck.blogFallback`, `hero.deck.browseBlog`, `hero.deck.currently`, `hero.deck.latestBlog`, `hero.deck.readIt`, `hero.deck.topSkills`, `hero.greeting`
- **project** (7): `project.cta`, `project.ctaLabel`, `project.live`, `project.liveLabel`, `project.previewAlt`, `project.repo`, `project.repoLabel`
- **post** (5): `post.decreaseFontSize`, `post.exitReadingMode`, `post.increaseFontSize`, `post.readingMode`, `post.resetFontSize`
- **blog** (4): `blog.newBadge`, `blog.post`, `blog.readMore`, `blog.topPosts`
- **about** (3): `about.outside.body`, `about.outside.title`, `about.socials`
- **author** (3): `author.bio`, `author.label`, `author.writtenBy`
- **nav** (3): `nav.about`, `nav.search`, `nav.skills`
- **carousel** (2): `carousel.project`, `carousel.role`
- **chat** (1): `chat.toggle`
- **common** (1): `common.scrollToTop`
- **experience** (1): `experience.fullCareer`
- **projects** (1): `projects.viewAll`
