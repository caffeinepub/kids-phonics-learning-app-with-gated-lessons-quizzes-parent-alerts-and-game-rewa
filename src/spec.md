# Specification

## Summary
**Goal:** Move the pairing code (principal) display from the Child Home page to the Parent Dashboard after sign-in.

**Planned changes:**
- Remove the “Your Pairing Code” card from `frontend/src/pages/ChildHome.tsx` and delete any related helper logic that computes/displays `identity.getPrincipal().toString()`.
- Add a pairing-code card/section to the Parent Dashboard’s Children tab in `frontend/src/pages/ParentDashboard.tsx` that displays the signed-in parent’s principal with a clear “pairing code to share” label and copy-friendly styling (selectable, monospace, wraps without overflow).

**User-visible outcome:** Children no longer see a pairing code on their Home screen; parents can view and copy their pairing code from the Parent Dashboard (Children tab) to share for pairing.
