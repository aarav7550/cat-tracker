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
    id: "lrdi-rsm4",
    subject: "LRDI",
    name: "LRDI RSM 4",
    chapters: [
      {
        id: "ch1",
        name: "Sitting Arrangement",
        sections: [
          {
            id: "sd1", from: 1, to: 50,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] },
              { id: "g3", questions: [11, 12, 13, 14, 15] },
              { id: "g4", questions: [16, 17, 18, 19, 20] },
              { id: "g5", questions: [21, 22, 23, 24, 25] },
              { id: "g6", questions: [26, 27, 28, 29, 30] },
              { id: "g7", questions: [31, 32, 33, 34, 35] },
              { id: "g8", questions: [36, 37, 38, 39, 40] },
              { id: "g9", questions: [41, 42, 43, 44, 45] },
              { id: "g10", questions: [46, 47, 48, 49, 50] }
            ]
          },
          {
            id: "sd2", from: 51, to: 100,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] },
              { id: "g3", questions: [61, 62, 63, 64, 65] },
              { id: "g4", questions: [66, 67, 68, 69, 70] },
              { id: "g5", questions: [71, 72, 73, 74] },
              { id: "g6", questions: [75, 76, 77, 78, 79] },
              { id: "g7", questions: [80, 81, 82, 83, 84] },
              { id: "g8", questions: [85, 86, 87, 88, 89] },
              { id: "g9", questions: [90, 91, 92, 93, 94] },
              { id: "g10", questions: [95, 96, 97, 98, 99] }
            ]
          },
          {
            id: "sd3", from: 101, to: 140,
            groups: [
              { id: "g1", questions: [101, 102, 103] },
              { id: "g2", questions: [104, 105, 106] },
              { id: "g3", questions: [107, 108, 109, 110, 111] },
              { id: "g4", questions: [112, 113, 114, 115, 116] },
              { id: "g5", questions: [117, 118, 119, 120, 121] },
              { id: "g6", questions: [122, 123, 124, 125, 126] },
              { id: "g7", questions: [127, 128, 129, 130, 131] },
              { id: "g8", questions: [132, 133, 134, 135, 136] },
              { id: "g9", questions: [137, 138, 139] }
            ]
          }
        ]
      },
      {
        id: "ch2",
        name: "Distribution and Puzzles",
        sections: [
          {
            id: "sd1", from: 1, to: 50,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] },
              { id: "g3", questions: [11, 12, 13] },
              { id: "g4", questions: [14, 15, 16, 17, 18] },
              { id: "g5", questions: [19, 20, 21, 22, 23] },
              { id: "g6", questions: [24, 25, 26, 27, 28] },
              { id: "g7", questions: [29, 30, 31, 32, 33] },
              { id: "g8", questions: [34, 35, 36, 37] },
              { id: "g9", questions: [38, 39, 40, 41, 42] },
              { id: "g10", questions: [43, 44, 45, 46, 47] },
              { id: "g11", questions: [48, 49, 50] }
            ]
          },
          {
            id: "sd2", from: 51, to: 100,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60] },
              { id: "g3", questions: [61, 62, 63, 64, 65] },
              { id: "g4", questions: [66, 67, 68, 69, 70] },
              { id: "g5", questions: [71, 72, 73, 74, 75] },
              { id: "g6", questions: [76, 77, 78, 79, 80] },
              { id: "g7", questions: [81, 82, 83, 84, 85] },
              { id: "g8", questions: [86, 87, 88, 89] },
              { id: "g9", questions: [94, 95, 96, 97] },
              { id: "g10", questions: [98, 99, 100] }
            ]
          },
          {
            id: "sd3", from: 101, to: 150,
            groups: [
              { id: "g1", questions: [101, 102, 103, 104, 105, 106] },
              { id: "g2", questions: [107, 108, 109, 110, 111] },
              { id: "g3", questions: [112, 113, 114, 115, 116] },
              { id: "g4", questions: [117, 118, 119, 120, 121] },
              { id: "g5", questions: [122, 123, 124, 125, 126, 127, 128, 129] },
              { id: "g6", questions: [130, 131, 132, 133] },
              { id: "g7", questions: [134, 135, 136, 137] },
              { id: "g8", questions: [138, 139, 140, 141, 142] },
              { id: "g9", questions: [143, 144, 145, 146, 147] },
              { id: "g10", questions: [148, 149, 150] }
            ]
          }
        ]
      },
      {
        id: "ch3",
        name: "Selection and Binary Logic",
        sections: [
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4] },
              { id: "g2", questions: [5, 6, 7, 8] },
              { id: "g3", questions: [9, 10] },
              { id: "g4", questions: [11, 12] },
              { id: "g5", questions: [13, 14, 15, 16] },
              { id: "g6", questions: [17, 18] },
              { id: "g7", questions: [19, 20] },
              { id: "g8", questions: [22, 23, 24, 25] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [31, 32, 33] },
              { id: "g2", questions: [35, 36, 37] },
              { id: "g3", questions: [39, 40, 41, 42, 43] },
              { id: "g4", questions: [44, 45] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53] },
              { id: "g2", questions: [54, 55, 56] },
              { id: "g3", questions: [57, 58, 59, 60, 61] },
              { id: "g4", questions: [62, 63, 64, 65] },
              { id: "g5", questions: [66, 67, 68, 69, 70] },
              { id: "g6", questions: [71, 72, 73, 74, 75] }
            ]
          }
        ]
      },
      {
        id: "ch4",
        name: "Ordering and Sequencing",
        sections: [
          {
            id: "sd1", from: 1, to: 40,
            groups: [
              { id: "g1", questions: [1, 2, 3] },
              { id: "g2", questions: [4, 5, 6] },
              { id: "g3", questions: [7, 8, 9] },
              { id: "g4", questions: [10, 11, 12, 13, 14] },
              { id: "g5", questions: [15, 16, 17, 18] },
              { id: "g6", questions: [19, 20, 21] },
              { id: "g7", questions: [22, 23, 24, 25] },
              { id: "g8", questions: [27, 28, 29, 30] },
              { id: "g9", questions: [31, 32, 33, 34] },
              { id: "g10", questions: [35, 36, 37, 38, 39] }
            ]
          },
          {
            id: "sd2", from: 41, to: 90,
            groups: [
              { id: "g1", questions: [41, 42, 43] },
              { id: "g2", questions: [44, 45, 46, 47, 48] },
              { id: "g3", questions: [49, 50, 51, 52, 53] },
              { id: "g4", questions: [54, 55, 56, 57, 58] },
              { id: "g5", questions: [59, 60, 61, 62, 63] },
              { id: "g6", questions: [64, 65, 66, 67, 68] },
              { id: "g7", questions: [69, 70, 71, 72, 73] },
              { id: "g8", questions: [74, 75, 76, 77, 78] },
              { id: "g9", questions: [79, 80, 81, 82] },
              { id: "g10", questions: [83, 84, 85, 86, 87] },
              { id: "g11", questions: [88, 89, 90] }
            ]
          },
          {
            id: "sd3", from: 91, to: 140,
            groups: [
              { id: "g1", questions: [91, 92, 93, 94, 95] },
              { id: "g2", questions: [96, 97, 98] },
              { id: "g3", questions: [99, 100, 101, 102, 103] },
              { id: "g4", questions: [104, 105, 106, 107, 108] },
              { id: "g5", questions: [109, 110, 111, 112, 113] },
              { id: "g6", questions: [114, 115, 116, 117, 118] },
              { id: "g7", questions: [119, 120, 121, 122] },
              { id: "g8", questions: [123, 124, 125] },
              { id: "g9", questions: [126, 127, 128, 129, 130] },
              { id: "g10", questions: [131, 132, 133, 134] },
              { id: "g11", questions: [135, 136, 137, 138] }
            ]
          }
        ]
      },
      {
        id: "ch5",
        name: "Venn Diagrams",
        sections: [
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [11, 12, 13, 14] },
              { id: "g2", questions: [15, 16, 17, 18] },
              { id: "g3", questions: [19, 20, 21, 22, 23] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34] },
              { id: "g3", questions: [36, 37, 38] },
              { id: "g4", questions: [39, 40, 41, 42, 43] },
              { id: "g5", questions: [44, 45, 46] },
              { id: "g6", questions: [47, 48, 49, 50] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54, 55] },
              { id: "g2", questions: [56, 57, 58, 59, 60, 61] },
              { id: "g3", questions: [62, 63] },
              { id: "g4", questions: [67, 68, 69, 70] },
              { id: "g5", questions: [71, 72, 73, 74] }
            ]
          }
        ]
      },
      {
        id: "ch6",
        name: "Cubes",
        sections: [
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [6, 7, 8, 9, 10] },
              { id: "g3", questions: [11, 12, 13, 14] },
              { id: "g4", questions: [15, 16, 17, 18, 19, 20] },
              { id: "g5", questions: [21, 22, 23, 24, 25] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [30, 31, 32] },
              { id: "g2", questions: [33, 34, 35, 36, 37] },
              { id: "g3", questions: [38, 39, 40] },
              { id: "g4", questions: [42, 43, 44, 45] },
              { id: "g5", questions: [46, 47, 48, 49, 50] }
            ]
          }
        ]
      },
      {
        id: "ch7",
        name: "Quant-Based Reasoning",
        sections: [
          {
            id: "sd1", from: 1, to: 25,
            groups: [
              { id: "g1", questions: [1, 2, 3, 4, 5] },
              { id: "g2", questions: [15, 16, 17] }
            ]
          },
          {
            id: "sd2", from: 26, to: 50,
            groups: [
              { id: "g1", questions: [26, 27, 28, 29, 30] },
              { id: "g2", questions: [31, 32, 33, 34, 35] },
              { id: "g3", questions: [36, 37, 38] },
              { id: "g4", questions: [39, 40, 41, 42] },
              { id: "g5", questions: [43, 44, 45, 46, 47] },
              { id: "g6", questions: [48, 49, 50] }
            ]
          },
          {
            id: "sd3", from: 51, to: 75,
            groups: [
              { id: "g1", questions: [51, 52, 53, 54] },
              { id: "g2", questions: [55, 56, 57, 58, 59] },
              { id: "g3", questions: [60, 61, 62, 63, 64] },
              { id: "g4", questions: [65, 66, 67, 68, 69] },
              { id: "g5", questions: [70, 71, 72, 73, 74] }
            ]
          }
        ]
      }
    ]
  }
];
