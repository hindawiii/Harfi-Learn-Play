<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Speech lifecycle
- All learning sections delegate speech and cancellation to SpeechSystem sessions; sessions own timers and synchronous cleanup so stale callbacks cannot mutate newer playback.
- Sequential counting uses the shared readSequence API rather than accessing speech session internals, ensuring the same cancellation and completion rules everywhere.
- The drawing corner keeps strokes and stickers as separate items in public/js/draw-engine.js and flattens only on export, so undo, restore-original and sticker editing stay possible.
- Interface translation lives in public/js/i18n.js (prepared dictionary + patterns, applied via MutationObserver); lesson content is excluded by selector and keeps its own direction, so interface language never changes what is taught or spoken.
- Landing page renders sections, stats and testimonials from public/js/catalog.js via public/js/landing.js; edit the catalog, not the HTML, so the landing stays in sync with the app.
- Discovery corners (feelings, directions, colors) live as tabs inside arabic.html and english.html; corners.js reads the lesson language from data-lesson-lang on its container, so each learning section teaches in its own language with no toggle. Data stays in corners-data.js.
