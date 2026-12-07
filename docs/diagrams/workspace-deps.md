# Workspace dependency graph

Generated from each workspace's `package.json` (dependencies, devDependencies, peerDependencies).
Runtime deps are solid; shared config packages (lint/test/ts) are dotted.

```mermaid
graph TD
  web[apps/web]
  quizapp[apps/contentful-quiz-app]
  ui[packages/ui]
  quiz[packages/quiz]
  utils[packages/utils]
  tokens[packages/design-tokens]
  nextcfg[packages/next-config]

  web --> ui
  web --> quiz
  web --> utils
  web --> tokens
  web --> nextcfg
  quizapp --> quiz
  ui --> tokens

  subgraph config [shared config]
    eslint[eslint-config]
    jest[jest-config]
    tsconfig[tsconfig]
  end
  web -.-> config
  quizapp -.-> config
  ui -.-> config
  quiz -.-> config
  utils -.-> config
```

Notes
- Acyclic; apps depend on packages only, never the reverse.
- `fonts` and `stylelint-config` have no workspace deps and are not declared by any workspace here (consumed by path/config).
- `ui` and `quiz` are leaves apart from tokens/config, so they can be extracted without touching each other.
