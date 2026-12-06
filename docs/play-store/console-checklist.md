# Google Play release checklist

Status reflects the workspace audit on 27 November 2026. The 30-day recovery and day-90 purge changes passed local verification. Production still needs those changes and the revised legal pages.

## Start with the client’s Play Console

- [ ] Verify the developer account and confirm the Production page’s testing requirements.
- [ ] Confirm the listing uses `com.tba.askadonai` and choose an unused version code.
- [ ] If the new personal-account rule applies, launch a closed test, keep at least 12 testers continuously opted in for 14 days, collect useful feedback, then apply for production access. Track the production-access decision and the separate release review.

## Backend and public disclosures

- [x] Implement and locally test 30-day recovery, archive and email reuse, and scheduled purge at day 90 for account and child-profile requests.
- [x] Draft the [privacy policy](../legal/privacy-policy.md), [terms](../legal/terms.md), [data collection notice](../legal/data-collection.md), and [Data safety inventory](data-safety.md).
- [ ] Verify how guardian authorization is obtained and recorded. Confirm archive access, safeguarding hold scope, and backup expiry before finalizing retention disclosures.
- [ ] Deploy the updated API, dashboard, and lifecycle worker to the approved GCP project. Verify the production HTTPS host, worker schedule, and logs.
- [ ] Publish the revised legal pages and check the public URLs and in-app links. Test deletion requests and recovery with a disposable production account from the app and public site.
- [ ] Serve valid Android App Links JSON for the Play signing certificate. Test an HTTPS invite on a Play-installed build.
- [ ] Resolve the mobile/backend Firebase project mismatch and verify push delivery. Recheck the deployed dependency bundle for the Prisma advisories found locally.

## Listing, content, and declarations

- [ ] Confirm the final audience age groups reflect parent-managed child profiles. Review the Families requirements for the features and SDKs available to those profiles.
- [ ] Audit the final video catalog on a child profile. Verify YouTube designation, actual player ads and data collection, and update the ads and Data safety answers accordingly.
- [ ] Finalize [listing copy](listing.md), category, and support contact. Upload the icon, feature graphic, and screenshots using the [listing asset guide](listing-assets.md).
- [ ] Complete App content in Play Console, including rating, target audience, ads, Data safety, and public privacy and deletion URLs.
- [ ] Supply stable reviewer credentials with sample activity and clear steps to reach a populated explorer profile.

## Android release and verification

- [ ] Owner prepares the signed release AAB for the current package. Confirm version, target API 36, release permissions, and 16 KB compatibility of the exact upload.
- [ ] Test the Play-installed build on a physical device and a 16 KB Android environment. Cover login, child profiles, lessons, quizzes, invites, push, deletion, cold start, offline use, and permission denial. Check Android 15/16 layouts, back navigation, and accessibility.
- [ ] Review Play’s pre-launch report, fix blocking findings, and submit the production release when eligible.

[Google Play closed testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465) · [Android 16 KB compatibility](https://developer.android.com/guide/practices/page-sizes)
