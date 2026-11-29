/* NAUX PARTY online setup. See README step 1-3.
   The Firebase web config below is NOT a secret: your database rules protect the data.
   The YouTube key is public too, so restrict it to your site's address in Google Cloud (README step 4). */
window.NAUX_FIREBASE = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT",
  appId: "YOUR_APP_ID"
};
window.NAUX_YT_KEY = "YOUR_YOUTUBE_API_KEY";
