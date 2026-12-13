import { AppState, MealPreset } from '../types';

export const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const formatShortDate = (isoDate: string) => {
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
};

export const MEAL_PRESETS: MealPreset[] = [
  {
    id: 'p1',
    name: '5 Boiled Eggs + 2 Toast + SuperYou',
    tag: 'Meal 1 • High Protein',
    calories: 520,
    protein: 55,
    carbs: 34,
    fats: 18,
  },
  {
    id: 'p2',
    name: 'Tandoori Chicken (250g) + 2 Rotis + Curd',
    tag: 'Meal 2 • Lunch',
    calories: 650,
    protein: 58,
    carbs: 56,
    fats: 18,
  },
  {
    id: 'p3',
    name: 'Calib / Grilled Chicken & Eggs Dinner',
    tag: 'Meal 3 • Post-Gym',
    calories: 680,
    protein: 56,
    carbs: 58,
    fats: 20,
  },
  {
    id: 'p4',
    name: 'Chicken Shawarma Plate (Light Mayo)',
    tag: 'Meal 3 • Eat Out',
    calories: 640,
    protein: 50,
    carbs: 52,
    fats: 22,
  },
  {
    id: 'p5',
    name: 'SuperYou Yeast Protein (1 Scoop)',
    tag: 'Gap Filler',
    calories: 120,
    protein: 24,
    carbs: 3,
    fats: 1,
  },
  {
    id: 'p6',
    name: '1 Banana + Black Coffee',
    tag: 'Pre-Gym',
    calories: 105,
    protein: 1,
    carbs: 27,
    fats: 0,
  },
];

const today = getTodayStr();

export const INITIAL_STATE: AppState = {
  lastActiveDate: today,
  targets: {
    calories: 2100,
    protein: 180,
    carbs: 200,
    fats: 65,
    waterMl: 4500,
    studyHours: 9,
    targetWeightDec23: 98.0,
    targetWeightChina: 84.5,
  },
  schedule: [
    {
      id: 's1',
      startTime: '07:45',
      endTime: '08:15',
      title: 'Wake Up + Creatine + Black Coffee',
      subtitle: '500 ml water + 5g Creatine • Fix circadian rhythm for 10:30 AM exam',
      category: 'routine',
      completed: false,
    },
    {
      id: 's2',
      startTime: '08:15',
      endTime: '11:15',
      title: 'Study Block 1 — Deep Focus (3h)',
      subtitle: 'Hardest numericals / coding • Phone outside or DND',
      category: 'study',
      completed: false,
    },
    {
      id: 's3',
      startTime: '11:15',
      endTime: '11:45',
      title: 'Meal 1 — High-Protein Breakfast',
      subtitle: '5 eggs / omelette + 2 toast + 1 scoop SuperYou (~55g P)',
      category: 'meal',
      completed: false,
    },
    {
      id: 's4',
      startTime: '11:45',
      endTime: '14:45',
      title: 'Study Block 2 — Core Concepts (3h)',
      subtitle: 'Unit coverage + solved examples • No caffeine after 2:00 PM',
      category: 'study',
      completed: false,
    },
    {
      id: 's5',
      startTime: '14:45',
      endTime: '15:45',
      title: 'Meal 2 + 25m Power Nap',
      subtitle: '250g Tandoori/Grilled chicken + 2 rotis + curd/salad (~58g P)',
      category: 'meal',
      completed: false,
    },
    {
      id: 's6',
      startTime: '15:45',
      endTime: '17:30',
      title: 'Study Block 3 — Practice & PYQs (1h 45m)',
      subtitle: 'SQL queries, C dry runs, ER diagrams, Stats numericals',
      category: 'study',
      completed: false,
    },
    {
      id: 's7',
      startTime: '17:30',
      endTime: '17:45',
      title: 'Quick Reset & Stretch',
      subtitle: 'Walk around, hydrate, rest eyes',
      category: 'routine',
      completed: false,
    },
    {
      id: 's8',
      startTime: '17:45',
      endTime: '19:00',
      title: 'Study Block 4 — Revision (1h 15m)',
      subtitle: 'Formula sheet & flashcards — ALL STUDY DONE BY 7 PM',
      category: 'study',
      completed: false,
    },
    {
      id: 's9',
      startTime: '19:00',
      endTime: '23:00',
      title: 'Gym + Healthy Dinner with Friend',
      subtitle: 'Heavy lifting + 15m incline walk + Calib/eggs/chicken (~55g P)',
      category: 'gym',
      completed: false,
    },
    {
      id: 's10',
      startTime: '23:00',
      endTime: '23:30',
      title: 'Hostel In-Time (11:30 PM) + Wind Down',
      subtitle: 'Isabgol + water, pack next day notes, zero reels in bed',
      category: 'routine',
      completed: false,
    },
    {
      id: 's11',
      startTime: '00:00',
      endTime: '07:45',
      title: 'Lights Out — 7h 45m Sleep',
      subtitle: 'Deep recovery for fat loss, strength & exam memory',
      category: 'sleep',
      completed: false,
    },
  ],
  meals: [],
  waterMlToday: 0,
  supplements: [
    { id: 'sup1', name: 'Creatine Monohydrate', dose: '5g', timing: 'Morning (7:45 AM)', taken: false },
    { id: 'sup2', name: 'SuperYou Yeast Protein', dose: '1–2 scoops', timing: 'Morning / Gap filler', taken: false },
    { id: 'sup3', name: 'Omega-3 Fish Oil', dose: '1000–2000mg', timing: 'With Meal 2 (No seafood)', taken: false },
    { id: 'sup4', name: 'Electrolytes / ORS', dose: '1 sachet', timing: 'During Gym (7:00 PM)', taken: false },
    { id: 'sup5', name: 'Isabgol (Psyllium Husk)', dose: '1–2 tsp', timing: 'Before Bed (11:15 PM)', taken: false },
  ],
  weightLogs: [
    { date: today, weightKg: 100.0, note: 'Starting Baseline' },
  ],
  dailyHistory: [
    {
      date: formatShortDate(today),
      calories: 0,
      protein: 0,
      studyHours: 0,
      waterMl: 0,
      sleepHours: 0,
      gymDone: false,
    },
  ],
  gymSessions: [],
  exams: [
    {
      id: 'de',
      code: 'BCA10100',
      name: 'Introduction to Digital Electronics',
      date: '2026-12-17T10:30:00+05:30',
      color: '#FF9F0A',
      units: [
        {
          id: 'de-u1',
          unitName: 'UNIT-I — Number Systems & Logic Gates',
          topics: [
            { id: 'de-1', title: 'Number Systems & Conversions (Binary, Octal, Hex, 1s/2s Complement)', highRoi: true, done: false },
            { id: 'de-2', title: 'Logic Gates (AND, OR, NOT, NAND, NOR, XOR, XNOR) & Universal Gates', highRoi: true, done: false },
            { id: 'de-3', title: 'Boolean Algebra Laws & De Morgan’s Theorems', highRoi: true, done: false },
          ],
        },
        {
          id: 'de-u2',
          unitName: 'UNIT-II — K-Maps & Simplification',
          topics: [
            { id: 'de-4', title: 'SOP & POS Forms (Minterms & Maxterms)', highRoi: true, done: false },
            { id: 'de-5', title: 'Karnaugh Map (2, 3, 4 Variable K-Map Simplification)', highRoi: true, done: false },
            { id: 'de-6', title: 'Don’t Care Conditions', highRoi: false, done: false },
          ],
        },
        {
          id: 'de-u3',
          unitName: 'UNIT-III — Combinational Circuits',
          topics: [
            { id: 'de-7', title: 'Half Adder, Full Adder & Half/Full Subtractor', highRoi: true, done: false },
            { id: 'de-8', title: 'Multiplexer (4:1, 8:1 MUX) & Demultiplexer (DEMUX)', highRoi: true, done: false },
            { id: 'de-9', title: 'Encoders, Decoders & Magnitude Comparators', highRoi: false, done: false },
          ],
        },
        {
          id: 'de-u4',
          unitName: 'UNIT-IV — Sequential Circuits & Flip-Flops',
          topics: [
            { id: 'de-10', title: 'Latches vs Flip-Flops (Clocked SR, D, JK, T Flip-Flops)', highRoi: true, done: false },
            { id: 'de-11', title: 'JK Master-Slave Flip-Flop & Race-Around Condition', highRoi: true, done: false },
          ],
        },
        {
          id: 'de-u5',
          unitName: 'UNIT-V — Registers & Counters',
          topics: [
            { id: 'de-12', title: 'Shift Registers (SISO, SIPO, PISO, PIPO)', highRoi: true, done: false },
            { id: 'de-13', title: 'Asynchronous (Ripple) & Synchronous Counters (MOD-N)', highRoi: true, done: false },
          ],
        },
      ],
    },
    {
      id: 'cprog',
      code: 'DCA10010',
      name: 'C Programming',
      date: '2026-12-19T10:30:00+05:30',
      color: '#0A84FF',
      units: [
        {
          id: 'c-u1',
          unitName: 'UNIT-I — Basics & Operators',
          topics: [
            { id: 'c-1', title: 'Structure of C Program, Compilation & Execution', highRoi: false, done: false },
            { id: 'c-2', title: 'Data Types, Constants, Variables & C Tokens', highRoi: true, done: false },
            { id: 'c-3', title: 'Arithmetic, Relational, Logical & Bitwise Operators + Precedence', highRoi: true, done: false },
          ],
        },
        {
          id: 'c-u2',
          unitName: 'UNIT-II — Control Flow & Loops',
          topics: [
            { id: 'c-4', title: 'if-else, Nested if-else, Switch & Ternary (?:)', highRoi: true, done: false },
            { id: 'c-5', title: 'for, while, do-while, break & continue + Number/Pattern Programs', highRoi: true, done: false },
          ],
        },
        {
          id: 'c-u3',
          unitName: 'UNIT-III — Functions & Arrays',
          topics: [
            { id: 'c-6', title: 'User-defined Functions & Recursion (Factorial / Fibonacci)', highRoi: true, done: false },
            { id: 'c-7', title: '1D & 2D Arrays (Matrix Add/Transpose, Search, Sort)', highRoi: true, done: false },
            { id: 'c-8', title: 'Passing Arrays to Functions', highRoi: false, done: false },
          ],
        },
        {
          id: 'c-u4',
          unitName: 'UNIT-IV — Strings, Structures & Storage Classes',
          topics: [
            { id: 'c-9', title: 'String Handling (strlen, strcpy, strcmp, strcat, Palindrome)', highRoi: true, done: false },
            { id: 'c-10', title: 'Structures & Array of Structures (Student Record)', highRoi: true, done: false },
            { id: 'c-11', title: 'Storage Classes (auto, static, extern, register)', highRoi: true, done: false },
          ],
        },
        {
          id: 'c-u5',
          unitName: 'UNIT-V — Pointers, Files & Macros',
          topics: [
            { id: 'c-12', title: 'Pointers (&, *), Call by Value vs Call by Reference (Swap)', highRoi: true, done: false },
            { id: 'c-13', title: 'File Handling (r, w, a modes, fopen/fclose/fprintf)', highRoi: true, done: false },
            { id: 'c-14', title: 'Preprocessors & Macros (#define with arguments)', highRoi: false, done: false },
          ],
        },
      ],
    },
    {
      id: 'stats',
      code: 'BCA10110',
      name: 'Probability and Statistics',
      date: '2026-12-21T10:30:00+05:30',
      color: '#BF5AF2',
      units: [
        {
          id: 'st-u1',
          unitName: 'UNIT-I — Descriptive Statistics',
          topics: [
            { id: 'st-1', title: 'Mean, Median, Mode, Quartiles & Percentiles', highRoi: true, done: false },
            { id: 'st-2', title: 'Mean Deviation & Standard Deviation (Grouped Data)', highRoi: true, done: false },
          ],
        },
        {
          id: 'st-u2',
          unitName: 'UNIT-II — Correlation & Regression',
          topics: [
            { id: 'st-3', title: 'Karl Pearson’s Correlation Coefficient (r)', highRoi: true, done: false },
            { id: 'st-4', title: 'Spearman’s Rank Correlation', highRoi: true, done: false },
            { id: 'st-5', title: 'Fitting Regression Lines & Regression Coefficients', highRoi: true, done: false },
          ],
        },
        {
          id: 'st-u3',
          unitName: 'UNIT-III — Probability & Bayes',
          topics: [
            { id: 'st-6', title: 'Sample Space, Axiomatic, Addition & Multiplication Theorem', highRoi: false, done: false },
            { id: 'st-7', title: 'Conditional Probability & Law of Total Probability', highRoi: true, done: false },
            { id: 'st-8', title: 'Bayes’ Theorem (Guaranteed Long Question)', highRoi: true, done: false },
          ],
        },
        {
          id: 'st-u4',
          unitName: 'UNIT-IV — Random Variables & CLT',
          topics: [
            { id: 'st-9', title: 'PMF, PDF & Distribution Function Numericals', highRoi: true, done: false },
            { id: 'st-10', title: 'Central Limit Theorem & Characteristic Functions (Basics)', highRoi: false, done: false },
          ],
        },
        {
          id: 'st-u5',
          unitName: 'UNIT-V — Standard Distributions',
          topics: [
            { id: 'st-11', title: 'Binomial Distribution Numericals', highRoi: true, done: false },
            { id: 'st-12', title: 'Poisson Distribution Numericals', highRoi: true, done: false },
            { id: 'st-13', title: 'Uniform & Normal Distribution Numericals', highRoi: true, done: false },
          ],
        },
      ],
    },
    {
      id: 'dbms',
      code: 'DCA20010',
      name: 'Database Management System',
      date: '2026-12-23T10:30:00+05:30',
      color: '#30D158',
      units: [
        {
          id: 'db-u1',
          unitName: 'UNIT-I — DBMS Fundamentals',
          topics: [
            { id: 'db-1', title: 'File Processing vs DBMS (Drawbacks & Advantages)', highRoi: true, done: false },
            { id: 'db-2', title: 'Users of DBMS & Overall System Structure', highRoi: true, done: false },
          ],
        },
        {
          id: 'db-u2',
          unitName: 'UNIT-II — ER Model',
          topics: [
            { id: 'db-3', title: 'Entities, Attributes, Relationship Sets & Cardinalities', highRoi: true, done: false },
            { id: 'db-4', title: 'ER Diagram Case Studies (College, Hospital, Library)', highRoi: true, done: false },
          ],
        },
        {
          id: 'db-u3',
          unitName: 'UNIT-III — Relational Model & Keys',
          topics: [
            { id: 'db-5', title: 'Super, Candidate, Primary & Foreign Keys', highRoi: true, done: false },
            { id: 'db-6', title: 'ER Diagrams to Relational Tables', highRoi: true, done: false },
            { id: 'db-7', title: 'Functional Dependencies & Closure (F+)', highRoi: true, done: false },
          ],
        },
        {
          id: 'db-u4',
          unitName: 'UNIT-IV — Normalization',
          topics: [
            { id: 'db-8', title: 'Pitfalls, Decomposition & Desirable Properties', highRoi: false, done: false },
            { id: 'db-9', title: '1NF, 2NF, 3NF with Step-by-Step Examples', highRoi: true, done: false },
          ],
        },
        {
          id: 'db-u5',
          unitName: 'UNIT-V — SQL',
          topics: [
            { id: 'db-10', title: 'DDL (CREATE, ALTER, DROP) & Constraints (PK, FK, CHECK, UNIQUE)', highRoi: true, done: false },
            { id: 'db-11', title: 'DML (INSERT, UPDATE, DELETE, SELECT) & Operators (IN, BETWEEN, LIKE)', highRoi: true, done: false },
            { id: 'db-12', title: 'Aggregate Functions, GROUP BY, HAVING & ORDER BY', highRoi: true, done: false },
            { id: 'db-13', title: 'INNER & OUTER Joins + Nested Subqueries', highRoi: true, done: false },
          ],
        },
      ],
    },
  ],
  reminders: [
    {
      id: 'r1',
      time: '07:45',
      title: 'Wake Up + Creatine 5g',
      message: 'Drink 500ml water + 5g Creatine. Block 1 starts at 8:15 AM.',
      enabled: true,
      category: 'supplement',
    },
    {
      id: 'r2',
      time: '14:00',
      title: 'Caffeine Cutoff',
      message: 'No coffee or pre-workout after 2:00 PM so you sleep at 12:00 AM.',
      enabled: true,
      category: 'fitness',
    },
    {
      id: 'r3',
      time: '17:45',
      title: 'Final Study Block (Before Gym)',
      message: 'Last 1h 15m push! Finish by 7:00 PM for guilt-free gym + dinner.',
      enabled: true,
      category: 'study',
    },
    {
      id: 'r4',
      time: '23:15',
      title: 'Hostel In-Time Warning',
      message: '15 mins to 11:30 PM hostel gate! Head back, take Isabgol + water.',
      enabled: true,
      category: 'hostel',
    },
    {
      id: 'r5',
      time: '00:00',
      title: 'Lights Out — Sleep',
      message: 'Phone away. 7h 45m sleep for fat loss & exam memory.',
      enabled: true,
      category: 'hostel',
    },
  ],
  studyMinutesToday: 0,
};
