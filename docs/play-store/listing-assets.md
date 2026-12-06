# Play Store listing assets and emulator capture

Use **Play Console → Grow users → Store presence → Main store listing → Graphics**. Export the icon, feature graphic, and screenshots as separate files.

| Asset | What to upload | Teen Bible Adventures plan |
|---|---|---|
| **App icon** | Required. Exactly **512 × 512 px**, 32-bit PNG with alpha, up to **1,024 KB**. | Start with `mobile_/android/store/playstore-icon.png`. Check the export dimensions and inspect it at small size. Use the full square artwork and let Play apply its own mask and shadow. |
| **Feature graphic** | Required. Exactly **1024 × 500 px**, JPEG or 24-bit PNG without alpha. | Create a landscape banner with a warm off-white background and the app’s existing navy and gold. Use one focal graphic based on the Bible quest experience. Keep the focal point and any short title near the center so overlays and cropped layouts leave them visible. Avoid pricing, rankings, store badges, or third-party logos. |
| **Phone screenshots** | Upload **2–8**, PNG or JPEG, up to **8 MB each**, with both sides **320–3840 px**. Use portrait **9:16** or landscape **16:9**. | Capture **four 1080 × 1920 px portrait PNGs** for a consistent set. The first two should show the Explorer home and a weekly quest. Follow with a quiz and a crossword or matching activity. |
| **Tablet and Chromebook screenshots** | Check the listing’s large-screen requirements. If supplying this set, Google lists at least four, in 9:16 or 16:9, between 1080 and 7680 px. | Capture from an actual large-screen emulator profile. Show the layout users will see on that device type. |
| **Preview video** | Optional. Add a YouTube URL if using this slot. | Add later only if there is a short, accurate preview of the app. |

## Capture on the emulator

1. Start a portrait phone emulator with **1080 × 1920 px** resolution and GPU acceleration. Hide debug overlays and use the release-candidate UI with synthetic names, scores, and group data.
2. Sign in with a populated explorer profile. Open each screen, wait for images to render, then use the emulator’s **Take Screenshot** button. Save the originals in capture order.
3. Open each export at full resolution. Check the dimensions, file size, legibility, loading state, and safe areas. Exclude account emails, real child data, invite codes, and notifications. If the emulator captured a different ratio, use a 16:9 profile and recapture to preserve the original layout.
4. Create the banner separately from the screenshot exports. Preview it at small size and against a white background. Confirm the final file is opaque and exactly 1024 × 500 px.
5. Upload in order and preview the listing. Add short, descriptive alt text where Console offers it. Examples include “Explorer home showing the weekly Bible quest” and “Multiple-choice Bible quiz with four answer options.”

| Order | Suggested filename | Screen to capture |
|---|---|---|
| 1 | `01-explorer-home.png` | Populated explorer home with the current quest visible |
| 2 | `02-weekly-quest.png` | Weekly quest with its activities visible |
| 3 | `03-bible-quiz.png` | A readable question and its options |
| 4 | `04-bible-puzzle.png` | A playable scripture crossword or matching puzzle |

[Google Play preview asset specifications](https://support.google.com/googleplay/android-developer/answer/9866151)
