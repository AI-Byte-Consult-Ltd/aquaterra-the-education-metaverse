# Milky Way Marvels on Threads

A series of English posts for the Threads account @milkywaymarvels: one post per body of the
Milky Way Marvels collection (295 bodies) plus an intro post.

- `facts.py`: one short, real astronomy fact per body, written by hand. The NFT metadata has some
  odd values (for example Earth "orbits" the Asteroid Belt), so the posts never repeat the metadata
  about orbits; they use real astronomy only. A few claims carry names of bodies that are not real
  (Tyche, Saturn Diamond, Moonlet): their posts say so.
- `build.py`: builds `posts.json` from the `sky` answer of the Orbit API
  (`POST /webhook/aquaterra-orbit {"action":"sky"}`, saved to a file): text, image (the body's
  picture through a public IPFS gateway) and order (well-known bodies first, then the rest mixed by
  planet).
- `posts.json`: the rows loaded once into the n8n data table `mwm_threads_posts`, status `draft`.

At posting time n8n replaces `{live}` in the text with the current game numbers for that body
(claims, resources, how many are already home in AquaTerra), so the numbers are never stale.

To change a post: edit the row in the data table (or `facts.py` and rebuild, then update the row).
Statuses: `draft` (waits for approval), `queued` (will go out), `sent`, `blocked: ...`.
