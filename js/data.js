const BOOKS = [
  {
    id: "qa-rsm1",
    subject: "Quants",
    name: "Quants RSM 1",
    chapters: [
      {
        id: "ch1",
        name: "Simple Equation",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch2",
        name: "Ratio, Proportion and Variation",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch3",
        name: "Percentage",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch4",
        name: "Profit and Loss",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch5",
        name: "Simple Interest and Compound Interest",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch6",
        name: "Averages, Mixture and Alligation",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch7",
        name: "Time and Work",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch8",
        name: "Time, Speed and Distance",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      }
    ]
  },
  {
    id: "qa-rsm2",
    subject: "Quants",
    name: "Quants RSM 2",
    chapters: [
      {
        id: "ch1",
        name: "Classification of Numbers and Rules for Divisibility",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch2",
        name: "Factors, HCF and LCM",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch3",
        name: "IGP, Factorial, Remainders, Miscellaneous",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch4",
        name: "Base System",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 }
        ]
      },
      {
        id: "ch5",
        name: "Lines, Angles and Triangles",
        sections: [
          { id: "tyl", from: 1, to: 24 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 76 }
        ]
      },
      {
        id: "ch6",
        name: "Quadrilaterals, Polygons and Circles",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch7",
        name: "Mensuration (2D and 3D)",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch8",
        name: "Trigonometry",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch9",
        name: "Coordinate Geometry",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 26 },
          { id: "sd2", from: 27, to: 51 },
          { id: "sd3", from: 52, to: 77 }
        ]
      }
    ]
  },
  {
    id: "qa-rsm3",
    subject: "Quants",
    name: "Quants RSM 3",
    chapters: [
      {
        id: "ch1",
        name: "Special Equations",
        sections: [
          { id: "tyl", from: 1, to: 10 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 }
        ]
      },
      {
        id: "ch2",
        name: "Quadratic Equation Fundamentals, Descartes' Rule and Higher Degree",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 51 },
          { id: "sd3", from: 52, to: 78 }
        ]
      },
      {
        id: "ch3",
        name: "Inequalities and Modules Fundamentals",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 }
        ]
      },
      {
        id: "ch4",
        name: "Functions and Graphs",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 53 },
          { id: "sd3", from: 54, to: 79 }
        ]
      },
      {
        id: "ch5",
        name: "Indices and Surds, Logarithm Fundamentals",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch6",
        name: "Progressions, Sequence and Series",
        sections: [
          { id: "tyl", from: 1, to: 17 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 },
          { id: "sd3", from: 51, to: 75 }
        ]
      },
      {
        id: "ch7",
        name: "Permutations and Combinations",
        sections: [
          { id: "tyl", from: 1, to: 14 },
          { id: "sd1", from: 1, to: 30 },
          { id: "sd2", from: 31, to: 55 },
          { id: "sd3", from: 56, to: 83 }
        ]
      },
      {
        id: "ch8",
        name: "Probability",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          { id: "sd1", from: 1, to: 25 },
          { id: "sd2", from: 26, to: 50 }
        ]
      }
    ]
  },
  {
    // SAMPLE DATA: replace with real chapters and groups
    id: "lrdi-rsm1",
    subject: "LRDI",
    name: "LRDI RSM 1",
    chapters: [
      {
        id: "ch1",
        name: "Sample Chapter 1",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      },
      {
        id: "ch2",
        name: "Sample Chapter 2",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      },
      {
        id: "ch3",
        name: "Sample Chapter 3",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      }
    ]
  },
  {
    // SAMPLE DATA: replace with real chapters and groups
    id: "lrdi-rsm4",
    subject: "LRDI",
    name: "LRDI RSM 4",
    chapters: [
      {
        id: "ch1",
        name: "Sample Chapter 1",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      },
      {
        id: "ch2",
        name: "Sample Chapter 2",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      },
      {
        id: "ch3",
        name: "Sample Chapter 3",
        sections: [
          { id: "tyl", from: 1, to: 15 },
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] }
            ]
          }
        ]
      }
    ]
  }
];
