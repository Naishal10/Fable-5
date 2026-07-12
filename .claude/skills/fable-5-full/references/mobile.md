# Mobile — native, cross-platform, and mobile-web that feels native

Read when the target is a mobile app (native, React Native/Expo, Flutter), a PWA, or a mobile-first web app. Everything in frontend.md and the micro-audits still binds; this adds what mobile changes.

## Platform decision (make it explicitly, in the report)
- **Native (Swift/SwiftUI, Kotlin/Compose):** platform-perfect feel, full API access, two codebases. Choose for gesture-heavy, performance-critical, or platform-deep (widgets, watch, background) products.
- **React Native/Expo or Flutter:** one codebase, near-native feel when disciplined. Choose for product apps (CRUD, feeds, commerce) with small teams. Expo unless a native module forces bare workflow.
- **PWA / mobile web:** no store, instant updates, weakest device access (iOS especially: no push-before-install prompts nuance, storage eviction). Choose for reach and low-commitment use; design install prompts honestly.
- The classic failure is choosing cross-platform then fighting it with per-platform forks everywhere — if >20% of screens need platform forks, the choice was wrong.

## Platform conventions are law, not suggestions
- **Navigation:** iOS = stacks with left-edge swipe-back (NEVER break it) + bottom tab bar; Android = same plus the system back button/gesture, which must do the right thing on EVERY screen (modals close, don't navigate; double-back-to-exit on the root only). Web-style hamburger-everything reads as a port.
- **Type:** respect platform faces and Dynamic Type/Font scale — the app must be usable at largest accessibility sizes (test it; truncated buttons at XL type is the #1 native a11y fail).
- **Controls:** platform pickers, switches, date/time inputs, share sheets, and pull-to-refresh — custom versions of these must be BETTER, not just brand-colored.
- **Safe areas & cutouts:** every screen honors notches, home indicators, punch-holes, and rounded corners (`safe-area-inset-*`, SafeAreaView) — including landscape and modals.
- **Haptics:** confirm meaningful actions (success, destructive, selection changes) with the platform's haptic vocabulary; never haptic-spam scrolling.

## Touch, gesture, keyboard
- Targets ≥44pt (iOS) / 48dp (Android); dense rows get whole-row targets.
- Gesture conflicts resolved deliberately: horizontal carousels inside vertical scroll, swipe-to-delete vs swipe-back, map pans inside sheets — test each nesting.
- Swipe actions come with a visible alternative (long-press menu or edit mode) — gestures are accelerators, never the only path.
- **Keyboard is the biggest mobile-form failure zone:** the focused input must never be covered (scroll-into-view above the keyboard), the right keyboard type per field, return-key label meaningful (Next/Done/Search), keyboard dismisses on scroll or tap-out deliberately, and the layout must not jump when it appears (test every form with the keyboard up).
- Text selection, copy/paste, and autofill (iOS keychain, Android autofill service) work in every input — `textContentType`/`autofillHints` set.

## Mobile app architecture
- **Process death is normal (Android especially):** every screen restores from cold — scroll position, form drafts, navigation stack. Test: background the app, kill it from the OS, reopen; landing on a reset home screen with lost work is a defect.
- **Offline-first for anything used on the move:** local store (SQLite/MMKV/AsyncStorage tiering) as the source of truth, sync in the background, conflict policy chosen (last-write-wins vs merge vs prompt) and documented. Airplane-mode the app mid-flow: everything readable stays readable, mutations queue with visible pending state, sync-on-reconnect verified.
- **Deep links & universal links:** every core screen addressable; cold-start deep link lands correctly WITH back-stack sanity; test from a killed state, not just foreground.
- **Push notifications:** permission requested in context (after value shown, never at first launch), payloads open the right screen (killed-state test again), badge counts truthful, and a notification-settings screen exists in-app.
- **Background limits respected:** uploads/downloads via the platform's background transfer APIs, not a prayer; timers and sockets die in background — design around it.

## Mobile performance discipline
- Cold start <2s to interactive content (measure, don't hope); splash → skeleton, never splash → blank → jump.
- Lists virtualized ALWAYS (FlatList/LazyColumn/RecyclerView); stable keys; images sized+cached (no full-res photos into 80pt cells); scroll at 60fps on a mid-range Android, not a Pro Max.
- Main/UI thread sacred: JSON parsing, image work, and DB off-thread; React Native — beware the bridge (batch updates, avoid inline closures in hot lists).
- App size watched (App Store cellular limits, Android Go realities); assets on demand where big.
- Memory: image-heavy screens tested under pressure (backgrounded apps get killed by leaks first).

## Mobile-specific states & interruptions (test each, on device)
- Rotation (or lock it deliberately), split-screen/foldables (Android), slide-over (iPad).
- Interruptions mid-flow: incoming call, notification pull-down, app switch during payment/upload — state survives.
- Permission states: granted / denied / denied-forever / limited (iOS photos) — each has designed UX (a "denied" state that dead-ends without a path to Settings is a defect).
- Connectivity: offline, flaky (packet loss, not just off), captive portals; slow-network skeletons.
- Low battery mode (timers throttle), low storage (writes fail — handled?).
- Dark mode + Dynamic Type + reduced-motion + VoiceOver/TalkBack pass on every shipped screen.

## Release realities
- Crash reporting + ANR monitoring wired before v1 (a mobile bug can't be hotfixed — store review takes days; web-style "ship and patch" doesn't exist).
- Forced-update mechanism from day one (minimum-version check with a kind upgrade screen) — you WILL need to kill an old client someday.
- Phased rollout + feature flags for risky changes; OTA (Expo Updates/CodePush) for JS-level fixes within store rules.
- Store review rules internalized early: payment rules (IAP vs external), permission purpose strings, demo account for review.

## Mobile micro-audit (run on a real device or accurate simulator)
1. Swipe-back works everywhere (iOS); system back correct everywhere (Android).
2. No screen covered by notch/home-indicator; landscape included.
3. Keyboard never covers the focused input; layout doesn't jump; right keyboard per field.
4. Kill-and-restore: no lost drafts, no reset navigation.
5. Airplane mode mid-flow: readable content, queued mutations, honest pending UI.
6. Deep link from killed state → right screen, sane back stack.
7. Push permission asked in context; notification tap → right screen (killed-state).
8. Largest Dynamic Type: every button label and row still usable.
9. VoiceOver/TalkBack: every interactive element labeled, order sensible, custom gestures have accessible alternatives.
10. 60fps scroll on a mid-range Android device in the heaviest list.
11. Cold start timed; splash-to-content without blank flashes.
12. Rotation/foldable/split-screen don't lose state or break layout (or orientation is locked deliberately).
13. Permission-denied paths designed, with a route to Settings.
14. Images cached (scroll up = instant, no re-fetch flash); no full-res in thumbnails.
15. All tap targets ≥44pt/48dp (audit the icon buttons).
16. Interruption mid-payment/upload resumes or fails safely — never double-charges (pairs with backend audit #49).
17. App icon, splash, and store screenshots exist for all required sizes; version/build numbers sane.
18. Battery: no wake locks/timers left running after backgrounding (energy profiler pass).
