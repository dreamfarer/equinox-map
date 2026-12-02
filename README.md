# Equinox: Homecoming Interactive Map

This interactive map for [Equinox: Homecoming](https://store.steampowered.com/app/3258290/Equinox_Homecoming/) is a community-driven project created and maintained by players, for players. Try it out [here](https://equinoxmap.app/)!

## Features

The interactive map includes:

- Up-to-date markers for all locations in the game, including collectible resources, artefacts, characters, races, quests, and more.
- Filter menu to toggle on/off marker categories.
- Search bar to search for markers, titles, subtitles, and content. Click a search result to fly to that marker on the map.
- Popup for each marker with additional information per category.
- Marker Collection tracking via **Right-Click** (_long-press on mobile_).
- Interactive tutorial that guides users through all features.

The database features:

- Up-to-date data for all clothing and tack.
- Advanced filter menu for type, stats, reputation, cost, colours, upgrade item, and where to find.
- Search bar to search for clothing and tack, including all filters.
- URL update based on a search query and filters to share with friends.

## Usage

The deployed interactive map is freely available [here](https://equinoxmap.app/). If you want to run the map locally, follow these steps:

1. Clone the repository: `git clone git@github.com:dreamfarer/equinox-map.git`
2. Install dependencies: `npm install`
3. Build: `npm run build`
4. Run: `npm run start`

## Statistics

Since launch, the project has seen **77'920** unique visitors and **18'100'130** total requests, aggregated across all years and months. These statistics are provided by Cloudflare.

<details>
<summary>2025</summary>

**June**\
Unique Visitors: **2'010** \
Total Requests: **196'980**

**July**\
Unique Visitors: **1'530** \
Total Requests: **130'770**

**August**\
Unique Visitors: **1'410** \
Total Requests: **119'880**

**September**\
Unique Visitors: **1'780** \
Total Requests: **234'350**

**October**\
Unique Visitors: **2'360** \
Total Requests: **273'980**

**November**\
Unique Visitors: **2'420** \
Total Requests: **298'380**

**December**\
Unique Visitors: **2'200** \
Total Requests: **296'770**

</details>

<details>
<summary>2026</summary>

**January**\
Unique Visitors: **1'640** \
Total Requests: **274'520**

**February**\
Unique Visitors: **2'560** \
Total Requests: **394'500**

**March**\
Unique Visitors: **11'910** \
Total Requests: **4'110'000**

**April**\
Unique Visitors: **9'420** \
Total Requests: **2'670'000**

**May**\
Unique Visitors: **5'740** \
Total Requests: **1'340'000**

**June**\
Unique Visitors: **5'470** \
Total Requests: **1'220'000**

**July**\
Unique Visitors: **5'630** \
Total Requests: **1'470'000**

**August**\
Unique Visitors: **6'170** \
Total Requests: **1'450'000**

**September**\
Unique Visitors: **5'520** \
Total Requests: **1'360'000**

**October**\
Unique Visitors: **5'230** \
Total Requests: **1'160'000**

**November**\
Unique Visitors: **4'920** \
Total Requests: **1'100'000**

</details>

## Help, Feedback, Issues, Suggestions

Have feedback, found a bug, have a feature request, or need help? Open an [issue](https://github.com/dreamfarer/equinox-map/issues/new/choose) on GitHub.

## How to Update the Map and Database

Find the detailed guide to updating the map and database for a new game version [here](./how-to-update.md). Although most steps are automated, some manual work is still required.

## Acknowledgements

This project wouldn’t be possible without the tireless efforts of the following individuals – and of course, [Blue Scarab Entertainment](https://www.bluescarab.se/), the studio behind _Equinox: Homecoming_:

- **CookieFox**: Reported missing and incorrect locations, helped gather clothing and tack data, and tracked reputation gains for weekly quests initially.
- [**dreamfarer**](https://github.com/dreamfarer): Leads overall concept, planning, communications, software engineering, DevOps, and data processing.
- **𝔉𝔢𝔢𝔩𝔦**: Submitted a missing location.
- [**Kalyss (Kalissya Foxx)**](https://github.com/Kalissya): Provided clothing and tack prices, availability, and stats for the database, submitted missing locations for the map, and maintains a comprehensive [Steam Guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3479148661) listing everything from locations, clothing, tack, stats, and more useful information.
- **korpikorppi**: Submitted missing locations.
- [**Laika Crafts**](https://linktr.ee/Laika.Crafts): Created the initial resource map in image form.
- **Onyx**: Provided the artefact locations.
- [**Snowhawk**](https://delphin.social/): Maintains a comprehensive [Google Sheet](https://docs.google.com/spreadsheets/d/1Z8mtky3oH-yWAeqI5qNFBfqj2xNkHoHzNABxqmXiM7E) tracking characters, quests, deliveries, clothing, tack, and more.
- [**Sugertoxity**](https://www.instagram.com/equinox.map/): Helped plan the overall concept, communications and early location data sourcing and processing.
- **Yumemi**: Submitted missing locations.
- [**zaaap!**](https://www.youtube.com/@zaaap): Produced a [video showcase](https://youtu.be/MgLdL8X9BY8?si=bUZRQiI6bdl6MCRE) of the interactive map.

## Code Style

Formatting is enforced by [Prettier](https://prettier.io/) (TypeScript, CSS, JSON, YAML, Markdown) and [CSharpier](https://csharpier.com/) (C#), linting by [ESLint](https://eslint.org/) with [ESLint Stylistic](https://eslint.style/) for blank lines between statements. Shared editor settings live in `.editorconfig`. Pull requests are checked in CI.

1. Restore the .NET tools once: `dotnet tool restore`
2. Format everything: `npm run format`
3. Lint and auto-fix: `npm run lint:fix`
4. Verify without changing files: `npm run format:check && npm run lint`
