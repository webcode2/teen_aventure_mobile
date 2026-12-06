# Signing keys (git-ignored)

Put the app's private signing files in this folder. Git ignores everything here
except this README and `.gitignore`, so keys never reach the public repo.

| File | What it is |
|---|---|
| `upload-keystore.p12` (or `.jks`) | Android upload key for `com.tba.askadonai` in the client's Play Console |
| `AuthKey_XXXXXXXXXX.p8` | Optional: Apple APNs key, kept here until it is uploaded to Firebase |

Point `android/key.properties` at the keystore. The path is relative to
`android/app`:

```properties
storeFile=../keys/upload-keystore.p12
keyAlias=upload
storePassword=...
keyPassword=...
```

Keep a backup of the keystore and its passwords somewhere safe outside this
machine. A lost upload key has to be reset through Play Console support.
