<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Presentation architecture

- Keep the presentation as scrolling sections on the index route, with shared content data and dedicated interactive components; this preserves one continuous classroom presentation rather than a separate slide editor.
- Define all presentation styling and color roles in the global CSS and use the shared Button for actions; this keeps the editorial theme consistent.
- Keep presentation interactions browser-side and transient; the presentation does not require accounts or persistent user data.

- Read 3D studio color roles from global CSS after mounting, and mark scene readiness only after the model draws; this keeps the canvas theme aligned and visual checks meaningful.
- Reserve a fixed center studio and two side columns on desktop, with a separate top studio above the scrolling reading area on mobile; this prevents content and dialogs from covering the car.
- Drive section navigation and camera progress from the main reading area's scroll position, and fit the camera to the studio aspect ratio; this preserves full-car framing at every scroll position.

- Use the shared section-animation ref and paused GSAP timeline for desktop pit-stop choreography; one scene stepper applies scroll progress before wheels and crew read poses, so reverse scrolling restores the same state.
- The dev-only window.__story.state exposes progress, pitTarget, pitProgress, contingency, and pit/headset poses; use it with main.scrollTop and data-scene-ready for repeatable browser checks.

- The 3D presentation uses three.js with the `3d-game` skill; read it before rendering or performance changes, because subtle scene defects need its checks.
- Drive all car effects from one GSAP-scrubbed section coordinate and deterministic pose sampling; this avoids independent clocks and preserves reverse-scroll continuity.
