# Publishing CampusPulse on Google Firebase Hosting

Follow these steps in your local terminal to publish CampusPulse to a public `https://<your-project-id>.web.app` URL:

1. **Download the project from Google AI Studio**
   - Click the **Download** / **Export** option in the AI Studio toolbar to download the project ZIP, then unzip it and open a terminal inside the project folder.

2. **Install dependencies & build the production bundle**
   ```bash
   npm install
   npm run build
   ```
   This compiles the app into the `dist/` folder (including all CSS, JS, and local images).

3. **Install the Firebase CLI** (requires Node.js 18+)
   ```bash
   npm install -g firebase-tools
   ```

4. **Sign in with your Google account**
   ```bash
   firebase login
   ```

5. **Create or select a Firebase project**
   - Either create a new project in the [Firebase Console](https://console.firebase.google.com/) or run:
     ```bash
     firebase projects:create my-campuspulse-app
     ```
   - Link your local folder to that project (`firebase.json` is already configured):
     ```bash
     firebase use --add
     ```
     Select your project from the list and give it an alias like `default`.

6. **Deploy publicly**
   ```bash
   firebase deploy --only hosting
   ```

When deployment completes, Firebase prints your public **Hosting URL** (for example, `https://my-campuspulse-app.web.app`), which anyone can open directly in Chrome.
