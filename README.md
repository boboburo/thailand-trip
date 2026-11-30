# Thailand trip to-dos (Firebase version)

Folder layout:

```
thailand-trip/
  firebase.json      settings for Firebase
  firestore.rules    who can change what in the database
  public/index.html  the app itself
```

## First-time setup (about 5 minutes)

Put this folder at `~/dev/thailand-trip`, then in Terminal:

```
cd ~/dev/thailand-trip

# 1. Make a Firebase project. The ID must be unique across all of Firebase:
#    if it's taken, add a few letters or numbers to the end and try again.
firebase projects:create brian-thailand-trip --display-name "Thailand trip"
firebase use brian-thailand-trip

# 2. Register the web app (this lets the page find its settings automatically)
firebase apps:create web "Thailand trip"

# 3. Create the database (europe-west1 is Belgium, the closest to Dublin)
firebase firestore:databases:create "(default)" --location=europe-west1

# 4. Put it live
firebase deploy
```

When the deploy finishes it prints a **Hosting URL**, something like
`https://brian-thailand-trip.web.app`. Send that link to Eoin and Joanna.

If step 3 says the command isn't recognised, create the database in the browser instead:
console.firebase.google.com → your project → Build → Firestore Database → Create database →
pick "europe-west1" → "Start in production mode". Then run `firebase deploy`.

## Updating the app later

Edit `public/index.html` (or ask Claude to), then:

```
cd ~/dev/thailand-trip
firebase deploy --only hosting
```

The tasks are stored in the database, not in the file, so redeploying never deletes them.

## Changing the names

Near the bottom of `public/index.html`, edit this line, then deploy:

```
const NAMES = ['Brian', 'Eoin', 'Joanna'];
```

## Adding it to a phone home screen

iPhone: open the link in Safari → Share → Add to Home Screen.
Android: open it in Chrome → ⋮ menu → Add to Home screen.
