export const categories = [
    'character',
    'shop',
    'dandelion',
    'race',
    'fast-travel',
    'scenic-ride',
    'antler',
    'apple',
    'blackberry',
    'carrot',
    'delphinium',
    'dryad-saddle-mushroom',
    'eagle-feather',
    'firefly',
    'fossil',
    'horseshoe',
    'king-boletus-mushroom',
    'luminous-mushroom',
    'moss',
    'poppy',
    'raspberry',
    'raven-feather',
    'seagull-feather',
    'sulfur-shelf-mushroom',
    'sunflower',
    'violet',
    'water-lily',
    'weekly-quest',
    'deliveries',
    'artefacts',
] as const;

export type TCategory = (typeof categories)[number];

// Categories kept in the data but no longer maintained, hidden from the map.
export const hiddenCategories: readonly TCategory[] = ['weekly-quest'];

export const visibleCategories: readonly TCategory[] = categories.filter(
    (category) => !hiddenCategories.includes(category)
);
