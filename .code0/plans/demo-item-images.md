# Add images to the FindIt demo items

## Context

The demo database contains four sample reports, but only the backpack report has an image. Adding a distinct image for each item will make the local demo more useful to browse.

## Approach

Generate a realistic image for each seeded report: the navy backpack, silver wireless earbuds, blue student ID card, and black umbrella. Store the generated assets in the server's local image directory with stable filenames. Update `server/scripts/seed-demo.js` to copy all four assets and set each matching report's `imageUrl` and `imageFilename` on both first insert and subsequent seed runs, so existing database records are updated idempotently. Keep existing report details and demo users unchanged.

## Risks

The seed command requires the local MongoDB instance configured in `server/.env` to be running. Image files are local uploads and remain ignored by Git; they need to exist on the machine running the demo.

## Verification

Run `npm run seed:demo --workspace server` and confirm its output reports four users/reports as applicable and all four image filenames. Confirm the database records have matching image URLs and the server serves each image from `/uploads/`.
