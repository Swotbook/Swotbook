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
    ["A1", "States n² is odd, which contradicts n² being even, so n must be even", /contradict(s|ed|ing|ory)|\b(a|our|the|is|gives) contradiction/]],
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
    ["A1", "Concludes the product is divisible by 2 × 3 = 6", /2\*3|3\*2|multiple of 6|(so|therefore|hence|thus)[^.]{0,60}divisible by 6/]],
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
    ["M1", "Correct structure for at least one term, e.g. ⁶C₁ × 2⁵ × (−x)", /6c1|6c2|ncr|6\*32|15\*16|20\*8|192|240/],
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
    ["A1", "Uses sin 2θ = 2sin θ cos θ to reach 2/sin 2θ, with no errors", /2\*?sin(theta|x|a)?\*?cos|sin ?2(theta|x) ?= ?2 ?sin/]],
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
    ["B1", "(a) £18 000", /18[ ,]?000(?! ?e|\d)/],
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
    ["A1", "d²y/dx² = e > 0 at x = 1/e, so it is a minimum", />0[^.]{0,40}min|positive[^.]{0,40}min|min[^.]{0,60}(positive|>0)|1\/x=e/]],
   model:"dy/dx = 1 × ln x + x × 1/x = ln x + 1\nln x + 1 = 0 → x = e⁻¹, and y = e⁻¹ ln e⁻¹ = −e⁻¹. Stationary point (1/e, −1/e).\nd²y/dx² = 1/x = e > 0 at x = 1/e, so it is a minimum.",
   tip:"“Exact” means leave e in the answer: no decimals."},
  {m:7, q:"An open box, with no lid, has a square base of side x cm and a volume of 500 cm³.\n(a) Show that its surface area A cm² is given by A = x² + 2000/x.\n(b) Use calculus to find the value of x for which A is least.\n(c) Show that this gives a minimum, and find the least value of A.", ms:[
    ["M1", "Writes the height as 500/x²", /500\/x\^2/],
    ["A1", "A = x² + 4x × 500/x² = x² + 2000/x", /4x\*500\/x\^2|4x\*\(500\/x\^2\)|4x\(500\/x\^2\)/],
    ["M1", "Differentiates, with at least one term right", /2x-2000|da\/dx/],
    ["A1", "dA/dx = 2x − 2000/x²", /2x-2000\/x\^2|2x-2000x\^-2/],
    ["A1", "x = 10", /x=10/],
    ["B1", "d²A/dx² = 2 + 4000/x³ is positive, so it’s a minimum", /4000\/x\^3|4000x\^-3/],
    ["A1", "Least A = 300", /300/]],
   model:"(a) Volume = x²h = 500, so h = 500/x².\nA = base + 4 sides = x² + 4x × 500/x² = x² + 2000/x.\n(b) dA/dx = 2x − 2000/x² = 0, so 2x³ = 2000, x³ = 1000 and x = 10.\n(c) d²A/dx² = 2 + 4000/x³. When x = 10 this is 6, which is positive, so it’s a minimum.\nA = 100 + 200 = 300.",
   tip:"There’s no lid, so there is only one x². Use the volume to get rid of h before you differentiate."}],
 "ma-integration":[
  {m:4, q:"Find ∫ (6x² − 4/x³ + 3) dx.", ms:[
    ["M1", "Raises a power by one in at least one term", /2x\^?3|6x\^3\/3|x\^\(?-2|2\/x\^2/],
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
  {m:4, q:"Use the substitution u = 1 + x² to find the exact value of ∫₀¹ x(1 + x²)³ dx.", ms:[
    ["M1", "du/dx = 2x, so x dx = ½ du", /du=2xdx|du\/dx=2x|1\/2du/],
    ["M1", "Integrates ½u³ to u⁴/8", /u\^?4\/8|1\/8u\^?4/],
    ["M1", "Uses limits u = 1 to u = 2 (or back-substitutes)", /\b16\b|2\^?4/],
    ["A1", "15/8", /15\/8|1\.875/]],
   model:"u = 1 + x², du = 2x dx. When x = 0, u = 1; when x = 1, u = 2.\n∫₀¹ x(1 + x²)³ dx = ∫₁² ½u³ du = [u⁴/8]₁² = 16/8 − 1/8 = 15/8",
   tip:"Change the limits to u values so you don't have to substitute back."},
  {m:6, q:"The curve C passes through (1, 1) and has gradient dy/dx = 3x² − 8x + 4.\n(a) Find the equation of C.\n(b) C touches the x-axis at x = 2 and passes through the origin. Find the area enclosed by C and the x-axis between x = 0 and x = 2.", ms:[
    ["M1", "Integrates, raising a power by one", /x\^3-4x\^2/],
    ["A1", "y = x³ − 4x² + 4x + c", /x\^3-4x\^2\+4x\+c/],
    ["A1", "Uses (1, 1) to get c = 0, so y = x³ − 4x² + 4x", /c=0/],
    ["M1", "Integrates y between 0 and 2", /x\^4\/4|1\/4x\^4|\(1\/4\)x\^4/],
    ["A1", "x⁴/4 − 4x³/3 + 2x²", /4x\^3\/3\+2x\^2|4\/3x\^3\+2x\^2|\(4\/3\)x\^3\+2x\^2/],
    ["A1", "4/3", /=4\/3|1\.33/]],
   model:"(a) y = x³ − 4x² + 4x + c. At (1, 1): 1 = 1 − 4 + 4 + c, so c = 0.\ny = x³ − 4x² + 4x.\n(b) Area = ∫₀² (x³ − 4x² + 4x) dx = [x⁴/4 − 4x³/3 + 2x²]₀²\n= 4 − 32/3 + 8 = 4/3.",
   tip:"Don’t forget + c in part (a): the point on the curve is there so you can find it."}],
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
  {m:5, q:"(a) Use the trapezium rule with 4 strips of equal width to estimate ∫₁³ ln x dx. Give your answer to 3 decimal places.\n(b) State, with a reason, whether your answer is an overestimate or an underestimate.", ms:[
    ["B1", "(a) y-values 0, 0.4055, 0.6931, 0.9163, 1.0986", /0\.405|0\.693|0\.916/],
    ["M1", "(a) Uses ½ × 0.5 × [0 + 1.0986 + 2(0.4055 + 0.6931 + 0.9163)]", /0\.25|1\/2\*0\.5|h\/2/],
    ["A1", "(a) 1.282", /1\.282/],
    ["B1", "(b) Underestimate", /under.?estimate/],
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
    ["A1", "Parallel with a common point, so A, B and C are collinear", /common|collinear|share|same point|both (pass|contain|include)/]],
   model:"AB = (5i + 7j) − (2i + 3j) = 3i + 4j\nBC = (11i + 15j) − (5i + 7j) = 6i + 8j = 2(3i + 4j) = 2AB\nAB and BC are parallel and share the point B, so A, B and C lie on a straight line.",
   tip:"Parallel isn't enough on its own: say the vectors share a point."},
  {m:5, q:"i is a unit vector due east and j is a unit vector due north. A boat sails in a straight line from A, with position vector (3i + 2j) km, to B, with position vector (9i − 6j) km.\n(a) Find the distance AB.\n(b) Find the bearing on which the boat sails, to the nearest degree.\n(c) The journey takes 2 hours 30 minutes. Find the boat’s average speed.", ms:[
    ["M1", "AB = 6i − 8j", /6i-8j|\(6,-8\)/],
    ["A1", "AB = 10 km", /10km|=10/],
    ["M1", "Finds an angle with tan: tan⁻¹(8/6) = 53.1° south of east", /53\.1|36\.9/],
    ["A1", "Bearing 143°", /143/],
    ["B1", "4 km h⁻¹", /4km/]],
   model:"(a) AB = (9i − 6j) − (3i + 2j) = 6i − 8j.\n|AB| = √(6² + 8²) = 10 km.\n(b) The boat goes 6 east and 8 south. tan⁻¹(8/6) = 53.1° south of east.\nBearing = 90° + 53.1° = 143°.\n(c) Speed = 10 ÷ 2.5 = 4 km h⁻¹.",
   tip:"Sketch the vector before you find the bearing. Then you can see it points south-east, so the bearing is between 090° and 180°."}],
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
    ["A1", "(b) 480 in total", /=480|288\+192|480 (students )?(have|with|had)/]],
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
    ["A1", "(b) 45 > 44, so 45 is an outlier", /45>|45 (is|lies|=)[^.]{0,30}(outlier|above|more|greater|over|bigger)/],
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
    ["A1", "(b) They are equal, so A and B are independent", /(so|therefore|hence|thus|yes|equal|same),? ?(they|a and b|the events|the two events)? ?(are|'re)? ?independent/]],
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
   tip:"Draw the tree first. The “given” event goes on the bottom of the fraction."},
  {m:4, q:"In a Venn diagram for the events A and B, P(A only) = 0.2, P(A ∩ B) = x, P(B only) = y and P(neither A nor B) = 0.3.\nA and B are independent. Find the values of x and y.", ms:[
    ["M1", "The probabilities add up to 1, so x + y = 0.5", /x\+y=0?\.5/],
    ["M1", "Uses P(A) × P(B) = P(A ∩ B): (0.2 + x)(x + y) = x", /\(0?\.2\+x\)|0?\.1\+0?\.5x/],
    ["A1", "x = 0.2", /x=0?\.2/],
    ["A1", "y = 0.3", /y=0?\.3/]],
   model:"0.2 + x + y + 0.3 = 1, so x + y = 0.5. That is P(B).\nP(A) = 0.2 + x. A and B are independent, so P(A) × P(B) = P(A ∩ B):\n(0.2 + x) × 0.5 = x\n0.1 + 0.5x = x, so x = 0.2 and y = 0.3.",
   tip:"P(A) is the whole circle, so it’s 0.2 + x, not 0.2. Mixing up “A” and “A only” is the usual slip here."}],
 "ma-statistical-distributions":[
  {m:4, q:"The random variable X ~ B(20, 0.3).\nFind (a) P(X = 5), (b) P(X ≤ 4).", ms:[
    ["M1", "(a) Uses ²⁰C₅ (0.3)⁵ (0.7)¹⁵", /20c5|0\.3\^5|15504/],
    ["A1", "(a) 0.179", /0\.178|0\.179/],
    ["M1", "(b) Uses the cumulative binomial for P(X ≤ 4)", /cumulative|cdf|0\.2375|0\.238/],
    ["A1", "(b) 0.238", /0\.237|0\.238/]],
   model:"(a) P(X = 5) = ²⁰C₅ × 0.3⁵ × 0.7¹⁵ = 0.1789\n(b) P(X ≤ 4) = 0.2375 (cumulative binomial on a calculator)",
   tip:"Write the distribution and the probability you want before using the calculator: it earns the method mark."},
  {m:4, q:"The masses of apples are normally distributed with mean 150 g and standard deviation 12 g.\n(a) Find the probability that an apple has a mass greater than 165 g.\n(b) Find the mass exceeded by 10% of apples.", ms:[
    ["M1", "(a) Standardises: z = (165 − 150)/12 = 1.25 (or uses the calculator's normal function)", /1\.25|normalcd/],
    ["A1", "(a) 0.106", /0\.105|0\.106/],
    ["M1", "(b) Uses z = 1.2816 (or inverse normal)", /1\.28|invn/],
    ["A1", "(b) 165 g (165.4)", /165\.[34]\d*|= ?165 ?g/]],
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
   model:"P(Z < z) = 0.2 gives z = −0.8416, so (30 − μ)/σ = −0.8416\nP(Z > z) = 0.1 gives z = 1.2816, so (60 − μ)/σ = 1.2816\nSubtracting: 30 = 2.1232σ, so σ = 14.13 and μ = 30 + 0.8416 × 14.13 = 41.89\nTo 3 significant figures, σ = 14.1 and μ = 41.9",
   tip:"Sketch the curve: 30 is below the mean, so its z-value must be negative."},
  {m:5, q:"The random variable X has P(X = x) = k(5 − x) for x = 1, 2, 3, 4, and 0 otherwise.\n(a) Show that k = 0.1.\n(b) Find P(X ≥ 3).\n(c) Two independent observations of X are made. Find the probability that they are the same.", ms:[
    ["M1", "Adds the probabilities and sets the total to 1: 4k + 3k + 2k + k = 1", /4k\+3k\+2k\+k|10k=1/],
    ["A1", "10k = 1, so k = 0.1", /10k=1/],
    ["B1", "P(X ≥ 3) = 0.2 + 0.1 = 0.3", /0?\.2\+0?\.1/],
    ["M1", "Adds the squares: 0.4² + 0.3² + 0.2² + 0.1²", /0?\.4\^2\+0?\.3\^2|0?\.16\+0?\.09/],
    ["A1", "0.3", /=0?\.30?(\.|$|\s|\()/]],
   model:"(a) 4k + 3k + 2k + k = 1, so 10k = 1 and k = 0.1.\n(b) P(X ≥ 3) = 0.2 + 0.1 = 0.3.\n(c) Both 1, both 2, both 3 or both 4:\n0.4² + 0.3² + 0.2² + 0.1² = 0.16 + 0.09 + 0.04 + 0.01 = 0.3",
   tip:"“The same” means both 1, or both 2, and so on. Square each probability, then add."}],
 "ma-hypothesis-testing":[
  {m:6, q:"Sam thinks a coin is biased towards heads. Sam tosses it 20 times and gets 15 heads.\nTest, at the 5% level of significance, whether there is evidence that the coin is biased towards heads.", ms:[
    ["B1", "H₀: p = 0.5, H₁: p > 0.5", /h0:?p=0\.5|h1:?p>0\.5/],
    ["M1", "X ~ B(20, 0.5)", /b\(20,0\.5\)/],
    ["M1", "Finds P(X ≥ 15) = 1 − P(X ≤ 14)", /p\(x>=15\)|1-p\(x<=14\)|p\(x≥15\)/],
    ["A1", "0.0207", /0\.0207|0\.021/],
    ["M1", "Compares with 0.05 (0.0207 < 0.05), so rejects H₀", /<0\.05|reject/],
    ["A1", "Conclusion in context: there is evidence that the coin is biased towards heads", /(reject|significant|so|therefore|hence|conclude)[^]{0,80}evidence[^.]{0,40}bias/]],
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
    ["M1", "Standardises: z = (21.9 − 20)/1 = 1.9 (or finds P(X̄ ≥ 21.9))", /(^|[^\d.])1\.9\b|0\.0287/],
    ["A1", "1.9 > 1.6449 (or 0.0287 < 0.05), so reject H₀", /1\.64|0\.0287|reject/],
    ["A1", "There is evidence that the mean journey time is more than 20 minutes", /(reject|significant|so|therefore|hence|conclude)[^]{0,80}evidence/]],
   model:"H₀: μ = 20, H₁: μ > 20.\nUnder H₀, X̄ ~ N(20, 4²/16) = N(20, 1²).\nP(X̄ ≥ 21.9) = P(Z ≥ 1.9) = 0.0287 < 0.05 (or z = 1.9 > 1.6449).\nReject H₀: there is evidence that the mean journey time is more than 20 minutes.",
   tip:"The sample mean has standard deviation σ/√n, not σ. Using 4 instead of 1 is the classic mistake."},
  {m:5, q:"A spinner should land on red with probability 0.25. In 40 spins it lands on red 4 times.\nTest, at the 5% level of significance, whether the probability of red is less than 0.25.", ms:[
    ["B1", "H₀: p = 0.25, H₁: p < 0.25", /^(?=.*h0:p=0\.25)(?=.*h1:p<0\.25)/],
    ["M1", "X ~ B(40, 0.25) under H₀", /b\(40,0\.25\)/],
    ["M1", "P(X ≤ 4) = 0.0160", /0\.016/],
    ["A1", "0.0160 < 0.05, so reject H₀", /reject/],
    ["A1", "Conclusion in context: evidence that the probability of red is less than 0.25", /(reject|significant|so|therefore|hence|conclude)[^]{0,80}(evidence|less than 0\.25)/]],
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
   model:"(a) F = ma = 2.5 × 1.2 = 3 N\n(b) v = u + at = 0 + 1.2 × 5 = 6 m s⁻¹, which is 6 × 3.6 = 21.6 km h⁻¹",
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
   tip:"Choose up as positive and keep to it: then g is −9.8 and the ground is at −2."},
  {m:6, q:"A tram starts from rest at stop A and accelerates at 0.8 m s⁻² until it reaches 12 m s⁻¹. It travels at this speed for a while, then slows down at 1.2 m s⁻² and stops at stop B. The stops are 900 m apart.\n(a) Find the time it spends accelerating and the time it spends slowing down.\n(b) Find the total time for the journey.", ms:[
    ["B1", "Accelerates for 12 ÷ 0.8 = 15 s", /15s|=15/],
    ["B1", "Slows down for 12 ÷ 1.2 = 10 s", /10s|=10/],
    ["M1", "Finds distances from the areas of triangles: ½ × 15 × 12 = 90 or ½ × 10 × 12 = 60", /90.*60|60.*90/],
    ["M1", "Finds the distance at 12 m s⁻¹: 900 − 150 = 750 m", /750/],
    ["A1", "750 ÷ 12 = 62.5 s at constant speed", /62\.5/],
    ["A1", "87.5 s", /87\.5/]],
   model:"(a) Accelerating: 12/0.8 = 15 s. Slowing down: 12/1.2 = 10 s.\n(b) Distance while accelerating = ½ × 15 × 12 = 90 m. While slowing down = ½ × 10 × 12 = 60 m.\nDistance at 12 m s⁻¹ = 900 − 90 − 60 = 750 m, which takes 750/12 = 62.5 s.\nTotal time = 15 + 62.5 + 10 = 87.5 s.",
   tip:"Sketch the velocity–time graph and label it. The area under it is the distance, and here it’s two triangles and a rectangle."}],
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
    ["A1", "(b) T = 36.8 N (3 s.f.)", /36\.75|36\.8/]],
   model:"A: T − 3g = 3a\nB: 5g − T = 5a\nAdding: 2g = 8a, so a = 2.45 m s⁻²\nT = 3(g + a) = 3 × 12.25 = 36.8 N (3 s.f.)",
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
   model:"Perpendicular to the plane: R = 2g cos 30° = 16.974 N\nFriction = μR = 0.3 × 16.974 = 5.092 N\nDown the plane: 2g sin 30° − 5.092 = 2a → 9.8 − 5.092 = 2a → a = 2.35 m s⁻²",
   tip:"On a slope, R is mg cos θ, not mg."},
  {m:6, q:"A car of mass 1200 kg tows a trailer of mass 400 kg along a straight, level road. The engine’s driving force is 2400 N. The resistances to motion are 300 N on the car and 100 N on the trailer.\n(a) Find the acceleration of the car and trailer.\n(b) Find the tension in the tow bar.\nWhen they are moving at 20 m s⁻¹, the tow bar breaks. The resistance on the trailer stays the same.\n(c) Find how far the trailer travels before it stops.", ms:[
    ["M1", "Uses F = ma for the car and trailer together: 2400 − 300 − 100 = 1600a", /1600a|1600/],
    ["A1", "a = 1.25 m s⁻²", /1\.25/],
    ["M1", "Uses F = ma for the trailer alone: T − 100 = 400a", /t-100=/],
    ["A1", "T = 600 N", /600n|t=600/],
    ["M1", "Finds the trailer’s deceleration, 100 ÷ 400 = 0.25 m s⁻², and uses v² = u² + 2as", /0?\.25/],
    ["A1", "800 m", /800m|=800/]],
   model:"(a) Car and trailer together: 2400 − 300 − 100 = 1600a, so a = 2000/1600 = 1.25 m s⁻².\n(b) Trailer alone: T − 100 = 400 × 1.25 = 500, so T = 600 N.\n(c) Only the 100 N resistance acts: 100 = 400a, so it slows down at 0.25 m s⁻².\n0 = 20² − 2 × 0.25 × s, so s = 400/0.5 = 800 m.",
   tip:"The tension doesn’t appear when you treat the car and trailer as one object. Look at the trailer on its own to find it."}],
 "ma-moments":[
  {m:5, q:"A uniform rod AB has length 4 m and mass 12 kg. It rests horizontally on two supports, one at A and one at C, where AC = 3 m. A particle of mass 6 kg is attached to the rod at B. Take g = 9.8 m s⁻².\nFind the reaction at each support.", ms:[
    ["M1", "Takes moments about a point, e.g. A", /moments|about a/],
    ["A1", "R_C × 3 = 12g × 2 + 6g × 4", /3r|r.{0,4}\*3|12g\*2|24g\+24g|48g/],
    ["A1", "R_C = 16g = 157 N (3 s.f.)", /156\.8|\b157\b|16g/],
    ["M1", "Resolves vertically: R_A + R_C = 18g", /18g|176\.4/],
    ["A1", "R_A = 2g = 19.6 N", /19\.6|=2g/]],
   model:"Moments about A: R_C × 3 = 12g × 2 + 6g × 4 = 48g, so R_C = 16g = 157 N (3 s.f.)\nResolving vertically: R_A + R_C = 18g, so R_A = 2g = 19.6 N",
   tip:"Take moments about a point where an unknown force acts: that force then drops out."},
  {m:4, q:"A uniform plank 5 m long and of mass 30 kg rests horizontally on supports at its ends, A and B. A child of mass 40 kg stands on the plank 1 m from A. Take g = 9.8 m s⁻².\nFind the reactions at A and B.", ms:[
    ["M1", "Takes moments about A (or B)", /moments|about a|about b/],
    ["A1", "5R_B = 30g × 2.5 + 40g × 1", /75g\+40g|115g|30g\*2\.5/],
    ["A1", "R_B = 23g = 225 N (3 s.f.)", /225\.4|\b225\b|23g/],
    ["A1", "R_A = 47g = 461 N (3 s.f.)", /460\.6|\b461\b|47g/]],
   model:"Moments about A: 5R_B = 30g × 2.5 + 40g × 1 = 115g, so R_B = 23g = 225 N (3 s.f.)\nVertically: R_A + R_B = 70g, so R_A = 47g = 461 N (3 s.f.)",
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
   tip:"The rod's weight acts at its midpoint, 3 m from A."}],

 "ma-indices-and-surds":[
  {m:3, q:"Write (5 + √3)/(2 − √3) in the form a + b√3, where a and b are integers.", ms:[
    ["M1", "Multiplies the top and bottom by 2 + √3", /\(2\+sqrt3\)|\(2\+sqrt\(3\)\)/],
    ["M1", "Expands the top: 10 + 5√3 + 2√3 + 3, and the bottom: 4 − 3 = 1", /10\+[57]sqrt|10\+5sqrt\(3\)/],
    ["A1", "13 + 7√3", /13\+7sqrt\(?3/]],
   model:"Multiply the top and bottom by (2 + √3).\nTop: (5 + √3)(2 + √3) = 10 + 5√3 + 2√3 + 3 = 13 + 7√3.\nBottom: (2 − √3)(2 + √3) = 4 − 3 = 1.\nSo it equals 13 + 7√3.",
   tip:"Show the multiplication by 2 + √3. A calculator gives the answer, so the marks are for the working."},
  {m:5, q:"(a) Write 2³ˣ × 4ˣ⁻¹ as a single power of 2.\n(b) Hence solve the equation 2³ˣ × 4ˣ⁻¹ = 1/8.", ms:[
    ["M1", "Writes 4ˣ⁻¹ as 2^(2x − 2)", /2\^\(?2x-2|2\^\(?2\(x-1/],
    ["A1", "2^(5x − 2)", /2\^\(?5x-2/],
    ["B1", "Writes 1/8 as 2⁻³", /2\^\(?-3/],
    ["M1", "Makes the powers equal: 5x − 2 = −3", /5x-2=-3/],
    ["A1", "x = −1/5", /x=-1\/5|x=-0\.2/]],
   model:"(a) 4ˣ⁻¹ = (2²)ˣ⁻¹ = 2^(2x − 2).\nSo 2³ˣ × 4ˣ⁻¹ = 2^(3x + 2x − 2) = 2^(5x − 2).\n(b) 1/8 = 2⁻³, so 5x − 2 = −3.\n5x = −1, so x = −1/5.",
   tip:"Write every number as a power of the same base before you do anything else."}],

 "ma-quadratics":[
  {m:4, q:"The equation x² + (k + 2)x + (2k + 1) = 0, where k is a constant, has no real roots.\n(a) Show that k² − 4k < 0.\n(b) Hence find the set of possible values of k.", ms:[
    ["M1", "Uses b² − 4ac < 0 with a = 1, b = k + 2 and c = 2k + 1", /\(k\+2\)\^2-4/],
    ["A1", "Expands to k² + 4k + 4 − 8k − 4 < 0 and gets k² − 4k < 0", /k\^2\+4k\+4-8k-4/],
    ["M1", "Finds the critical values k = 0 and k = 4", /k\(k-4\)|k=0(and|or|,)k?=?4/],
    ["A1", "0 < k < 4", /0<k<4/]],
   model:"(a) No real roots, so b² − 4ac < 0.\n(k + 2)² − 4(2k + 1) < 0\nk² + 4k + 4 − 8k − 4 < 0\nk² − 4k < 0.\n(b) k(k − 4) < 0. The critical values are k = 0 and k = 4.\nThe graph of k² − 4k is below the axis between them, so 0 < k < 4.",
   tip:"In a “show that”, write the inequality from the start. Adding < 0 on the last line loses the mark."},
  {m:6, q:"A ball is thrown upwards from a balcony. Its height above the ground after t seconds is h metres, where h = 1.5 + 12t − 5t².\n(a) Write h in the form a − b(t − c)².\n(b) Hence find the greatest height of the ball, and when it gets there.\n(c) Find when the ball hits the ground, to 3 significant figures.", ms:[
    ["M1", "Takes out −5 and halves 2.4: −5(t − 1.2)² + …", /\(t-1\.2\)\^2/],
    ["A1", "8.7 − 5(t − 1.2)²", /8\.7-5\(t-1\.2\)\^2/],
    ["B1", "Greatest height 8.7 m", /8\.7m/],
    ["B1", "At t = 1.2 seconds", /1\.2s|t=1\.2/],
    ["M1", "Puts h = 0 and solves: (t − 1.2)² = 1.74", /1\.74|h=0/],
    ["A1", "2.52 seconds", /2\.52/]],
   model:"(a) h = −5(t² − 2.4t) + 1.5 = −5[(t − 1.2)² − 1.44] + 1.5 = 8.7 − 5(t − 1.2)².\n(b) (t − 1.2)² is never negative, so h is greatest when t = 1.2 s. The greatest height is 8.7 m.\n(c) h = 0: 5(t − 1.2)² = 8.7, so (t − 1.2)² = 1.74 and t = 1.2 ± 1.319.\nt is positive, so t = 2.52 s.",
   tip:"“Hence” means use part (a). Read the greatest height and its time straight from the completed square."}],

 "ma-equations-and-inequalities":[
  {m:5, q:"Solve the simultaneous equations\nx − 2y = 1\nx² + y² = 29", ms:[
    ["M1", "Makes x the subject and substitutes: (2y + 1)² + y² = 29", /\(2y\+1\)\^2|\(1\+2y\)\^2|\(\(x-1\)\/2\)\^2/],
    ["A1", "5y² + 4y − 28 = 0", /5y\^2\+4y-28=0|5x\^2-2x-115=0/],
    ["M1", "Solves the quadratic, for example (5y + 14)(y − 2) = 0", /\(5y\+14\)\(y-2\)|\(y-2\)\(5y\+14\)|\(5x\+23\)\(x-5\)/],
    ["A1", "x = 5, y = 2", /x=5.*y=2|y=2.*x=5|\(5,2\)/],
    ["A1", "x = −23/5, y = −14/5", /-23\/5|-4\.6/]],
   model:"x = 2y + 1, so (2y + 1)² + y² = 29.\n4y² + 4y + 1 + y² = 29\n5y² + 4y − 28 = 0\n(5y + 14)(y − 2) = 0, so y = 2 or y = −14/5.\ny = 2 gives x = 5. y = −14/5 gives x = −23/5.",
   tip:"Give the answers in pairs, and find x from the linear equation. Using the squared one can bring in answers that don’t work."}],

 "ma-graphs-and-transformations":[
  {m:5, q:"f(x) = x³ − 4x² + 4x\n(a) Factorise f(x) completely.\n(b) Say where the graph of y = f(x) crosses the x-axis and where it touches it.\n(c) Write down the coordinates of the points where the graph of y = f(x + 3) meets the x-axis.", ms:[
    ["M1", "Takes out x: x(x² − 4x + 4)", /x\(x\^2-4x\+4\)/],
    ["A1", "x(x − 2)²", /x\(x-2\)\^2/],
    ["B1", "Crosses at (0, 0)", /cross[a-z]*(at)?(the)?(origin|\(0,0\)|x=0)/],
    ["B1", "Touches at (2, 0), because of the repeated factor", /touch[a-z]*(it|thex-axis)?(at)?(\(2,0\)|x=2)/],
    ["B1", "(−3, 0) and (−1, 0)", /\(-3,0\).*\(-1,0\)|\(-1,0\).*\(-3,0\)/]],
   model:"(a) x³ − 4x² + 4x = x(x² − 4x + 4) = x(x − 2)².\n(b) It crosses at (0, 0) and touches at (2, 0), because (x − 2) is a repeated factor.\n(c) f(x + 3) moves the graph 3 to the left: (−3, 0) and (−1, 0).",
   tip:"f(x + 3) moves the graph to the left, not the right. Check with one point: f(x + 3) = f(0) when x = −3."},
  {m:4, q:"The curve y = f(x) has a minimum point at (4, −6). Write down the coordinates of the minimum point on\n(a) y = f(x) + 5\n(b) y = f(x − 2)\n(c) y = 3f(x)\n(d) y = f(2x).", ms:[
    ["B1", "(a) (4, −1)", /\(4,-1\)/],
    ["B1", "(b) (6, −6)", /\(6,-6\)/],
    ["B1", "(c) (4, −18)", /\(4,-18\)/],
    ["B1", "(d) (2, −6)", /\(2,-6\)/]],
   model:"(a) 5 up: (4, −1).\n(b) 2 to the right: (6, −6).\n(c) y-coordinates × 3: (4, −18).\n(d) x-coordinates ÷ 2: (2, −6).",
   tip:"Changes inside the bracket affect x and do the opposite of what they look like. Changes outside affect y and do what they say."}],

 "ma-straight-lines":[
  {m:5, q:"The line l₁ has equation 2x + 3y = 12 and the line l₂ has equation y = 2x − 4. They meet at P.\n(a) Find the coordinates of P.\nl₁ crosses the y-axis at A and l₂ crosses the y-axis at B.\n(b) Find the area of triangle APB.", ms:[
    ["M1", "Substitutes y = 2x − 4: 2x + 3(2x − 4) = 12", /2x\+3\(2x-4\)|8x=24|8x-12=12/],
    ["A1", "P is (3, 2)", /\(3,2\)/],
    ["B1", "A is (0, 4) and B is (0, −4)", /\(0,4\).*\(0,-4\)/],
    ["M1", "Uses ½ × AB × the distance of P from the y-axis: ½ × 8 × 3", /(1\/2|0\.5)\*8\*3/],
    ["A1", "12", /=12(\.|$|squareunits)|areais12/]],
   model:"(a) 2x + 3(2x − 4) = 12, so 8x − 12 = 12, x = 3 and y = 2. P is (3, 2).\n(b) A is (0, 4) and B is (0, −4), so AB = 8.\nP is 3 away from the y-axis, so area = ½ × 8 × 3 = 12.",
   tip:"Draw a quick sketch. The side on the y-axis makes an easy base, and the x-coordinate of P is the height."}],

 "ma-circles":[
  {m:6, q:"The circle C has equation x² + y² − 4x − 6y = 12.\n(a) Find the coordinates of the centre of C and its radius.\nThe line x = 5 meets C at the points A and B.\n(b) Find the length of AB.", ms:[
    ["M1", "Completes the square: (x − 2)² + (y − 3)²", /\(x-2\)\^2.*\(y-3\)\^2/],
    ["A1", "Centre (2, 3)", /\(2,3\)/],
    ["A1", "Radius 5", /radius(is|=)?5|r=5/],
    ["M1", "Puts x = 5 into the equation: 9 + (y − 3)² = 25", /\(y-3\)\^2=16|9\+\(y-3\)\^2|y\^2-6y-7=0/],
    ["A1", "y = 7 and y = −1", /7.*-1|-1.*7/],
    ["A1", "AB = 8", /ab=8|=8(\.|$)|lengthis8/]],
   model:"(a) (x − 2)² − 4 + (y − 3)² − 9 = 12, so (x − 2)² + (y − 3)² = 25.\nCentre (2, 3), radius 5.\n(b) x = 5: 9 + (y − 3)² = 25, so (y − 3)² = 16 and y − 3 = ±4.\ny = 7 or y = −1, so AB = 8.",
   tip:"The radius is √25, not 25. Check by asking whether the line x = 5 is close enough to the centre to cut the circle."}],

 "ma-polynomials-and-factor-theorem":[
  {m:5, q:"f(x) = 2x³ + ax² + bx − 6, where a and b are constants.\n(x − 1) and (x + 2) are both factors of f(x).\n(a) Find the values of a and b.\n(b) Hence write f(x) as a product of three linear factors.", ms:[
    ["M1", "Uses f(1) = 0 to get a + b = 4", /a\+b=4/],
    ["M1", "Uses f(−2) = 0 to get 4a − 2b = 22", /4a-2b=22|2a-b=11/],
    ["A1", "a = 5 and b = −1", /a=5.*b=-1|b=-1.*a=5/],
    ["M1", "Finds the third factor by dividing, or by matching 2x³ and −6", /2x\+3/],
    ["A1", "(x − 1)(x + 2)(2x + 3)", /\(x-1\)\(x\+2\)\(2x\+3\)|\(2x\+3\)\(x-1\)\(x\+2\)|\(x\+2\)\(x-1\)\(2x\+3\)/]],
   model:"(a) f(1) = 2 + a + b − 6 = 0, so a + b = 4.\nf(−2) = −16 + 4a − 2b − 6 = 0, so 4a − 2b = 22.\nSolving these: 6a = 30, so a = 5 and b = −1.\n(b) (x − 1)(x + 2) = x² + x − 2. The last factor must start with 2x and give −6 = −2 × 3, so it is 2x + 3.\nf(x) = (x − 1)(x + 2)(2x + 3).",
   tip:"For the factor (x + 2) you put in x = −2, not 2. Check your factors by multiplying out the ends: 2x³ and −6."}],

 "ma-binomial-expansion":[
  {m:6, q:"(a) Find the first four terms, in ascending powers of x, of the binomial expansion of (1 + x/4)⁸. Give each term in its simplest form.\n(b) Use your expansion to estimate 1.025⁸, giving your answer to 4 decimal places.", ms:[
    ["M1", "Uses binomial coefficients with powers of x/4", /8c2|28\*|28\(|8\*7/],
    ["A1", "1 + 2x", /1\+2x/],
    ["A1", "+ (7/4)x²", /7\/4x\^2|\(7\/4\)x\^2|1\.75x\^2/],
    ["A1", "+ (7/8)x³", /7\/8x\^3|\(7\/8\)x\^3|0\.875x\^3/],
    ["M1", "Uses x/4 = 0.025, so x = 0.1", /x=0\.1/],
    ["A1", "1.2184", /1\.2184/]],
   model:"(a) 1 + 8(x/4) + 28(x/4)² + 56(x/4)³ + …\n= 1 + 2x + (7/4)x² + (7/8)x³ + …\n(b) 1 + x/4 = 1.025, so x = 0.1.\n1 + 0.2 + 0.0175 + 0.000875 = 1.2184 to 4 decimal places.",
   tip:"Square and cube the whole of x/4, including the 4. Then say what value of x you’re using in part (b)."}],

 "ma-sine-and-cosine-rules":[
  {m:6, q:"In triangle ABC, AB = 7 cm, AC = 9 cm and angle BAC = 65°.\nFind, to 3 significant figures,\n(a) the length of BC\n(b) the area of the triangle\n(c) the size of angle ABC.", ms:[
    ["M1", "Uses the cosine rule: BC² = 7² + 9² − 2 × 7 × 9 × cos 65°", /2\*7\*9\*cos|126cos/],
    ["A1", "BC = 8.76 cm", /8\.76/],
    ["M1", "Uses ½ab sin C: ½ × 7 × 9 × sin 65°", /(1\/2|0\.5)\*7\*9\*sin|31\.5\*?sin/],
    ["A1", "28.5 cm²", /28\.5/],
    ["M1", "Uses the sine rule or the cosine rule to find angle ABC", /sinb|sin\(?abc|cosb|cos\(?abc|sinangleabc/],
    ["A1", "68.6°", /68\.6/]],
   model:"(a) BC² = 7² + 9² − 2 × 7 × 9 × cos 65° = 76.75, so BC = 8.761 cm, or 8.76 cm to 3 significant figures.\n(b) Area = ½ × 7 × 9 × sin 65° = 28.5 cm².\n(c) sin B / 9 = sin 65° / 8.761, so sin B = 0.9311 and B = 68.6°.",
   tip:"Keep the full value of BC in your calculator for part (c). Rounding to 8.76 too early can change the last figure."},
  {m:5, q:"A triangular field PQR has PQ = 120 m, QR = 85 m and angle QPR = 40°. Angle PRQ is obtuse.\n(a) Find the size of angle PRQ, to 1 decimal place.\n(b) Find the area of the field, to 3 significant figures.", ms:[
    ["M1", "Uses the sine rule: sin R / 120 = sin 40° / 85", /sinr\/120|120\*?sin\(?40|120\/sinr/],
    ["A1", "65.2° (or sin R = 0.907)", /65\.2|0\.907/],
    ["A1", "Angle PRQ = 180° − 65.2° = 114.8°", /114\.8/],
    ["M1", "Finds angle PQR = 25.2° and uses ½ × 120 × 85 × sin 25.2°", /25\.2/],
    ["A1", "2170 m²", /2170|2\.17\*10\^3/]],
   model:"(a) sin R / 120 = sin 40° / 85, so sin R = 0.9075.\nR = 65.2° or 180° − 65.2° = 114.8°. It’s obtuse, so R = 114.8°.\n(b) Angle PQR = 180° − 40° − 114.8° = 25.2°.\nArea = ½ × 120 × 85 × sin 25.2° = 2170 m².",
   tip:"The sine rule only ever gives you the acute angle. If the question says obtuse, take it away from 180°."}],

 "ma-trig-identities-and-equations":[
  {m:5, q:"(a) Show that 4sin²x − 4cos x − 1 = 0 can be written as 4cos²x + 4cos x − 3 = 0.\n(b) Hence solve 4sin²x − 4cos x − 1 = 0 for 0 ≤ x < 360°.", ms:[
    ["M1", "Replaces sin²x with 1 − cos²x", /4\(1-cos\^?2?\(?x|1-cos\^2/],
    ["A1", "4 − 4cos²x − 4cos x − 1 = 0, so 4cos²x + 4cos x − 3 = 0", /4-4cos\^2x|3-4cos\^2x/],
    ["M1", "Factorises: (2cos x − 1)(2cos x + 3) = 0", /\(2cosx-1\)\(2cosx\+3\)|\(2cosx\+3\)\(2cosx-1\)/],
    ["A1", "cos x = ½, and rejects cos x = −3/2", /cosx=1\/2|cosx=0\.5/],
    ["A1", "x = 60° and 300°", /60.*300/]],
   model:"(a) sin²x = 1 − cos²x, so 4(1 − cos²x) − 4cos x − 1 = 0.\n3 − 4cos²x − 4cos x = 0, so 4cos²x + 4cos x − 3 = 0.\n(b) (2cos x − 1)(2cos x + 3) = 0.\ncos x = ½ or cos x = −3/2. cos x can’t be less than −1, so cos x = ½.\nx = 60° or x = 360° − 60° = 300°.",
   tip:"Say why you reject cos x = −3/2. Leaving it out without a reason can cost a mark."},
  {m:4, q:"Solve sin 2x = 0.6 for 0 ≤ x < 180°, giving your answers to 1 decimal place.", ms:[
    ["M1", "2x = sin⁻¹ 0.6 = 36.87°", /36\.[89]/],
    ["M1", "Finds the second value of 2x: 180° − 36.87° = 143.13°", /143\.1/],
    ["A1", "x = 18.4°", /18\.4/],
    ["A1", "x = 71.6° and no others", /71\.6/]],
   model:"2x lies between 0 and 360°.\n2x = 36.87° or 180° − 36.87° = 143.13°.\nx = 18.4° or x = 71.6°.",
   tip:"Find every value of 2x first, then halve them all. Halving 36.87° and then taking it from 180° gives the wrong second answer."}],

 "ma-charts-and-outliers":[
  {m:5, d:"Time, t minutes: 0 ≤ t < 10 · 10 ≤ t < 15 · 15 ≤ t < 20 · 20 ≤ t < 40\nNumber of students: 18 · 24 · 30 · 28", q:"The table shows how long 100 students take to get to college. The times are shown on a histogram. The bar for 10 ≤ t < 15 is 2 cm wide and 12 cm high.\n(a) Find the width and the height of the bar for 20 ≤ t < 40.\n(b) Estimate the number of students who take more than 18 minutes.", ms:[
    ["B1", "Width 8 cm", /8cm/],
    ["M1", "Uses area: 24 cm² stands for 24 students, so the bar needs an area of 28 cm²", /28\/8|24cm\^2|28cm\^2/],
    ["A1", "Height 3.5 cm", /3\.5/],
    ["M1", "Takes 2/5 of the 15 to 20 class: 2/5 × 30 = 12", /2\/5|0?\.4\*30|=12\b|12\+28/],
    ["A1", "40 students", /40students|=40/]],
   model:"(a) 5 minutes is 2 cm wide, so 20 minutes is 8 cm wide.\nThe 10 to 15 bar has area 2 × 12 = 24 cm² for 24 students, so 1 cm² is 1 student.\nThe bar needs area 28 cm², so its height is 28/8 = 3.5 cm.\n(b) 18 to 20 is 2/5 of the 15 to 20 class: 2/5 × 30 = 12.\n12 + 28 = 40 students.",
   tip:"On a histogram it’s the area that shows the frequency, not the height. Work out what 1 cm² stands for first."}],

 "ma-correlation-and-regression":[
  {m:4, q:"A shop changes the price, £p, of a toy each week and records the number sold, n. The prices run from £4 to £9. The regression line of n on p is n = 236 − 18.5p.\n(a) Interpret the value −18.5 in context.\n(b) Estimate the number sold when the price is £6.\n(c) Explain why the line should not be used for a price of £12.\n(d) The owner says, “Raising the price caused the drop in sales.” Comment on this.", ms:[
    ["B1", "For each £1 on the price, about 18.5 fewer toys are sold", /(18\.5|18 or 19|19)(fewer|less)|falls?by(about)?18\.5|(fewer|less).*each(extra)?£1|each(extra)?£1.*(fewer|less)/],
    ["B1", "125", /125/],
    ["B1", "£12 is outside £4 to £9, so it’s extrapolation and may not be reliable", /extrapolat|outside|beyond/],
    ["B1", "Correlation doesn’t prove cause: something else, such as the time of year, could explain it", /(doesn't|does not|not|isn't)[^.]{0,40}caus|other factor|something else|coincidence|third variable|another (factor|variable|reason)/]],
   model:"(a) For each extra £1 on the price, about 18.5 fewer toys are sold in a week.\n(b) n = 236 − 18.5 × 6 = 125.\n(c) £12 is outside the range of the data, £4 to £9, so this is extrapolation. The pattern may not carry on.\n(d) Correlation doesn’t prove that one thing causes the other. Something else, such as the time of year, could have changed too.",
   tip:"“In context” means using the words of the question: toys, price and pounds, not just x and y."}],

 "ma-variable-acceleration":[
  {m:6, q:"A particle moves in a straight line. Its displacement from O after t seconds is s metres, where s = 2t³ − 15t² + 36t.\n(a) Find its velocity in terms of t.\n(b) Find the times when it is at rest.\n(c) Find the total distance it travels in the first 3 seconds.", ms:[
    ["M1", "Differentiates s", /6t\^2/],
    ["A1", "v = 6t² − 30t + 36", /6t\^2-30t\+36/],
    ["A1", "t = 2 and t = 3", /t=2(and|or|,)t?=?3/],
    ["M1", "Finds s at the turning points: s = 28 when t = 2 and s = 27 when t = 3", /28.*27/],
    ["A1", "28 m out, then 1 m back", /28\+1|1m/],
    ["A1", "29 m", /29/]],
   model:"(a) v = ds/dt = 6t² − 30t + 36.\n(b) 6(t² − 5t + 6) = 6(t − 2)(t − 3) = 0, so t = 2 or t = 3.\n(c) When t = 2, s = 16 − 60 + 72 = 28. When t = 3, s = 54 − 135 + 108 = 27.\nIt goes 28 m forwards, then 1 m back: 28 + 1 = 29 m.",
   tip:"Total distance isn’t the same as displacement. Check whether the particle turns round, and add up each part of the journey."},
  {m:6, q:"A particle starts from rest at O and moves in a straight line. After t seconds its acceleration is (18 − 6t) m s⁻².\n(a) Find its velocity in terms of t.\n(b) Find its greatest velocity.\n(c) Find how far it is from O when it next comes to rest.", ms:[
    ["M1", "Integrates the acceleration", /18t-3t\^2/],
    ["A1", "v = 18t − 3t², with the constant shown to be 0", /v=18t-3t\^2/],
    ["B1", "Greatest when a = 0, at t = 3: 27 m s⁻¹", /27/],
    ["M1", "Puts v = 0 to find t = 6", /t=6/],
    ["M1", "Integrates the velocity: s = 9t² − t³", /9t\^2-t\^3/],
    ["A1", "108 m", /108/]],
   model:"(a) v = ∫ (18 − 6t) dt = 18t − 3t² + c. v = 0 when t = 0, so c = 0.\nv = 18t − 3t².\n(b) v is greatest when a = 0: t = 3. v = 54 − 27 = 27 m s⁻¹.\n(c) v = 0: 3t(6 − t) = 0, so t = 6.\ns = ∫ (18t − 3t²) dt = 9t² − t³ (s = 0 when t = 0). When t = 6, s = 324 − 216 = 108 m.",
   tip:"You can’t use the suvat equations here, because the acceleration isn’t constant. Integrate instead, and deal with + c each time."}],

 "ma-proof-by-contradiction":[
  {m:5, q:"Prove by contradiction that √3 is irrational.\nYou may use the fact that if n² is a multiple of 3, then n is a multiple of 3.", ms:[
    ["M1", "Assumes √3 = a/b, where a and b are integers with no common factor", /sqrt\(?3\)?=a\/b|sqrt\(?3\)?=p\/q/],
    ["M1", "Squares: a² = 3b²", /a\^2=3b\^2|p\^2=3q\^2/],
    ["A1", "So a is a multiple of 3: a = 3k", /[apmx]=3[a-z]\b|=3k/],
    ["M1", "Substitutes to get b² = 3k², so b is a multiple of 3 too", /b\^2=3k\^2|q\^2=3k\^2/],
    ["A1", "3 divides both, which contradicts “no common factor”, so √3 is irrational", /contradict(s|ed|ing|ory)|\b(a|our|the|is|gives) contradiction/]],
   model:"Assume that √3 is rational: √3 = a/b, where a and b are integers with no common factor.\nThen a² = 3b², so a² is a multiple of 3, and so a is a multiple of 3. Write a = 3k.\n9k² = 3b², so b² = 3k², and b is a multiple of 3 too.\nThat means a and b have a common factor of 3, which contradicts the assumption.\nSo √3 is irrational.",
   tip:"Say at the start that a/b has no common factors. Without it there is nothing to contradict at the end."}],

 "ma-partial-fractions":[
  {m:6, q:"f(x) = (11 − x)/((1 + x)(2 − x))\n(a) Express f(x) in partial fractions.\n(b) Hence show that ∫₀¹ f(x) dx = a ln 2, where a is an integer to be found.", ms:[
    ["M1", "Writes 11 − x = A(2 − x) + B(1 + x) and puts in a value of x", /a\(2-x\)\+b\(1\+x\)/],
    ["A1", "A = 4", /a=4|4\/\(1\+x\)/],
    ["A1", "B = 3", /b=3|3\/\(2-x\)/],
    ["M1", "Integrates to get logs", /\dln|ln\(|ln ?\|/],
    ["A1", "4 ln(1 + x) − 3 ln(2 − x)", /4ln\|?\(?1\+x\|?\)?-3ln/],
    ["A1", "7 ln 2, so a = 7", /7ln\(?2/]],
   model:"(a) 11 − x = A(2 − x) + B(1 + x).\nx = −1: 12 = 3A, so A = 4. x = 2: 9 = 3B, so B = 3.\nf(x) = 4/(1 + x) + 3/(2 − x).\n(b) ∫₀¹ f(x) dx = [4 ln(1 + x) − 3 ln(2 − x)]₀¹\n= (4 ln 2 − 3 ln 1) − (4 ln 1 − 3 ln 2) = 4 ln 2 + 3 ln 2 = 7 ln 2.",
   tip:"∫ 3/(2 − x) dx is −3 ln(2 − x). The minus sign comes from the −x, and it’s easy to lose."}],

 "ma-functions-and-modulus":[
  {m:6, q:"f(x) = |2x − 5| + 1 for all real x.\n(a) Write down the coordinates of the lowest point on the graph of y = f(x).\n(b) Solve f(x) = x + 2.\n(c) Hence solve f(x) < x + 2.", ms:[
    ["B1", "(2.5, 1)", /\(2\.5,1\)|\(5\/2,1\)/],
    ["M1", "Solves 2x − 5 = x + 1", /2x-5=x\+1|2x-5\+1=x\+2/],
    ["A1", "x = 6", /x=6/],
    ["M1", "Solves −(2x − 5) = x + 1", /-\(2x-5\)=x\+1|5-2x=x\+1|-2x\+5=x\+1/],
    ["A1", "x = 4/3", /x=4\/3|1\.33/],
    ["B1", "4/3 < x < 6", /4\/3<x<6|1\.33<x<6/]],
   model:"(a) |2x − 5| is least when 2x − 5 = 0, so the lowest point is (2.5, 1).\n(b) |2x − 5| = x + 1.\nEither 2x − 5 = x + 1, so x = 6, or −(2x − 5) = x + 1, so 3x = 4 and x = 4/3.\n(c) The V is below the line between those two points: 4/3 < x < 6.",
   tip:"Sketch the V and the line on the same axes. It shows how many solutions to expect and which way round the inequality goes."},
  {m:6, q:"f(x) = (3x + 4)/(x − 2), x > 2.\n(a) Show that f(x) can be written as 3 + 10/(x − 2).\n(b) State the range of f.\n(c) Find f⁻¹(x) and state its domain.", ms:[
    ["M1", "Writes 3x + 4 as 3(x − 2) + 10", /3\(x-2\)\+10/],
    ["A1", "Divides by x − 2 to get 3 + 10/(x − 2)", /3\(x-2\)\+10|3x-6\+10|remainder/],
    ["B1", "f(x) > 3", /f\(x\)>3|y>3/],
    ["M1", "Swaps or rearranges to make x the subject: x − 2 = 10/(y − 3)", /10\/\(y-3\)|10\/\(x-3\)|x\(y-3\)|y\(x-3\)/],
    ["A1", "f⁻¹(x) = (2x + 4)/(x − 3), or 2 + 10/(x − 3)", /\(2x\+4\)\/\(x-3\)|2\+10\/\(x-3\)/],
    ["B1", "Domain x > 3", /x>3/]],
   model:"(a) 3x + 4 = 3(x − 2) + 10, so f(x) = 3 + 10/(x − 2).\n(b) x > 2, so 10/(x − 2) is positive and can be any positive number. The range is f(x) > 3.\n(c) y = 3 + 10/(x − 2), so x − 2 = 10/(y − 3) and x = 2 + 10/(y − 3).\nf⁻¹(x) = 2 + 10/(x − 3) = (2x + 4)/(x − 3). Its domain is the range of f: x > 3.",
   tip:"The domain of f⁻¹ is the range of f. You’ve already found it in part (b), so you only have to write it down."}],

 "ma-binomial-expansion-any-power":[
  {m:6, q:"(a) Find the binomial expansion of √(1 − 4x) up to and including the term in x².\n(b) State the values of x for which the expansion is valid.\n(c) Use x = 0.01 to find an estimate for √6, to 4 decimal places.", ms:[
    ["M1", "Uses the expansion with n = ½ and −4x", /\(1\/2\)\(-4x\)|1\/2\*\(-4x\)|\(-1\/2\)/],
    ["A1", "1 − 2x", /1-2x/],
    ["A1", "− 2x²", /1-2x-2x\^2/],
    ["B1", "|x| < ¼", /\|x\|<1\/4|\|x\|<0\.25|-1\/4<x<1\/4/],
    ["M1", "Links √0.96 to √6: √0.96 = 0.4√6", /0\.4sqrt\(?6|4sqrt\(?6\)?\/10|2sqrt\(?6\)?\/5/],
    ["A1", "√6 ≈ 2.4495", /2\.4495/]],
   model:"(a) (1 − 4x)^½ = 1 + (1/2)(−4x) + (1/2)(−1/2)/2 × (−4x)² = 1 − 2x − 2x².\n(b) |4x| < 1, so |x| < 1/4.\n(c) When x = 0.01, √(1 − 4x) = √0.96 = √(16 × 6)/10 = 0.4√6.\n1 − 0.02 − 0.0002 = 0.9798, so √6 ≈ 0.9798/0.4 = 2.4495.",
   tip:"Square the whole of −4x. Writing −4x² where it should be 16x² is the most common mistake."},
  {m:5, q:"Find the binomial expansion of 3/(2 + x)² up to and including the term in x², and state the values of x for which it is valid.", ms:[
    ["M1", "Takes out the 2: 3/4 × (1 + x/2)⁻²", /3\/4\*?\(1\+x\/2\)\^-2|\(3\/4\)\(1\+x\/2\)\^-2/],
    ["M1", "Expands (1 + x/2)⁻² with n = −2", /-2\)\(x\/2\)|\(-2\)\(-3\)/],
    ["A1", "3/4 − (3/4)x", /3\/4-\(?3\/4\)?x/],
    ["A1", "+ (9/16)x²", /9\/16\)?x\^2/],
    ["B1", "|x| < 2", /\|x\|<2|-2<x<2/]],
   model:"3(2 + x)⁻² = 3 × 2⁻² × (1 + x/2)⁻² = 3/4 × (1 + x/2)⁻².\n(1 + x/2)⁻² = 1 + (−2)(x/2) + (−2)(−3)/2 × (x/2)² = 1 − x + (3/4)x².\nSo 3/(2 + x)² = 3/4 − (3/4)x + (9/16)x² + …\nValid when |x/2| < 1, so |x| < 2.",
   tip:"The bracket has to start with 1 before you can expand it. When you take the 2 out, it comes out as 2⁻², not 2."}],

 "ma-radians":[
  {m:6, q:"OAB is a sector of a circle with centre O and radius 9 cm. Angle AOB = 0.8 radians. C is the point on OB with OC = 6 cm.\nThe region R is bounded by the arc AB and the lines BC and CA.\nFind, to 3 significant figures,\n(a) the area of R\n(b) the perimeter of R.", ms:[
    ["M1", "Area of the sector = ½ × 9² × 0.8 = 32.4", /32\.4/],
    ["M1", "Area of triangle OAC = ½ × 9 × 6 × sin 0.8 = 19.4", /19\.[34]/],
    ["A1", "13.0 cm²", /13\.0|13cm/],
    ["M1", "Uses the cosine rule for AC: AC² = 9² + 6² − 2 × 9 × 6 × cos 0.8", /2\*9\*6\*cos|108cos/],
    ["A1", "AC = 6.46 cm", /6\.46/],
    ["A1", "Perimeter = 7.2 + 3 + 6.46 = 16.7 cm", /16\.7/]],
   model:"(a) Sector = ½ × 9² × 0.8 = 32.4 cm².\nTriangle OAC = ½ × 9 × 6 × sin 0.8 = 19.37 cm².\nArea of R = 32.4 − 19.37 = 13.0 cm².\n(b) Arc AB = 9 × 0.8 = 7.2 cm and BC = 9 − 6 = 3 cm.\nAC² = 9² + 6² − 2 × 9 × 6 × cos 0.8 = 41.76, so AC = 6.46 cm.\nPerimeter = 7.2 + 3 + 6.46 = 16.7 cm.",
   tip:"Put your calculator in radians before you start. sin 0.8 should come out as 0.717."}],

 "ma-sec-cosec-and-cot":[
  {m:6, q:"(a) Show that 2tan²x + sec x = 1 can be written as 2sec²x + sec x − 3 = 0.\n(b) Hence solve 2tan²x + sec x = 1 for 0 ≤ x < 360°, giving your answers to 1 decimal place where necessary.", ms:[
    ["M1", "Uses tan²x = sec²x − 1", /sec\^2x-1/],
    ["A1", "2sec²x − 2 + sec x = 1, so 2sec²x + sec x − 3 = 0", /2sec\^2x-2|2\(sec\^2x-1\)\+secx/],
    ["M1", "Factorises: (2sec x + 3)(sec x − 1) = 0", /\(2secx\+3\)\(secx-1\)|\(secx-1\)\(2secx\+3\)/],
    ["A1", "cos x = 1 or cos x = −2/3", /cosx=-2\/3|cosx=-0?\.66/],
    ["A1", "x = 0°", /x=0/],
    ["A1", "x = 131.8° and 228.2°", /131\.8.*228\.2/]],
   model:"(a) tan²x = sec²x − 1, so 2(sec²x − 1) + sec x = 1.\n2sec²x + sec x − 3 = 0.\n(b) (2sec x + 3)(sec x − 1) = 0, so sec x = 1 or sec x = −3/2.\ncos x = 1 or cos x = −2/3.\nx = 0°, or x = 131.8° and 228.2°.",
   tip:"Turn sec into cos before you reach for the calculator: it has no sec⁻¹ button."},
  {m:3, q:"Prove that cosec x − sin x ≡ cos x cot x.", ms:[
    ["M1", "Writes cosec x as 1/sin x and uses a common denominator: (1 − sin²x)/sin x", /\(1-sin\^2x\)\/sinx/],
    ["M1", "Replaces 1 − sin²x with cos²x", /cos\^2x\/sinx/],
    ["A1", "Splits it: cos x × (cos x/sin x) = cos x cot x", /cosx\*\(?cosx\/sinx/]],
   model:"Left-hand side = 1/sin x − sin x = (1 − sin²x)/sin x\n= cos²x/sin x\n= cos x × (cos x/sin x) = cos x cot x = right-hand side.",
   tip:"Start from one side and work until you reach the other. Moving things across the ≡ sign loses marks in a proof."}],

 "ma-compound-and-double-angles":[
  {m:6, q:"Solve 3cos 2x + sin x = 2 for 0 ≤ x < 360°, giving your answers to 1 decimal place where necessary.", ms:[
    ["M1", "Uses cos 2x = 1 − 2sin²x", /1-2sin\^2/],
    ["A1", "6sin²x − sin x − 1 = 0", /6sin\^2x-sinx-1=0/],
    ["M1", "Factorises: (3sin x + 1)(2sin x − 1) = 0", /\(3sinx\+1\)\(2sinx-1\)|\(2sinx-1\)\(3sinx\+1\)/],
    ["A1", "sin x = ½ or sin x = −⅓", /sinx=1\/2.*sinx=-(1\/3|⅓)|sinx=-(1\/3|⅓).*sinx=1\/2/],
    ["A1", "x = 30° and 150°", /30.*150/],
    ["A1", "x = 199.5° and 340.5°", /199\.5.*340\.5/]],
   model:"cos 2x = 1 − 2sin²x, so 3(1 − 2sin²x) + sin x = 2.\n6sin²x − sin x − 1 = 0\n(3sin x + 1)(2sin x − 1) = 0, so sin x = 1/2 or sin x = −1/3.\nsin x = 1/2: x = 30° or 150°.\nsin x = −1/3: x = 180° + 19.5° = 199.5° or 360° − 19.5° = 340.5°.",
   tip:"There are three forms of cos 2x. Pick the one that matches the other trig function in the equation: here that’s sin."}],

 "ma-parametric-equations":[
  {m:5, q:"The curve C has parametric equations x = 4cos t, y = 2sin 2t, for 0 ≤ t ≤ π/2.\n(a) Find the coordinates of the two points where C meets the x-axis.\n(b) Find the exact area of the region enclosed by C and the x-axis.", ms:[
    ["B1", "(4, 0) when t = 0 and (0, 0) when t = π/2", /\(4,0\).*\(0,0\)|\(0,0\).*\(4,0\)/],
    ["M1", "Uses ∫ y (dx/dt) dt with dx/dt = −4sin t", /-4sint/],
    ["A1", "Gets ∫₀^(π/2) 16sin²t cos t dt", /16sin\^2tcost/],
    ["M1", "Integrates to (16/3)sin³t", /16\/3\)?sin\^3t/],
    ["A1", "16/3", /=16\/3/]],
   model:"(a) y = 0 when sin 2t = 0: t = 0 gives (4, 0) and t = π/2 gives (0, 0).\n(b) dx/dt = −4sin t. x goes from 0 to 4 as t goes from π/2 to 0, which takes care of the minus sign.\nArea = ∫₀^(π/2) 2sin 2t × 4sin t dt. sin 2t = 2sin t cos t, so this is ∫₀^(π/2) 16sin²t cos t dt.\n= [(16/3)sin³t]₀^(π/2) = 16/3.",
   tip:"Change the limits from x-values to t-values. If your area comes out negative, the limits are the wrong way round."}],

 "ma-further-differentiation":[
  {m:6, q:"The curve C has equation x² + xy + y² = 12.\n(a) Find dy/dx in terms of x and y.\n(b) Find an equation of the normal to C at the point (2, 2).", ms:[
    ["M1", "Uses the product rule on xy: x dy/dx + y", /xdy\/dx\+y|y\+xdy\/dx/],
    ["A1", "2x + y + x dy/dx + 2y dy/dx = 0", /2x\+y\+xdy\/dx\+2ydy\/dx=0|2x\+xdy\/dx\+y\+2ydy\/dx=0/],
    ["M1", "Collects the dy/dx terms: dy/dx (x + 2y) = −2x − y", /\(x\+2y\)/],
    ["A1", "dy/dx = −(2x + y)/(x + 2y)", /-\(2x\+y\)\/\(x\+2y\)|\(-2x-y\)\/\(x\+2y\)/],
    ["M1", "Gradient at (2, 2) is −1, so the normal has gradient 1", /-1/],
    ["A1", "y = x", /y=x|y-2=1?\(?x-2/]],
   model:"(a) Differentiate each term: 2x + (x dy/dx + y) + 2y dy/dx = 0.\n2x + y + x dy/dx + 2y dy/dx = 0, so dy/dx (x + 2y) = −(2x + y).\ndy/dx = −(2x + y)/(x + 2y).\n(b) At (2, 2): dy/dx = −6/6 = −1, so the normal has gradient 1.\ny − 2 = 1(x − 2), so y = x.",
   tip:"xy is a product, so it gives two terms. Forgetting the y on its own is the slip that costs the most here."},
  {m:4, q:"Air is pumped into a spherical balloon at 40 cm³ s⁻¹. The volume of a sphere is V = (4/3)πr³.\nFind the rate at which the radius is increasing when r = 5 cm, to 3 significant figures.", ms:[
    ["M1", "dV/dr = 4πr²", /4pir\^2/],
    ["M1", "Uses the chain rule: dr/dt = dV/dt ÷ dV/dr", /dr\/dt=/],
    ["A1", "dr/dt = 40/(4π × 25) = 40/(100π)", /40\/\(?100pi|40\/\(4pi\*25\)|2\/\(5pi\)/],
    ["A1", "0.127 cm s⁻¹", /0\.127/]],
   model:"dV/dr = 4πr², and dV/dt = 40.\ndr/dt = dV/dt ÷ dV/dr = 40/(4πr²).\nWhen r = 5: dr/dt = 40/(100π) = 0.127 cm s⁻¹.",
   tip:"Write down the rate you want, dr/dt, then use the chain rule to link it to the one you’re given."}],

 "ma-further-integration":[
  {m:5, q:"Use integration by parts to show that ∫₁ᵉ x² ln x dx = (2e³ + 1)/9.", ms:[
    ["M1", "Uses parts with u = ln x and dv/dx = x²", /u=lnx|\(x\^3\/3\)lnx|x\^3\/3\*?lnx/],
    ["A1", "(x³/3) ln x − ∫ (x²/3) dx", /lnx-∫\(?x\^2\/3|lnx-int\w*\(?x\^2\/3/],
    ["A1", "(x³/3) ln x − x³/9", /lnx-x\^3\/9/],
    ["M1", "Puts in both limits: (e³/3 − e³/9) − (0 − 1/9)", /e\^3\/3-e\^3\/9/],
    ["A1", "(2e³ + 1)/9", /2e\^3\/9\+1\/9|e\^3\/3-e\^3\/9|\(?2\/9\)?e\^3\+1\/9/]],
   model:"Let u = ln x and dv/dx = x². Then du/dx = 1/x and v = x³/3.\n∫ x² ln x dx = (x³/3) ln x − ∫ (x³/3)(1/x) dx = (x³/3) ln x − ∫ (x²/3) dx\n= (x³/3) ln x − x³/9 + c.\n∫₁ᵉ x² ln x dx = [(x³/3) ln x − x³/9]₁ᵉ = (e³/3 − e³/9) − (0 − 1/9) = 2e³/9 + 1/9 = (2e³ + 1)/9.",
   tip:"With ln x in a product, make u = ln x. You can’t easily integrate it, but it differentiates to 1/x and cancels a power."}],

 "ma-differential-equations":[
  {m:5, q:"Solve the differential equation dy/dx = xy², given that y = ½ when x = 0. Give your answer in the form y = f(x).", ms:[
    ["M1", "Separates the variables: ∫ y⁻² dy = ∫ x dx", /y\^-2dy|1\/y\^2dy|\(1\/y\^2\)dy/],
    ["A1", "−1/y = x²/2 + c", /-1\/y=x\^2\/2|-1\/y=1\/2x\^2|-y\^-1=/],
    ["M1", "Uses y = ½ when x = 0 to find c", /c=-2|-2=/],
    ["A1", "c = −2", /c=-2/],
    ["A1", "y = 2/(4 − x²)", /y=2\/\(4-x\^2\)|y=1\/\(2-x\^2\/2\)|y=1\/\(2-1\/2x\^2\)/]],
   model:"∫ y⁻² dy = ∫ x dx\n−1/y = x²/2 + c.\ny = ½ when x = 0: −2 = 0 + c, so c = −2.\n−1/y = x²/2 − 2 = (x² − 4)/2, so y = 2/(4 − x²).",
   tip:"Find c as soon as you’ve integrated, before you rearrange. It’s much harder to do afterwards."},
  {m:7, q:"The number of fish in a lake, N, after t months is modelled by dN/dt = kN, where k is a positive constant. There are 800 fish at first and 1000 after 6 months.\n(a) Solve the differential equation to show that N = 800eᵏᵗ.\n(b) Find k to 3 significant figures.\n(c) Find when there will be 2000 fish, to 3 significant figures.\n(d) Give one reason why the model may not be right in the long run.", ms:[
    ["M1", "Separates the variables: ∫ 1/N dN = ∫ k dt", /1\/ndn|\(1\/n\)dn/],
    ["A1", "ln N = kt + c", /lnn=kt\+c|ln\|n\|=kt\+c/],
    ["A1", "Uses N = 800 at t = 0 to get N = 800e^(kt)", /c=ln800|n=800e\^\(?kt|a=800/],
    ["M1", "Uses 1000 = 800e^(6k)", /800e\^\(?6k|e\^\(?6k\)?=1\.25/],
    ["A1", "k = 0.0372", /0\.0372/],
    ["A1", "t = 24.6 months", /24\.6/],
    ["B1", "The numbers can’t grow without limit: food, space or disease would hold them back", /food|space|limit|disease|predator|forever/]],
   model:"(a) ∫ (1/N) dN = ∫ k dt, so ln N = kt + c.\nN = 800 when t = 0, so c = ln 800. ln N − ln 800 = kt, so N = 800e^(kt).\n(b) 1000 = 800e^(6k), so 6k = ln 1.25 and k = 0.03719, which is 0.0372 to 3 significant figures.\n(c) 2000 = 800e^(kt), so kt = ln 2.5 and t = 0.9163/0.03719 = 24.6 months.\n(d) The model says the number grows for ever, but food and space in the lake are limited.",
   tip:"Keep k in your calculator as ln 1.25 ÷ 6. Using the rounded 0.0372 can change the third figure in part (c)."}],

 "ma-vectors-in-3d":[
  {m:5, q:"The points A, B and C have coordinates (2, 1, −1), (4, 5, 3) and (8, 3, −1).\n(a) Show that triangle ABC is isosceles.\n(b) Find the size of angle ABC, to 1 decimal place.", ms:[
    ["M1", "Finds AB = (2, 4, 4) or BC = (4, −2, −4)", /\(2,4,4\)|2i\+4j\+4k|\(4,-2,-4\)|4i-2j-4k/],
    ["A1", "AB = 6 and BC = 6, so the triangle is isosceles", /=6.*=6/],
    ["B1", "AC = √40", /sqrt\(?40|6\.32/],
    ["M1", "Uses the cosine rule: cos B = (36 + 36 − 40)/(2 × 6 × 6)", /36\+36-40/],
    ["A1", "63.6°", /63\.6/]],
   model:"(a) AB = (2, 4, 4), so |AB| = √(4 + 16 + 16) = 6.\nBC = (4, −2, −4), so |BC| = √(16 + 4 + 16) = 6.\nAB = BC, so the triangle is isosceles.\n(b) AC = (6, 2, 0), so |AC| = √40.\ncos B = (36 + 36 − 40)/(2 × 6 × 6) = 32/72, so B = 63.6°.",
   tip:"In a 3D question, finding all three side lengths turns it into an ordinary triangle. Then the cosine rule does the rest."}],

 "ma-conditional-probability":[
  {m:4, q:"30% of the emails sent to a school are spam. A filter flags 96% of spam emails, and flags 4% of the others by mistake.\n(a) Find the probability that an email is flagged.\n(b) An email has been flagged. Find the probability that it isn’t spam, to 3 significant figures.", ms:[
    ["M1", "Adds two branches: 0.3 × 0.96 + 0.7 × 0.04", /0?\.3\*0?\.96.*0?\.7\*0?\.04|0?\.288\+0?\.028/],
    ["A1", "0.316", /0?\.316/],
    ["M1", "Divides P(not spam and flagged) by P(flagged): 0.028/0.316", /0?\.028\/0?\.316/],
    ["A1", "0.0886", /0?\.0886/]],
   model:"(a) P(flagged) = 0.3 × 0.96 + 0.7 × 0.04 = 0.288 + 0.028 = 0.316.\n(b) P(not spam | flagged) = P(not spam and flagged)/P(flagged) = 0.028/0.316 = 0.0886.",
   tip:"“Has been flagged” is the given, so its probability goes on the bottom. A quick tree diagram stops you mixing up the branches."}],

 "ma-normal-distribution":[
  {m:6, q:"The lifetimes of a type of battery are normally distributed with mean 20 hours and standard deviation 3 hours.\n(a) Find the probability that a battery lasts more than 24 hours.\n(b) Four batteries are chosen at random. Find the probability that at least one of them lasts more than 24 hours.\n(c) A battery has already lasted 20 hours. Find the probability that it lasts more than 24 hours.\nGive your answers to 3 significant figures.", ms:[
    ["M1", "Uses N(20, 3²), or z = (24 − 20)/3", /1\.33|n\(20,|4\/3/],
    ["A1", "0.0912", /0?\.0912/],
    ["M1", "1 − 0.9088⁴", /0?\.908\d?\^4|0?\.909\^4/],
    ["A1", "0.318", /0?\.318/],
    ["M1", "Divides by P(X > 20) = 0.5", /0?\.0912\/0?\.5/],
    ["A1", "0.182", /0?\.182/]],
   model:"(a) X ~ N(20, 3²). z = (24 − 20)/3 = 1.333, so P(X > 24) = 0.0912.\n(b) P(none of them) = 0.9088⁴ = 0.682, so P(at least one) = 1 − 0.9088⁴ = 0.318.\n(c) P(X > 24 | X > 20) = P(X > 24)/P(X > 20) = 0.0912/0.5 = 0.182.",
   tip:"“At least one” nearly always means 1 − P(none). And “has already lasted” is a sign of conditional probability."}],

 "ma-further-hypothesis-testing":[
  {m:4, q:"For 10 runners, the product moment correlation coefficient between weekly training time and 5 km race time is r = −0.684.\nThe critical value for a one-tailed test at the 5% level with n = 10 is 0.5494.\nTest, at the 5% level of significance, whether there is evidence of a negative correlation.", ms:[
    ["B1", "H₀: ρ = 0, H₁: ρ < 0", /(ρ|rho|p)=0.*(ρ|rho|p)<0/],
    ["M1", "Compares −0.684 with −0.5494", /-0?\.684<|0?\.684>|<-0?\.5494|critical region|(more|greater|bigger|larger|further) than -?0?\.5494/],
    ["A1", "−0.684 < −0.5494, so reject H₀", /reject/],
    ["A1", "There is evidence that runners who train for longer have lower 5 km times", /(reject|significant|so|therefore|hence|conclude)[^]{0,80}evidence/]],
   model:"H₀: ρ = 0, H₁: ρ < 0.\n−0.684 < −0.5494, so r is in the critical region and we reject H₀.\nThere is evidence, at the 5% level, of a negative correlation: runners who train for longer tend to have lower 5 km times.",
   tip:"Write the hypotheses with ρ, not r, and finish in context. r is for the sample; ρ is for the whole population."}],

 "ma-friction-and-slopes":[
  {m:7, q:"A block P of mass 4 kg is on a rough plane inclined at 30° to the horizontal. It is joined by a light inextensible string, over a smooth pulley at the top of the plane, to a ball Q of mass 5 kg that hangs freely. The coefficient of friction between P and the plane is 0.25. The system is released from rest and Q moves down.\nTake g = 9.8 m s⁻². Find\n(a) the acceleration of the system\n(b) the tension in the string.", ms:[
    ["B1", "R = 4g cos 30° = 33.95 N", /4gcos\(?30|33\.9|34\.0/],
    ["M1", "Friction = 0.25R = 8.49 N, acting down the plane", /8\.49|0\.25r|0\.25\*33/],
    ["M1", "F = ma for Q: 5g − T = 5a", /5g-t=5a|49-t=5a/],
    ["M1", "F = ma for P: T − 4g sin 30° − F = 4a", /t-4gsin30.*=4a|t-19\.6-.*=4a/],
    ["A1", "Adds them: 49 − 19.6 − 8.49 = 9a", /=9a/],
    ["A1", "a = 2.32 m s⁻²", /2\.32/],
    ["A1", "T = 37.4 N", /37\.4/]],
   model:"P: R = 4g cos 30° = 33.95 N, so friction = 0.25R = 8.49 N. P moves up the plane, so friction acts down it.\nQ: 5g − T = 5a.\nP: T − 4g sin 30° − 8.49 = 4a.\n(a) Add them: 49 − 19.6 − 8.49 = 9a, so a = 2.323, which is 2.32 m s⁻² to 3 significant figures.\n(b) T = 49 − 5 × 2.323 = 37.4 N.",
   tip:"Decide which way P moves before you draw friction: it always acts against the motion."}],

 "ma-projectiles":[
  {m:6, q:"A golf ball is hit from a point O on level ground with speed 35 m s⁻¹ at an angle α above the horizontal, where sin α = 3/5. Take g = 9.8 m s⁻².\nFind\n(a) the time the ball is in the air\n(b) how far from O it lands\n(c) its greatest height above the ground.", ms:[
    ["B1", "Components: 35 × 4/5 = 28 across and 35 × 3/5 = 21 up", /28.*21|21.*28/],
    ["M1", "Puts the height equal to 0: 21t − 4.9t² = 0", /21t-4\.9t\^2=0|42\/9\.8/],
    ["A1", "4.29 s", /4\.29/],
    ["A1", "120 m", /120/],
    ["M1", "Uses v² = u² + 2as upwards with v = 0: 0 = 21² − 19.6h", /21\^2-19\.6|441\/19\.6|21\^2-2\*9\.8/],
    ["A1", "22.5 m", /22\.5/]],
   model:"sin α = 3/5, so cos α = 4/5. Across: 28 m s⁻¹. Up: 21 m s⁻¹.\n(a) 21t − 4.9t² = 0, so t = 42/9.8 = 4.2857, which is 4.29 s to 3 significant figures.\n(b) 28 × 4.2857 = 120 m.\n(c) At the top the upward velocity is 0: 0 = 21² − 19.6h, so h = 441/19.6 = 22.5 m.",
   tip:"sin α = 3/5 is a 3-4-5 triangle, so you can write down cos α = 4/5. Working out the angle only adds rounding errors."},
  {m:7, q:"A ball is thrown from a window 10 m above level ground, with speed 15 m s⁻¹ at 30° above the horizontal. Take g = 9.8 m s⁻².\n(a) Find how long the ball takes to reach the ground.\n(b) Find how far it lands from the foot of the building.\n(c) State one assumption you have made about the ball.", ms:[
    ["M1", "Uses s = ut + ½at² vertically with s = −10 (or 10, taking down as positive)", /-10=|10=-7\.5t/],
    ["A1", "4.9t² − 7.5t − 10 = 0", /4\.9t\^2-7\.5t-10=0|-10=7\.5t-4\.9t\^2/],
    ["M1", "Solves the quadratic and keeps the positive answer", /sqrt|formula|positive/],
    ["A1", "2.39 s", /2\.39/],
    ["M1", "Uses 15cos 30° × t", /15cos\(?30|12\.99/],
    ["A1", "31.0 m", /31\.0|31m/],
    ["B1", "No air resistance, or the ball is a particle with no spin", /airresistance|particle|spin/]],
   model:"(a) Taking up as positive, u = 15 sin 30° = 7.5: −10 = 7.5t − 4.9t².\n4.9t² − 7.5t − 10 = 0, so t = (7.5 + √(7.5² + 196))/9.8 = 2.386, which is 2.39 s to 3 significant figures (the other answer is negative).\n(b) 15cos 30° × 2.386 = 31.0 m.\n(c) There is no air resistance.",
   tip:"Choose which way is positive and stick to it. The ground is below the window, so s = −10 if up is positive."}],

 "ma-equilibrium-and-ladders":[
  {m:6, q:"A uniform ladder AB of mass 20 kg and length 6 m rests with its foot A on rough horizontal ground and its top B against a smooth vertical wall. The ladder makes an angle of 70° with the ground and is about to slip. Take g = 9.8 m s⁻².\nFind\n(a) the force the wall exerts on the ladder\n(b) the coefficient of friction between the ladder and the ground.", ms:[
    ["M1", "Takes moments about A, with the weight at the middle", /3cos\(?70|3\*cos\(?70/],
    ["A1", "S × 6 sin 70° = 20g × 3 cos 70°", /6sin\(?70\)?(deg)?=20g\*3cos\(?70|s\*6\*?sin\(?70\)?(deg)?=196\*3\*?cos/],
    ["A1", "S = 35.7 N", /35\.7/],
    ["B1", "Vertically: R = 20g = 196 N", /196/],
    ["M1", "Horizontally: friction = S, and friction = μR", /f=s|f=ur|frictionisequal|friction=s/],
    ["A1", "μ = 0.182", /0?\.182/]],
   model:"Let S be the force from the wall, R the reaction from the ground and F the friction.\n(a) Moments about A: S × 6 sin 70° = 20g × 3 cos 70°, so S = 98/tan 70° = 35.67 N, or 35.7 N to 3 significant figures.\n(b) Vertically: R = 20g = 196 N. Horizontally: F = S = 35.67 N.\nIt’s about to slip, so F = μR and μ = 35.67/196 = 0.182.",
   tip:"Take moments about the foot of the ladder. Two of the unknown forces act there, so they drop out."},
  {m:5, q:"A sign of weight 40 N hangs in equilibrium from two light strings, AP and BP, tied to it at P. AP makes an angle of 30° with the horizontal and BP makes an angle of 45° with the horizontal, on the other side.\nFind the tension in each string, to 3 significant figures.", ms:[
    ["M1", "Resolves horizontally: S cos 30° = T cos 45°", /cos\(?30.*=.*cos\(?45|cos\(?45.*=.*cos\(?30/],
    ["M1", "Resolves vertically: S sin 30° + T sin 45° = 40", /sin\(?30.*sin\(?45.*=40/],
    ["M1", "Solves the two equations", /0?\.866.*0?\.5|1\.366|s\(/],
    ["A1", "29.3 N in AP", /29\.3/],
    ["A1", "35.9 N in BP", /35\.9/]],
   model:"Let the tensions be S in AP and T in BP.\nHorizontally: S cos 30° = T cos 45°.\nVertically: S sin 30° + T sin 45° = 40.\nsin 45° = cos 45°, so T sin 45° = S cos 30°. Then S(0.5 + 0.8660) = 40, so S = 29.28 N, or 29.3 N to 3 significant figures.\nT = 29.28 × cos 30° ÷ cos 45° = 35.9 N.",
   tip:"The strings are at different angles, so the tensions are different. Give each its own letter."}],

 "ma-motion-with-vectors":[
  {m:6, q:"At time t seconds a particle has velocity v = (3t² − 4t)i + (6t − 2)j m s⁻¹. When t = 0 its position vector is (2i + j) m.\n(a) Find the magnitude of its acceleration when t = 2.\n(b) Find its position vector when t = 2.", ms:[
    ["M1", "Differentiates v: a = (6t − 4)i + 6j", /\(6t-4\)i\+6j/],
    ["A1", "When t = 2, a = 8i + 6j", /8i\+6j/],
    ["A1", "10 m s⁻²", /10m|=10/],
    ["M1", "Integrates v: (t³ − 2t²)i + (3t² − 2t)j", /\(t\^3-2t\^2\)i|t\^3-2t\^2/],
    ["A1", "Adds the starting position 2i + j", /\+2i\+j|\+\(2i\+j\)|\+2\)i/],
    ["A1", "r = 2i + 9j", /2i\+9j/]],
   model:"(a) a = dv/dt = (6t − 4)i + 6j. When t = 2, a = 8i + 6j, so |a| = √(8² + 6²) = 10 m s⁻².\n(b) r = ∫ v dt = (t³ − 2t²)i + (3t² − 2t)j + c. When t = 0, r = 2i + j, so c = 2i + j.\nr = (t³ − 2t²)i + (3t² − 2t)j + (2i + j).\nWhen t = 2: r = (0i + 8j) + (2i + j) = 2i + 9j.",
   tip:"When you integrate a vector, the constant is a vector too. Use the starting position to find it."},
  {m:5, q:"i and j are unit vectors due east and due north. At noon ship P is at (−4i + 7j) km and ship Q is at (8i − 2j) km. P sails with constant velocity (6i − 2j) km h⁻¹ and Q with constant velocity (2i + j) km h⁻¹.\n(a) Write down the position vectors of P and Q t hours after noon.\n(b) Show that the ships will collide unless one of them changes course, and find where.", ms:[
    ["M1", "Uses r = r₀ + vt for one of the ships", /\(-4\+6t\)|\(6t-4\)|\(-4i\+7j\)\+t|t\(6i-2j\)/],
    ["A1", "P: (−4 + 6t)i + (7 − 2t)j and Q: (8 + 2t)i + (−2 + t)j", /\(8\+2t\)i|\(2t\+8\)i|t\(2i\+j\)/],
    ["M1", "Makes the i parts equal: −4 + 6t = 8 + 2t, so t = 3", /t=3/],
    ["A1", "Shows that the j parts are equal at the same time: 7 − 2t = −2 + t gives t = 3 too", /7-2t=-2\+t|7-2t=t-2|7-6=1|bothgivet=3|also/],
    ["A1", "They collide at (14i + j) km", /14i\+j|\(14,1\)/]],
   model:"(a) P: (−4 + 6t)i + (7 − 2t)j. Q: (8 + 2t)i + (−2 + t)j.\n(b) The i parts are equal when −4 + 6t = 8 + 2t, so 4t = 12 and t = 3.\nThe j parts are equal when 7 − 2t = −2 + t, so 3t = 9 and t = 3 as well.\nBoth parts match at 3 pm, so they collide at (14i + j) km.",
   tip:"Both the i parts and the j parts have to match at the same time. Checking only one of them isn’t enough to show a collision."}]
};
