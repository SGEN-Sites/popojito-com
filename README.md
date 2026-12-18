# Popojito redesign preview

A redesign pitch for Popojito MedMex Kitchen, the Mediterranean-Mexican restaurant at 46 Christie Place, Scarsdale, NY. This repository holds the built static site that the preview link serves.

Every page of the preview is marked noindex, so search engines leave it alone.

## What changed

* A total redesign that keeps the brand: the white popo, octopus and jito wordmark, the brand blue and green, and the voice of the live site ("crazy fresh, super delish and simply addictive").
* The look is all black with Mexican accents (rosa, marigold, turquoise and chile, plus the brand green and blue), glass panels over photographs, bento tiles with hard edges, papel picado garlands, lotería cards and a specials ticker.
* Depth comes from framed photographs that cross the seams between sections and sit on solid colour seats.
* Motion: scroll reveals, a lotería row that moves sideways as you scroll, gentle parallax, the restaurant's own reel looping behind the hero and hover lifts on cards and photos. Under reduced motion everything is still.

## Pages

The eight addresses of the live site keep their paths: the home page, /menus/, the five menus under /menu/ and /contact/. Seven pages are new, written for local search and checked claim by claim against the live site: /gluten-free/, /specials/, /catering/, /tacos/, /margaritas/, /about/ and /faq/.

Every item, price and note on the live menus is carried over as text, with structured data for the restaurant, its menus, the questions and the breadcrumbs. The PDF menus are served from this site.

## Media

The photographs of the restaurant, its food and its people come from www.popojito.com. The film behind the home page hero is the restaurant's own reel from that site, upscaled from 720x1280 to 2160x3840 with SeedVR2, a generative AI video upscaler, and framed shot by shot for wide screens. The upscaler rebuilds fine detail the original lacks (skin, hair, wood and paint texture), so up close some of that detail is the model's estimate; the people, lettering, cuts and timing are the original's, and the files say so in their metadata. Eight stills and one short loop were generated for this pitch with fal (FLUX) and Higgsfield (Kling). They are labelled as AI generated in their file metadata and in the page markup (data-generated="ai"). They set the mood in backdrops and textures, and none is captioned as a dish.

## Not connected yet

* Reservations use the restaurant's own OpenTable widget, as on the live site.
* Order online goes to the restaurant's Toast page.
* The contact form and the mailing list sign-up are shown disabled until they are connected to the restaurant's inbox and list.

## Run it

Any static server works: serve this folder and open index.html. Links are relative, so it also runs from a subfolder.
