// Foods, dishes, breakfasts and snacks, shared by every month. Which dish goes on which day is in weeks.js.
// Change an amount here and the app recalculates calories, macros and the shopping list by itself.

// Per 100 g: [calories, protein, carbs, fat, fiber]. Meat is raw weight, grains are dry, cans are drained.
// Then the name, the shopping aisle and how it is bought: [unit, grams per unit].
const FOODS = {
  mince:    { per: [152, 20.9, 0, 7, 0],        name: 'Lean minced meat (93% lean)', aisle: 'Meat and fish', buy: ['lb', 454], own: 1 },
  thigh:    { per: [121, 19.7, 0, 4.1, 0],      name: 'Chicken thighs, skinless and boneless', aisle: 'Meat and fish', buy: ['lb', 454], own: 1 },
  breast:   { per: [120, 22.5, 0, 2.6, 0],      name: 'Chicken breast', aisle: 'Meat and fish', buy: ['lb', 454], own: 1 },
  salmon:   { per: [208, 20.4, 0, 13.4, 0],     name: 'Salmon fillets', aisle: 'Meat and fish', buy: ['lb', 454], own: 1 },
  meatball: { per: [230, 15, 8, 15, 1],         name: 'Meatballs, leanest you can find', aisle: 'Meat and fish', buy: ['lb', 454], own: 1 },
  egg:      { per: [143, 12.6, 0.7, 9.5, 0],    name: 'Eggs', aisle: 'Dairy and eggs', buy: ['', 50], own: 1 },
  yogurt:   { per: [73, 9.9, 3.9, 1.9, 0],      name: 'Plain low-fat Greek yogurt', aisle: 'Dairy and eggs', buy: ['lb', 454], own: 1 },
  milk:     { per: [50, 3.4, 4.8, 2, 0],        name: 'Low-fat or unsweetened soy milk', aisle: 'Dairy and eggs', buy: ['cup', 240] },
  quinoa:   { per: [368, 14.1, 64, 6.1, 7],     name: 'Quinoa, dry', aisle: 'Grains, beans and pantry', buy: ['cup', 180], own: 1 },
  spaghetti:{ per: [350, 14, 73, 2.5, 10],      name: 'Whole-wheat spaghetti', aisle: 'Grains, beans and pantry', buy: ['oz', 28.35] },
  tortilla: { per: [300, 8.5, 49, 7.5, 8],      name: 'Whole-wheat tortillas (8 inch)', aisle: 'Grains, beans and pantry', buy: ['', 50], own: 1 },
  bread:    { per: [250, 9, 48, 2, 6],          name: 'Whole-grain sourdough', aisle: 'Grains, beans and pantry', buy: ['slice', 50] },
  oats:     { per: [380, 13.2, 67, 6.5, 10],    name: 'Rolled oats', aisle: 'Grains, beans and pantry', buy: ['cup', 80], own: 1 },
  chia:     { per: [486, 17, 42, 31, 34],       name: 'Chia seeds', aisle: 'Grains, beans and pantry', buy: ['tbsp', 12], own: 1 },
  granola:  { per: [450, 10, 64, 15, 7],        name: 'Granola', aisle: 'Grains, beans and pantry', buy: ['oz', 28.35], own: 1 },
  whey:     { per: [390, 80, 8, 6, 0],          name: 'Protein powder', aisle: 'Grains, beans and pantry', buy: ['scoop', 30] },
  blackbean:{ per: [110, 8, 20, 0.4, 7.5],      name: 'Black beans', aisle: 'Grains, beans and pantry', buy: ['can', 250] },
  whitebean:{ per: [110, 8, 20, 0.4, 6],        name: 'White beans', aisle: 'Grains, beans and pantry', buy: ['can', 250] },
  lentil:   { per: [116, 9, 20, 0.4, 7.9],      name: 'Lentils', aisle: 'Grains, beans and pantry', buy: ['can', 250] },
  chickpea: { per: [139, 7, 22, 2.6, 6],        name: 'Chickpeas', aisle: 'Grains, beans and pantry', buy: ['can', 250] },
  ricepaper:{ per: [340, 1, 81, 0, 1],          name: 'Rice paper sheets', aisle: 'Grains, beans and pantry', buy: ['sheet', 8] },
  peanut:   { per: [590, 24, 22, 50, 5.5],      name: 'Peanut butter, no added sugar', aisle: 'Grains, beans and pantry', buy: ['tbsp', 16] },
  almond:   { per: [579, 21, 21.6, 50, 12.5],   name: 'Almonds', aisle: 'Snacks and nuts', buy: ['oz', 28.35], own: 1 },
  walnut:   { per: [654, 15, 14, 65, 6.7],      name: 'Walnuts', aisle: 'Snacks and nuts', buy: ['oz', 28.35], own: 1 },
  cranberry:{ per: [308, 0.2, 83, 1, 5.3],      name: 'Dried cranberries', aisle: 'Snacks and nuts', buy: ['tbsp', 8], own: 1 },
  belvita:  { per: [450, 8, 70, 15, 7],         name: 'Belvita biscuits', aisle: 'Snacks and nuts', buy: ['biscuit', 12.5], own: 1 },
  chinchin: { per: [480, 8, 60, 22, 2],         name: 'Chin chin', aisle: 'Snacks and nuts', buy: ['oz', 28.35], own: 1 },
  chips:    { per: [536, 7, 53, 35, 4.4],       name: 'Potato chips', aisle: 'Snacks and nuts', buy: ['oz', 28.35], own: 1 },
  oil:      { per: [884, 0, 0, 100, 0],         name: 'Cooking oil', aisle: 'Grains, beans and pantry', buy: ['tbsp', 14] },
  pepper:   { per: [26, 1, 6, 0.3, 2],          name: 'Bell peppers', aisle: 'Vegetables', buy: ['', 150], own: 1 },
  tomato:   { per: [18, 0.9, 3.9, 0.2, 1.2],    name: 'Tomatoes', aisle: 'Vegetables', buy: ['', 120], own: 1 },
  onion:    { per: [40, 1.1, 9.3, 0.1, 1.7],    name: 'Onions', aisle: 'Vegetables', buy: ['', 150] },
  mixedveg: { per: [65, 3, 13, 0.5, 4],         name: 'Mixed veggies', aisle: 'Vegetables', buy: ['lb', 454], own: 1 },
  broccoli: { per: [34, 2.8, 6.6, 0.4, 2.6],    name: 'Broccoli', aisle: 'Vegetables', buy: ['lb', 454], own: 1 },
  carrot:   { per: [41, 0.9, 10, 0.2, 2.8],     name: 'Carrots', aisle: 'Vegetables', buy: ['', 70], own: 1 },
  sweetpot: { per: [86, 1.6, 20, 0.1, 3],       name: 'Sweet potatoes', aisle: 'Vegetables', buy: ['lb', 454], own: 1 },
  potato:   { per: [77, 2, 17.5, 0.1, 2.1],     name: 'Irish potatoes', aisle: 'Vegetables', buy: ['lb', 454], own: 1 },
  corn:     { per: [86, 3.3, 19, 1.2, 2.4],     name: 'Frozen corn', aisle: 'Vegetables', buy: ['oz', 28.35] },
  edamame:  { per: [121, 11.5, 9, 5.2, 5],      name: 'Frozen shelled edamame', aisle: 'Vegetables', buy: ['oz', 28.35] },
  avocado:  { per: [160, 2, 8.5, 14.7, 6.7],    name: 'Avocados', aisle: 'Fruit', buy: ['', 140] },
  berries:  { per: [50, 0.9, 12, 0.3, 4],       name: 'Mixed berries, fresh or frozen', aisle: 'Fruit', buy: ['cup', 140], own: 1 },
  apple:    { per: [52, 0.3, 14, 0.2, 2.4],     name: 'Apples', aisle: 'Fruit', buy: ['', 180] },
  banana:   { per: [89, 1.1, 23, 0.3, 2.6],     name: 'Bananas', aisle: 'Fruit', buy: ['', 120] },
  pear:     { per: [57, 0.4, 15, 0.1, 3.1],     name: 'Pears', aisle: 'Fruit', buy: ['', 180] },
  orange:   { per: [47, 0.9, 12, 0.1, 2.4],     name: 'Oranges', aisle: 'Fruit', buy: ['', 140] },
  kiwi:     { per: [61, 1.1, 15, 0.5, 3],       name: 'Kiwis', aisle: 'Fruit', buy: ['', 70] },
  clementine:{ per: [47, 0.9, 12, 0.2, 1.7],    name: 'Clementines', aisle: 'Fruit', buy: ['', 75] },
  blueberry:{ per: [57, 0.7, 14.5, 0.3, 2.4],   name: 'Blueberries', aisle: 'Fruit', buy: ['cup', 150] },
  grape:    { per: [69, 0.7, 18, 0.2, 0.9],     name: 'Green grapes', aisle: 'Fruit', buy: ['cup', 150], own: 1 },
};

// The pepper sauce in one portion of any dish that uses it.
const SAUCE = { pepper: 80, tomato: 50, onion: 25, oil: 4 };
const SAUCE_STEP = 'Make the bell pepper sauce: blend the peppers, tomatoes, onion and a little scotch bonnet. Boil uncovered for 15 to 20 minutes until thick, then fry in the oil for 15 minutes with garlic, ginger, thyme, curry powder and a stock cube.';

// eat = grams for ONE standard portion. steps = how to cook the batch.
const DISHES = {
  jollof: { name: 'Jollof spaghetti with meatballs', short: 'Jollof spaghetti',
    eat: { meatball: 100, spaghetti: 50, mixedveg: 110, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the meatballs in a dry pan, then set them aside.', 'Add 2 tablespoons of tomato paste to the sauce and fry for 3 minutes. Pour in about ¾ cup of stock per portion, plus a bay leaf.', 'Break in the spaghetti, cover and simmer for about 12 minutes. Stir often and add water if it dries out.', 'Add the meatballs and mixed veggies for the last 5 minutes. Meatballs should reach 160°F.'] },
  mincequinoa: { name: 'Minced meat sauce with lentils over quinoa', short: 'Minced meat and quinoa',
    eat: { mince: 125, lentil: 50, quinoa: 35, mixedveg: 100, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the minced meat with garlic until it reaches 160°F, then drain the fat.', 'Add the pepper sauce and simmer for 15 minutes. Stir in the lentils and mixed veggies for the last 5 minutes.', 'Simmer the rinsed quinoa in twice its volume of stock for 15 minutes, covered. Rest for 5 minutes and fluff.'] },
  peppersweet: { name: 'Bell pepper sauce with chicken, sweet potato and broccoli', short: 'Pepper sauce chicken',
    eat: { thigh: 150, sweetpot: 170, broccoli: 120, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the chicken thighs, then simmer them in the sauce until they reach 165°F.', 'Roast cubed sweet potato at 425°F for 25 to 30 minutes.', 'Steam the broccoli for 4 minutes, so it stays firm when reheated.'] },
  roastchicken: { name: 'Roast chicken with potatoes, carrots and broccoli', short: 'Roast chicken and veg',
    eat: { breast: 160, potato: 180, carrot: 80, broccoli: 130, oil: 7 },
    steps: ['Toss cubed potatoes and carrots in the oil and roast at 425°F for 20 minutes.', 'Add the chicken, rubbed with curry powder, thyme and garlic. Roast for about 20 minutes, until it reaches 165°F.', 'Add the broccoli for the last 12 minutes.'] },
  salmontortilla: { name: 'Salmon tortillas with peppers and avocado', short: 'Salmon tortillas',
    eat: { salmon: 120, tortilla: 50, pepper: 100, avocado: 35, yogurt: 50, tomato: 60 },
    steps: ['Season the salmon with chili powder and cumin. Roast at 400°F for 12 to 15 minutes, until it reaches 145°F.', 'Char the sliced peppers in a hot dry pan.', 'Mix the yogurt with lime juice and garlic. Fill the warm tortillas just before eating.'] },
  quinoachicken: { name: 'Quinoa with mixed veggies, chicken and chickpeas', short: 'Quinoa and chicken',
    eat: { breast: 145, quinoa: 40, mixedveg: 130, chickpea: 45, onion: 25, oil: 5 },
    steps: ['Simmer the rinsed quinoa in twice its volume of stock for 15 minutes, covered. Rest for 5 minutes and fluff.', 'Roast the chicken breast at 425°F for about 20 minutes, until it reaches 165°F, then slice.', 'Stir-fry the onion and mixed veggies in the oil with garlic and curry powder.', 'Fold in the quinoa and chickpeas, and top with the chicken.'] },
  chili: { name: 'Minced meat and black bean chili with a tortilla', short: 'Black bean chili',
    eat: { mince: 125, blackbean: 110, pepper: 80, tomato: 100, onion: 30, tortilla: 50 },
    steps: ['Brown the minced meat with the onion and garlic until it reaches 160°F, then drain the fat.', 'Add chopped peppers and tomatoes, 2 tablespoons of tomato paste, chili powder and cumin.', 'Add the black beans and a cup of stock, then simmer for 30 minutes. Serve each bowl with one tortilla.'] },
  pepperwhite: { name: 'Bell pepper sauce with chicken, white beans and potatoes', short: 'Pepper sauce chicken',
    eat: { thigh: 150, whitebean: 80, potato: 100, broccoli: 120, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the chicken thighs, then simmer them in the sauce with cubed potatoes until the chicken reaches 165°F and the potatoes are soft.', 'Stir in the white beans to warm through. Steam the broccoli for 4 minutes and serve alongside.'] },
  salmonsweet: { name: 'Salmon with sweet potato and broccoli', short: 'Salmon and sweet potato',
    eat: { salmon: 130, sweetpot: 170, broccoli: 150, oil: 3 },
    steps: ['Roast cubed sweet potato with the oil at 425°F for 20 minutes.', 'Add the salmon and broccoli, seasoned with garlic, lemon and thyme. Roast for 12 to 15 minutes, until the salmon reaches 145°F.'] },
  cornsalad: { name: 'Mexican chicken corn salad with black beans', short: 'Chicken corn salad',
    eat: { breast: 150, corn: 80, blackbean: 60, pepper: 80, avocado: 35, yogurt: 50, tortilla: 25 },
    steps: ['Cook the chicken breast in a hot pan until it reaches 165°F, then dice it.', 'Char the corn in a dry pan for 5 minutes.', 'Mix the yogurt with lime juice and chili powder, then toss everything together. Serve with half a tortilla each. Add the avocado just before eating.'] },
  pepperquinoa: { name: 'Bell pepper sauce with chicken, black beans and quinoa', short: 'Pepper sauce chicken',
    eat: { thigh: 150, blackbean: 60, quinoa: 40, broccoli: 120, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the chicken thighs, then simmer them in the sauce until they reach 165°F. Stir in the black beans.', 'Simmer the rinsed quinoa in twice its volume of stock for 15 minutes, covered.', 'Steam the broccoli for 4 minutes, so it stays firm when reheated.'] },
  mincesweet: { name: 'Minced meat sauce with lentils over sweet potato', short: 'Minced meat, sweet potato',
    eat: { mince: 125, lentil: 80, sweetpot: 180, ...SAUCE },
    steps: [SAUCE_STEP, 'Bake whole sweet potatoes at 400°F for 45 to 55 minutes.', 'Brown the minced meat until it reaches 160°F and drain the fat. Add the pepper sauce and lentils, and simmer for 15 minutes.', 'Split the sweet potatoes and spoon the sauce over.'] },
  salmonbowl: { name: 'Salmon quinoa bowl with edamame', short: 'Salmon quinoa bowl',
    eat: { salmon: 120, quinoa: 40, edamame: 60, broccoli: 100, carrot: 60 },
    steps: ['Simmer the rinsed quinoa in twice its volume of water for 15 minutes, covered.', 'Roast the salmon and broccoli at 400°F for 12 to 15 minutes, until the salmon reaches 145°F.', 'Cook the edamame as the pack says. Serve over the quinoa with grated carrot, lime and a little soy sauce.'] },
  chickentortilla: { name: 'Chicken, avocado and black bean tortillas', short: 'Chicken tortillas',
    eat: { breast: 150, tortilla: 50, blackbean: 70, avocado: 40, pepper: 80, tomato: 60 },
    steps: ['Season the chicken with chili powder and cumin. Cook in a hot pan until it reaches 165°F, then slice.', 'Char the sliced peppers in the same pan and warm the black beans.', 'Fill the warm tortillas with everything just before eating, with a squeeze of lime.'] },
  mincespaghetti: { name: 'Spaghetti with minced meat sauce and lentils', short: 'Minced meat spaghetti',
    eat: { mince: 125, spaghetti: 40, lentil: 45, mixedveg: 100, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the minced meat with garlic until it reaches 160°F, then drain the fat.', 'Add the pepper sauce and simmer for 15 minutes. Stir in the lentils and mixed veggies for the last 5 minutes.', 'Cook the spaghetti a minute short of the pack time, so it reheats well, and mix it through.'] },
  pepperbean: { name: 'Bell pepper sauce with chicken, black beans and sweet potato', short: 'Pepper sauce chicken',
    eat: { thigh: 150, blackbean: 60, sweetpot: 140, broccoli: 100, ...SAUCE },
    steps: [SAUCE_STEP, 'Brown the chicken thighs, then simmer them in the sauce until they reach 165°F. Stir in the black beans.', 'Roast cubed sweet potato at 425°F for 25 to 30 minutes. Steam the broccoli for 4 minutes.'] },
  peppereggs: { name: 'Eggs in bell pepper sauce with white beans', short: 'Eggs in pepper sauce',
    eat: { egg: 150, whitebean: 90, bread: 50, yogurt: 50, ...SAUCE },
    steps: [SAUCE_STEP, 'Warm half the sauce with half the white beans. Crack in the eggs, cover, and cook on low until the whites and yolks are firm.', 'Serve with a slice of sourdough and a spoon of yogurt. Keep the other half of the sauce, and cook fresh eggs in it the next day.'] },
  salmonpotato: { name: 'Salmon tray bake with potatoes, carrots and broccoli', short: 'Salmon tray bake',
    eat: { salmon: 130, potato: 180, carrot: 80, broccoli: 130, oil: 3 },
    steps: ['Roast cubed potatoes and carrots with the oil at 425°F for 25 minutes.', 'Add the broccoli and salmon, seasoned with garlic, lemon and thyme. Roast for 12 to 15 minutes, until the salmon reaches 145°F.'] },
};

const JAR = { oats: 40, chia: 12, yogurt: 150, milk: 90 };
const JAR_STEPS = ['Stir the oats, chia, yogurt and milk with a pinch of cinnamon. Seal and refrigerate overnight, never on the counter.', 'Add nuts and banana in the morning so they keep their texture. Carry the jar with an ice pack if there is no fridge at work.'];
const SHAKE = { name: 'Protein shake', eat: { whey: 30, milk: 240, berries: 140, chia: 12 },
  steps: ['Blend 1 scoop of protein powder, 1 cup of milk, 1 cup of berries and 1 tablespoon of chia with ice.'] };
const jar = (name, extra) => ({ name, eat: { ...JAR, ...extra }, steps: JAR_STEPS });

// Monday to Sunday.
const MORNINGS = {
  shake: [SHAKE, SHAKE, SHAKE, SHAKE, SHAKE, SHAKE, SHAKE],
  oats: [
    jar('Mixed berry and almond oats', { berries: 80, almond: 10 }),
    jar('Apple, walnut and cranberry oats', { apple: 90, walnut: 10, cranberry: 8 }),
    jar('Banana and peanut butter oats', { banana: 60, peanut: 12 }),
    jar('Carrot cake oats', { carrot: 50, walnut: 10, cranberry: 12 }),
    jar('Pear and almond oats', { pear: 90, almond: 10 }),
    { name: 'Sourdough toast, eggs and avocado', eat: { bread: 50, egg: 100, avocado: 50, berries: 80 }, steps: ['Toast one slice of sourdough and spread it with avocado.', 'Boil or dry-fry 2 eggs. Serve with the berries.'] },
    SHAKE,
  ],
};
const SNACKS = [
  { name: 'Apple and almonds', eat: { apple: 180, almond: 15 } },
  { name: '2 Belvita biscuits with Greek yogurt', eat: { belvita: 25, yogurt: 120 } },
  { name: 'Greek yogurt with granola and berries', eat: { yogurt: 120, granola: 20, berries: 80 } },
  { name: 'Small bowl of chips, carrots and yogurt dip', eat: { chips: 20, carrot: 80, yogurt: 60 } },
  { name: 'Small handful of chin chin and a boiled egg', eat: { chinchin: 25, egg: 50 } },
  { name: 'Rice paper chicken bites', eat: { breast: 80, ricepaper: 16, carrot: 20, oil: 4 }, steps: ['Cook the chicken to 165°F and chop it finely with grated carrot, garlic and curry powder.', 'Wrap it in damp rice paper, then pan-fry in the oil until crisp.'] },
  { name: 'Apple and almonds', eat: { apple: 180, almond: 15 } },
];

// Added on the workout days picked in the app. About half of a 600 calorie workout.
const WORKOUT = { name: 'Workout extra: banana, Greek yogurt and granola', eat: { banana: 120, yogurt: 170, granola: 15 } };

const PANTRY = ['Garlic', 'Ginger', 'Scotch bonnet', 'Tomato paste', 'Stock cubes, low salt', 'Curry powder', 'Thyme', 'Bay leaves', 'Chili powder', 'Cumin', 'Cinnamon', 'Limes and lemons', 'Soy sauce, low salt'];
