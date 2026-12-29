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

## App Store review checklist (what Apple requires)
Already in the app:
- Delete my account: Menu > Account and privacy > Delete my account (Apple guideline 5.1.1(v)).
- Privacy Policy link inside the app (menu) and at /privacy. Support page at /support.
- Push notifications (a real native feature, helps with guideline 4.2).
- No in-app purchases and no third party sign in, so no extra Apple requirements there.

You do in Xcode and App Store Connect:
1. Info.plist usage strings (the app records voice messages and can attach files):
   - NSMicrophoneUsageDescription: "Pivot Co. uses the microphone so you can send voice messages to your coach."
   - NSPhotoLibraryUsageDescription: "Pivot Co. lets you attach photos and files to messages and tasks."
   - NSCameraUsageDescription: "Pivot Co. lets you take a photo to attach to a message."
2. App icon 1024x1024 with no transparency and no rounded corners.
3. Screenshots: iPhone 6.9 inch (1320x2868) and 6.5 inch. Take them in the simulator.
4. App Privacy answers in App Store Connect: contact info, user content, usage data, linked to the user, used for app functionality, not used for tracking.
5. Support URL: https://YOUR-DOMAIN/support. Privacy Policy URL: https://YOUR-DOMAIN/privacy.
6. Age rating: 4+ is fine.
7. Review notes (paste this): "Pivot Co. is a private portal for the coaching and consulting clients of Pivot Co. There is no public sign up, accounts are created by the coach. Use the demo login below. The app has push notifications, in app messaging with voice notes, goals, tasks and weekly check-ins. Account deletion is under Menu > Account and privacy." Then the demo email and password.
8. Demo login: in the portal go to Clients and press "App Store review login". It makes a demo client with fake data and shows the password once. Press it again any time to reset the password.
9. Set `server.url` in `capacitor.config.ts` to the same live address you keep in Vercel before you build.
