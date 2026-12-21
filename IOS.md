# iPhone app (Capacitor)

The iPhone app is a thin native shell around the live website, so anything done in the
app shows on the web (and the other way round). The portal pages refresh themselves when
the app is reopened and every minute while it is open.

## One-time setup (needs a Mac with Xcode and an Apple Developer account)
1. `npm install`
2. Edit `server.url` in `capacitor.config.ts` to your live domain.
3. `npx cap add ios`
4. `npx cap open ios`, then in Xcode set your Team under Signing & Capabilities.
5. Add an app icon (1024x1024) in `ios/App/App/Assets.xcassets/AppIcon`.
6. Product > Archive, then upload to App Store Connect and submit for review.

## Notes
- Website changes go live for the app as soon as Vercel deploys. No App Store review is needed for those.
- Apple may reject an app that is only a website. Push notifications are built in, see below.

## Push notifications
The code is done. To switch it on:
1. In Xcode, Signing & Capabilities, add **Push Notifications** (and Background Modes > Remote notifications).
2. At developer.apple.com > Keys, create a key with **Apple Push Notifications service (APNs)** enabled. Download the `.p8` file and note the Key ID and your Team ID.
3. In Vercel, add environment variables: `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_PRIVATE_KEY` (paste the whole contents of the .p8 file). Use `APNS_SANDBOX=1` only for test builds run from Xcode.
4. Redeploy, install the app, sign in, and allow notifications when asked. Messages and tasks from you then pop up on the client's phone, and client messages pop up on yours.
