/* Exam-style questions for A level Maths, written for this site in the style of the papers and their
   mark schemes (they are not copied from real papers). M = method mark, A = accuracy mark (needs the
   method), B = a mark on its own. The third item in a point spots it in a typed answer: patterns are
   checked against the answer in lower case with the spaces taken out, and x² typed as x^2.
   Keys are topic ids. Only ever ADD questions to the end of a list: saved marks follow each position.
   x:1 retires a question (it no longer shows) without moving the ones after it. */
export default {
 "ma-proof":[
  {m:3, q:"Prove that the sum of any three consecutive integers is divisible by 3.", ms:[
    ["M1", "Writes three consecutive integers as n, n + 1 and n + 2 (or n − 1, n, n + 1)", /n\+1.*n\+2|n-1.*n\+1/],
    ["M1", "Adds them to get 3n + 3 (or 3n)", /3n\+3|=3n\b/],
    ["A1", "Writes the sum as 3(n + 1) and concludes that it is a multiple of 3, so divisible by 3", /3\(n\+1\)/]],
   model:"Let the integers be n, n + 1 and n + 2, where n is an integer.\nSum = n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1).\nn + 1 is an integer, so 3(n + 1) is a multiple of 3. So the sum of any three consecutive integers is divisible by 3.",
   tip:"Finish with a sentence that answers the statement. Stopping at 3(n + 1) without saying why it is divisible by 3 loses the last mark."},
  {m:4, q:"Use proof by contradiction to prove that, for every integer n, if n² is even then n is even.", ms:[
    ["B1", "Assumes the opposite: n² is even and n is odd", /assum/],
    ["M1", "Writes the odd number as n = 2k + 1", /2k\+1/],
    ["M1", "Squares it: n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1", /4k\^?2\+4k\+1/],
    ["A1", "States n² is odd, which contradicts n² being even, so n must be even", /contradict/]],
   model:"Assume that n² is even and n is odd.\nThen n = 2k + 1 for some integer k.\nn² = (2k + 1)² = 4k² + 4k + 1 = 2(2k² + 2k) + 1, which is odd.\nThis contradicts n² being even, so the assumption is wrong: if n² is even then n is even.",
   tip:"State the assumption clearly at the start and say “this is a contradiction” at the end. Both are needed for full marks."},
  {m:3, q:"Show by counter-example that the statement “n² + n + 41 is prime for every positive integer n” is false.", ms:[
    ["M1", "Chooses a suitable value such as n = 40 or n = 41 and substitutes it", /n=40|n=41|40\^?2|41\^?2/],
    ["A1", "Finds the value: 1681 for n = 40 (or 1763 for n = 41)", /1681|1763/],
    ["A1", "Shows it factorises (1681 = 41 × 41, or 1763 = 41 × 43), so it is not prime and the statement is false", /41\*41|41\^2|41\*43|43\*41/]],
   model:"Take n = 40: 40² + 40 + 41 = 1600 + 40 + 41 = 1681 = 41 × 41.\n1681 is not prime, so the statement is false.",
   tip:"A single counter-example is enough, but you must show that the number is not prime by writing its factors."},
  {m:4, q:"Prove that n³ − n is divisible by 6 for every integer n.", ms:[
    ["M1", "Factorises: n³ − n = n(n² − 1) = (n − 1)n(n + 1)", /\(n-1\)n\(n\+1\)|n\(n-1\)\(n\+1\)|n\(n\+1\)\(n-1\)|\(n-1\)\(n\+1\)n/],
    ["M1", "Recognises the product of three consecutive integers", /consecutive/],
    ["A1", "At least one of them is even and one of them is a multiple of 3", /^(?=.*(even|multiple of 2|divisible by 2))(?=.*(multiple of 3|divisible by 3))/],
    ["A1", "Concludes the product is divisible by 2 × 3 = 6", /divisible by 6|multiple of 6|2\*3/]],
   model:"n³ − n = n(n² − 1) = (n − 1)n(n + 1), the product of three consecutive integers.\nAmong any three consecutive integers at least one is even and exactly one is a multiple of 3.\nSo the product is divisible by 2 × 3 = 6, and n³ − n is divisible by 6 for every integer n.",
   tip:"Factorise first: a product is much easier to reason about than a difference."}],

 "ma-algebra-and-functions":[
  {m:5, q:"f(x) = 2x³ − 5x² − 4x + 3\n(a) Use the factor theorem to show that (x − 3) is a factor of f(x).\n(b) Hence factorise f(x) completely.", ms:[
    ["M1", "(a) Substitutes x = 3: f(3) = 54 − 45 − 12 + 3", /f\(3\)|54-45/],
    ["A1", "(a) f(3) = 0, so (x − 3) is a factor", /f\(3\)=0|\+3=0|=0,? ?(so|therefore|hence)/],
    ["M1", "(b) Divides by (x − 3) or compares coefficients to get a quadratic", /2x\^?2\+x-1/],
    ["A1", "(b) The quadratic is 2x² + x − 1", /2x\^?2\+x-1/],
    ["A1", "(b) f(x) = (x − 3)(2x − 1)(x + 1)", /^(?=.*\(x-3\))(?=.*\(2x-1\))(?=.*\(x\+1\))/]],
   model:"(a) f(3) = 2(27) − 5(9) − 4(3) + 3 = 54 − 45 − 12 + 3 = 0, so (x − 3) is a factor.\n(b) 2x³ − 5x² − 4x + 3 = (x − 3)(2x² + x − 1) = (x − 3)(2x − 1)(x + 1).",
   tip:"For the factor theorem, write the conclusion: “f(3) = 0, so (x − 3) is a factor”. “Completely” means factorise the quadratic too."},
  {m:4, q:"Find the set of values of x for which x² − 2x − 15 > 0.", ms:[
    ["M1", "Factorises or solves x² − 2x − 15 = 0", /\(x-5\)\(x\+3\)|\(x\+3\)\(x-5\)/],
    ["A1", "Critical values x = 5 and x = −3", /^(?=.*-3)(?=.*5)/],
    ["M1", "Chooses the outside region (a sketch helps)", /x<-3|x>5|outside/],
    ["A1", "x < −3 or x > 5 (or {x : x < −3} ∪ {x : x > 5})", /^(?=.*x<-3)(?=.*x>5)/]],
   model:"x² − 2x − 15 = (x − 5)(x + 3) = 0 gives x = 5 or x = −3.\nThe graph is a U shape, positive outside the roots.\nSo x < −3 or x > 5.",
   tip:"“> 0” means where the curve is above the x-axis: for a positive x² term that is outside the roots. Writing −3 < x < 5 is the most common error."},
  {m:5, q:"f(x) = 2x + 3 and g(x) = x² − 1, both for all real x.\n(a) Find gf(−2).\n(b) Find f⁻¹(x).\n(c) Solve fg(x) = 9.", ms:[
    ["B1", "(a) gf(−2) = 0, since f(−2) = −1 and g(−1) = 0", /gf\(-2\)=0|f\(-2\)=-1/],
    ["M1", "(b) Sets y = 2x + 3 and rearranges for x", /y=2x\+3|x=\(y-3\)\/2/],
    ["A1", "(b) f⁻¹(x) = (x − 3)/2", /\(x-3\)\/2|x\/2-3\/2|0\.5x-1\.5/],
    ["M1", "(c) fg(x) = 2(x² − 1) + 3 = 2x² + 1 and sets it equal to 9", /2x\^?2\+1|2\(x\^?2-1\)\+3/],
    ["A1", "(c) x = 2 or x = −2", /±2|\+-2|x=2.*x=-2|x=-2.*x=2/]],
   model:"(a) f(−2) = −1, g(−1) = (−1)² − 1 = 0, so gf(−2) = 0.\n(b) y = 2x + 3, so x = (y − 3)/2 and f⁻¹(x) = (x − 3)/2.\n(c) fg(x) = 2(x² − 1) + 3 = 2x² + 1 = 9, so x² = 4 and x = ±2.",
   tip:"fg(x) means do g first, then f. Check the order before you substitute."},
  {m:4, q:"f(x) = x² − 4x + 7\n(a) Write f(x) in the form (x − a)² + b.\n(b) Hence state the minimum value of f(x) and the value of x at which it occurs.", ms:[
    ["B1", "(a) a = 2: (x − 2)²", /\(x-2\)\^?2/],
    ["B1", "(a) b = 3: (x − 2)² + 3", /\(x-2\)\^?2\+3/],
    ["B1", "(b) Minimum value 3", /min.{0,25}\b3\b|f\(x\)>=3/],
    ["B1", "(b) When x = 2", /x=2\b/]],
   model:"(a) x² − 4x + 7 = (x − 2)² − 4 + 7 = (x − 2)² + 3\n(b) (x − 2)² ≥ 0, so the minimum value is 3, when x = 2.",
   tip:"Halve the coefficient of x to get a, then subtract a² to balance."}],

 "ma-coordinate-geometry":[
  {m:3, q:"The circle C has equation x² + y² − 6x + 4y − 12 = 0.\nFind the coordinates of the centre of C and its radius.", ms:[
    ["M1", "Completes the square for x and y: (x − 3)² + (y + 2)² = …", /\(x-3\)\^?2.*\(y\+2\)\^?2/],
    ["A1", "Centre (3, −2)", /\(3,-2\)/],
    ["A1", "Radius 5, from (x − 3)² + (y + 2)² = 25", /r=5|radius\D{0,8}5|=25/]],
   model:"(x − 3)² − 9 + (y + 2)² − 4 − 12 = 0\n(x − 3)² + (y + 2)² = 25\nCentre (3, −2), radius 5.",
   tip:"Watch the signs: (y + 2)² means the centre has y-coordinate −2."},
  {m:4, q:"The circle C has equation (x − 3)² + (y + 2)² = 25. The point P(7, 1) lies on C.\nFind an equation of the tangent to C at P, in the form ax + by + c = 0 where a, b and c are integers.", ms:[
    ["M1", "Gradient of the radius from (3, −2) to (7, 1) is 3/4", /3\/4|0\.75/],
    ["M1", "Uses the perpendicular gradient −4/3", /-4\/3|-1\.33/],
    ["M1", "Uses y − 1 = m(x − 7) with their perpendicular gradient", /y-1=/],
    ["A1", "4x + 3y − 31 = 0 (or any integer multiple)", /4x\+3y-31=0|-4x-3y\+31=0|4x\+3y=31/]],
   model:"Gradient of radius = (1 − (−2))/(7 − 3) = 3/4.\nTangent gradient = −4/3.\ny − 1 = −4/3 (x − 7)\n3y − 3 = −4x + 28\n4x + 3y − 31 = 0",
   tip:"A tangent is perpendicular to the radius at that point. The form asked for (integers, = 0) carries the final mark, so rearrange fully."},
  {m:4, q:"The line l passes through the points A(−1, 4) and B(5, −8).\n(a) Find an equation of l in the form y = mx + c.\n(b) Find the coordinates of the point where l crosses the x-axis.", ms:[
    ["M1", "(a) Gradient = (−8 − 4)/(5 − (−1))", /-12\/6|\(-8-4\)\/\(5\+1\)|\(-8-4\)\/\(5-\(-1\)\)/],
    ["A1", "(a) Gradient −2", /m=-2|gradient\D{0,6}-2|=-2\b/],
    ["A1", "(a) y = −2x + 2", /y=-2x\+2|y=2-2x/],
    ["B1", "(b) (1, 0)", /\(1,0\)/]],
   model:"(a) m = (−8 − 4)/(5 + 1) = −12/6 = −2.\ny − 4 = −2(x + 1), so y = −2x + 2.\n(b) y = 0 gives x = 1, so (1, 0).",
   tip:"Subtracting a negative trips people up: 5 − (−1) = 6."},
  {m:4, q:"The points A(2, 5) and B(6, −3) are given.\nFind an equation of the perpendicular bisector of AB in the form ax + by + c = 0, where a, b and c are integers.", ms:[
    ["B1", "Midpoint of AB is (4, 1)", /\(4,1\)/],
    ["M1", "Gradient of AB is −2, so the perpendicular gradient is ½", /1\/2|0\.5/],
    ["M1", "Uses y − 1 = ½(x − 4)", /y-1=/],
    ["A1", "x − 2y − 2 = 0", /x-2y-2=0|-x\+2y\+2=0/]],
   model:"Midpoint of AB = ((2 + 6)/2, (5 − 3)/2) = (4, 1)\nGradient of AB = (−3 − 5)/(6 − 2) = −2, so the perpendicular gradient is ½\ny − 1 = ½(x − 4) → 2y − 2 = x − 4 → x − 2y − 2 = 0",
   tip:"A perpendicular bisector needs two things: the midpoint, and the negative reciprocal gradient."}],

 "ma-sequences-and-series":[
  {m:4, q:"An arithmetic series has first term 7 and common difference 4.\n(a) Find the 20th term.\n(b) Find the sum of the first 20 terms.", ms:[
    ["M1", "(a) Uses a + (n − 1)d with n = 20", /7\+19\*?4|a\+\(n-1\)d/],
    ["A1", "(a) 83", /\b83\b/],
    ["M1", "(b) Uses n/2(2a + (n − 1)d) or n/2(a + l)", /20\/2|10\*?\(|n\/2/],
    ["A1", "(b) 900", /\b900\b/]],
   model:"(a) u₂₀ = 7 + 19 × 4 = 83\n(b) S₂₀ = 20/2 × (7 + 83) = 10 × 90 = 900",
   tip:"The 20th term has 19 steps of d, not 20."},
  {m:5, q:"A geometric series has first term 80 and common ratio 0.75.\n(a) Find the sum to infinity.\n(b) Find the smallest value of n for which the sum of the first n terms is greater than 300.", ms:[
    ["M1", "(a) Uses S∞ = a/(1 − r)", /80\/\(1-0\.75\)|80\/0\.25/],
    ["A1", "(a) 320", /\b320\b/],
    ["M1", "(b) Sets 80(1 − 0.75ⁿ)/(1 − 0.75) > 300, i.e. 320(1 − 0.75ⁿ) > 300", /0\.75\^n/],
    ["M1", "(b) Uses logs: n > log 0.0625 / log 0.75 = 9.64 (the inequality turns because log 0.75 < 0)", /log|ln|9\.6/],
    ["A1", "(b) n = 10", /n=10\b/]],
   model:"(a) S∞ = 80/(1 − 0.75) = 320\n(b) 320(1 − 0.75ⁿ) > 300\n1 − 0.75ⁿ > 0.9375, so 0.75ⁿ < 0.0625\nn > log 0.0625 / log 0.75 = 9.64…\nSo n = 10.",
   tip:"Dividing by log 0.75 (a negative number) reverses the inequality. Check your answer: S₉ < 300 < S₁₀."},
  {m:4, q:"Find the first four terms, in ascending powers of x, of the binomial expansion of (2 − x)⁶. Give each term in its simplest form.", ms:[
    ["B1", "64", /\b64\b/],
    ["M1", "Correct structure for at least one term, e.g. ⁶C₁ × 2⁵ × (−x)", /6c1|6c2|nCr|binom|6\*32|15\*16|20\*8/],
    ["A1", "−192x and 240x²", /^(?=.*-192x)(?=.*240x\^?2)/],
    ["A1", "−160x³", /-160x\^?3/]],
   model:"(2 − x)⁶ = 2⁶ + ⁶C₁2⁵(−x) + ⁶C₂2⁴(−x)² + ⁶C₃2³(−x)³ + …\n= 64 − 192x + 240x² − 160x³ + …",
   tip:"Keep the minus sign inside the bracket: (−x)³ is negative, so the x³ term is −160x³."},
  {m:4, q:"A geometric series has first term 6 and sum to infinity 15.\n(a) Find the common ratio.\n(b) Find the sum of the first 5 terms, giving your answer to 3 significant figures.", ms:[
    ["M1", "(a) Uses a/(1 − r): 6/(1 − r) = 15", /6\/\(1-r\)=15|15\(1-r\)=6|1-r=0\.4/],
    ["A1", "(a) r = 0.6", /r=0\.6|r=3\/5/],
    ["M1", "(b) Uses Sₙ = a(1 − rⁿ)/(1 − r) with n = 5", /0\.6\^?5|1-0\.6\^5|\(1-r\^?5\)/],
    ["A1", "(b) 13.8", /13\.8/]],
   model:"(a) 6/(1 − r) = 15 → 1 − r = 0.4 → r = 0.6\n(b) S₅ = 6(1 − 0.6⁵)/(1 − 0.6) = 15 × 0.92224 = 13.8",
   tip:"The sum to infinity only exists because |r| < 1: check your r fits before using it."}],

 "ma-trigonometry":[
  {m:5, q:"Solve, for 0 ≤ θ < 360°, the equation 2sin²θ + 3cos θ = 3.", ms:[
    ["M1", "Uses sin²θ = 1 − cos²θ", /1-cos\^?2/],
    ["A1", "Gets 2cos²θ − 3cos θ + 1 = 0", /2cos\^?2(theta|x)?-3cos(theta|x)?\+1/],
    ["M1", "Solves the quadratic: cos θ = 1/2 or cos θ = 1", /1\/2|0\.5/],
    ["A1", "θ = 60° and 300°", /^(?=.*\b60\b)(?=.*\b300\b)/],
    ["B1", "θ = 0°", /theta=0\b|\b0,|,0\b|\b0deg|=0°/]],
   model:"2(1 − cos²θ) + 3cos θ = 3\n2cos²θ − 3cos θ + 1 = 0\n(2cos θ − 1)(cos θ − 1) = 0\ncos θ = 1/2: θ = 60°, 300°\ncos θ = 1: θ = 0°\nSo θ = 0°, 60°, 300°.",
   tip:"Check the range: 0 ≤ θ includes 0°, but 360° is not included."},
  {m:4, q:"Prove that tan θ + 1/tan θ ≡ 2/sin 2θ.", ms:[
    ["M1", "Writes tan θ as sin θ/cos θ", /sin(theta|x)?\/cos/],
    ["M1", "Combines into one fraction: (sin²θ + cos²θ)/(sin θ cos θ)", /sin\^?2.{0,8}\+cos\^?2/],
    ["M1", "Uses sin²θ + cos²θ = 1", /1\/\(?sin(theta|x)?cos|cos\^?2(theta|x)?\)?=1|=1\/\(?sin/],
    ["A1", "Uses sin 2θ = 2sin θ cos θ to reach 2/sin 2θ, with no errors", /sin2|sin\(2|2sin(theta|x)?cos/]],
   model:"tan θ + 1/tan θ = sin θ/cos θ + cos θ/sin θ\n= (sin²θ + cos²θ)/(sin θ cos θ)\n= 1/(sin θ cos θ)\n= 2/(2 sin θ cos θ) = 2/sin 2θ",
   tip:"In a proof, start from one side and work to the other. Don't work on both sides at once."},
  {m:4, q:"A sector OAB of a circle with centre O has radius 8 cm and angle AOB = 1.2 radians.\nFind (a) the arc length AB, (b) the area of the sector, (c) the area of the segment between the chord AB and the arc AB, to 3 significant figures.", ms:[
    ["B1", "(a) 9.6 cm", /9\.6/],
    ["B1", "(b) 38.4 cm²", /38\.4/],
    ["M1", "(c) Segment = sector − ½r²sin θ (triangle area 29.8…)", /sin\(?1\.2|29\.8/],
    ["A1", "(c) 8.57 cm²", /8\.57/]],
   model:"(a) s = rθ = 8 × 1.2 = 9.6 cm\n(b) A = ½r²θ = ½ × 64 × 1.2 = 38.4 cm²\n(c) Triangle = ½ × 64 × sin 1.2 = 29.83 cm²\nSegment = 38.4 − 29.83 = 8.57 cm²",
   tip:"Your calculator must be in radians for sin 1.2."},
  {m:5, q:"(a) Write 5cos x − 12sin x in the form R cos(x + α), where R > 0 and 0 < α < 90°. Give α to 1 decimal place.\n(b) Hence find the maximum value of 5cos x − 12sin x and the smallest positive value of x at which it occurs.", ms:[
    ["B1", "(a) R = 13", /r=13|13cos/],
    ["M1", "(a) tan α = 12/5", /12\/5/],
    ["A1", "(a) α = 67.4°", /67\.4/],
    ["B1", "(b) Maximum value 13", /max.{0,25}13/],
    ["B1", "(b) When x + 67.4° = 360°, so x = 292.6°", /292\.6/]],
   model:"(a) R cos α = 5 and R sin α = 12. R = √(5² + 12²) = 13. tan α = 12/5, so α = 67.4°.\n5cos x − 12sin x = 13cos(x + 67.4°)\n(b) The maximum is 13, when cos(x + 67.4°) = 1, i.e. x + 67.4° = 360°, so x = 292.6°.",
   tip:"Expand R cos(x + α) and match the cos x and sin x terms: it stops sign mistakes."}],

 "ma-exponentials-and-logarithms":[
  {m:4, q:"Solve the equation 3²ˣ − 10(3ˣ) + 9 = 0.", ms:[
    ["M1", "Writes it as a quadratic in 3ˣ, e.g. y² − 10y + 9 = 0 with y = 3ˣ", /y\^?2-10y\+9|\(3\^x\)\^?2/],
    ["M1", "Solves to get 3ˣ = 1 or 3ˣ = 9", /3\^x=1|3\^x=9|y=1|y=9/],
    ["A1", "x = 0", /x=0/],
    ["A1", "x = 2", /x=2/]],
   model:"Let y = 3ˣ: y² − 10y + 9 = 0\n(y − 1)(y − 9) = 0\n3ˣ = 1 gives x = 0; 3ˣ = 9 gives x = 2.",
   tip:"Spot that 3²ˣ = (3ˣ)². This hidden quadratic comes up a lot."},
  {m:4, q:"Solve log₂(x + 6) − log₂(x − 1) = 3.", ms:[
    ["M1", "Uses the subtraction law: log₂((x + 6)/(x − 1))", /\(x\+6\)\/\(x-1\)/],
    ["M1", "Removes the log: (x + 6)/(x − 1) = 2³ = 8", /=8|2\^3/],
    ["M1", "Solves the linear equation x + 6 = 8x − 8", /x\+6=8x-8|7x=14|14=7x/],
    ["A1", "x = 2", /x=2\b/]],
   model:"log₂((x + 6)/(x − 1)) = 3\n(x + 6)/(x − 1) = 8\nx + 6 = 8x − 8\n7x = 14, so x = 2 (and x − 1 > 0, so it is valid).",
   tip:"Check your answer makes every log defined: here x − 1 must be positive."},
  {m:5, q:"The value £V of a car t years after it was bought is modelled by V = 18 000e^(−0.15t).\n(a) State the value of the car when it was bought.\n(b) Find its value after 4 years, to the nearest pound.\n(c) Find, to 1 decimal place, how many years it takes for the value to fall below £6000.", ms:[
    ["B1", "(a) £18 000", /18,?000/],
    ["M1", "(b) Substitutes t = 4: 18 000e^(−0.6)", /e\^\(?-0\.6|0\.5488/],
    ["A1", "(b) £9879", /9,?879|9,?878\.6/],
    ["M1", "(c) Sets e^(−0.15t) = 1/3 and takes ln: t = ln 3 / 0.15", /ln\(?1\/3|ln\(?3|ln\(?0\.33/],
    ["A1", "(c) 7.3 years", /7\.3\b|7\.32/]],
   model:"(a) t = 0: V = £18 000\n(b) V = 18 000e^(−0.6) = £9879\n(c) 18 000e^(−0.15t) = 6000\ne^(−0.15t) = 1/3\n−0.15t = ln(1/3), so t = ln 3 / 0.15 = 7.3 years",
   tip:"Give the answer in the context and to the accuracy asked: “7.3 years”."},
  {m:4, q:"Solve 3ˣ⁺² = 5²ˣ, giving your answer to 3 significant figures.", ms:[
    ["M1", "Takes logs of both sides: (x + 2) ln 3 = 2x ln 5", /\(x\+2\)(ln|log) ?3/],
    ["M1", "Collects the x terms: x(2 ln 5 − ln 3) = 2 ln 3", /x\(2(ln|log) ?5-(ln|log) ?3\)|x\((ln|log) ?25-(ln|log) ?3\)|2x(ln|log) ?5-x(ln|log) ?3/],
    ["A1", "x = 2 ln 3/(2 ln 5 − ln 3) (or equivalent)", /2(ln|log) ?3\/|(ln|log) ?9\//],
    ["A1", "x = 1.04", /1\.04/]],
   model:"(x + 2) ln 3 = 2x ln 5\nx ln 3 + 2 ln 3 = 2x ln 5\nx(2 ln 5 − ln 3) = 2 ln 3\nx = 2 ln 3/(2 ln 5 − ln 3) = 1.04",
   tip:"Put brackets round x + 2 when you bring it down: the whole power multiplies ln 3."}],

 "ma-differentiation":[
  {m:4, q:"Given that y = 4x³ − 6/x² + 5√x, find dy/dx.", ms:[
    ["M1", "Writes the terms as powers of x: −6x⁻² and 5x^(1/2)", /x\^\(?-2|x\^\(?1\/2|x\^0\.5/],
    ["M1", "Reduces a power by one in at least one term", /12x\^?2|x\^\(?-3|x\^\(?-1\/2/],
    ["A1", "Two terms correct", /12x\^?2|12x\^\(?-3|12\/x\^?3/],
    ["A1", "dy/dx = 12x² + 12x⁻³ + (5/2)x^(−1/2), all correct", /^(?=.*12x\^?2)(?=.*(12x\^\(?-3|12\/x\^?3))(?=.*((5\/2|2\.5)\)?x\^\(?-(1\/2|0\.5)|5\/\(?2sqrt|2\.5\/sqrt))/]],
   model:"y = 4x³ − 6x⁻² + 5x^(1/2)\ndy/dx = 12x² + 12x⁻³ + (5/2)x^(−1/2)\n= 12x² + 12/x³ + 5/(2√x)",
   tip:"Rewrite fractions and roots as powers before differentiating. −6 × −2 = +12."},
  {m:6, q:"A curve has equation y = x³ − 6x² + 9x + 2.\n(a) Find the coordinates of the stationary points of the curve.\n(b) Determine the nature of each stationary point.", ms:[
    ["M1", "(a) Differentiates", /3x\^?2-12x\+9/],
    ["A1", "(a) dy/dx = 3x² − 12x + 9", /3x\^?2-12x\+9/],
    ["M1", "(a) Sets dy/dx = 0 and solves: x = 1 and x = 3", /x=1.*x=3|x=3.*x=1|\(x-1\)\(x-3\)/],
    ["A1", "(a) (1, 6) and (3, 2)", /^(?=.*\(1,6\))(?=.*\(3,2\))/],
    ["M1", "(b) Finds d²y/dx² = 6x − 12 and substitutes (or another valid test)", /6x-12/],
    ["A1", "(b) (1, 6) is a maximum and (3, 2) is a minimum", /max.*min|min.*max/]],
   model:"(a) dy/dx = 3x² − 12x + 9 = 3(x − 1)(x − 3) = 0, so x = 1 or x = 3.\ny(1) = 6 and y(3) = 2: stationary points (1, 6) and (3, 2).\n(b) d²y/dx² = 6x − 12.\nAt x = 1 it is −6 < 0, so (1, 6) is a maximum.\nAt x = 3 it is 6 > 0, so (3, 2) is a minimum.",
   tip:"Give both coordinates for each point and state the reason (the sign of d²y/dx²) with each conclusion."},
  {m:4, q:"Find an equation of the tangent to the curve y = 2x² − 3x + 1 at the point where x = 2.", ms:[
    ["M1", "Differentiates: dy/dx = 4x − 3", /4x-3/],
    ["A1", "Gradient 5 at x = 2", /m=5|gradient\D{0,6}5|=5\b/],
    ["M1", "Finds y = 3 and uses y − 3 = m(x − 2)", /y-3=/],
    ["A1", "y = 5x − 7", /y=5x-7/]],
   model:"At x = 2, y = 8 − 6 + 1 = 3.\ndy/dx = 4x − 3 = 5 at x = 2.\ny − 3 = 5(x − 2), so y = 5x − 7.",
   tip:"You need the y-coordinate as well as the gradient. Find it from the curve's equation."},
  {m:5, q:"The curve C has equation y = x ln x, x > 0.\nFind the exact coordinates of the stationary point of C and show that it is a minimum.", ms:[
    ["M1", "Product rule: dy/dx = ln x + 1", /lnx\+1|1\+lnx/],
    ["A1", "ln x = −1, so x = e⁻¹", /x=e\^?-1|x=1\/e/],
    ["A1", "y = −e⁻¹", /y=-e\^?-1|y=-1\/e|=-e\^?-1|=-1\/e/],
    ["M1", "d²y/dx² = 1/x", /1\/x/],
    ["A1", "d²y/dx² = e > 0 at x = 1/e, so it is a minimum", /min/]],
   model:"dy/dx = 1 × ln x + x × 1/x = ln x + 1\nln x + 1 = 0 → x = e⁻¹, and y = e⁻¹ ln e⁻¹ = −e⁻¹. Stationary point (1/e, −1/e).\nd²y/dx² = 1/x = e > 0 at x = 1/e, so it is a minimum.",
   tip:"“Exact” means leave e in the answer: no decimals."}],

 "ma-integration":[
  {m:4, q:"Find ∫ (6x² − 4/x³ + 3) dx.", ms:[
    ["M1", "Raises a power by one in at least one term", /x\^?3|x\^\(?-2/],
    ["A1", "2x³", /2x\^?3/],
    ["A1", "+2x⁻² (or 2/x²)", /2x\^\(?-2|2\/x\^?2/],
    ["A1", "+3x + c, all correct with the constant", /\+c/]],
   model:"∫ (6x² − 4x⁻³ + 3) dx = 2x³ + 2x⁻² + 3x + c\n= 2x³ + 2/x² + 3x + c",
   tip:"Don't forget + c on an indefinite integral: it carries a mark."},
  {m:5, q:"Find the area of the finite region bounded by the curve y = x(4 − x) and the x-axis.", ms:[
    ["B1", "Limits 0 and 4", /x=4|\[0,4\]|0 ?(to|and) ?4|∫_?0\^?4|from 0/],
    ["M1", "Integrates 4x − x²", /2x\^?2-x\^?3\/3|2x\^?2-\(1\/3\)x\^?3/],
    ["A1", "2x² − x³/3", /2x\^?2-x\^?3\/3|2x\^?2-\(1\/3\)x\^?3/],
    ["M1", "Substitutes the limits: 32 − 64/3", /32-64\/3/],
    ["A1", "32/3 (10.7)", /32\/3|10\.6[67]|10\.7/]],
   model:"The curve meets the x-axis at x = 0 and x = 4.\nArea = ∫₀⁴ (4x − x²) dx = [2x² − x³/3]₀⁴ = 32 − 64/3 = 32/3",
   tip:"Find the limits from where the curve crosses the x-axis first."},
  {m:4, q:"Find ∫ x e^(2x) dx.", ms:[
    ["M1", "Uses integration by parts with u = x and dv/dx = e^(2x)", /u=x|by parts/],
    ["M1", "Applies uv − ∫ v (du/dx) dx with v = ½e^(2x)", /uv-|1\/2e\^\(?2x|0\.5e\^\(?2x/],
    ["A1", "½xe^(2x) − ∫ ½e^(2x) dx", /1\/2xe\^\(?2x|0\.5xe\^\(?2x|xe\^\(?2x\)?\/2/],
    ["A1", "½xe^(2x) − ¼e^(2x) + c", /1\/4e\^\(?2x|0\.25e\^\(?2x|e\^\(?2x\)?\/4/]],
   model:"u = x, dv/dx = e^(2x), so du/dx = 1 and v = ½e^(2x).\n∫ x e^(2x) dx = ½xe^(2x) − ∫ ½e^(2x) dx = ½xe^(2x) − ¼e^(2x) + c",
   tip:"Choose u to be the part that gets simpler when differentiated (here x)."},
  {m:4, q:"Use the substitution u = 1 + x² to find the exact value of ∫ x(1 + x²)³ dx between x = 0 and x = 1.", ms:[
    ["M1", "du/dx = 2x, so x dx = ½ du", /du=2xdx|du\/dx=2x|1\/2du/],
    ["M1", "Integrates ½u³ to u⁴/8", /u\^?4\/8|1\/8u\^?4/],
    ["M1", "Uses limits u = 1 to u = 2 (or back-substitutes)", /\b16\b|2\^?4/],
    ["A1", "15/8", /15\/8|1\.875/]],
   model:"u = 1 + x², du = 2x dx. When x = 0, u = 1; when x = 1, u = 2.\n∫ x(1 + x²)³ dx = ∫ ½u³ du = [u⁴/8] from 1 to 2 = 16/8 − 1/8 = 15/8",
   tip:"Change the limits to u values so you don't have to substitute back."}],

 "ma-numerical-methods":[
  {m:3, q:"Show that the equation x³ − 3x − 5 = 0 has a root between x = 2 and x = 3.", ms:[
    ["M1", "Evaluates f(2) and f(3) for f(x) = x³ − 3x − 5", /f\(2\)|f\(3\)/],
    ["A1", "f(2) = −3 and f(3) = 13", /^(?=.*-3)(?=.*13)/],
    ["A1", "States there is a change of sign and f is continuous, so there is a root", /sign/]],
   model:"f(x) = x³ − 3x − 5\nf(2) = 8 − 6 − 5 = −3 < 0\nf(3) = 27 − 9 − 5 = 13 > 0\nThere is a change of sign and f is continuous, so there is a root between 2 and 3.",
   tip:"The conclusion needs both “change of sign” and “continuous”."},
  {m:3, q:"Using the iteration formula xₙ₊₁ = ∛(3xₙ + 5) with x₁ = 2, find x₂, x₃ and x₄, giving each to 4 decimal places.", ms:[
    ["M1", "Substitutes correctly, e.g. x₂ = ∛11", /∛\(?11|cbrt\(?11|11\^\(?1\/3|2\.224/],
    ["A1", "x₂ = 2.2240", /2\.2240/],
    ["A1", "x₃ = 2.2684 and x₄ = 2.2770", /^(?=.*2\.2684)(?=.*2\.2770)/]],
   model:"x₂ = ∛(3 × 2 + 5) = ∛11 = 2.2240\nx₃ = ∛(3 × 2.22398… + 5) = 2.2684\nx₄ = 2.2770",
   tip:"Use the full calculator value each time (press ANS), not your rounded answer."},
  {m:4, q:"f(x) = x³ − 3x − 5. Using x₀ = 2 as a first approximation, apply the Newton–Raphson method once to find a second approximation to the root of f(x) = 0.", ms:[
    ["M1", "f′(x) = 3x² − 3", /3x\^?2-3/],
    ["A1", "f′(2) = 9 and f(2) = −3", /f'\(2\)=9|=9\b/],
    ["M1", "x₁ = 2 − f(2)/f′(2)", /2-\(?-3\)?\/9|2\+3\/9|2\+1\/3/],
    ["A1", "x₁ = 2.333 (7/3)", /2\.33|7\/3/]],
   model:"f′(x) = 3x² − 3, so f′(2) = 9, and f(2) = −3.\nx₁ = 2 − (−3)/9 = 2 + 1/3 = 2.333",
   tip:"Write the formula with numbers in it before you evaluate it. The method mark needs it."},
  {m:5, q:"(a) Use the trapezium rule with 4 strips of equal width to estimate ∫ ln x dx between x = 1 and x = 3. Give your answer to 3 decimal places.\n(b) State, with a reason, whether your answer is an overestimate or an underestimate.", ms:[
    ["B1", "(a) y-values 0, 0.4055, 0.6931, 0.9163, 1.0986", /0\.405|0\.693|0\.916/],
    ["M1", "(a) Uses ½ × 0.5 × [0 + 1.0986 + 2(0.4055 + 0.6931 + 0.9163)]", /0\.25|1\/2\*0\.5|h\/2/],
    ["A1", "(a) 1.282", /1\.282/],
    ["B1", "(b) Underestimate", /under/],
    ["B1", "(b) The curve is concave (bends downwards), so the trapezium tops lie below it", /concave|bends down|below the curve|chord.{0,30}below/]],
   model:"(a) h = 0.5. y-values: ln 1 = 0, ln 1.5 = 0.4055, ln 2 = 0.6931, ln 2.5 = 0.9163, ln 3 = 1.0986\n½ × 0.5 × [0 + 1.0986 + 2(0.4055 + 0.6931 + 0.9163)] = 0.25 × 5.1284 = 1.282\n(b) Underestimate: y = ln x is concave, so each trapezium lies below the curve.",
   tip:"Keep 4 or 5 decimal places in the y-values and only round at the end."}],

 "ma-vectors":[
  {m:4, q:"The points A and B have position vectors 2i − j + 3k and 5i + 3j + 3k.\n(a) Find the vector AB.\n(b) Find |AB|.\n(c) Find a unit vector in the direction of AB.", ms:[
    ["M1", "(a) AB = b − a", /b-a/],
    ["A1", "(a) AB = 3i + 4j", /3i\+4j/],
    ["B1", "(b) |AB| = 5", /=5\b|sqrt\(?25/],
    ["B1", "(c) (3/5)i + (4/5)j", /3\/5i|0\.6i|\(3i\+4j\)\/5|1\/5\(3i\+4j\)/]],
   model:"(a) AB = b − a = (5 − 2)i + (3 + 1)j + (3 − 3)k = 3i + 4j\n(b) |AB| = √(3² + 4²) = 5\n(c) (1/5)(3i + 4j) = 0.6i + 0.8j",
   tip:"AB means “from A to B”: subtract A's position vector from B's."},
  {m:3, q:"Given that |3i + kj| = 5, find the possible values of the constant k.", ms:[
    ["M1", "Uses the magnitude: √(9 + k²) = 5", /sqrt\(?9\+k\^?2|9\+k\^?2/],
    ["M1", "Gets k² = 16", /k\^?2=16/],
    ["A1", "k = 4 or k = −4", /±4|\+-4|k=4.*k=-4|k=-4.*k=4/]],
   model:"√(3² + k²) = 5\n9 + k² = 25\nk² = 16, so k = 4 or k = −4.",
   tip:"Square roots give two answers here. Both are valid."},
  {m:3, q:"ABCD is a parallelogram with A(1, 2, 3), B(4, 0, 5) and C(6, 3, 2). Find the coordinates of D.", ms:[
    ["M1", "Uses AD = BC (or D = A + C − B)", /ad=bc|a\+c-b/],
    ["B1", "BC = 2i + 3j − 3k", /2i\+3j-3k/],
    ["A1", "D(3, 5, 0)", /\(3,5,0\)/]],
   model:"BC = c − b = 2i + 3j − 3k.\nAD = BC, so d = a + BC = (1 + 2, 2 + 3, 3 − 3) = (3, 5, 0).",
   tip:"A sketch with the letters in order round the parallelogram helps you pick the right equal vectors."},
  {m:3, q:"The points A, B and C have position vectors 2i + 3j, 5i + 7j and 11i + 15j.\nShow that A, B and C lie on a straight line.", ms:[
    ["M1", "Finds AB = 3i + 4j", /3i\+4j/],
    ["A1", "Finds BC = 6i + 8j = 2AB (or AC = 9i + 12j = 3AB)", /6i\+8j|9i\+12j|2ab|3ab/],
    ["A1", "Parallel with a common point, so A, B and C are collinear", /common|collinear|straight line/]],
   model:"AB = (5i + 7j) − (2i + 3j) = 3i + 4j\nBC = (11i + 15j) − (5i + 7j) = 6i + 8j = 2(3i + 4j) = 2AB\nAB and BC are parallel and share the point B, so A, B and C lie on a straight line.",
   tip:"Parallel isn't enough on its own: say the vectors share a point."}],

 "ma-paper-2-mixed-pure-practice":[
  {m:4, q:"Prove that the curve y = x³ − 3x² + 6x has no stationary points.", ms:[
    ["M1", "Differentiates", /3x\^?2-6x\+6/],
    ["A1", "dy/dx = 3x² − 6x + 6", /3x\^?2-6x\+6/],
    ["M1", "Considers dy/dx = 0 and the discriminant: 36 − 72", /36-72|b\^?2-4ac/],
    ["A1", "Discriminant = −36 < 0, so no real solutions and no stationary points", /-36/]],
   model:"dy/dx = 3x² − 6x + 6.\nFor stationary points 3x² − 6x + 6 = 0.\nDiscriminant b² − 4ac = 36 − 72 = −36 < 0, so there are no real solutions.\nSo the curve has no stationary points.",
   tip:"Finish with the conclusion about the curve, not just about the quadratic."},
  {m:3, q:"Express (5x + 1)/((x − 1)(x + 2)) in partial fractions.", ms:[
    ["M1", "Sets 5x + 1 ≡ A(x + 2) + B(x − 1) and substitutes or compares coefficients", /a\(x\+2\)\+b\(x-1\)/],
    ["A1", "A = 2", /a=2/],
    ["A1", "B = 3, giving 2/(x − 1) + 3/(x + 2)", /b=3|3\/\(x\+2\)/]],
   model:"5x + 1 ≡ A(x + 2) + B(x − 1)\nx = 1: 6 = 3A, so A = 2\nx = −2: −9 = −3B, so B = 3\nSo 2/(x − 1) + 3/(x + 2).",
   tip:"Substituting the values that make each bracket zero is the quickest method."},
  {m:3, q:"A curve has parametric equations x = t², y = 2t.\nFind dy/dx in terms of t, and the gradient of the curve at the point where t = 3.", ms:[
    ["M1", "Finds dx/dt = 2t and dy/dt = 2", /dx\/dt=2t|dy\/dt=2/],
    ["A1", "dy/dx = 1/t", /1\/t/],
    ["A1", "Gradient 1/3 at t = 3", /1\/3|0\.33/]],
   model:"dx/dt = 2t, dy/dt = 2\ndy/dx = (dy/dt)/(dx/dt) = 2/(2t) = 1/t\nAt t = 3, the gradient is 1/3.",
   tip:"dy/dx = (dy/dt) ÷ (dx/dt). Get them the right way up."},
  {m:4, q:"A curve has parametric equations x = 2t + 1, y = t² − 3.\nFind an equation of the tangent to the curve at the point where t = 2.", ms:[
    ["M1", "dy/dx = (dy/dt)/(dx/dt) = 2t/2 = t", /dy\/dx=t\b|2t\/2/],
    ["A1", "Gradient 2 at t = 2", /gradient.{0,12}\b2\b|m=2/],
    ["B1", "The point is (5, 1)", /\(5,1\)|x=5,y=1/],
    ["A1", "y = 2x − 9", /y=2x-9/]],
   model:"dx/dt = 2 and dy/dt = 2t, so dy/dx = 2t/2 = t. At t = 2 the gradient is 2.\nAt t = 2: x = 5, y = 1.\ny − 1 = 2(x − 5) → y = 2x − 9",
   tip:"Find the point from t as well as the gradient: both come from the same t."}],

 "ma-statistical-sampling":[
  {x:1, m:3, q:"A head teacher wants a simple random sample of 20 students from the 600 students at a school.\nExplain what is meant by a simple random sample and describe how to take one.", ms:[
    ["B1", "Every possible sample of 20 has an equal chance of being chosen", /equal chance|equally likely/],
    ["B1", "Gives each student a number from 1 to 600 (a list is the sampling frame)", /number|list|sampling frame/],
    ["B1", "Uses a random number generator (or table) to choose 20 different numbers, ignoring repeats", /random number/]],
   model:"In a simple random sample every sample of size 20 is equally likely to be chosen.\nNumber the students 1 to 600 using the school list. Use a random number generator to pick 20 different numbers, ignoring any repeats, and choose those students.",
   tip:"Say how numbers are matched to students and what you do with repeats."},
  {x:1, m:4, q:"A researcher surveys people in a town centre at 10am on a Tuesday using opportunity sampling.\n(a) Explain why this sample may be biased.\n(b) Suggest a better sampling method and explain why it is better.", ms:[
    ["B1", "(a) Only people who are in the town centre at that time can be chosen", /only|available|town centre/],
    ["B1", "(a) Groups such as people at work or school are left out, so it is not representative", /work|school|represent/],
    ["B1", "(b) Names a better method, e.g. stratified or simple random sampling from a list of residents", /stratified|simple random|systematic/],
    ["B1", "(b) Reason, e.g. every member has a chance of being chosen, or each group is represented in proportion", /proportion|equal chance|represent/]],
   model:"(a) Only people in the town centre on a weekday morning can be picked, so people at work or school are missed and the sample is not representative.\n(b) A stratified sample from a list of residents, by age group. Each group would be represented in proportion to its size, so the results are less biased.",
   tip:"Bias answers need context: say who is missed in this situation."},
  {m:3, q:"Describe how to take a systematic sample of 30 days from a list of 450 days.", ms:[
    ["B1", "Works out the interval: 450 ÷ 30 = 15", /\b15\b/],
    ["B1", "Chooses a random starting point between 1 and 15", /random start|random.{0,30}\b1 ?(and|to|-) ?15|start/],
    ["B1", "Then takes every 15th day from the list", /every 15/]],
   model:"450 ÷ 30 = 15. Pick a random number from 1 to 15 for the first day, then take every 15th day on the list after that.",
   tip:"The random start is what makes it a proper systematic sample."},
  {m:5, q:"A college has 480 students in Year 12 and 320 in Year 13. A stratified sample of 50 students is taken.\n(a) Find the number of students sampled from each year.\n(b) In the sample, 18 of the Year 12 students and 12 of the Year 13 students have a part-time job. Estimate the number of students in the college with a part-time job.", ms:[
    ["M1", "(a) Uses 480/800 × 50", /480\/800|0\.6\*50|50\*480\/800/],
    ["A1", "(a) 30 from Year 12 and 20 from Year 13", /^(?=.*\b30\b)(?=.*\b20\b)/],
    ["M1", "(b) Scales up, e.g. 18/30 × 480", /18\/30|18\*16|0\.6\*480/],
    ["A1", "(b) 288 in Year 12 and 192 in Year 13", /^(?=.*288)(?=.*192)/],
    ["A1", "(b) 480 in total", /=480|total.{0,12}480|480 students/]],
   model:"(a) Total 800. Year 12: 480/800 × 50 = 30. Year 13: 320/800 × 50 = 20.\n(b) Year 12: 18/30 × 480 = 288. Year 13: 12/20 × 320 = 192. Estimate: 288 + 192 = 480 students.",
   tip:"Scale each stratum up separately: the two years have different proportions with jobs."},
  {m:3, q:"In a town, 35% of adults are aged 18–34, 40% are aged 35–59 and the rest are 60 or over.\nA quota sample of 60 adults is to match these proportions. How many should be in each age group?", ms:[
    ["B1", "18–34: 0.35 × 60 = 21", /\b21\b/],
    ["B1", "35–59: 0.4 × 60 = 24", /\b24\b/],
    ["B1", "60 and over: 0.25 × 60 = 15", /\b15\b/]],
   model:"18–34: 0.35 × 60 = 21\n35–59: 0.40 × 60 = 24\n60 and over: 0.25 × 60 = 15 (check: 21 + 24 + 15 = 60)",
   tip:"Check the groups add up to the sample size."}],

 "ma-data-presentation-and-interpretation":[
  {m:4, q:"A data set has lower quartile 14, median 20 and upper quartile 26.\nAn outlier is a value more than 1.5 × IQR above the upper quartile or below the lower quartile.\n(a) Find the interquartile range.\n(b) Determine whether the values 2 and 45 are outliers.", ms:[
    ["B1", "(a) IQR = 12", /iqr=12|\b12\b/],
    ["M1", "(b) Finds the limits 26 + 18 = 44 and 14 − 18 = −4", /^(?=.*44)(?=.*-4)/],
    ["A1", "(b) 45 > 44, so 45 is an outlier", /45.{0,20}outlier/],
    ["A1", "(b) 2 > −4, so 2 is not an outlier", /2.{0,20}not/]],
   model:"(a) IQR = 26 − 14 = 12\n(b) 1.5 × 12 = 18. Upper limit 26 + 18 = 44; lower limit 14 − 18 = −4.\n45 > 44, so 45 is an outlier. 2 > −4, so 2 is not an outlier.",
   tip:"Show both limits, then compare each value with the right one."},
  {m:4, q:"For 20 values of x, Σx = 360 and Σx² = 6880.\nFind the mean and the standard deviation of x.", ms:[
    ["B1", "Mean 18", /mean.{0,12}\b18\b|= ?18\b/],
    ["M1", "Uses Σx²/n − (mean)²: 6880/20 − 18²", /6880\/20|344-324/],
    ["A1", "Variance 20", /variance.{0,6}20|=20\b/],
    ["A1", "Standard deviation 4.47", /4\.47/]],
   model:"Mean = 360/20 = 18\nVariance = 6880/20 − 18² = 344 − 324 = 20\nStandard deviation = √20 = 4.47",
   tip:"The variance is not the answer: take the square root for the standard deviation."},
  {m:3, q:"The regression line of y (ice creams sold) on x (temperature in °C) is y = 12.5 + 3.2x, from data for temperatures between 10 °C and 28 °C.\n(a) Interpret the value 3.2 in context.\n(b) Explain why using the line to estimate sales at 35 °C may be unreliable.", ms:[
    ["B1", "(a) For each 1 °C rise in temperature, about 3.2 more ice creams are sold", /each|every|\bper\b|for 1|increase of 1|1 ?deg/],
    ["B1", "(b) 35 °C is outside the range of the data", /outside|range/],
    ["B1", "(b) This is extrapolation; the relationship may not continue", /extrapolat/]],
   model:"(a) For every 1 °C increase in temperature, about 3.2 more ice creams are sold.\n(b) 35 °C is outside the data range (10 to 28 °C). This is extrapolation, and the relationship may not hold there.",
   tip:"“Interpret in context” means use the words temperature and ice creams in your answer."},
  {m:5, q:"25 times, x seconds, are coded using y = (x − 40)/5. For the coded data, Σy = 30 and Σy² = 100.\nFind the mean and the standard deviation of x.", ms:[
    ["B1", "Mean of y = 30/25 = 1.2", /1\.2/],
    ["M1", "Variance of y = 100/25 − 1.2² = 2.56", /100\/25|4-1\.44|2\.56/],
    ["A1", "Standard deviation of y = 1.6", /1\.6/],
    ["M1", "x = 5y + 40, so the mean of x is 5 × 1.2 + 40 = 46", /\b46\b/],
    ["A1", "Standard deviation of x = 5 × 1.6 = 8", /sd.{0,25}\b8\b|deviation.{0,25}\b8\b|=8\b/]],
   model:"ȳ = 30/25 = 1.2\nVariance of y = 100/25 − 1.2² = 4 − 1.44 = 2.56, so the sd of y is 1.6\nx = 5y + 40: mean of x = 5(1.2) + 40 = 46 s, sd of x = 5 × 1.6 = 8 s",
   tip:"Adding 40 moves the mean but not the spread; multiplying by 5 scales both."}],

 "ma-probability":[
  {m:4, q:"For events A and B, P(A) = 0.4, P(B) = 0.5 and P(A ∪ B) = 0.7.\n(a) Find P(A ∩ B).\n(b) Determine whether A and B are independent.", ms:[
    ["M1", "(a) Uses P(A ∪ B) = P(A) + P(B) − P(A ∩ B)", /0\.4\+0\.5-0\.7|0\.9-0\.7/],
    ["A1", "(a) 0.2", /=0\.2\b/],
    ["M1", "(b) Compares with P(A) × P(B) = 0.2", /0\.4\*0\.5|0\.4x0\.5/],
    ["A1", "(b) They are equal, so A and B are independent", /independent/]],
   model:"(a) P(A ∩ B) = 0.4 + 0.5 − 0.7 = 0.2\n(b) P(A) × P(B) = 0.4 × 0.5 = 0.2 = P(A ∩ B), so A and B are independent.",
   tip:"Show the multiplication and the comparison. Just writing “independent” gets no marks."},
  {m:4, q:"In a sixth form, 60% of students study Maths, 30% study Physics and 20% study both.\n(a) A student who studies Maths is chosen at random. Find the probability that they also study Physics.\n(b) Find the probability that a student chosen at random studies neither subject.", ms:[
    ["M1", "(a) Uses P(P | M) = P(P ∩ M) / P(M)", /0\.2\/0\.6/],
    ["A1", "(a) 1/3", /1\/3|0\.333/],
    ["M1", "(b) Finds P(M ∪ P) = 0.6 + 0.3 − 0.2 = 0.7", /0\.7\b/],
    ["A1", "(b) 0.3", /=0\.3\b|0\.3$/]],
   model:"(a) P(P | M) = 0.2 / 0.6 = 1/3\n(b) P(M ∪ P) = 0.6 + 0.3 − 0.2 = 0.7, so P(neither) = 1 − 0.7 = 0.3",
   tip:"A Venn diagram makes the “neither” region easy to see."},
  {m:3, q:"A bag contains 5 red and 3 blue counters. Two counters are taken at random without replacement.\nFind the probability that both counters are the same colour.", ms:[
    ["M1", "Finds one product: 5/8 × 4/7 or 3/8 × 2/7", /5\/8\*4\/7|3\/8\*2\/7|20\/56|6\/56/],
    ["M1", "Adds both cases", /20\/56\+6\/56|26\/56/],
    ["A1", "13/28 (0.464)", /13\/28|0\.464|26\/56/]],
   model:"P(both red) = 5/8 × 4/7 = 20/56\nP(both blue) = 3/8 × 2/7 = 6/56\nP(same colour) = 26/56 = 13/28",
   tip:"“Without replacement” means the second fraction changes: one fewer counter in total."},
  {m:4, q:"On any school day, the probability that a student's bus is late is 0.2. If the bus is late, the probability the student is late for school is 0.7. If the bus is on time, it is 0.1.\n(a) Find the probability that the student is late for school.\n(b) Given that the student is late for school, find the probability that the bus was late.", ms:[
    ["M1", "(a) 0.2 × 0.7 + 0.8 × 0.1", /0\.2\*0\.7|0\.14\+0\.08/],
    ["A1", "(a) 0.22", /0\.22/],
    ["M1", "(b) P(bus late and student late) ÷ P(student late) = 0.14/0.22", /0\.14\/0\.22|14\/22/],
    ["A1", "(b) 7/11 or 0.636", /7\/11|0\.636/]],
   model:"(a) P(late) = 0.2 × 0.7 + 0.8 × 0.1 = 0.14 + 0.08 = 0.22\n(b) P(bus late | late) = 0.14/0.22 = 7/11 = 0.636",
   tip:"Draw the tree first. The “given” event goes on the bottom of the fraction."}],

 "ma-statistical-distributions":[
  {m:4, q:"The random variable X ~ B(20, 0.3).\nFind (a) P(X = 5), (b) P(X ≤ 4).", ms:[
    ["M1", "(a) Uses ²⁰C₅ (0.3)⁵ (0.7)¹⁵", /20c5|0\.3\^5|15504/],
    ["A1", "(a) 0.179", /0\.178|0\.179/],
    ["M1", "(b) Uses the cumulative binomial for P(X ≤ 4)", /cumulative|p\(x<=4\)|cdf/],
    ["A1", "(b) 0.238", /0\.237|0\.238/]],
   model:"(a) P(X = 5) = ²⁰C₅ × 0.3⁵ × 0.7¹⁵ = 0.1789\n(b) P(X ≤ 4) = 0.2375 (cumulative binomial on a calculator)",
   tip:"Write the distribution and the probability you want before using the calculator: it earns the method mark."},
  {m:4, q:"The masses of apples are normally distributed with mean 150 g and standard deviation 12 g.\n(a) Find the probability that an apple has a mass greater than 165 g.\n(b) Find the mass exceeded by 10% of apples.", ms:[
    ["M1", "(a) Standardises: z = (165 − 150)/12 = 1.25 (or uses the calculator's normal function)", /1\.25|normalcd/],
    ["A1", "(a) 0.106", /0\.105|0\.106/],
    ["M1", "(b) Uses z = 1.2816 (or inverse normal)", /1\.28|invn/],
    ["A1", "(b) 165 g (165.4)", /165\.4|165\.38/]],
   model:"(a) P(M > 165) = P(Z > 1.25) = 0.1056\n(b) P(Z > z) = 0.1 gives z = 1.2816, so m = 150 + 1.2816 × 12 = 165.4 g",
   tip:"Sketch the normal curve and shade the area you want. It catches “greater than” versus “less than” mistakes."},
  {m:3, q:"A student guesses the answer to each of 10 multiple-choice questions. Each question has 4 options, one of which is correct.\n(a) Give two reasons why a binomial distribution is a suitable model for the number of correct answers.\n(b) Find the probability that exactly 3 answers are correct.", ms:[
    ["B1", "(a) Fixed number of trials (10), each correct or incorrect", /fixed|two outcomes|correct or (in)?correct/],
    ["B1", "(a) Guesses are independent, with a constant probability 0.25 of being correct", /independent|constant|0\.25/],
    ["B1", "(b) 0.250", /0\.250|0\.2503/]],
   model:"(a) There is a fixed number of questions (10), and each answer is either right or wrong. The guesses are independent, and each has the same probability, 1/4, of being correct.\n(b) X ~ B(10, 0.25): P(X = 3) = ¹⁰C₃ × 0.25³ × 0.75⁷ = 0.250",
   tip:"Reasons must be in context: talk about guesses and questions, not just “trials”."},
  {m:5, q:"X ~ N(μ, σ²). P(X < 30) = 0.2 and P(X > 60) = 0.1.\nFind the values of μ and σ.", ms:[
    ["B1", "z = −0.8416 for the lower 20%", /0\.841|0\.842/],
    ["B1", "z = 1.2816 for the upper 10%", /1\.281|1\.282/],
    ["M1", "Forms two equations: 30 = μ − 0.8416σ and 60 = μ + 1.2816σ", /2\.12|30=u|60=u|\(30-u\)|\(60-u\)/],
    ["A1", "σ = 14.1", /14\.1/],
    ["A1", "μ = 41.9", /41\.9/]],
   model:"P(Z < z) = 0.2 gives z = −0.8416, so (30 − μ)/σ = −0.8416\nP(Z > z) = 0.1 gives z = 1.2816, so (60 − μ)/σ = 1.2816\nSubtracting: 30 = 2.1232σ, so σ = 14.1 and μ = 30 + 0.8416 × 14.13 = 41.9",
   tip:"Sketch the curve: 30 is below the mean, so its z-value must be negative."}],

 "ma-hypothesis-testing":[
  {m:6, q:"Sam thinks a coin is biased towards heads. Sam tosses it 20 times and gets 15 heads.\nTest, at the 5% level of significance, whether there is evidence that the coin is biased towards heads.", ms:[
    ["B1", "H₀: p = 0.5, H₁: p > 0.5", /h0:?p=0\.5|h1:?p>0\.5/],
    ["M1", "X ~ B(20, 0.5)", /b\(20,0\.5\)/],
    ["M1", "Finds P(X ≥ 15) = 1 − P(X ≤ 14)", /p\(x>=15\)|1-p\(x<=14\)|p\(x≥15\)/],
    ["A1", "0.0207", /0\.0207|0\.021/],
    ["M1", "Compares with 0.05 (0.0207 < 0.05), so rejects H₀", /<0\.05|reject/],
    ["A1", "Conclusion in context: there is evidence that the coin is biased towards heads", /evidence.{0,40}bias/]],
   model:"H₀: p = 0.5, H₁: p > 0.5, where p = P(head).\nUnder H₀, X ~ B(20, 0.5).\nP(X ≥ 15) = 1 − P(X ≤ 14) = 0.0207.\n0.0207 < 0.05, so reject H₀. There is evidence that the coin is biased towards heads.",
   tip:"Define p, use P(X ≥ 15) (not P(X = 15)), and give a non-definite conclusion in context: “there is evidence that…”."},
  {m:4, q:"X ~ B(25, 0.2). A test of H₀: p = 0.2 against H₁: p < 0.2 is carried out at the 5% level.\n(a) Find the critical region.\n(b) State the actual significance level of the test.", ms:[
    ["M1", "Considers P(X ≤ c) for small values of c", /p\(x<=|p\(x≤/],
    ["A1", "P(X ≤ 1) = 0.0274 and P(X ≤ 2) = 0.0982", /^(?=.*0\.027)(?=.*0\.098)/],
    ["A1", "(a) Critical region X ≤ 1", /x<=1|x≤1|x=0.*1|\{0,1\}/],
    ["B1", "(b) Actual significance level 0.0274 (2.74%)", /2\.74|0\.0274/]],
   model:"P(X ≤ 1) = 0.0274 < 0.05 and P(X ≤ 2) = 0.0982 > 0.05.\n(a) Critical region: X ≤ 1.\n(b) Actual significance level = P(X ≤ 1) = 0.0274 = 2.74%.",
   tip:"Show the probabilities either side of 5%. They justify where the critical region stops."},
  {m:5, q:"The times, in minutes, for a journey are modelled by N(μ, 4²). A random sample of 16 journeys has mean 21.9 minutes.\nTest, at the 5% level, whether there is evidence that μ is greater than 20.", ms:[
    ["B1", "H₀: μ = 20, H₁: μ > 20", /h0:?(μ|u)=20|h1:?(μ|u)>20/],
    ["M1", "Uses X̄ ~ N(20, 4²/16), standard deviation 1", /4\^?2\/16|4\/sqrt\(?16|sd=1|n\(20,1/],
    ["M1", "Standardises: z = (21.9 − 20)/1 = 1.9 (or finds P(X̄ ≥ 21.9))", /1\.9\b|0\.0287/],
    ["A1", "1.9 > 1.6449 (or 0.0287 < 0.05), so reject H₀", /1\.64|0\.0287|reject/],
    ["A1", "There is evidence that the mean journey time is more than 20 minutes", /evidence/]],
   model:"H₀: μ = 20, H₁: μ > 20.\nUnder H₀, X̄ ~ N(20, 4²/16) = N(20, 1²).\nP(X̄ ≥ 21.9) = P(Z ≥ 1.9) = 0.0287 < 0.05 (or z = 1.9 > 1.6449).\nReject H₀: there is evidence that the mean journey time is more than 20 minutes.",
   tip:"The sample mean has standard deviation σ/√n, not σ. Using 4 instead of 1 is the classic mistake."},
  {m:5, q:"A spinner should land on red with probability 0.25. In 40 spins it lands on red 4 times.\nTest, at the 5% level of significance, whether the probability of red is less than 0.25.", ms:[
    ["B1", "H₀: p = 0.25, H₁: p < 0.25", /^(?=.*h0:p=0\.25)(?=.*h1:p<0\.25)/],
    ["M1", "X ~ B(40, 0.25) under H₀", /b\(40,0\.25\)/],
    ["M1", "P(X ≤ 4) = 0.0160", /0\.016/],
    ["A1", "0.0160 < 0.05, so reject H₀", /reject/],
    ["A1", "Conclusion in context: evidence that the probability of red is less than 0.25", /evidence|less than 0\.25/]],
   model:"H₀: p = 0.25, H₁: p < 0.25. Under H₀, X ~ B(40, 0.25).\nP(X ≤ 4) = 0.0160 < 0.05, so the result is significant: reject H₀.\nThere is evidence that the probability of the spinner landing on red is less than 0.25.",
   tip:"Find P(X ≤ 4), not P(X = 4): the test uses the observed value or anything more extreme."}],

 "ma-quantities-and-units":[
  {m:2, q:"Write the unit of force, the newton, in SI base units.", ms:[
    ["B1", "Uses F = ma (kg × m s⁻²)", /f=ma|kg/],
    ["B1", "kg m s⁻²", /kgms\^?-2|kgm\/s\^?2|kg\*m\*s\^?-2/]],
   model:"F = ma, so 1 N = 1 kg × 1 m s⁻² = 1 kg m s⁻².",
   tip:"Start from an equation that contains the quantity, then replace each quantity with its units."},
  {x:1, m:3, q:"A sledge is modelled as a particle moving on a smooth slope.\n(a) Explain what “particle” means in this model.\n(b) Explain what “smooth” means, and how it affects the predicted speed of the sledge.", ms:[
    ["B1", "(a) The sledge's size is ignored: its mass acts at a single point (no rotation)", /point|size|dimension/],
    ["B1", "(b) Smooth means there is no friction", /friction/],
    ["B1", "(b) So the predicted speed is higher than the real speed", /higher|faster|greater|over.?estimat/]],
   model:"(a) The sledge's size is ignored, so its mass is treated as acting at one point.\n(b) Smooth means no friction acts. The model will overestimate the sledge's speed, because friction would slow it in reality.",
   tip:"For modelling questions, always say what the assumption means in this context and its effect."},
  {m:2, q:"Convert a speed of 72 km h⁻¹ into m s⁻¹.", ms:[
    ["M1", "Multiplies by 1000 and divides by 3600", /1000|3600|3\.6/],
    ["A1", "20 m s⁻¹", /\b20\b/]],
   model:"72 km h⁻¹ = 72 000 m ÷ 3600 s = 20 m s⁻¹",
   tip:"Dividing by 3.6 converts km h⁻¹ to m s⁻¹."},
  {m:4, q:"A particle of mass 2.5 kg starts from rest and moves in a straight line with constant acceleration 1.2 m s⁻².\n(a) Find the resultant force on the particle.\n(b) Find its speed after 5 seconds, in km h⁻¹.", ms:[
    ["B1", "(a) F = ma = 3 N", /f=3|=3n|\b3 ?n\b/],
    ["M1", "(b) v = u + at = 0 + 1.2 × 5", /v=u\+at|1\.2\*5/],
    ["A1", "(b) 6 m s⁻¹", /=6\b|6ms|6m\/s|\b6 ?m/],
    ["A1", "(b) 21.6 km h⁻¹", /21\.6/]],
   model:"(a) F = ma = 2.5 × 1.2 = 3 N\n(b) v = u + at = 0 + 1.2 × 5 = 6 m s⁻¹ = 6 × 3.6 = 21.6 km h⁻¹",
   tip:"Work in SI units, then convert at the end: × 3.6 turns m s⁻¹ into km h⁻¹."}],

 "ma-kinematics":[
  {m:4, q:"A car accelerates uniformly from 8 m s⁻¹ to 20 m s⁻¹ in 6 seconds.\nFind (a) its acceleration, (b) the distance it travels in this time.", ms:[
    ["M1", "(a) Uses v = u + at: 20 = 8 + 6a", /20=8\+6a|v=u\+at/],
    ["A1", "(a) 2 m s⁻²", /a=2\b|=2ms|2m\/s/],
    ["M1", "(b) Uses s = ½(u + v)t (or another suvat equation)", /\(8\+20\)|\(u\+v\)|ut\+1\/2at|8\*6\+/],
    ["A1", "(b) 84 m", /\b84\b/]],
   model:"(a) v = u + at: 20 = 8 + 6a, so a = 2 m s⁻²\n(b) s = ½(u + v)t = ½(8 + 20) × 6 = 84 m",
   tip:"List s, u, v, a, t first and tick the three you know. It helps you pick the right equation."},
  {m:4, q:"A ball is projected horizontally at 14 m s⁻¹ from the top of a cliff 20 m above the sea. Take g = 9.8 m s⁻².\nFind (a) the time taken to reach the sea, (b) the horizontal distance travelled.", ms:[
    ["M1", "(a) Vertically: 20 = ½ × 9.8 × t², with zero initial vertical velocity", /20=4\.9t\^?2|20=1\/2\*9\.8\*t\^?2|4\.9t\^?2/],
    ["A1", "(a) t = 2.02 s", /2\.02/],
    ["M1", "(b) Horizontal distance = 14 × their t", /14\*2\.02|14t/],
    ["A1", "(b) 28.3 m", /28\.3|28\.28/]],
   model:"(a) Vertically: s = ut + ½at², 20 = 0 + 4.9t², so t = 2.02 s\n(b) Horizontally the speed is constant: 14 × 2.02 = 28.3 m",
   tip:"Treat the horizontal and vertical motion separately. Only time links them."},
  {m:4, q:"A particle moves in a straight line with velocity v = 3t² − 12t + 9 m s⁻¹ at time t seconds, t ≥ 0.\n(a) Find the times when the particle is at rest.\n(b) Find the acceleration when t = 2.", ms:[
    ["M1", "(a) Sets v = 0 and solves", /3\(t-1\)\(t-3\)|\(t-1\)\(t-3\)|t\^?2-4t\+3/],
    ["A1", "(a) t = 1 and t = 3", /^(?=.*t=1)(?=.*t=3)|1 and 3|1,3/],
    ["M1", "(b) Differentiates: a = 6t − 12", /6t-12/],
    ["A1", "(b) 0 m s⁻²", /a=0|=0ms|=0m\/s|is 0|=0$/]],
   model:"(a) 3t² − 12t + 9 = 3(t − 1)(t − 3) = 0, so t = 1 s and t = 3 s\n(b) a = dv/dt = 6t − 12, so at t = 2, a = 0 m s⁻²",
   tip:"When acceleration varies, suvat doesn't apply: differentiate or integrate instead."},
  {m:5, q:"A ball is thrown vertically upwards at 21 m s⁻¹ from a point 2 m above the ground. Take g = 9.8 m s⁻².\nFind (a) the greatest height of the ball above the ground, (b) the time it takes to hit the ground.", ms:[
    ["M1", "(a) Uses v² = u² + 2as with v = 0: 0 = 21² − 2 × 9.8 × s", /21\^?2|441/],
    ["A1", "(a) s = 22.5 m above the point of release", /22\.5/],
    ["A1", "(a) Greatest height 24.5 m above the ground", /24\.5/],
    ["M1", "(b) Uses −2 = 21t − 4.9t²", /4\.9t\^?2-21t-2|-2=21t-4\.9t/],
    ["A1", "(b) t = 4.38 s", /4\.38/]],
   model:"(a) 0 = 21² − 2 × 9.8 × s, so s = 441/19.6 = 22.5 m. Greatest height = 22.5 + 2 = 24.5 m above the ground.\n(b) Taking up as positive, the ground is at s = −2: −2 = 21t − 4.9t², so 4.9t² − 21t − 2 = 0 and t = 4.38 s (the positive root).",
   tip:"Choose up as positive and keep to it: then g is −9.8 and the ground is at −2."}],

 "ma-forces-and-newton-s-laws":[
  {m:4, q:"A box of mass 5 kg is pulled along rough horizontal ground by a horizontal force of 30 N. The coefficient of friction between the box and the ground is 0.4. Take g = 9.8 m s⁻².\nFind the acceleration of the box.", ms:[
    ["M1", "Normal reaction R = 5g = 49 N", /r=49|r=5g|\b49\b/],
    ["M1", "Friction F = μR = 0.4 × 49 = 19.6 N", /19\.6/],
    ["M1", "F = ma: 30 − 19.6 = 5a", /30-19\.6=5a|10\.4=5a/],
    ["A1", "a = 2.08 m s⁻²", /2\.08/]],
   model:"R = 5g = 49 N\nFriction = μR = 0.4 × 49 = 19.6 N\n30 − 19.6 = 5a, so a = 2.08 m s⁻²",
   tip:"Resolve vertically first to find R. Friction depends on R, not on the pulling force."},
  {m:5, q:"Particles A of mass 3 kg and B of mass 5 kg are attached to the ends of a light inextensible string that passes over a smooth fixed pulley. The system is released from rest with the string taut. Take g = 9.8 m s⁻².\nFind (a) the acceleration of the particles, (b) the tension in the string.", ms:[
    ["M1", "Equation of motion for A: T − 3g = 3a", /t-3g=3a|t-29\.4=3a/],
    ["M1", "Equation of motion for B: 5g − T = 5a", /5g-t=5a|49-t=5a/],
    ["M1", "Solves the equations together", /2g=8a|19\.6=8a/],
    ["A1", "(a) a = 2.45 m s⁻²", /2\.45/],
    ["A1", "(b) T = 36.75 N (36.8 N)", /36\.75|36\.8/]],
   model:"A: T − 3g = 3a\nB: 5g − T = 5a\nAdding: 2g = 8a, so a = 2.45 m s⁻²\nT = 3(g + a) = 3 × 12.25 = 36.75 N",
   tip:"Write a separate F = ma equation for each particle in its own direction of motion."},
  {x:1, m:3, q:"In a model of two particles connected by a string over a pulley, the string is described as light and inextensible.\nExplain what each of these words means for the model.", ms:[
    ["B1", "Light: the string has no mass", /no mass|massless|weightless|mass is ignored|ignor.{0,12}mass|negligible mass|mass.{0,12}negligible/],
    ["B1", "So the tension is the same throughout the string", /tension.{0,20}same|same tension/],
    ["B1", "Inextensible: it doesn't stretch, so both particles have the same acceleration (magnitude)", /stretch|same acceleration/]],
   model:"Light: the string's mass is ignored, so the tension is the same all along it.\nInextensible: the string doesn't stretch, so both particles move with the same speed and acceleration.",
   tip:"Each word earns a mark for its meaning and another for its consequence."},
  {m:5, q:"A particle of mass 2 kg is released from rest on a rough plane inclined at 30° to the horizontal. The coefficient of friction is 0.3. Take g = 9.8 m s⁻².\nFind the acceleration of the particle down the plane.", ms:[
    ["M1", "Resolves perpendicular to the plane: R = 2g cos 30°", /cos ?30/],
    ["A1", "R = 16.97 N", /16\.97|16\.9|17\.0/],
    ["M1", "Friction F = μR = 5.09 N", /5\.09/],
    ["M1", "Down the plane: 2g sin 30° − F = 2a", /sin ?30|9\.8-5\.09/],
    ["A1", "a = 2.35 m s⁻²", /2\.35/]],
   model:"Perpendicular to the plane: R = 2g cos 30° = 16.97 N\nFriction = μR = 0.3 × 16.97 = 5.09 N\nDown the plane: 2g sin 30° − 5.09 = 2a → 9.8 − 5.09 = 2a → a = 2.35 m s⁻²",
   tip:"On a slope, R is mg cos θ, not mg."}],

 "ma-moments":[
  {m:5, q:"A uniform rod AB has length 4 m and mass 12 kg. It rests horizontally on two supports, one at A and one at C, where AC = 3 m. A particle of mass 6 kg is attached to the rod at B. Take g = 9.8 m s⁻².\nFind the reaction at each support.", ms:[
    ["M1", "Takes moments about a point, e.g. A", /moments|about a/],
    ["A1", "R_C × 3 = 12g × 2 + 6g × 4", /3r|r.{0,4}\*3|12g\*2|24g\+24g|48g/],
    ["A1", "R_C = 16g = 156.8 N", /156\.8|16g/],
    ["M1", "Resolves vertically: R_A + R_C = 18g", /18g|176\.4/],
    ["A1", "R_A = 2g = 19.6 N", /19\.6|=2g/]],
   model:"Moments about A: R_C × 3 = 12g × 2 + 6g × 4 = 48g, so R_C = 16g = 156.8 N\nResolving vertically: R_A + R_C = 18g, so R_A = 2g = 19.6 N",
   tip:"Take moments about a point where an unknown force acts: that force then drops out."},
  {m:4, q:"A uniform plank 5 m long and of mass 30 kg rests horizontally on supports at its ends, A and B. A child of mass 40 kg stands on the plank 1 m from A. Take g = 9.8 m s⁻².\nFind the reactions at A and B.", ms:[
    ["M1", "Takes moments about A (or B)", /moments|about a|about b/],
    ["A1", "5R_B = 30g × 2.5 + 40g × 1", /75g\+40g|115g|30g\*2\.5/],
    ["A1", "R_B = 23g = 225.4 N", /225\.4|23g/],
    ["A1", "R_A = 47g = 460.6 N", /460\.6|47g/]],
   model:"Moments about A: 5R_B = 30g × 2.5 + 40g × 1 = 115g, so R_B = 23g = 225.4 N\nVertically: R_A + R_B = 70g, so R_A = 47g = 460.6 N",
   tip:"The weight of a uniform plank acts at its midpoint."},
  {x:1, m:2, q:"A rod is modelled as uniform and rigid. Explain what each of these words means.", ms:[
    ["B1", "Uniform: the mass is evenly spread, so the weight acts at the midpoint", /midpoint|middle|evenly|centre/],
    ["B1", "Rigid: the rod does not bend", /bend/]],
   model:"Uniform: its mass is spread evenly, so its weight acts at the midpoint.\nRigid: it does not bend, so the distances to the forces don't change.",
   tip:"Link each assumption to how it is used in the calculation."},
  {m:5, q:"A uniform rod AB has length 6 m and mass 10 kg. It hangs horizontally from two vertical strings, one at A and one at C, where CB = 1.5 m. A particle of mass 5 kg is fixed to the rod at D, where AD = 2 m. Take g = 9.8 m s⁻².\nFind the tension in each string.", ms:[
    ["M1", "Takes moments about A (or C)", /moments|about a/],
    ["A1", "4.5T_C = 10g × 3 + 5g × 2 = 40g", /4\.5t|40g|\b392\b/],
    ["A1", "T_C = 87.1 N", /87\.1/],
    ["M1", "Resolves vertically: T_A + T_C = 15g", /15g|\b147\b/],
    ["A1", "T_A = 59.9 N", /59\.9/]],
   model:"AC = 6 − 1.5 = 4.5 m\nMoments about A: T_C × 4.5 = 10g × 3 + 5g × 2 = 40g, so T_C = 87.1 N\nResolving vertically: T_A + T_C = 15g = 147, so T_A = 59.9 N",
   tip:"The rod's weight acts at its midpoint, 3 m from A."}]
};
