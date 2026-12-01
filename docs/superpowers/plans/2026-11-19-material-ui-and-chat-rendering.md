# Material UI and Chat Rendering Implementation Plan

> **For agentic workers:** Continue inline in the existing workspace; preserve the preceding session's uncommitted changes.

**Goal:** Eliminate stale iOS transcript-cell painting and give the existing app a coherent, physical material and navigation system.

**Architecture:** Keep Expo/React Native and existing navigation/state. Extend shared primitives and pure motion geometry, then validate the signed iOS workspace build on the connected phone.

**Tech Stack:** React Native 0.86, Expo 57, Animated, expo-haptics, Vitest, Xcode.

## Tasks

- [x] Record the material, layout, motion and accessibility contract in `apps/mobile/DESIGN.md`.
- [x] Protect transcript cell configuration and update palette contrast expectations without weakening them; code-block surfaces/tokens now share the warm palette.
- [x] Add reduced-motion fallbacks for sheet travel; full-bleed route motion stays excluded per the iPhone 15 regression in `DESIGN.md` §5.
- [x] Apply damped, interruptible motion to shared press controls and sheets; the drawer keeps its existing 1:1 drag contract.
- [x] Unify composer, grouped surfaces and headers through existing theme tokens.
- [x] Run focused tests, full tests (672 passing), type checking, the `DSHRemote.xcworkspace` simulator build and install.
- [x] Inspect real chat and drawer surfaces in light/dark on iPhone 15 (iOS 26.5): settings, appearance preview, session drawer, user bubble, tool cards, code blocks and composer verified; history paging kept the reading position.
