# Story Mode — Authoring Guide

Story Mode turns any Knowledge Hub into a progressive, problem-first interactive walkthrough: start with the simplest possible system, trigger a real failure, add one concept to fix it, and watch the architecture evolve step by step.

One engine (`assets/story.js`) renders every story. To add Story Mode to another hub (e.g. `ai-eng`, `ml`, `devops`):

1. Create `data/stories/<id>.json` (copy `data/stories/system-design.json` as a template).
2. Add `"<id>"` to `data/stories/index.json`.
3. Open `story.html?topic=<id>` — the `▶ Story Mode` pill also appears automatically on `index.html` and `hub.html?topic=<id>`.

## `data/stories/<id>.json` schema

```jsonc
{
  "meta": {
    "id": "system-design",
    "hubTitle": "System Design",
    "storyTitle": "CraveSpin: 5 Users to 1,000,000",
    "subtitle": "Every box is there because something broke.",
    "appName": "CraveSpin",
    "protagonist": "Sam",
    "estimatedMinutes": 20
  },

  "whiteboardQuestions": [
    { "q": "1. Who uses it?", "answer": "..." }
  ],

  "cheatSheet": [
    {
      "chapterIndex": 0,           // 0-based chapter index to jump to
      "problem": "What broke",
      "box": "The component that fixed it",
      "tradeoff": "What new cost/trade-off it introduced"
    }
  ],

  "boxGlossary": {
    "lb": {
      "title": "Load Balancer",
      "addedIn": 1,                // 0-based chapter index
      "why": "One-sentence explanation of why this box exists.",
      "mapKey": "t-load-balancing" // key in data/<id>.json (topic or leaf)
    }
  },

  "chapters": [
    {
      "id": "ch-01",
      "num": "01",
      "title": "Chapter title",
      "headline": "Short narrative hook",
      "scale": "5 users · 1 req/min",
      "mapKeys": ["t-sd-intro", "l-dns"],
      "analogy": { "label": "Mental Model", "text": "Plain-English analogy" },
      "beats": [
        {
          "kind": "setup",         // "setup" | "break" | "fix" | "summary"
          "label": "1 · Start Simple",
          "caption": "One-line visual subtitle shown under the diagram",
          "narrative": ["Paragraph 1 with **bold** and `code`.", "Paragraph 2."],
          "metrics": [
            { "label": "Latency", "value": "35 ms", "tone": "good" } // neutral|good|warn|bad
          ],
          "diagram": {
            "viewBox": "0 0 760 360",
            "nodes": [
              {
                "id": "server",
                "glossaryId": "server",
                "label": "App Server",
                "sub": "Stateless",
                "icon": "server",  // phone|users|globe|server|db|lb|cache|bucket|queue|gear|mail|key|bot|shield|bolt|pulse
                "x": 380, "y": 195,
                "stack": false,    // true renders stacked cards behind the node
                "state": "normal", // normal|new|stressed|broken|healthy|dim
                "badge": "NEW"     // optional short top-right tag
              }
            ],
            "edges": [
              {
                "from": "client", "to": "server",
                "label": "GET /spin",
                "flow": "normal",  // normal|fast|burst|blocked|async|none
                "dashed": false,
                "curve": 0         // optional perpendicular quadratic curve offset
              }
            ],
            "callout": {           // optional floating callout pill on the SVG
              "x": 380, "y": 90, "tone": "coral", "text": "What just broke"
            }
          }
        }
      ],
      "check": {                   // optional 1-question intuition check
        "prompt": "Wait — why did that happen?",
        "options": [
          { "text": "Choice A", "correct": true, "explain": "Why it's right" }
        ]
      }
    }
  ]
}
```

## Notes
- Story progress is stored in `localStorage` under `kh.story.<id>`.
- Clicking **Mark done on Map** writes linked `mapKeys` into the hub's shared `kh.progress.<id>` storage key so both views stay in sync.
