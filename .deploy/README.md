# Deploy to butlers-web.co.uk

This folder builds the copy of these sites that is served at https://butlers-web.co.uk (Firebase Hosting, project `butlers-web-home`).
The GitHub copies stay live as the fallback; `/bw-move.js` sends visitors to the new address when it is answering.

- `build.sh` clones the eight site repositories and assembles them into `public/` in the same folder layout as github.io.
- `rewrite.py` points links between the sites at butlers-web.co.uk (rugby links at ergsrugby.butlers-web.co.uk; past-paper links stay on GitHub).
- `refiles.py` recalculates Glitch Protocol's file list after the links are rewritten.
- `firebase.json` is the hosting configuration.
- `.github/workflows/deploy-butlers-web.yml` checks every 15 minutes and runs the build and deploy when any of the eight repositories has changed.
  It needs the repository secret `FIREBASE_SERVICE_ACCOUNT` (a Firebase service-account key).
