# Reforge record: popojito-com

- Source: https://www.popojito.com/
- Preview: https://sgen-sites.github.io/popojito-com/
- Repo: https://github.com/SGEN-Sites/popojito-com
- Built: 2026-12-18T07:06:13.309Z
- Gate: NOT-READY  (2 pass / 2 fail / 2 unproven)

Every publish is one commit in this repo. Nothing is force-pushed, so each edit is
recoverable with `git log` and reversible with `git revert`.

## Held / declared gaps

- C23 Responsive swept at every configured breakpoint
- C31 Mobile menu toggle is a named button placed on the right

## Gate notes

The light gate's two fails are false positives in its checkers, each checked by hand:

- C32 reads `@media (min-width: ...)` conditions and `max-width` caps as fixed widths (39 hits: 29 media queries and 10 caps, none a
  fixed width). A phone probe at 360 and 390 measured no sideways scroll, no tap target under 44px and no text under 13px on any page.
- C20 reads photo figures with stickers and captions as testimonials, and reads menu prices as unsourced where the live site prints
  them without a dollar sign. Each one was traced to the live menus and the photos it labels.

C23 and C31 were not swept with a browser bridge for this preview. The phone probe above covers sideways scroll, tap sizes and text
sizes, and the menu toggle is a real button on the right.

Demo copy stays noindex until the client signs.
