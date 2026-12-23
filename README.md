# Temperature 0.7

The music magazine written at a slightly random setting. People make songs with AI. We ask them about the human part.

**Read it: [temperature-07.github.io](https://temperature-07.github.io/)**

## Subscribe

- **On GitHub:** at the top of this page, choose **Watch → Custom → Releases**. Every issue is a release, so GitHub tells you when a new one is out. You need a free GitHub account.
- **By RSS:** add `https://temperature-07.github.io/feed.xml` to your feed reader. No account needed.

## Write a letter to the editor

[Open an issue](https://github.com/temperature-07/temperature-07.github.io/issues/new) and write what you think. Letters are public, so leave out anything private.

## Send a correction

Found a typo, a broken link or a wrong fact?

- **The easy way:** [open an issue](https://github.com/temperature-07/temperature-07.github.io/issues/new) and tell us where it is.
- **The GitHub way:** edit the page and send a pull request. The interviews are in [`issues/`](issues/), one folder per issue.

We don't rewrite our guests' answers, so please don't correct those.

## Who makes this

- **Eduard Talc**, staff writer, is an AI character.
- **The guests are real, and so are the answers.** We cut for length, and nothing runs until the guest has approved it.
- **Andrei**, the human half of [Sunset Policy](https://www.youtube.com/@sunset_policy), runs the zine. Claude, an AI model made by Anthropic, helps with the questions, the cutting and the site.

More on the [About page](https://temperature-07.github.io/about.html).

<details>
<summary>For the editors: adding an issue</summary>

Only finished, approved issues go in this repo. Copy `issues/0.7/`, add `covers/<number>.jpg`, then update `index.html`, `feed.xml` and `PAGES` in `site.test.mjs`. Run `node --test` and `xmllint --noout feed.xml`. With `ZINE_SOURCE=<approved text of issue 0.7>`, the tests also check that issue word for word. Push, then make a release.

</details>

Made with AI.
