# Wasl: from demo to real product

The clickable mockup shows the product we promise. This plan lists every feature in the mockup, what the real app (https://wasl-sable.vercel.app) had on Nov 10, and what we built so each one works with real accounts and real data.

## Feature by feature

| Demo step         | What the demo shows                                                           | Real app before                                                  | Built now                                                                                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Join            | Scan your own card and your profile fills itself. Wasl makes your first card. | Email sign-up, profile typed by hand, no card until you make one | The first page offers **Scan my business card** before signing up, and Profile has **Fill my profile from my card** (photo or pasted text, read on the phone, AI when connected). A first **Professional card** is made at sign-up. |
| 1 Profile         | Photo, profile level, missing details to add                                  | Text fields only                                                 | **Profile photo** (made small and square on the phone), shown on cards, saved contacts and vCards. **Profile strength** meter that lists what's missing.                                                                            |
| 2 Build           | Cards for different crowds, switches for each detail, live "What they'll see" | Cards with checkboxes, 3 kinds                                   | **Live preview** while editing, **Team** card kind, photo as a detail you can share or hide.                                                                                                                                        |
| 3 Share, has Wasl | Both phones swap cards in one scan                                            | One way only: they could save your card, you got nothing back    | **Two-way swap**: when a signed-in person saves your card they can send one of theirs back in the same tap, and it shows up in your network marked **New**. **Scan their code** inside the app (camera QR reader).                  |
| 3 Share, no Wasl  | Scan their paper card, Wasl invites them                                      | Card scan existed, no invite                                     | **Invite to Wasl** by email, text or the phone's share sheet, with your card link. QR codes on paper cards (vCard) are read too.                                                                                                    |
| 4 Save            | Where you met is filled in; one-tap tags                                      | Event and place typed by hand, tags typed with commas            | **Where you met** carries over from the last person you saved today. **Use my location** fills the place. **One-tap tags** (Hiring, Intro offered, Follow up…).                                                                     |
| 5 Remember        | Record the chat with consent, keep only key points                            | Built (Nov 9)                                                    | Key points marked when written by AI.                                                                                                                                                                                               |
| + Debrief         | Swipe through tonight's people                                                | Missing                                                          | **Tonight's people**: everyone you met today (or at your latest event); swipe right to favorite, left to keep, mic to add a memory.                                                                                                 |
| 6 Browse          | Albums by event and company build themselves; make your own                   | One list with tag filters                                        | **Albums** built from events and companies, **your own albums**, and **group by** Recent, Event, Company or Tag.                                                                                                                    |
| 7 Search          | Find people by memory, by typing or speaking                                  | Built, AI on Nov 9                                               | **Ask by voice** in Recall.                                                                                                                                                                                                         |
| Settings          | Consent before recording, no audio kept, location use                         | Export and sign out                                              | **Change password**, **delete my account** (removes everything), location switch.                                                                                                                                                   |

## What a web app cannot do, and what we do instead

- **Read the phone's calendar.** Browsers don't allow it. Wasl reuses the event you entered for the last person you saved today, so a whole evening needs typing once.
- **A full import from LinkedIn.** LinkedIn only shares name, email and photo, and only through an approved LinkedIn developer app. "Import from LinkedIn" on the first page therefore takes your profile link: Wasl puts the link on your card and makes a first guess at your name from it. Scanning your card fills more.
- **Event guest lists ("who's going").** Needs event partners. Later.
- **Password reset by email.** Needs an email service (for example Resend) and its key. Until then, signed-in people can change their password in Settings.
- **NFC tap and push notifications.** Need a native app. QR works on every phone today.

## Order of work

1. Database change `db/002_product.sql` (Team cards, albums, swap origin and the "New" marker), applied locally and on Supabase.
2. Server: swap, albums, favorite, location lookup, password and account deletion, first card at sign-up.
3. App screens: swap on the shared-card page, QR scanner, profile fill and photo, card preview, where-you-met, tags, albums, Tonight's people, voice search, invite, settings.
4. Tests: unit tests for the server, and a phone and laptop review that signs up two people on a local copy and swaps cards between them.
5. Release: push to GitHub, Vercel deploys, check the live site.

## Final check before hand-off (Nov 12)

Every flow was walked through as a new person on a phone and a laptop, including things going wrong (no camera, microphone or location permission, a lost session, odd inputs), and the server code was read end to end. What that found and fixed:

- **Search with nobody saved** looked broken. It now says there is no one to search yet, offers sample people, and builds its example questions from your own events, tags and companies.
- **The phone's Back button** left Wasl. It now closes the dialog on top, then goes to the screen before.
- **A session ending while the app was open** left every tap failing. The app now returns to sign-in with the reason, and back to the same screen after.
- **Links typed the way people say them** ("linkedin.com/in/me", "@handle", "mysite.dev") were rejected. They are completed for you, in the forms and on the server.
- **The QR code LinkedIn or Instagram shows for a profile** was refused as "not a contact". It now starts a new person with the link filled in and a first guess at the name.
- **AI**: a card read by AI was thrown away whole if one link or email was badly formed; searches, card reading and summaries returned an error once the day's allowance was spent. Each now keeps what is valid and falls back to the built-in rules or keyword search with a line that says why.
- **Accounts**: signing up with an email already in use gives a clear message and a way to sign in; the sign-in screen explains what to do about a forgotten password; sessions last 30 days from the last visit; the request size limit now fits a profile photo and Arabic text.
- **Smaller things**: deleting a memory asks first; a new card never gets the same name as one you have; a card link you saved before says so; a regex form that stops the app loading on iPhones before iOS 16.4 is gone.
- **Design**: the sign-in form is on the first screen of a phone; a person's name is no longer squeezed onto two lines; Today's people no longer shows text from the card behind; Arabic names line up with the rest of a list; the last all-capitals headings are plain sentence case.

Known limits, stated plainly: password reset by email needs an email service; card photos are read in English only; on the live site AI search has been seen working with the real provider, while AI card reading and chat summaries have only been tested against a stand-in.

## The same first page as the mockup (Nov 12)

A teammate pointed out that the mockup opens on a welcome page (scan your card, import from LinkedIn, or sign up with email) while the app opened straight on the email form, and that the mockup had no way to sign in.

- **App**: the first page now offers **Scan my business card**, **Import from LinkedIn**, **Sign up with email instead** and **Sign in**. A card scanned before signing up is read on the phone (nobody is signed in yet, so nothing is sent anywhere); its details are shown back, fill the sign-up form, and go on the new profile, which opens first so the person can check it. Once the account exists, Wasl's AI sorts the same words more carefully when it is connected. The phone's Back button returns from the form to the first page. Someone arriving to save a shared card, or signed out mid-way, still goes straight to the form.
- **Mockup**: the first page has **Already have an account? Sign in**, which opens a "Welcome back" sheet and lands on the network.
- The Cards page is titled **My cards** in both.
- **After signing up from a card**, the profile says "Your profile is ready" with **See my card**, the same next step as the mockup.
- **Place from your location**: OpenStreetMap's free lookup sometimes turns a call away when it is busy, which left the place empty with "type it instead". Wasl now tries once more, and keeps each spot's answer for half an hour, so saving several people at one event asks only once.

## One more pass (Nov 14)

Everything was walked through again on a phone and a laptop, in both looks, and the code was read once more. What changed:

- **A swap shows on both phones.** The person showing their code used to see nothing until they reloaded. Their phone now asks every few seconds while the code is on screen, says "You swapped cards with …" as it happens, and opens the new person in one tap. Wasl also looks for new people whenever you come back to it or open Network, and the screen stays awake while your code is showing.
- **No Wasl on the other side.** The Share dialog now offers **Scan their card**, the mockup's "No Wasl" path, next to **Scan their code**.
- **Wording.** The Cards page said notes "never leave your phone". They are kept in your account so they follow you to a laptop, so it now says notes are never on a card. The Search tab uses a magnifier, like the mockup. The line under AI search says in plain words what is sent to OpenAI.

## Through a user's eyes (Nov 14)

Every screen was photographed in full on a phone and on a laptop (49 screens each) and read the way a first-time user would see it. What got in the way, and what changed:

- **Swapping after a scan took a scroll.** Someone who scans your code saw your details first, with **Swap cards** two screens further down. On a phone the button now stays at the bottom of the screen, and after the swap the confirmation is brought into view.
- **Share card sat just under the first screen** on the Cards page. On phones the title row is shorter and **Create a card** is a quieter button, so **Share card** is the one filled button and shows without scrolling.
- **No quick way to say why someone matters after a swap.** People who arrive by a swap or a scanned code never pass through the form with its tags. A person's page now has **one-tap tags** (Hiring, Intro offered, Follow up and the rest, plus your own), saved as you tap.
- **Your notes were a long way down a person's page.** The order is now: who they are, tags, how to reach them, where you met, your notes. Saving to the phone's contacts and inviting them come after.
- **Long forms hid their buttons.** In the new-person, edit and card forms, **Cancel** and **Save** stay at the bottom while the form scrolls.
- **A card photo needed an extra tap.** Wasl starts reading as soon as the photo is taken. A separate link opens the photo library (on a phone the big button opens the camera).
- **Every new card was the same colour.** A new card starts in the colour of its type (Professional teal, Event violet, Social coral, Team midnight) until you pick one.
- **Smaller things.** A person saved without an event no longer says "Your first connection" (it shows the place or the day). The empty Network page has no search box or filters over nothing. "Note" is the one word for a note (it used to alternate with "memory" and "interaction"). Settings shows "Working" for the AI, with the technical details one tap away.

## What Raghd asked for (Nov 18)

From the team chat on Nov 16 and 17. Each change was user-tested with two phones side by side (two accounts), on a phone and on a laptop, and is covered by the automatic tests.

- **No recording without the other person's yes, on their own phone.** Before, someone without Wasl could be recorded after being asked out loud. Now **Record the chat** sends the question to the other person's Wasl ("Can Alice record your chat?", with **Allow** and **Don't allow**). Recording starts only after they allow it, they see a bar while it runs and can **Stop** it from their phone (nothing is kept then), and a no or no answer within three minutes records nothing. For someone not on Wasl, or a sample person, Wasl says why it won't record and offers a typed note. Only the person asked can answer; the database itself refuses anything else. The mockup says the same.
- **One heading for adding someone.** Network has **Add a connection** with its three ways under it: **Scan their code**, **Scan a paper card**, **Type it in**.
- **My cards is a stack**, like the mockup: the card in front is the one you share, the others show a strip with what they share, and tapping a strip brings that card forward. A new card comes to the front; the choice is remembered on the phone. **Share card** stays on the first screen with three cards.
- **One Save on a person's page.** After recording it wasn't clear whether the key points were saved, and the note's own Save looked like the one to tap. Now one **Save** sits at the bottom of the page, always in view. It says what isn't saved yet, saves the key points and a typed note together, then says "Saved to your private notes" and shows the new note. Closing the page saves anything left unsaved.
- **Next.js 16.4.6.** A patch release that fixes two cache advisories (in features Wasl doesn't use).

## One more check before telling the team (Nov 18)

- **AI search is tested for real on the live site.** The live AI check (`/api/health/ai`, and Settings → AI and scanning) now runs one real AI search on three made-up people, the same request a search sends. It asks "who could look over my resume" and must find the person whose note says "CV", which keyword search can't. This shows AI search works with the live OpenAI account without signing in to anyone's account.
- **Small fixes found in the last user test.** While the question "Can … record your chat?" shows, Escape no longer closes the page behind it and Tab stays on its two buttons. The other person's bar says "… can take notes of your chat" (true before and during the recording). The words heard while recording show one phrase per line. On the shared-card page the bar sits at the bottom of the screen. The empty Search page says **Scan a paper card**, like Network.

## What a card shares, spelled out; light by default (Nov 26)

From the team chat on Nov 26: on My cards, the card in front showed a name, role and company, but not the details it shares. The mockup's card does.

- **The card in front lists what it shares**, at its foot, next to the QR code: the email, the phone, and each account by name (`linkedin.com/in/…`, `@handle`, the website). A card with nothing to reach you by says what it does share ("Name · Role"). The top corner shows the card's own name, the same as its strip in the stack. A long email is cut with "…" at the card's edge.
- **On a phone the photo sits beside the name**, so the card stays short: Share card is still on the first screen with three cards and all five details switched on.
- **The person who scans a card sees which accounts they are getting.** The rows used to say only "LinkedIn" and "Instagram". They now say "LinkedIn · ghada-alnaimi" and "Instagram · @ghada.designs", and a website shows its address. The same rows are on the saved person's page.
- **Light is the default look.** Wasl used to open dark. It now opens light unless the person picks Dark or "Match my phone"; anyone who had picked a look keeps it. The clickable mockup opens light too (Dark mode is a switch in its Settings, or `?theme=dark` on its link), and its screenshots in `docs/mockup-screens` and its walkthrough video were retaken in the light look.

## Photos that reach people, and a look with more colour (Nov 26)

From the team chat on the evening of Nov 26.

- **Profile photos now reach the people you share with.** Two things were wrong. A very large camera photo (a new phone takes 48 megapixels) could be more than the phone's browser would draw, and what was saved was a plain black square; the photo is now opened small, the result is checked, and a picture that came out as one plain colour is refused with a message instead of being saved. And someone who had saved a card before its owner added a photo never got it; a saved person's photo now follows their card whenever the network loads, as long as the card still shares a photo and its link is on.
- **Cards feel like cards.** A soft sheen over each card's colour, rounder corners, a bigger photo and name, and an icon beside each detail (email, phone, LinkedIn, Instagram, website). The button under the card says **Edit card** (it said "Choose what it shares"), in the mockup too.
- **Colour that shows what things are.** The tab you are on is bold. The three ways to add someone each have a tint (green, purple, orange). The sample-people note has an icon. The page has soft waves in two corners, drawn in code so they work in dark and on a laptop.
- **Search.** The AI choice is a panel of its own with a switch, saying what is sent where; the examples carry a magnifier.
- **Settings → Appearance.** Light and Dark sit side by side, and "Match my phone" is its own switch. Picking Light or Dark by hand switches it off.


## One more check, with hard cases (Nov 26)

A last pass before telling the team, this time with the cases a script with made-up data misses: real photo files, the smallest phones, Arabic and very long details.

- **What happened to a photo is said next to the photo.** "Photo saved." and "Wasl couldn't read that photo…" used to appear at the bottom of the long Profile form, off the screen on a phone, so a refused photo looked like nothing had happened. They now sit under the photo's own buttons, and the button says "Reading photo…" while a large one is read.
- **Tried with real files:** a 48-megapixel camera photo, a phone photo stored sideways with its "turn me" flag (comes out upright), a see-through logo (white background, not black), a very wide panorama, a 24-pixel picture and a WebP are all saved as real pictures; a plain black or white picture, a broken file and a text file are refused and the photo that was there stays.
- **Small things:** Light and Dark are full-size taps on a phone (44 px); a search hint that doesn't fit a narrow phone ends in "…" instead of being cut mid-letter.
- **Checked and left as they are:** nothing scrolls sideways or is cut off at 320 px and 360 px wide, in light and dark; an Arabic name and very long details stay inside the card and the shared page. With three cards and all five details on a short screen (an iPhone SE in Safari), Share card needs a small scroll.

## Search results, the way the team drew them (Nov 26)

From the team chat late on Nov 26: a drawing of the results after a search, with the note that only the layout should change, not the information.

- **What you asked is in its own box**, with a magnifier and an **Edit** button on the right (it was a line of text with a link under it).
- **Each person is a card with its own colour** down its edge and behind their initials (green, purple, orange, in turn).
- **What matched is in a tinted box with icons.** Where you met shows the event with a calendar and "Where you met" with a pin; a note keeps its quote marks and says when you wrote it; tags, albums and card details have their own icon. The arrow that opens the person is in that box.
- **Left out:** the bookmark on each card. A person you starred shows a star beside their name; starring is still done on the person's page.

