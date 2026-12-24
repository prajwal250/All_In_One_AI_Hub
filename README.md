# All In One AI Hub (Frontend)

One web workspace to create, transform and chain **text, images, video and documents** with AI. Any result can be sent straight into the next space.

**Backend:** `AI_Hub_Backend` (Node.js and Python)

## The ten AI spaces

| Input | Text output | Image output | Video output |
|---|---|---|---|
| Text | Text → Text | Text → Image | Text → Video |
| Image | Image → Text | Image → Image | Image → Video |
| Video | Video → Text | Video → Image | Video → Video |

The tenth is **Document**: describe what you need, optionally attach source files (code, text, PDF, Office, CSV, images, audio, video), and get downloadable files back.

## Free tools (no AI)

- **Video Clipper:** trim a video or export a frame, with volume, resolution and format options.
- **Video Merger:** join images and videos in order, with speed and image duration controls.
- **Image Editor:** rotate, flip, crop, adjust and export images.

These work without signing in and are not saved to history.

## Accounts, history and plans

- Google sign-in is required for the AI spaces.
- Each account has a private generation history, with delete, clear and import options.
- Accounts can be deleted from the header.
- The free plan has a set number of AI generations and can show ads. **Pro** gives unlimited generations without ads.
- Pro is paid by UPI (QR code, app link or copied link). The user submits the 12-digit UTR, and the owner verifies it manually. Redeem codes and cancellation are supported. Payments are non-refundable.

## Tech stack

HTML, CSS and vanilla JavaScript with no build step. Firebase Authentication and Analytics (compat SDK 10.11.0), IndexedDB for drafts, `localStorage` for preferences, and Google AdSense.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Layout for all spaces, tools, history and plan panels |
| `AI_Hub_Beautifier.css` | Responsive styling, including reduced-motion support |
| `AI_Hub_Mechanism.js` | Sign-in, API calls, uploads, previews, editor, history and billing UI |
| `AI_Hub_Icon.png`, `Creator_Photo.jpg` | Images |

## Run locally

1. Start the backend on port 3000.
2. Serve this folder:

```bash
npx serve -l 5500
```

3. Open http://localhost:5500.

On `localhost` or `127.0.0.1` the page calls `http://localhost:3000`; elsewhere it calls the hosted backend. To use your own server, change `API_ORIGIN` in `AI_Hub_Mechanism.js`.

The page gets its Firebase settings, limits, models and options from the backend, so it needs a running backend to work fully. Add your domain to Firebase's authorised domains and set the backend's `CORS_ORIGIN` to match.

## Deployment

Any static host works, such as GitHub Pages. All required files are in the repository root.

## Author

**Prajwal Das**, B.Tech CSE · [LinkedIn](https://www.linkedin.com/in/prajwal250/)
