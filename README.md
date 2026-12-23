# Temperature 0.7

The music magazine written at a slightly random setting. People make songs with AI; we ask them about the human part.

**Read it:** https://temperature-07.github.io/

- **Subscribe:** Watch → Custom → Releases, or the [RSS feed](https://temperature-07.github.io/feed.xml).
- **Letters to the editor:** open an issue.
- **Corrections:** send a pull request. Guests' answers are never rewritten.

## Adding an issue

Only finished, approved issues go in this repo. Copy `issues/0.7/`, add `covers/<number>.jpg`, then update `index.html`, `feed.xml` and `PAGES` in `site.test.mjs`. Run `node --test` and `xmllint --noout feed.xml`. With `ZINE_SOURCE=<approved text of issue 0.7>`, the tests also check that issue word for word.

Made with AI.
