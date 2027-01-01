# Database & Local Storage

**Status:** Cloud database intentionally excluded per user instruction. All state persists locally on-device via `shared_preferences`.

## Local Storage Keys

| Key | Purpose | Retention |
|---|---|---|
| `draco_calculator_history_v1` | JSON array of evaluated calculations | Capped at 60 items, inline Undo on Clear |
| `draco_calculator_memory_v1` | Numeric memory register (`MC/MR/M+/M-/MS`) | Persists across restarts |
| `draco_pref_theme_family_v2` | Classic vs. DRACO theme family | Device-specific |
| `draco_pref_appearance_v2` | Light / Dark / Follow System mode | Device-specific |
| `draco_pref_language_v2` | `en` / `ta` / `system` | Device-specific |
| `draco_pref_reduced_motion_v2` | Reduced-motion accessibility flag | Device-specific |
| `draco_pref_text_scale_v2` | Font scale multiplier (0.85–1.35) | Device-specific |

Temporary section dimensions, active focus mode, and open overlays stay in runtime memory only and reset on reload.
