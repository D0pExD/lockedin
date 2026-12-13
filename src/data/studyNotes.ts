export interface UnitNote {
  unit: string;
  points: string[];
}

export const BUILTIN_NOTES: Record<string, UnitNote[]> = {
  de: [
    {
      unit: 'UNIT-I — Number Systems & Logic Gates',
      points: [
        'Binary (base 2) → Decimal: multiply each bit by 2^position from right (e.g. 1011₂ = 8+0+2+1 = 11₁₀).',
        'Decimal → Binary: divide by 2 repeatedly and read remainders bottom-to-top.',
        'Binary ↔ Octal: group 3 bits from right | Binary ↔ Hex: group 4 bits from right (10=A, 11=B, 12=C, 13=D, 14=E, 15=F).',
        'Basic Gates: AND (A·B), OR (A+B), NOT (A’). Universal Gates: NAND & NOR (can build any gate).',
        'XOR (A ⊕ B = A’B + AB’): output 1 when inputs are DIFFERENT. XNOR: output 1 when inputs are SAME.',
        'De Morgan’s Laws: (A + B)’ = A’ · B’  |  (A · B)’ = A’ + B’.',
      ],
    },
    {
      unit: 'UNIT-II — K-Maps & SOP / POS',
      points: [
        'SOP (Sum of Products): AND terms ORed together (e.g. AB + A’B). POS (Product of Sums): OR terms ANDed together.',
        'K-Map Rules: group 1s in powers of 2 (1, 2, 4, 8, 16). Bigger groups = simpler expression. Wrap-around edges are allowed!',
        'Don’t Care (X): treat X as 1 only if it helps make a bigger group; otherwise ignore it.',
      ],
    },
    {
      unit: 'UNIT-III — Combinational Circuits',
      points: [
        'Half Adder (2 inputs A, B): Sum = A ⊕ B, Carry = A · B.',
        'Full Adder (3 inputs A, B, Cin): Sum = A ⊕ B ⊕ Cin, Cout = AB + BCin + ACin.',
        'MUX (Multiplexer): Many-to-One data selector (2^n inputs, n select lines, 1 output). DEMUX: One-to-Many.',
        'Decoder: n inputs → 2^n outputs (e.g. 3-to-8 decoder). Encoder: 2^n inputs → n outputs.',
      ],
    },
    {
      unit: 'UNIT-IV — Flip-Flops',
      points: [
        'SR Flip-Flop: S=1,R=0 → Set (1); S=0,R=1 → Reset (0); S=1,R=1 → Invalid!',
        'JK Flip-Flop: fixes SR invalid state — J=1,K=1 → Toggle (flips output).',
        'D Flip-Flop (Data/Delay): Q(next) = D. T Flip-Flop (Toggle): T=1 toggles, T=0 holds.',
        'Race-Around Condition: happens in JK when J=K=1 and clock pulse is too long → fixed by Master-Slave JK.',
      ],
    },
    {
      unit: 'UNIT-V — Registers & Counters',
      points: [
        'Shift Register: chain of D Flip-Flops storing/shifting n bits (SISO, SIPO, PISO, PIPO).',
        'Ripple (Async) Counter: clock only goes to first FF; next FFs triggered by previous output (slower, simpler).',
        'Synchronous Counter: same clock goes to ALL FFs simultaneously (faster, no ripple delay).',
      ],
    },
  ],
  cprog: [
    {
      unit: 'UNIT-I — Basics, Data Types & Operators',
      points: [
        'Structure: #include <stdio.h> → int main() { ... return 0; }.',
        'Data Types: int (%d, 4B), float (%f, 4B), double (%lf, 8B), char (%c, 1B).',
        'Logical: && (AND), || (OR), ! (NOT) | Bitwise: & (AND), | (OR), ^ (XOR), << (left shift ×2), >> (right shift ÷2).',
        'Ternary: (cond) ? true_val : false_val; (short if-else).',
      ],
    },
    {
      unit: 'UNIT-II — Decision Making & Loops',
      points: [
        'switch(var): only works with int or char; always put break; after each case to avoid fall-through.',
        'for(init; cond; inc): best when count is known. while(cond): entry-controlled. do { } while(cond);: runs at least ONCE.',
        'break: exits the loop immediately | continue: skips current iteration and jumps to next.',
      ],
    },
    {
      unit: 'UNIT-III — Functions, Recursion & Arrays',
      points: [
        'Function: return_type name(params) { ... }. Declare prototype before main() if defined below.',
        'Recursion: function calling itself with a base case (e.g. fact(n) = n * fact(n-1), base: if(n<=1) return 1;).',
        '1D Array: int a[5] = {1,2,3,4,5}; (index 0 to n-1). 2D Array: int m[3][3]; (nested loops for matrix add/transpose).',
      ],
    },
    {
      unit: 'UNIT-IV — Strings, Structures & Storage Classes',
      points: [
        'String: char s[20]; ends with \'\\0\'. Header <string.h>: strlen(s), strcpy(dest,src), strcat(a,b), strcmp(a,b)==0.',
        'Structure: struct Student { int roll; char name[20]; float marks; }; — groups different data types. Access with dot (s.roll).',
        'Storage Classes: auto (local default), static (retains value between calls), extern (global across files), register (stored in CPU register).',
      ],
    },
    {
      unit: 'UNIT-V — Pointers, Files & Macros',
      points: [
        'Pointer: stores address. int *p = &a; (*p gives value at address, &a gives address).',
        'Call by Value: passes copy (original unchanged). Call by Reference: passes &a, &b (original changes — used for swap).',
        'File Handling: FILE *fp = fopen("data.txt", "r"); Modes: "r" (read), "w" (write/overwrite), "a" (append). Always fclose(fp);.',
        'Macro: #define PI 3.14  |  #define SQR(x) ((x)*(x)) (replaced before compilation).',
      ],
    },
  ],
  stats: [
    {
      unit: 'UNIT-I — Descriptive Statistics',
      points: [
        'Mean (x̄) = Σx / n (ungrouped) | Σ(f·x) / Σf (grouped).',
        'Median: middle value after sorting. For grouped: L + [(N/2 - cf) / f] × h.',
        'Mode: most frequent value. Grouped: L + [(f1 - f0) / (2f1 - f0 - f2)] × h.',
        'Quartiles: Q1 (25%), Q2 (Median, 50%), Q3 (75%). Standard Deviation (σ) = √[Σ(x - x̄)² / n].',
      ],
    },
    {
      unit: 'UNIT-II — Correlation & Regression',
      points: [
        'Karl Pearson’s r = Cov(X,Y) / (σx · σy). Always lies between -1 and +1.',
        'Spearman’s Rank Correlation ρ = 1 - [6 Σd² / n(n² - 1)] (d = difference of ranks).',
        'Regression Line Y on X: (Y - Ȳ) = byx (X - X̄) where byx = r · (σy / σx).',
        'Regression Line X on Y: (X - X̄) = bxy (Y - Ȳ) where bxy = r · (σx / σy). Note: r = √(byx · bxy).',
      ],
    },
    {
      unit: 'UNIT-III — Probability & Bayes’ Theorem',
      points: [
        'Addition Theorem: P(A ∪ B) = P(A) + P(B) - P(A ∩ B).',
        'Conditional Probability: P(A|B) = P(A ∩ B) / P(B). Multiplication: P(A ∩ B) = P(A) · P(B|A).',
        'Bayes’ Theorem (MUST DO): P(Ai | B) = [P(Ai) · P(B | Ai)] / Σ[P(Aj) · P(B | Aj)].',
      ],
    },
    {
      unit: 'UNIT-IV — Random Variables & CLT',
      points: [
        'PMF (Discrete): P(X = x) ≥ 0 and Σ P(X = x) = 1.',
        'PDF (Continuous): f(x) ≥ 0 and ∫ f(x) dx = 1. Distribution Function F(x) = P(X ≤ x).',
        'Central Limit Theorem (CLT): for large sample size n (≥ 30), sample mean approaches Normal Distribution.',
      ],
    },
    {
      unit: 'UNIT-V — Standard Distributions',
      points: [
        'Binomial (fixed n trials, p success): P(X=r) = nCr · p^r · q^(n-r). Mean = np, Variance = npq.',
        'Poisson (rare events, rate λ): P(X=r) = (e^-λ · λ^r) / r!. Mean = λ, Variance = λ.',
        'Normal Distribution: bell curve, symmetric around μ. Convert to Z = (X - μ) / σ to use Z-table.',
      ],
    },
  ],
  dbms: [
    {
      unit: 'UNIT-I — File System vs DBMS',
      points: [
        'File System Drawbacks: data redundancy (duplicates), inconsistency, no concurrent access, poor security.',
        'DBMS Advantages: controls redundancy, enforces constraints/security, supports ACID transactions & backup/recovery.',
        'Users: DBA (admin), Application Programmers, Sophisticated Users (SQL), Naive Users (end users).',
      ],
    },
    {
      unit: 'UNIT-II — ER Model',
      points: [
        'Rectangle = Entity | Double Rectangle = Weak Entity | Oval = Attribute | Dashed Oval = Derived Attribute.',
        'Diamond = Relationship | Underlined Attribute = Primary Key.',
        'Cardinalities: 1:1 (Person-Passport), 1:N (Dept-Employees), M:N (Students-Courses).',
      ],
    },
    {
      unit: 'UNIT-III — Relational Model, Keys & Closure',
      points: [
        'Super Key: any set of attributes that uniquely identifies a row. Candidate Key: minimal Super Key.',
        'Primary Key: chosen Candidate Key (cannot be NULL). Foreign Key: references Primary Key of another table.',
        'Closure (X+): start with X, repeatedly add right-hand side of FDs whose left-hand side is already in X+.',
      ],
    },
    {
      unit: 'UNIT-IV — Normalization (1NF, 2NF, 3NF)',
      points: [
        '1NF: Every cell must have atomic (single) values — no multi-valued attributes.',
        '2NF: Must be in 1NF + NO Partial Dependency (non-key attribute cannot depend on part of composite key).',
        '3NF: Must be in 2NF + NO Transitive Dependency (non-key → non-key not allowed).',
      ],
    },
    {
      unit: 'UNIT-V — SQL',
      points: [
        'DDL (structure): CREATE TABLE, ALTER TABLE, DROP TABLE. Constraints: PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK.',
        'DML (data): INSERT INTO, UPDATE ... SET, DELETE FROM, SELECT ... FROM ... WHERE.',
        'Operators: IN (list), BETWEEN a AND b, LIKE \'%a%\' (pattern matching).',
        'Aggregation: COUNT(), SUM(), AVG(), MIN(), MAX(). Use GROUP BY col HAVING condition (HAVING filters groups, WHERE filters rows).',
        'Joins: INNER JOIN (only matches), LEFT JOIN (all left + matches), RIGHT JOIN (all right + matches).',
      ],
    },
  ],
};
