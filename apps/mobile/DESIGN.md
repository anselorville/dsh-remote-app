# DSH Remote — Material & Motion

## 1. Purpose

DSH Remote is a secure control surface for a remote DeepSeek Harness host. The interface should feel like a durable instrument: quiet, dense enough for work, and spatially continuous. Claude iOS informs the warmth and physical feedback, not its branding or editorial typography.

## 2. Material and colour

- Warm canvas `#F5F4F0`, white work surfaces, warm charcoal ink `#141413`; DeepSeek blue `#4D6BFE` remains the only routine chromatic action colour.
- Dark canvas `#161615`, raised surfaces `#1F1F1D` and `#262624`; separators remain visibly warmer than the content.
- Large surfaces use opaque material, a 1px boundary, and broad low-contrast shadows. Small header icons sit in the bar rather than floating as individual white stickers.
- The composer is a grounded work surface: 26px radius, 12px horizontal inset padding, and a shadow no heavier than a sheet. Sheets use 28px top corners and high elevation; grouped cards use 22px corners.
- No gradients on work surfaces, decorative accent stripes, custom branding from another product, or ornamental looping motion.
- Code blocks use the warm code surface (`#F3F2EE` light, `#1B1B19` dark) and every syntax token clears 4.5:1 against it; the old cool blue-grey code panels are retired.

## 3. Typography and spacing

- Keep the iOS system face with Dynamic Type. Body copy is 15–16px; headings use 600 weight and tight optical tracking. Code remains monospaced.
- Spacing uses the existing 4/8/12/16/20/24/32/40 scale. Do not sacrifice transcript readability or 44px touch targets for density.
- Chinese labels wrap at semantic boundaries where possible; titles truncate rather than displace navigation controls.

## 4. Layout and ownership

- Chat owns one vertical `FlatList`; its cells must not be clipped/recycled into stale frames on iOS. The top bar floats over the transcript and the composer remains anchored to the keyboard-aware dock.
- The session drawer is a continuous side panel over a dimmed, recessed conversation, not a replacement page. Its footer and mode selector remain fixed while its session list scrolls.
- Top-level routes move in a coherent foreground/background pair. Only the foremost active route accepts input or accessibility focus.
- Settings, host management and setup share `Screen`, `GroupCard`, `GroupRow`, `TopBar`, `Button` and `IconButton` rather than one-off card treatments.

## 5. Primitives and states

- `IconButton`: rest, pressed, disabled, filled. On touch-down the glyph/control sinks to 0.88; on release it returns with a damped spring. A filled primary action supplies one light haptic.
- `Button`: rest, pressed, busy, disabled; scale to 0.96 and use one causal haptic on primary/destructive actions. No full-width shrinking that moves sibling layout.
- `SheetModal`: opaque panel and scrim. Enter and exit use the same vertical path, with an optional trigger anchor. An interrupted close can reopen from its current presentation value.
- `RouteLayer`: retain the existing short push. The attempted full-width foreground / recessed predecessor motion caused persistent clipping on the iPhone 15 and is explicitly excluded.
- `HostSessionsDrawer`: retain the existing 1:1 drag and close behavior. No full-screen spring change until that regression has an isolated, device-tested design.

## 6. Motion tokens

- Panel spring: stiffness 260, damping 30, mass 1 (no bounce).
- Press-in spring: stiffness 520, damping 32, mass 0.8; release: stiffness 300, damping 24, mass 0.9.
- Opacity: 160–260ms with the existing expand/retreat curves. No interaction waits for an animation to finish before accepting another command.
- `AccessibilityInfo.reduceMotionEnabled` disables spatial movement. Haptics stay subtle and never repeat for streaming content.

## 7. Accessibility and preservation

- Preserve all localized strings, draft persistence, secure transport, tool interactions and attachment flows. Do not change Host permissions or send queued messages during this redesign.
- Keep screen-reader isolation for inactive routes, named icon controls, and a non-gesture way to dismiss every overlay.
- Test light/dark, narrow phone, long Chinese/English text, interrupted gestures and reduced motion. Avoid Web-only tooling or browser-only dependencies in the native bundle.

## 8. Evidence and accepted debt

- Validate pure motion geometry, native TypeScript, the complete mobile suite, a signed device build, installation and the real chat/drawer surfaces.
- The provided corrupted-transcript screenshot is evidence of the rendering fault, not a visual target. There is no supplied Claude iOS pixel reference; this design intentionally extracts material and motion principles only.
- Browser-specific react-grab/react-scan and Lighthouse are not applicable to this Expo/React Native application. Native rendering and device QA are required instead.
