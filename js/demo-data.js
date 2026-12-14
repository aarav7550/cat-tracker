/* js/demo-data.js: sample progress for the demo. The books themselves come from js/data.js; this file only says
   what is already marked on top of them, so there is no second copy of any book.
   marks: [book id, chapter number starting at 0, section id, first question, last question]. Every problem inside that range is marked.
          Listed oldest first, so Analytics gets a believable history over the last `days` days.
   tour: the chapter the guided tour works in. Leave it completely empty here: the tour marks its first section live. */
window.DEMO_SEED = {
  subject: 'lrdi',
  tour: { book: 'lrdi-rsm4', ch: 4 },
  days: 42,
  marks: [
    ['qa-rsm1', 0, 'tyl', 1, 15], ['qa-rsm1', 0, 'sd1', 1, 25], ['qa-rsm1', 0, 'sd2', 26, 50], ['qa-rsm1', 0, 'sd3', 51, 75],
    ['qa-rsm1', 1, 'tyl', 1, 15], ['qa-rsm1', 1, 'sd1', 1, 25], ['qa-rsm1', 1, 'sd2', 26, 40],
    ['qa-rsm1', 2, 'tyl', 1, 15], ['qa-rsm1', 2, 'sd1', 1, 12],
    ['lrdi-rsm4', 0, 'sd1', 1, 50], ['lrdi-rsm4', 0, 'sd2', 51, 75],
    ['qa-rsm2', 0, 'tyl', 1, 15], ['qa-rsm2', 0, 'sd1', 1, 25], ['qa-rsm2', 0, 'sd2', 26, 35],
    ['lrdi-rsm4', 1, 'sd1', 1, 23],
    ['lrdi-rsm4', 2, 'sd1', 1, 12]
  ],
  practice: [['qa-rsm1', 0, 12], ['qa-rsm1', 1, 6], ['lrdi-rsm4', 0, 4]],
  general: { qa: 3, lrdi: 2, varc: 0 }
};
