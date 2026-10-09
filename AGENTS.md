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

## Application architecture
- Keep idle-game rules in a browser-safe pure module and gameplay state in React for this session-based prototype; this allows deterministic tests without introducing a persistence service.
- Use the existing TanStack home route as the game shell and switch game panels within it; this preserves the continuous battle session across views.
- Store uploaded intro media through Lovable Assets and import generated illustrations locally; this keeps user media outside the repository.
