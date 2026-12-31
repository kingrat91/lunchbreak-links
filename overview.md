# Lunchbreak Links: overview and change log

A private, invite-only site where a small team shares links to games and useful resources.

- **Live site:** https://kingrat91.github.io/lunchbreak-links/
- **Hosting:** GitHub Pages (this repository, branch `main`)
- **Accounts, data and chat:** Supabase, free plan
- **Sign-in:** Google only, limited to people on the invite list
- **Current file version:** `?v=23` (the next change uses `?v=24`)

## How this log works

Every change gets one row in the table below, newest at the top.

- **Committed** is when the change was saved in GitHub Desktop.
- **Pushed** is when it went to GitHub, which is when the live site updates.
- A row that says *not pushed yet* is a change that exists in the folder only.
- All times are local time (Europe/Warsaw).

Changes to this file itself don't need a version bump, because the site never loads it.

## Change log

| # | Date | Committed | Pushed | Version | What changed |
|---|---|---|---|---|---|
| 20 | 31 Dec 2026 | not committed yet | not pushed yet | v=23 | **Grid or list view for links.** A switch at the right end of the filter row shows the links as cards (grid) or as a list. In the list, each link is one row: website icon, name over the website, category, who added it and when, and Edit/Delete on hover (always shown on phones). On narrower screens the list drops the category column, and on phones also the who column. The filters now line up on the left in both views (they used to be centred). The choice is remembered per browser. No database change. |
| 19 | 29 Dec 2026 | 10:13 | 10:13 | v=22 | **Website icons for new or sign-in-only sites.** Google's favicon service doesn't know every site (for example Breakroom Battles, which opens on a sign-in page), so those cards showed only a letter. Now, when Google has no icon, the card asks the website itself for its icon (`/favicon.ico`) before falling back to the letter. Also filled in the times for #18. |
| 18 | 29 Dec 2026 | 10:08 | 10:08 | v=21 | **Website icons on link cards.** Each link card shows the website's own icon (favicon) in a small grey tile in the top-right corner, so links are easier to spot. The icon is fetched automatically from Google's favicon service using the link's address; if a site has no icon, the tile shows the site's first letter. Edit and Delete moved from the top right to the bottom right of the card (still shown on hover; always shown on phones). |
| 17 | 17 Nov 2026 | 11:16 | 11:16 | v=20 | **Board: pencil pointer, live pointers and "Here now".** Over the board your mouse pointer is a pencil whose tip shows the current pen colour, or an eraser when the eraser is on. Everyone with the Board open now sees each other's pointer (a small arrow in their avatar colour with their name) moving live, not only while drawing; it disappears when that person's pointer leaves the board or after 20 seconds without moving. Above the toolbar, a "Here now" row shows everyone who has the Board open (you first). Sent live between browsers, never saved. No database change. |
| 16 | 17 Nov 2026 | 11:06 | 11:06 | v=19 | **Darker board.** The board background is now slate grey (`#4a4f5a`) instead of the warm paper colour, which looked dirty. Black and brown pens are fainter on it than before. (The commit was named "Darker board and pencil pointer", but the pencil pointer wasn't in it; it came in #17.) |
| 15 | 17 Nov 2026 | 10:55 | 10:55 | v=18 | **Board: more colours, colour wheel and name tags.** The board background became a muted paper colour instead of near-black (changed to slate in #16). Pens: black, white, brown, red, orange, yellow, green, blue, purple and pink, plus a rainbow swatch that opens a colour picker for any other shade. While someone draws, a small tag with their avatar and first name follows their pen for everyone watching and fades when they stop (sent live, never saved). Hovering over a finished line with a mouse shows who drew it. No database change. |
| 14 | 13 Nov 2026 | 13:39 | 13:39 | | Filled in the commit and push times in this change log. No change to the site. |
| 13 | 12 Nov 2026 | 16:19 | 16:19 | v=17 | **Dictionary and Board.** The header now has section tabs for everyone: Links, Dictionary, Board (plus Admin for the admin). The white button follows the section: "Add link" on Links, "Add word" on Dictionary, none on Board. **Dictionary:** anyone can add a word with an optional explanation and an optional "said by"; alphabetical, with search and a warning when the word is already in; edit or delete your own, admin can do any. **Board:** one shared drawing board with seven colours, three pen sizes, an eraser, "Save as image" and "Clear"; other people see your lines as you draw, and the drawing stays until someone clears it. On narrower screens the tabs sit on a second row of the header. New file `supabase/dictionary-board.sql` adds the two tables and must be run once in Supabase; until then both sections show "isn't switched on yet" and the rest of the site works as before. |
| 12 | 12 Nov 2026 | 08:46 | 08:46 | v=16 | Added `.gitignore` so the private working notes file (`handoff.md`) stays on the computer and never goes to GitHub. No change to the site. |
| 11 | 12 Nov 2026 | 08:37 | 08:37 | v=16 | **Unread count, duplicate warning and New badge.** The red dot on the chat button is now a count of unread messages from other people (shows 9+ above nine). Add link and Edit link warn when the address is already on the site and name the existing link; saving is still possible with \"Add anyway\". Link cards show a white \"New\" badge on links other people added since your last visit (remembered per browser). |
| 10 | 10 Nov 2026 | 14:43 | 14:43 | v=15 | **Chat notification sound.** A soft two-note chime plays when someone else posts a chat message while the chat panel is closed or the site is in a background tab. Made by the browser, no audio file. Always on, messages only (reactions are silent). Browsers only allow it after the first click on the page. |
| 9 | 10 Nov 2026 | 14:05 | 14:05 | v=14 | **Chat reactions.** A smiley button on each chat message opens a row of six quick reactions (👍 ❤️ 😂 😮 💀 🐀). Several per person per message; click your own again to take it back. Hovering a reaction shows who gave it. New file `supabase/reactions.sql` adds the reactions table and must be run once in Supabase. |
| 8 | 10 Nov 2026 | 14:05 | 14:05 | v=13 | Added this overview and change log (`overview.md`). No change to the site. |
| 7 | 10 Nov 2026 | 13:47 | 13:47 | v=13 | **More welcome lines and new emoji set.** More sentences for the typewriter line under the welcome heading. Profile avatars reworked: animals (including a rat), nature, spooky and food; no "item" emojis. |
| 6 | 10 Nov 2026 | 13:34 | 13:34 | | **Welcome lines, more animals and colours.** Typewriter line under "Take a break, <first name>." replaced "N links shared by the team". More animal avatars. 14 profile colours, shared with category colours. |
| 5 | 10 Nov 2026 | 12:47 | 12:47 | | **Add background typing and preselect category.** Add link now preselects the category of the open tab. A faint background typing animation was added here and removed later the same day (too distracting). |
| 4 | 10 Nov 2026 | 11:56 | 11:56 | | **Connect to Supabase and add version numbers.** `config.js` filled in with the Supabase address and publishable key, so the site uses real accounts and data. `?v=` numbers added to the file links so browsers pick up new files. |
| 3 | 10 Nov 2026 | 11:01 | 11:02 | | **Add chat and Google sign-in.** |
| 2 | 10 Nov 2026 | 10:46 | 10:46 | | **First version of the site.** First push to GitHub. |
| 1 | 10 Nov 2026 | 10:25 | with #2 | | **Initial commit.** Empty repository created. |

## Still to confirm with real accounts

- Live chat between two people, and the unread dot
- The board with two people drawing at the same time, and clearing it
- Live name tags on the board, and hover showing who drew a line
- A member editing or deleting only their own dictionary words
- Member permissions: no admin page, edit and delete own links only
- A non-invited account being refused
- Removing and re-inviting a member
