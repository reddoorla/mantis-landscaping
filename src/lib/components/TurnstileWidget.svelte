<script lang="ts">
  import * as env from "$app/env/public";
  import { loadTurnstile } from "$lib/turnstile";

  // Optional Cloudflare Turnstile widget. Dark until PUBLIC_TURNSTILE_SITE_KEY
  // is set (trimmed so a stray-whitespace value stays dark). Rendered explicitly
  // so it works on full page load AND SvelteKit SPA nav — see $lib/turnstile for
  // why auto-render can't. When mounted inside a <form>, Turnstile injects its
  // hidden `cf-turnstile-response` input into that form automatically (the
  // contact form relies on this). For a widget living outside the submitted form
  // (e.g. mirroring into a hidden form), pass `onToken` to receive the token and
  // forward it yourself.
  let { onToken, active = true }: { onToken?: (token: string) => void; active?: boolean } =
    $props();

  const turnstileSiteKey = env.PUBLIC_TURNSTILE_SITE_KEY?.trim();
  let turnstileEl = $state<HTMLDivElement>();

  // Cloudflare's "normal" widget is a fixed 300px iframe, wider than the form
  // column on a 320px phone (272px), where its right edge was cut off (#71).
  // "flexible" is never under 300px either, so a narrower column gets
  // "compact" (150x140). Watched, because a phone turned upright narrows the
  // column under a widget already drawn; the size cannot change in place, so
  // the effect below draws it again, only when this crosses 300.
  const NORMAL_WIDTH = 300;
  let compact = $state<boolean>();
  $effect(() => {
    const el = turnstileEl;
    if (!el) return;
    const measure = () => (compact = el.clientWidth < NORMAL_WIDTH);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });

  $effect(() => {
    const el = turnstileEl;
    if (!turnstileSiteKey || !el || !active || compact === undefined) return;
    const size = compact ? "compact" : "normal";
    let widgetId: string | undefined;
    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        // api.js can resolve after this mount is already gone (SPA nav mid-load).
        if (cancelled || !el.isConnected) return;
        widgetId = turnstile.render(el, {
          sitekey: turnstileSiteKey,
          size,
          callback: (token: string) => onToken?.(token),
        });
      })
      .catch((err) => {
        // Offline / blocked / CSP / misconfigured sitekey: central ingest is
        // fail-open, so a missing token degrades to the honeypot + timing +
        // heuristic screen, never a dropped lead. Warn so an operator can still
        // triage "the widget isn't showing" instead of failing silently.
        console.warn("[turnstile] widget did not render:", err);
      });
    return () => {
      cancelled = true;
      // A token from a torn-down widget must not outlive it in parent state.
      onToken?.("");
      if (widgetId !== undefined) {
        try {
          window.turnstile?.remove(widgetId);
        } catch {
          // Widget already torn down (e.g. by navigation) — nothing to clean up.
        }
      }
    };
  });
</script>

{#if turnstileSiteKey}
  <!-- Mount point; the effect above renders the widget into it explicitly.
       The min-height reserves the widget's box BEFORE api.js resolves. Without
       it the widget appears out of nothing at a moment nobody controls and
       shoves everything below it — on the contact form, the submit button —
       down, which is a layout shift landing exactly where someone is about to
       click. The iframe is 65px tall (compact: 140px) and sits on a text line,
       which adds 8.6px here: measured 73.6 and 148.6 with Cloudflare's own
       script on 2026-12-26. Scoped inside this `{#if}` on purpose: with no
       sitekey the component still renders nothing at all, so the reserved space
       costs only the environments that get a widget. -->
  <div class="@container">
    <div class="cf-turnstile min-h-[74px] @max-[300px]:min-h-[149px]" bind:this={turnstileEl}></div>
  </div>
{/if}
