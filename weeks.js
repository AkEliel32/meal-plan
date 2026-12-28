// The calendar. To add a month, add its weeks at the end of this list. Keep the old weeks: they are the archive.
//
//   start  the Monday of the week
//   bulk   the two Sunday dishes, cooked the day before: [lunch Mon to Wed, dinner Sun to Tue and Thu]
//   wed    cooked Wednesday: dinner Wednesday, lunch Thursday and Friday
//   fri    cooked Friday: dinner Friday, lunch Saturday
//   sat    cooked Saturday: dinner Saturday, lunch Sunday
//   fruit  after dinner: [Mon, Wed, Fri and Sun; Tue, Thu and Sat], each as [food, grams, label]
//
// Dish and food names come from data.js. Add a new dish there first.
const WEEKS = [
  // January 2027. This first week is short, so its meals and cooking are written out.
  { start: '2026-12-28', from: '2027-01-01',
    lunch: ['jollof', 'jollof', 'salmonsweet'], dinner: ['chickentortilla', 'salmonsweet'],
    cooks: [
      { date: '2027-01-01', dish: 'jollof', n: 4, when: 'Lunch', feeds: 'lunch Friday and Saturday' },
      { date: '2027-01-01', dish: 'chickentortilla', n: 2, when: 'Dinner', feeds: 'dinner Friday' },
      { date: '2027-01-02', dish: 'salmonsweet', n: 4, when: 'Dinner', feeds: 'dinner Saturday and lunch Sunday' },
    ],
    fruit: [['grape', 150, 'A cup of green grapes'], ['grape', 150, 'A cup of green grapes']] },
  { start: '2027-01-04', bulk: ['mincequinoa', 'peppersweet'], wed: 'roastchicken', fri: 'salmontortilla', sat: 'jollof', fruit: [['orange', 140, 'An orange'], ['pear', 180, 'A pear']] },
  { start: '2027-01-11', bulk: ['quinoachicken', 'chili'], wed: 'pepperwhite', fri: 'salmonsweet', sat: 'cornsalad', fruit: [['kiwi', 140, '2 kiwis'], ['orange', 140, 'An orange']] },
  { start: '2027-01-18', bulk: ['jollof', 'pepperquinoa'], wed: 'mincesweet', fri: 'salmonbowl', sat: 'chickentortilla', fruit: [['clementine', 150, '2 clementines'], ['pear', 180, 'A pear']] },
  { start: '2027-01-25', bulk: ['quinoachicken', 'mincespaghetti'], wed: 'pepperbean', fri: 'peppereggs', sat: 'salmonpotato', fruit: [['blueberry', 150, 'A cup of blueberries'], ['orange', 140, 'An orange']] },

  // February 2027 goes here. Its first Monday is 2027-02-01.
];
