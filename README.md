# Lucy's Bat Mitzvah

The website for Lucy Appleby's bat mitzvah on March 20, 2027 in Park Slope, Brooklyn. Under the sea theme, matched to the save the date card.

Right now the site does three jobs:

1. **Checks everyone's contact info.** Each household gets a personal email, "Contact info up to date?", that shows what we have for them (address, phone, email, and family with relationships). When everything is there it offers Confirm info and Update info. Anything missing is marked "We still need this" and the button becomes Add missing info, so people fill it in rather than confirm an incomplete card. When we have no address, it asks for their contact info instead.
2. **Meet Lucy** (`/`), a fun page linked from the save the date card: a hello from Lucy, photos of her with her friends and family, an 8-bit video game of her growing up that you walk through with the arrows, a message in a bottle, "Invitation to follow. Stay tuned!", and a small Where to stay card at the bottom (Hotel Le Bleu, with the phone number and the room block code). Lucy also plays hide and seek down the page as an easter egg. It stays behind a "Coming soon" page with a small game (Pearl dive, with a shared top 10 of arcade style initials) until it is switched on in the admin.
3. **An admin** for the guest list, the contact emails, and the Meet Lucy switch.

RSVPs by personal link, hotels, and the schedule come later. The database tables for RSVPs already exist.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:5173. The admin is at http://localhost:5173/admin.

| Command | What it does |
| --- | --- |
| `npm run dev` | Site with hot reload. Email sending is not available in this mode. |
| `npm run build` | Production build into `dist/`. |
| `npm run preview:cf` | Build, then run the way Cloudflare does, including the email function. |
| `npm run deploy` | Build and deploy to Cloudflare Pages with Wrangler. |
| `npm run db:link` | One time: connect the Supabase CLI to the hosted project. |
| `npm run db:push` | Apply new files in `supabase/migrations/` to the hosted database. |
| `npm run db:new <name>` | Create an empty migration file. |
| `npm run photo -- <image> <name>` | Make web sizes of a photo in `public/photos/`. |
| `npm run journey` | Redraw the 8-bit game art. See "The video game" below. |
| `npm run email-art` | Redraw the email heading and footer pictures (needs `npm run dev` running). |
| `node scripts/render-movie.cjs` | Export `/movie` as an MP4. See "The movie" below. |

`npm run journey`, `npm run email-art`, and the movie export need Playwright with Chromium, one time: `npm i -D playwright && npx playwright install chromium`. The movie also needs ffmpeg.

## How it is built

- **Frontend:** Vite and Vue 3, built to static files.
- **Data:** Supabase (project `vmiubhxtijtsunqouwvk`). There is no server of our own.
- **Hosting:** Cloudflare Pages. One Pages Function sends email through CloudMailin.

```
index.html
shared/public-config.js     Site address, Supabase URL and publishable key (public values only)
src/
  content.js                Every word and photo choice on the public pages
  Home.vue                  The page at /: Meet Lucy when switched on, Coming soon when off
  Dive.vue                  Meet Lucy
  ComingSoon.vue            Coming soon, with the Pearl dive game (components/coming-soon/)
  ContactPage.vue           The contact page at /address and /i/<token>
  Movie.vue                 The animated save the date at /movie
  components/               One file per section of Meet Lucy, plus LucyPeek.vue (a hiding spot) and FoundCounter.vue
  components/journey/       The 8-bit video game ("How I got here")
  lib/supabase.js           Supabase client
  lib/state.js              Lightbox and reduced motion
  lib/hideSeek.js           Hide and seek on Meet Lucy: spots, timing, what was found
  lib/tap.js                Mouse clicks and finger taps anywhere on the page, as one signal (used by LucyPeek.vue)
  lib/contact.js            The contact card (address, family, what is missing), shared by the page, email, and admin
  admin/                    The admin, loaded only at /admin
  admin/emailTemplate.js    The contact email, its follow up, and the save the date email
  styles/                   base.css (shared), dive.css, address.css, admin.css
functions/api/send-email.js CloudMailin sender, admin only
public/art/                 Illustrations cut from the save the date
public/photos/              Web sizes of the family photos
public/journey/             8-bit scenery and sprites (made by npm run journey)
public/email/               Email heading and footer pictures (made by npm run email-art)
supabase/migrations/        Database schema
scripts/                    Photo resizer, game art, email art, movie export
exports/                    Rendered videos (not committed)
reference/                  Original photos and the card (not committed)
```

### Pages

| Path | Who it is for |
| --- | --- |
| `/i/<token>` | One household, from its email. Shows everything we have for them and asks "Still correct?". Confirm info saves that it is right and says "Thanks <first name>!"; Update info opens a form filled in with what we have, where they can also add or remove family. With no address on file the form opens right away. |
| `/address` | Anyone. The shared contact form for people we have no email for. Answers land in Admin > Inbox. |
| `/` | Meet Lucy, the link for the save the date card. Shows "Coming soon" and Pearl dive until it is switched on (Admin > Guest list). Signed in admins always see the real page, with a note at the bottom. |
| `/movie` | A 32 second animated save the date. |
| `/admin` | The family. Email and password sign in. |

The email buttons go to `/i/<token>?answer=yes` and `/i/<token>?answer=no`, so one tap from the email confirms the info or opens the form.

Each household has one main contact (the first person, unless you pick another in the guest list). Everyone else is listed under Family with their relationship to the main contact.

## Security model

- Every table has row level security turned on.
- Visitors cannot read or write any table. The one exception is published rows of `lucy_posts`.
- Visitors act only through database functions: `get_invite`, `confirm_info`, `submit_contact`, `send_bottle`, `get_public_bottles`, `get_site_status`, `get_pearl_scores`, `submit_pearl_score`.
- `get_invite` returns a household's contact card (envelope name, address, phone, email, the main contact's name, and family names with relationships) to whoever holds that household's personal link, so they can check it. Notes, groups, and other households are never returned, and nothing is returned without a valid token.
- `submit_contact` with a personal token updates that household right away, including adding and removing family members. Every send is also kept in `address_submissions` as a record.
- The Coming soon switch is checked in the browser. Meet Lucy's code is only downloaded when it is shown, but its photos in `public/photos/` can still be opened by exact address.
- Admins are Supabase Auth users whose email is in the `admins` table.
- The site asks search engines and AI crawlers not to index, archive, or train on it: `robots.txt` blocks every crawler and names the AI ones, `index.html` has robots, googlebot, and bingbot meta tags, and `public/_headers` sends the same rules as an `X-Robots-Tag` header on every response, pictures included. These are requests that well behaved bots follow. Cloudflare's bot settings (see Deploy) block the rest. Anyone with the link can still open it.
- The canonical address is `https://www.lucybatmitzvah.com` (the `canonical` link in `index.html` and `SITE_URL`). The bare domain redirects to it.

## First time setup

### 1. Create the admin login

1. In the Supabase dashboard open **Authentication > Users > Add user > Create new user**. Enter the email and a password and leave **Auto Confirm User** on.
2. Open the **SQL Editor** and run, with the same email:

   ```sql
   insert into public.admins (email) values ('you@example.com');
   ```

3. Recommended: under **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**.

Repeat steps 1 and 2 for each person who should have access.

### 2. Database changes

Every file in `supabase/migrations/` is already applied to the hosted project, through `20261112030000_pearl_scores.sql`. To change it:

```sh
npm run db:link          # one time, asks for the database password
npm run db:new add_something
# edit the new file in supabase/migrations/
npm run db:push
```

The first `db:push` re-runs the existing migrations. They are written to be safe to run again.

### 3. Deploy to Cloudflare Pages

Connect the GitHub repo once, and every push to `main` deploys on its own.

1. In the Cloudflare dashboard open **Workers & Pages > Create > Pages > Connect to Git** and pick `eappleby/lucy-bat-mitzvah`.
2. Production branch `main`, framework preset **None**, build command `npm run build`, build output directory `dist`, root directory blank. `.node-version` tells the build to use Node 22, which Vite needs.
3. **Save and Deploy.** The site comes up at `https://lucy-bat-mitzvah.pages.dev` (or a similar name if that one is taken).
4. In the Pages project open **Custom domains** and add `www.lucybatmitzvah.com` and `lucybatmitzvah.com`.
5. In the `lucybatmitzvah.com` zone open **Rules > Redirect Rules**, create a rule from the **Redirect from root to WWW** template, and deploy it.
6. In the zone open **Security > Bots** and turn on **Block AI bots** (all pages) and **Bot Fight Mode**.

The site's address is `SITE_URL` in `shared/public-config.js` (`https://www.lucybatmitzvah.com`). Personal links, the shared `/address` link, and the pictures in emails always use it, so they are right even when the admin is opened on localhost or `pages.dev`. Change it there if the domain ever changes.

`wrangler.toml` is the source of truth for the project's settings, so the dashboard shows some fields as read only. That is expected.

To deploy from this machine instead: `npx wrangler login` once, then `npm run deploy`.

### 4. Connect CloudMailin

In the Pages project open **Settings > Variables and Secrets** and add these for **Production**:

| Name | Type | Value |
| --- | --- | --- |
| `CLOUDMAILIN_SMTP_URL` | Secret | The SMTP URL from CloudMailin, `smtp://USERNAME:PASSWORD@smtp.cloudmta.net:587?starttls=true` |
| `EMAIL_FROM` | Text | `Lucy <itsmelucy@lucybatmitzvah.com>` |
| `EMAIL_REPLY_TO` | Text | `Evan <lucysdad@lucybatmitzvah.com>` (optional) |
| `CLOUDMAILIN_TEST_MODE` | Text | Optional. `true` makes CloudMailin check each message without delivering it. |

Instead of the URL you can add `CLOUDMAILIN_SMTP_USERNAME` and `CLOUDMAILIN_SMTP_PASSWORD` as two secrets. The function sends through CloudMailin's HTTP API, which takes the same username and password.

From the command line: `npx wrangler pages secret put CLOUDMAILIN_SMTP_URL` (and so on) from this folder.

Redeploy after adding them. To test locally, copy `.dev.vars.example` to `.dev.vars`, fill it in, and run `npm run preview:cf`.

The admin sends 25 emails per request because a Pages Function on the free plan can make 50 outgoing requests per call. CloudMailin also limits how many messages an account sends per hour; the limit is shown next to the domain in CloudMailin.

The `email_log.postmark_id` column holds CloudMailin's message id. The name is left over from Postmark.

## Hide and seek (Meet Lucy)

An easter egg with no instructions. The 8-bit Lucy from "How I got here" hides in 8 spots down the page: behind the purple shell in the top art, the Dive in button, her portrait, the top and the right side of the bottle note card, the clam, the shell on the sea floor, and the sand. Every spot is behind something solid, so the line where she disappears is always covered; lacy drawings like the corals and the pearl strands do not work, because she shows through their gaps. Each spot waits to show her until its drawing has loaded and finished popping in. When one of those has been on screen for a few seconds and the page is still, she peeks out (head and shoulders, drawn small) for under two seconds and ducks back. She peeks at most once per visit to a spot and never two at a time, with a quiet stretch after each peek. Once she has shown herself at a spot (or it was found on an earlier visit), holding the mouse over that spot brings her back out until the mouse leaves, and on a phone tapping the spot brings her out for a couple of seconds. Spots she has not shown yet stay hidden, so hovering or tapping around the page gives nothing away. Clicking or tapping her while she is out finds that spot: she pops up higher with open arms for a moment, then settles back partly hidden in a different pose (hand on her head, leaning back) and stays there for good, so visitors can see which spots they have found. Clicking a found Lucy gives the open arms again. Nothing about the game shows until the first find; then a small "1 of 8 hiding spots" tally appears in the top corner, and finding all 8 brings out the fish party. Found spots are kept in the visitor's browser only (`localStorage` key `lucy-hide-seek`).

- Timing and the list of spots are at the top of `src/lib/hideSeek.js`. Each spot is a `<LucyPeek>` placed right before the drawing it hides behind (two spots can sit before the same drawing), with `dir` (the way she leans out), `x`/`y` (where on the drawing her feet line up), and for side spots an optional `reach` (how much of her leans out). Adding or removing a spot means changing both. Check a new spot at phone, tablet, and desktop widths: the edge where she is cut off must land on a solid part of the drawing.
- The drawings sit on top of her, so `LucyPeek` checks clicks on the page against the visible part of her instead of relying on her button. Her button is still there for keyboard users while she is out.
- Presses on Lucy and on her spots come through `src/lib/tap.js`, not a `click` listener on the document. An iPhone sends no click for a tap on something that is not clickable itself (a drawing, a heading, open water), so the document never heard taps on a hidden spot. `tap.js` reads finger and pen taps from pointer events, keeps `click` for the mouse and keyboard, ignores swipes, and when Lucy uses a press it stops that press from also reaching the button or photo underneath. Check any change to this on a real iPhone; desktop browsers and their phone modes send the click anyway.

- To tune a spot, run `npm run dev`, scroll to it, and call `__hideSeek.show('clam')` in the browser console (`__hideSeek.hide()`, `__hideSeek.reset()`). This only exists in dev.
- The words are in `copy.hideSeek` in `src/content.js`.

## Everyday jobs

- **Pearl dive top 10:** scores live in the `pearl_scores` table. A score that makes the top 10 asks for up to 3 letters or digits. To remove one, delete its row in Supabase (**Table Editor > pearl_scores**).
- **Open Meet Lucy to everyone:** Admin > Guest list > Open it to everyone. Switch to Coming soon puts it back.
- **Send the contact emails:** Admin > Email. Pick who gets it (not emailed yet, not confirmed yet, or everyone), click a row to preview that household's email, send yourself a test, then send. There is one subject for households we have info for and another for those we don't. Links and pictures in the email always point to `SITE_URL`, so a test from localhost shows what guests will get once the site is deployed.
- **Follow up with people who have not answered:** Admin > Email > Which email > Follow up. It is a short personal note in plain text with no HTML part, which spam filters treat more kindly. It greets the main contact by first name ("Hi Dana,"), shows only the address and phone, and either asks them to confirm or update, or asks them to reply with what is missing or fill out the form. Replies go to the email inbox, not the admin, so add those by hand. The words are in `copy.contact.followUp`, including "early next year", which needs changing once it is 2027. Only households that already got the first email and have not confirmed or sent their info are listed. Filter them to everyone with no answer, only those who need an address, or only those with an address who have not confirmed. The table shows how many follow ups each household has had (counted from `email_log` rows with kind `contact-followup`). Save any new Inbox answers to their households first so no one who already answered gets a reminder.
- **Email the save the date:** Admin > Email > Which email > Save the date. Subject "Save the Date: Lucy's Bat Mitzvah". It looks like the top of Meet Lucy: "Lucy Appleby's", a big BAT MITZVAH, the wave, "March 20, 2027", and "Park Slope, Brooklyn, NY" in different sizes between two strips of art, then "Want to see more?" with a LucyBatMitzvah.com button. It is the same for every household and does not ask for an address. The words are live text in the site's hand lettered font (Shantell Sans from Google Fonts) where the email program loads web fonts, such as Apple Mail, and a plain font elsewhere, such as Gmail. The words are in `copy.saveTheDate`; the art is `public/email/header-art.jpg`, `footer.jpg`, and `wave.png`. Send it to households with no save the date yet, only those with no mailing address (who cannot get a card in the mail), or everyone with an email. Sending fills in the household's save the date date only if none was marked yet, and every send is in `email_log` with kind `save-the-date`. The button goes to `/`, which shows Coming soon until Meet Lucy is switched on.
- **Mark what was sent:** the Guest list has a Sent column with the date of the contact email (`households.address_request_sent_at`) and of the save the date (`households.save_the_date_sent_at`, the first time it went out by mail or email; "by email" or "emailed" comes from `email_log`). Emails from the Email tab fill these in. For cards you mail or links you send yourself, tick the households, pick the day, and use Mark save the date sent or Mark contact email sent, or set or clear either date in the household editor. Filter by Contact email not sent, Save the date not sent, or Save the date sent; the export includes both dates, so the filtered export works as a mailing list.
- **Watch the answers:** Admin > Guest list shows each household as Confirmed, Not confirmed, or Needs address. Info from the shared `/address` link arrives in Admin > Inbox; saving it to a household fills in the address and adds any family members it does not have yet.
- **Mailing labels:** Admin > Guest list > Export for mailing labels.
- **Change words:** edit `src/content.js`.
- **Hotel:** the Where to stay card at the bottom of Meet Lucy (in `components/Finale.vue`) shows the hotel name (opens the hotel's website), address (opens a map), phone (tap to call), and room block code from `copy.stay` in `src/content.js`. It is not in any email.
- **Add a photo:** `npm run photo -- reference/IMG_1234.jpg beach-day`, then add the id anywhere in `friends` (My friends and family, in no particular order) in `src/content.js`. `mainPhoto` is the big circle at the top of Meet Lucy. Photos at the end of `photos` are only in `/movie`; keep them so the save the date does not change.
- **Lucy's drawings and stories:** Admin > Lucy's sketchbook still works, but the sketchbook is not on the page right now. Add `<Sketchbook />` back to `src/Dive.vue` when she is ready.

## The video game

"How I got here" on Meet Lucy is a side scroller in the style of 1980s games. Lucy stays in the middle while the world slides past. Holding the right arrow key (or D), the forward button on screen, or swiping or dragging sideways on the game moves her forward at a gentle walk; left goes back. Scrolling the page up and down just scrolls the page, except that the game settles in the middle of the screen and holds there for a short stretch of scrolling so people notice it (the `.journey__hold` rules in `journey.css`). The walking speed is `WALK` at the top of `Journey.vue`. The story: an inchworm in Williamsburg, a baby in a stroller to Park Slope, a little princess hopping past PS 107, friends at the playground, art class and the ice rink, family trips to Paris, London, Berlin, Israel, Japan and Costa Rica with boogie boarding, color war at Camp Pembroke (Lucy and her friends are on the gold team), dancing at MS 51, and finally the bema. She changes into the next version of herself each time she walks through a door.

- `src/components/journey/world.js` is the map: where every door, activity, place name, and sky change is, in world units (the world is 1000 tall).
- `scripts/journey/scenery.mjs` draws the buildings and props as shapes. `scripts/journey/sprites.mjs` draws every character pixel by pixel, with their walk and activity frames.
- `npm run journey` turns both into small pixel images in `public/journey/` (1 pixel = 8 world units) and writes their positions to `src/components/journey/art.json`. Run it after changing any of those three files.
- `src/components/journey/Journey.vue` paints it all, signs included, into one canvas every frame. Each art pixel is drawn as a solid block of screen pixels, so the art stays chunky while the world glides past by single screen pixels. When Lucy stops, everyone stands and blinks. In development, `window.__journey.go(t)` jumps to a point on the timeline for screenshots.

The characters are a light, cartoon version of Lucy and the family, not likenesses.

## The movie

`/movie` is built entirely from CSS animation on one timeline (`src/styles/movie.css`), so it can be exported frame by frame. The photo order is the `order` list at the top of `src/Movie.vue`. `exports/lucy-save-the-date.mp4` is a rendered copy (1080 x 1920, no sound) for texting.

To render it again after a change:

```sh
npm run dev                                               # leave running
node scripts/render-movie.cjs exports/lucy-save-the-date.mp4
```
