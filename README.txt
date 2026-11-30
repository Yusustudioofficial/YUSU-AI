# YUSU AI — phone-friendly starter

This package contains the YUSU AI mobile-friendly interface and a Node.js backend.

## What works now
- The YUSU AI dashboard opens from `public/index.html`.
- Chat AI can call Gemini after a private API key is configured on the server.
- The backend serves the website and API from the same address.

## What is not connected yet
Music, Voice, Video, Design generation, real user accounts, and Google sign-in are not fully connected. The interface includes these sections, but the server deliberately reports them as not connected instead of pretending to generate files.

## Important security
Never put your Gemini API key in `public/index.html`, browser JavaScript, GitHub, or a screenshot. Add it only as a private environment variable in your hosting provider. Do not send the key to anyone.

## Start on a computer or Node.js hosting service
1. Install dependencies with `npm install`.
2. Set `GEMINI_API_KEY` as a private environment variable.
3. Start with `npm start`.
4. Open the deployed website URL.

## Phone-only next step
You can download this ZIP on Android. Deployment still needs a cloud hosting account that can run Node.js; the phone itself does not need to run the server. We will do the setup one screen at a time. Do not create accounts or paste keys until instructed.
