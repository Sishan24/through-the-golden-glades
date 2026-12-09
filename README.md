# Through the Golden Glades

A simple one-page website for Jaya Roy Chowdhury. No build step, no database, no server.

## Run it
In this folder run `npm start`, then open http://localhost:3000

## Or just double-click
Open `index.html` in a browser. (The contact form needs the site to be online to send.)

## Put it online (free)
Drag this whole folder onto https://app.netlify.com/drop, or push it to GitHub and import the repo on Vercel.

## Messages
The contact form sends to **roychoudhuryjaya7@gmail.com** using FormSubmit.
The very first time anyone sends a message, FormSubmit emails Jaya a confirmation link.
She must click it once. After that every message arrives in her inbox.

## What to edit
| To change | Edit |
|---|---|
| Books, links, covers | `books.js` |
| About text, Instagram text | `index.html` |
| Her photo | put `jaya.jpg` in `media/`, then in `index.html` replace the "Her photo goes here" block with `<img src="media/jaya.jpg" alt="Jaya Roy Chowdhury">` |
| Instagram posts shown live | paste post links into `INSTAGRAM_POSTS` in `books.js` |
| Mood buttons | `MOODS` in `books.js` |
| Dreamy video | save the Higgsfield video as `media/dream.mp4` |
| Colours | the first lines of `styles.css` |
