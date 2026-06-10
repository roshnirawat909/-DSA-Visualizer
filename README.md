# DSA Visualizer

This repository contains an intelligent system that transforms any Data Structures & Algorithms (DSA) description or code into a visual 3D animated tutorial using generative AI. Students can submit algorithm text or code and receive immediate, interactive, visual explanations.

## Structure

- `backend/` – Express API for processing input, interacting with AI services, and generating animation data
- `frontend/` – Next.js application where users enter algorithms and view the resulting 3D animations

## Getting Started

1. Install dependencies in both `backend` and `frontend` (backend now uses MongoDB, bcrypt, and JWT).
3. Configure environment variables for AI API keys. Copy `.env.example` to `.env` at the project root and set `OPENAI_API_KEY`.

4. Start development servers:
   - Backend: `npm run dev` (inside `backend`)
   - Frontend: `npm run dev` (inside `frontend`)

### How it works

- **Backend** uses OpenAI's Chat Completion API to transform text/code into a JSON object containing `explanation` and an `animation` array. Each animation step can include:
  - `overlay`: optional text to display above the animation
  - `objects`: an array of element descriptors, each with:
    * `id` – unique identifier
    * `type` – `box` or `sphere` (extendable)
    * `x`, `y`, `z` – position
    * `color` – hexadecimal or color name
    * `size` – uniform scale (optional)
    * `label` – text label shown on/near the object (optional)

  Example step:
  ```json
  {
    "overlay": "Comparing elements at indices 0 and 1",
    "objects": [
      {"id":"a0","type":"box","x":-1,"y":0,"z":0,"color":"#ff0000","label":"5"},
      {"id":"a1","type":"box","x":1,"y":0,"z":0,"color":"#00ff00","label":"3"}
    ]
  }
  ```
- **Frontend** submits algorithm input and displays the generated explanation and raw animation data. When animation steps are returned, the `Visualizer` component renders or updates multiple 3D objects, shows labels, manages overlays, and supports custom shapes/colors.

### Demo & Samples

The UI includes a **Load Demo** button which populates a hard-coded example animation illustrating array elements moving and a pointer sphere. You can use this to verify the 3D rendering works without calling the backend.

Playback controls are now available under the preview: **Play**, **Pause**, **Prev**, **Next**, and **Reset** allow you to step through the animation manually. A slider permits scrubbing to a specific step (with step count displayed) and is synchronized with controls. You can also **Download JSON** to save the generated animation data locally or **Record Video** (WebM) using the built‑in canvas recorder; click **Stop Recording** to download the clip.

Each generation is stored in a simple history panel (persisted via `localStorage`), enabling you to revisit previous algorithm inputs and results.

You can override the OpenAI model used by setting `OPENAI_MODEL` in `.env` (e.g. `gpt-4o`, `gpt-4-turbo`, etc.) to experiment with different capabilities.

To author your own animations via AI, make sure each step roughly follows the structure shown above; the backend prompt encourages this format but may need refinement based on the model's output.

Feel free to extend the schema with properties like `visible`, `rotation`, `opacity`, `transition`, or custom geometry types as your animation engine grows.  The current build also supports `arrow` objects for pointers, and you might add your own types by tweaking `Visualizer.createMesh()`.

### User Accounts & Cloud History

Authentication now uses JWT tokens and MongoDB for storage. Passwords are hashed with bcrypt and user data is persisted in a `users` collection. Endpoints include:

- `POST /login` – register/login, returns `{ user, token }`.
- `GET /me` – validate token and return username.
- `GET /history` – returns the authenticated user's history.
- `POST /history` – save a new animation entry (shareId generated if missing).
- `GET /share/:id` – public route to fetch a shared animation by ID.

Frontend stores the JWT in `localStorage` and includes it in `Authorization` headers.  History is fetched from the server when logged in and also kept locally for offline use.

A basic profile page is available at `/profile` showing saved tutorials and a share link for each. History list items now include a **Share** button that copies a URL which anyone can open to view the animation without logging in.

The backend is wired to MongoDB via `MONGODB_URI` (see .env), and JWT settings are controlled via `JWT_SECRET`. This setup can be extended with OAuth, a SQL database, or a more full-featured user model.

### Future Ideas

- **Sharing links**: generate URLs that preload a saved animation.
- **Video workflows**: longer recordings may exceed browser memory; consider server-side rendering or exporting frames for stitching with ffmpeg. WebM clips recorded here can be converted to MP4 using a command like:
  ```bash
  ffmpeg -i animation.webm -c:v libx264 output.mp4
  ```

You can extend the format and rendering logic as needed to create more complex tutorials.
