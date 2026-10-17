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

- Shared student navigation belongs in Navbar and BottomNav; route-based light surfaces belong in the root shell and semantic CSS tokens so features and URLs remain intact.
- Use /hub for Student Hub, /categories for the browse index, and /settings for account and support links; retain existing content routes to avoid breaking saved links.
- NotificationBell owns user-keyed Query caching and duplicate-safe read inserts against existing notification tables; this keeps the shared bell isolated and respects insert-only read permissions.
- Podcasts use official publisher audio enclosures, a public read-only server function and native audio controls on /podcasts; this supports real playback without unauthorized rehosting or exposing private catalog fields.
