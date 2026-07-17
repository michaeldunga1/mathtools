#!/usr/bin/env python3
"""Build MathTools formula/concept reference catalog (JSON + JS)."""
from __future__ import annotations
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_JSON = ROOT / "public" / "data" / "reference.json"
OUT_JS = ROOT / "public" / "data" / "reference.js"
OUT_GEN_JS = ROOT / "scripts" / "generate-reference.js"

FIELDS = [
  ("algebra", "Algebra", "Equations, polynomials, sequences, and algebraic identities", "#3b82f6"),
  ("geometry", "Geometry", "Lengths, areas, volumes, and Euclidean relations", "#06b6d4"),
  ("trigonometry", "Trigonometry", "Trig functions, identities, and triangle laws", "#8b5cf6"),
  ("precalculus", "Precalculus", "Functions, exponentials, logs, and analytic prep", "#a78bfa"),
  ("calculus", "Calculus", "Limits, derivatives, integrals, and series", "#ec4899"),
  ("diff-eq", "Differential Equations", "ODEs, PDE ideas, and solution methods", "#f472b6"),
  ("linear-algebra", "Linear Algebra", "Vectors, matrices, determinants, and eigenvalues", "#14b8a6"),
  ("discrete", "Discrete Mathematics", "Logic, sets, graphs, and combinatorics", "#10b981"),
  ("number-theory", "Number Theory", "Primes, modular arithmetic, and divisibility", "#84cc16"),
  ("probability", "Probability", "Random variables, distributions, and conditioning", "#eab308"),
  ("statistics", "Statistics", "Descriptive stats, inference, and regression", "#f59e0b"),
  ("complex", "Complex Numbers", "Complex algebra, polar form, and analytic basics", "#f97316"),
  ("vector-calc", "Vector Calculus", "Grad, div, curl, and integral theorems", "#ef4444"),
  ("mechanics", "Classical Mechanics", "Kinematics, dynamics, energy, and momentum", "#f43f5e"),
  ("thermo", "Thermodynamics", "Heat, work, entropy, and thermodynamic laws", "#fb7185"),
  ("em", "Electromagnetism", "Fields, circuits, and Maxwell relations", "#e11d48"),
  ("waves-optics", "Waves & Optics", "Wave motion, interference, and geometric optics", "#c026d3"),
  ("modern-physics", "Modern Physics", "Quantum, nuclear, and relativistic ideas", "#9333ea"),
  ("chemistry", "Chemistry", "Stoichiometry, gases, equilibrium, and kinetics", "#7c3aed"),
  ("biology", "Biology & Life Sciences", "Growth, genetics, and quantitative biology", "#6366f1"),
  ("astronomy", "Astronomy", "Orbits, magnitudes, and celestial mechanics", "#4f46e5"),
  ("earth", "Earth & Environmental Science", "Atmosphere, geology, and climate quantities", "#0ea5e9"),
  ("ee", "Electrical Engineering", "Circuits, signals, and power systems basics", "#0284c7"),
  ("me", "Mechanical Engineering", "Stress, strain, machines, and heat transfer", "#0369a1"),
  ("civil", "Civil & Structural Engineering", "Beams, materials, and structural formulas", "#0e7490"),
  ("fluids", "Fluid Mechanics", "Hydrostatics, Bernoulli, and flow relations", "#155e75"),
  ("finance", "Finance & Economics", "Interest, valuation, and macroeconomic identities", "#047857"),
  ("cs", "Computer Science", "Complexity, algorithms, and discrete CS math", "#059669"),
  ("info-theory", "Information Theory", "Entropy, coding, and channel capacity", "#65a30d"),
  ("constants", "Constants & Units", "Physical constants, SI units, and prefixes", "#64748b"),
]

entries: list[dict] = []
seen_ids: set[str] = set()

def E(id, field, subfield, typ, name, formula="", description="", variables=None, notes="", tags=None, related=None):
    if id in seen_ids:
        raise SystemExit(f"duplicate id: {id}")
    seen_ids.add(id)
    if typ in ("formula", "identity", "law", "theorem") and not formula:
        # theorems may be statement-as-formula
        pass
    entries.append({
        "id": id,
        "field": field,
        "subfield": subfield,
        "type": typ,
        "name": name,
        "formula": formula or "",
        "description": description or "",
        "variables": variables or [],
        "notes": notes or "",
        "tags": tags or [],
        "related": related or [],
    })

def V(*pairs):
    return [{"symbol": s, "meaning": m} for s, m in pairs]

# ───────────────────────────── Algebra ─────────────────────────────
F = "Algebra"
E("quadratic-formula",F,"Equations","formula","Quadratic formula","x = (−b ± √(b² − 4ac)) / (2a)","Solves ax² + bx + c = 0.",V(("a","quadratic coefficient"),("b","linear coefficient"),("c","constant term")),"a ≠ 0. Discriminant Δ = b² − 4ac.",["quadratic","roots"],["discriminant"])
E("discriminant",F,"Equations","formula","Discriminant of a quadratic","Δ = b² − 4ac","Classifies quadratic roots.",V(("Δ","discriminant")),"",["quadratic"],["quadratic-formula"])
E("linear-one-var",F,"Equations","formula","Linear equation","x = (c − b)/a for ax + b = c","Solves a first-degree equation.",V(("a","coefficient of x")),"a ≠ 0.",["linear"])
E("slope-two-points",F,"Lines","formula","Slope between two points","m = (y₂ − y₁)/(x₂ − x₁)","Rate of change between two points.",V(("m","slope")),"Undefined if x₂ = x₁.",["slope"],["point-slope","slope-intercept"])
E("point-slope",F,"Lines","formula","Point-slope form","y − y₁ = m(x − x₁)","Line through a point with slope m.",V(("m","slope")),"",["line"],["slope-intercept"])
E("slope-intercept",F,"Lines","formula","Slope-intercept form","y = mx + b","Line with slope m and intercept b.",V(("b","y-intercept")),"",["line"])
E("standard-line",F,"Lines","formula","Standard form of a line","Ax + By = C","Linear relation in standard form.",[],"",["line"])
E("distance-2d",F,"Coordinate","formula","2D distance","d = √[(x₂−x₁)² + (y₂−y₁)²]","Euclidean distance in the plane.",V(("d","distance")),"",["distance"],["midpoint-2d"])
E("midpoint-2d",F,"Coordinate","formula","2D midpoint","M = ((x₁+x₂)/2, (y₁+y₂)/2)","Midpoint of a segment.",[],"",["midpoint"])
E("distance-3d",F,"Coordinate","formula","3D distance","d = √[(x₂−x₁)²+(y₂−y₁)²+(z₂−z₁)²]","Euclidean distance in space.",[],"",["distance"])
E("section-formula",F,"Coordinate","formula","Section formula (internal)","P = ((n x₁ + m x₂)/(m+n), (n y₁ + m y₂)/(m+n))","Point dividing AB in ratio m:n.",V(("m:n","division ratio")),"",["coordinate"])
E("exp-product",F,"Exponents","identity","Product rule for exponents","aᵐ aⁿ = aᵐ⁺ⁿ","Add exponents when multiplying same bases.",[],"a ≠ 0 for negative exponents.",["exponents"])
E("exp-quotient",F,"Exponents","identity","Quotient rule for exponents","aᵐ/aⁿ = aᵐ⁻ⁿ","Subtract exponents when dividing.",[],"",["exponents"])
E("exp-power",F,"Exponents","identity","Power of a power","(aᵐ)ⁿ = aᵐⁿ","Multiply exponents.",[],"",["exponents"])
E("exp-zero",F,"Exponents","identity","Zero exponent","a⁰ = 1 (a ≠ 0)","Any nonzero number to power 0 is 1.",[],"",["exponents"])
E("exp-negative",F,"Exponents","identity","Negative exponent","a⁻ⁿ = 1/aⁿ","Negative powers are reciprocals.",[],"a ≠ 0.",["exponents"])
E("exp-fractional",F,"Exponents","identity","Rational exponent","aᵐ/ⁿ = ⁿ√(aᵐ) = (ⁿ√a)ᵐ","Connects roots and exponents.",[],"Principal root conventions apply.",["exponents","radicals"])
E("log-def",F,"Logarithms","definition","Logarithm definition","log_b(a)=c ⟺ bᶜ=a","Log is the inverse of exponentiation.",V(("b","base")),"b>0, b≠1, a>0.",["logarithm"])
E("log-product",F,"Logarithms","identity","Log product rule","log_b(xy)=log_b x + log_b y","Multiplication becomes addition.",[],"x,y>0.",["logarithm"])
E("log-quotient",F,"Logarithms","identity","Log quotient rule","log_b(x/y)=log_b x − log_b y","Division becomes subtraction.",[],"",["logarithm"])
E("log-power",F,"Logarithms","identity","Log power rule","log_b(xⁿ)=n log_b x","Exponents come out in front.",[],"",["logarithm"])
E("change-of-base",F,"Logarithms","formula","Change of base","log_b a = log_k a / log_k b","Convert to any base k.",[],"Often k=10 or e.",["logarithm"])
E("ln-def",F,"Logarithms","definition","Natural log","ln x = log_e x","Logarithm base e.",[],"",["logarithm","e"])
E("log-change-e",F,"Logarithms","identity","log_b a in terms of ln","log_b a = ln a / ln b","Common computational form.",[],"",["logarithm"])
E("arith-nth",F,"Sequences","formula","Arithmetic nth term","aₙ = a₁ + (n−1)d","nth term of an arithmetic sequence.",V(("d","common difference")),"",["sequence"],["arith-sum"])
E("arith-sum",F,"Sequences","formula","Arithmetic series sum","Sₙ = n/2 (a₁+aₙ) = n/2 [2a₁+(n−1)d]","Sum of first n arithmetic terms.",[],"",["series"])
E("geo-nth",F,"Sequences","formula","Geometric nth term","aₙ = a₁ rⁿ⁻¹","nth term of a geometric sequence.",V(("r","common ratio")),"",["sequence"],["geo-sum"])
E("geo-sum",F,"Sequences","formula","Finite geometric sum","Sₙ = a₁(1−rⁿ)/(1−r) (r≠1)","Sum of first n geometric terms.",[],"If r=1, Sₙ=n a₁.",["series"])
E("geo-inf",F,"Sequences","formula","Infinite geometric sum","S = a₁/(1−r) for |r|<1","Convergent infinite geometric series.",[],"|r|<1 required.",["series"])
E("binomial-theorem",F,"Polynomials","theorem","Binomial theorem","(x+y)ⁿ = Σ C(n,k) xⁿ⁻ᵏ yᵏ","Expands binomial powers.",V(("C(n,k)","binomial coefficient")),"",["binomial"],["binomial-coefficient"])
E("diff-squares",F,"Factoring","identity","Difference of squares","a²−b²=(a−b)(a+b)","Factoring identity.",[],"",["factoring"])
E("perf-square",F,"Factoring","identity","Perfect square","(a±b)² = a²±2ab+b²","Square of a binomial.",[],"",["factoring"])
E("sum-cubes",F,"Factoring","identity","Sum of cubes","a³+b³=(a+b)(a²−ab+b²)","Factors sum of cubes.",[],"",["factoring"])
E("diff-cubes",F,"Factoring","identity","Difference of cubes","a³−b³=(a−b)(a²+ab+b²)","Factors difference of cubes.",[],"",["factoring"])
E("abs-def",F,"Absolute value","definition","Absolute value","|x|=x (x≥0); −x (x<0)","Distance from zero.",[],"",["absolute-value"])
E("abs-ineq",F,"Absolute value","identity","Absolute value inequality","|x|<a ⟺ −a<x<a (a>0)","Converts absolute inequalities to compounds.",[],"",["inequality"])
E("vertex-form",F,"Quadratics","formula","Vertex form","y=a(x−h)²+k","Parabola with vertex (h,k).",V(("(h,k)","vertex")),"",["parabola"])
E("vertex-h",F,"Quadratics","formula","Axis of symmetry","h=−b/(2a)","x-coordinate of parabola vertex.",[],"",["parabola"])
E("remainder-thm",F,"Polynomials","theorem","Remainder theorem","Remainder of p(x)÷(x−c) is p(c).","Evaluate via division remainder.",[],"",["polynomial"])
E("factor-thm",F,"Polynomials","theorem","Factor theorem","(x−c)|p(x) ⟺ p(c)=0","Roots correspond to linear factors.",[],"",["polynomial"])
E("rational-root",F,"Polynomials","theorem","Rational root theorem","Any rational root p/q has p|a₀ and q|aₙ.","Candidate rational roots.",[],"Integer coefficients assumed.",["polynomial"])
E("direct-var",F,"Variation","formula","Direct variation","y=kx","y varies directly with x.",V(("k","constant")),"",["variation"])
E("inverse-var",F,"Variation","formula","Inverse variation","y=k/x","y varies inversely with x.",[],"x≠0.",["variation"])
E("joint-var",F,"Variation","formula","Joint variation","y=kxz","y varies jointly with x and z.",[],"",["variation"])
E("completing-square",F,"Equations","procedure","Completing the square","ax²+bx+c = a(x+b/(2a))² − (b²−4ac)/(4a)","Rewrite quadratic as completed square.",[],"",["quadratic"])
E("system-2x2-cramer",F,"Systems","formula","2×2 Cramer's rule","x=Dₓ/D, y=Dᵧ/D","Solve linear systems via determinants.",V(("D","det of coefficient matrix")),"D≠0 for unique solution.",["systems","determinant"])
E("proportion",F,"Ratios","formula","Proportion","a/b = c/d ⟺ ad=bc","Cross-multiplication of proportions.",[],"b,d≠0.",["ratio"])

# ───────────────────────────── Geometry ─────────────────────────────
F="Geometry"
shapes_2d = [
 ("circle","Circle","r","radius","A=πr²","P=2πr","C=2πr"),
 ("square","Square","s","side","A=s²","P=4s",""),
 ("rectangle","Rectangle","l,w","length, width","A=lw","P=2(l+w)",""),
 ("parallelogram","Parallelogram","b,h","base, height","A=bh","P=2(a+b)",""),
 ("triangle","Triangle","b,h","base, height","A=½bh","",""),
 ("trapezoid","Trapezoid","a,b,h","bases, height","A=½(a+b)h","",""),
 ("rhombus","Rhombus","d₁,d₂","diagonals","A=½ d₁ d₂","P=4s",""),
 ("ellipse","Ellipse","a,b","semi-major, semi-minor","A=πab","P≈π[3(a+b)−√((3a+b)(a+3b))]",""),
 ("regular-polygon","Regular polygon","n,s","sides, side length","A=(1/4)n s² / tan(π/n)","P=ns",""),
]
for sid,name,syms,mean,area,perim,extra in shapes_2d:
    E(f"area-{sid}",F,"Area","formula",f"Area of {name.lower()}",area,f"Area formula for a {name.lower()}.",V((syms,mean)),"",["area",sid])
    if perim:
        E(f"perim-{sid}",F,"Perimeter","formula",f"Perimeter of {name.lower()}",perim,f"Perimeter (or circumference) of a {name.lower()}.",V((syms,mean)),"",["perimeter",sid])

E("heron",F,"Triangles","formula","Heron's formula","A=√[s(s−a)(s−b)(s−c)], s=(a+b+c)/2","Area from three side lengths.",V(("s","semi-perimeter")),"",["triangle","area"])
E("pythagorean",F,"Triangles","theorem","Pythagorean theorem","a² + b² = c²","Right triangle: legs a,b and hypotenuse c.",V(("c","hypotenuse")),"",["triangle","right"],["distance-2d"])
E("pythag-triples",F,"Triangles","concept","Pythagorean triples","Examples: (3,4,5), (5,12,13), (8,15,17)","Integer solutions to a²+b²=c².",[],"",["triangle"])
E("triangle-inequality",F,"Triangles","theorem","Triangle inequality","a+b>c, a+c>b, b+c>a","Necessary and sufficient for a non-degenerate triangle.",[],"",["triangle"])
E("sum-interior-triangle",F,"Triangles","theorem","Angle sum of a triangle","A+B+C = 180° = π rad","Interior angles of a Euclidean triangle sum to 180°.",[],"",["triangle"])
E("exterior-angle",F,"Triangles","theorem","Exterior angle theorem","Exterior angle = sum of remote interior angles","Relates an exterior angle to nonadjacent interiors.",[],"",["triangle"])
E("similar-triangles",F,"Triangles","concept","Similar triangles","Corresponding angles equal; sides proportional","AA, SAS, SSS similarity criteria.",[],"",["similarity"])
E("aa-similarity",F,"Triangles","theorem","AA similarity","Two equal corresponding angles ⇒ similar triangles","Common similarity test.",[],"",["similarity"])
E("circle-arc-length",F,"Circles","formula","Arc length","L = rθ (θ in radians) = 2πr (θ/360°)","Length of a circular arc.",V(("θ","central angle")),"",["circle","arc"])
E("circle-sector-area",F,"Circles","formula","Sector area","A = ½ r² θ (radians) = πr² (θ/360°)","Area of a circular sector.",[],"",["circle"])
E("circle-chord",F,"Circles","formula","Chord length","chord = 2 r sin(θ/2)","Chord subtended by central angle θ.",[],"θ in radians in this form.",["circle"])
E("inscribed-angle",F,"Circles","theorem","Inscribed angle theorem","Inscribed angle = ½ central angle (same arc)","Angle in a semicircle is 90° (corollary).",[],"",["circle"])
E("power-of-point",F,"Circles","theorem","Power of a point","For intersecting chords: a·b = c·d","Product of segment lengths equal.",[],"",["circle"])
E("sphere-volume",F,"Solids","formula","Sphere volume","V = 4/3 π r³","Volume of a sphere.",V(("r","radius")),"",["volume","sphere"],["sphere-surface"])
E("sphere-surface",F,"Solids","formula","Sphere surface area","A = 4 π r²","Surface area of a sphere.",[],"",["surface","sphere"])
E("cylinder-volume",F,"Solids","formula","Cylinder volume","V = π r² h","Right circular cylinder volume.",V(("h","height")),"",["volume"])
E("cylinder-lateral",F,"Solids","formula","Cylinder lateral area","A_lat = 2 π r h","Lateral surface of a cylinder.",[],"",["surface"])
E("cone-volume",F,"Solids","formula","Cone volume","V = 1/3 π r² h","Right circular cone volume.",[],"",["volume"])
E("cone-lateral",F,"Solids","formula","Cone lateral area","A_lat = π r ℓ","ℓ is slant height.",V(("ℓ","slant height")),"",["surface"])
E("pyramid-volume",F,"Solids","formula","Pyramid volume","V = 1/3 B h","B = base area.",V(("B","base area")),"",["volume"])
E("prism-volume",F,"Solids","formula","Prism volume","V = B h","Right prism volume.",[],"",["volume"])
E("box-volume",F,"Solids","formula","Rectangular box volume","V = l w h","Volume of a rectangular parallelepiped.",[],"",["volume"])
E("box-surface",F,"Solids","formula","Rectangular box surface","A = 2(lw+lh+wh)","Total surface area.",[],"",["surface"])
E("euler-polyhedron",F,"Topology","theorem","Euler's polyhedron formula","V − E + F = 2","For convex polyhedra (spherical topology).",V(("V","vertices"),("E","edges"),("F","faces")),"",["polyhedron"])
E("distance-point-line",F,"Coordinate","formula","Distance from point to line","d = |Ax₀+By₀+C|/√(A²+B²)","Distance from (x₀,y₀) to Ax+By+C=0.",[],"",["distance"])
E("centroid-triangle",F,"Triangles","formula","Centroid of a triangle","G = ((x₁+x₂+x₃)/3, (y₁+y₂+y₃)/3)","Intersection of medians; average of vertices.",[],"",["centroid"])

# ───────────────────────────── Trigonometry ─────────────────────────────
F="Trigonometry"
E("sin-def",F,"Definitions","definition","Sine (right triangle)","sin θ = opposite / hypotenuse","Primary trig ratio.",[],"",["trig"])
E("cos-def",F,"Definitions","definition","Cosine","cos θ = adjacent / hypotenuse","Primary trig ratio.",[],"",["trig"])
E("tan-def",F,"Definitions","definition","Tangent","tan θ = opposite / adjacent = sin θ / cos θ","Primary trig ratio.",[],"",["trig"])
E("csc-sec-cot",F,"Definitions","definition","Reciprocal functions","csc=1/sin, sec=1/cos, cot=1/tan","Reciprocals of primary trig functions.",[],"",["trig"])
E("unit-circle",F,"Definitions","definition","Unit circle","cos θ = x, sin θ = y on unit circle","Defines trig for all real angles.",[],"",["trig"])
E("pythag-trig",F,"Identities","identity","Fundamental identity","sin²θ + cos²θ = 1","Core Pythagorean identity.",[],"",["identity"],["pythag-trig-tan"])
E("pythag-trig-tan",F,"Identities","identity","Pythagorean (tan)","1 + tan²θ = sec²θ","Divide fundamental identity by cos²θ.",[],"",["identity"])
E("pythag-trig-cot",F,"Identities","identity","Pythagorean (cot)","1 + cot²θ = csc²θ","Divide fundamental identity by sin²θ.",[],"",["identity"])
E("sin-sum",F,"Identities","identity","Sine addition","sin(α±β)=sinα cosβ ± cosα sinβ","Angle sum/difference for sine.",[],"",["identity"])
E("cos-sum",F,"Identities","identity","Cosine addition","cos(α±β)=cosα cosβ ∓ sinα sinβ","Angle sum/difference for cosine.",[],"",["identity"])
E("tan-sum",F,"Identities","identity","Tangent addition","tan(α±β)=(tanα±tanβ)/(1∓tanα tanβ)","Angle sum/difference for tangent.",[],"Denominator ≠ 0.",["identity"])
E("sin-double",F,"Identities","identity","Double-angle sine","sin 2θ = 2 sinθ cosθ","Double-angle formula.",[],"",["identity"])
E("cos-double",F,"Identities","identity","Double-angle cosine","cos 2θ = cos²θ − sin²θ = 2cos²θ−1 = 1−2sin²θ","Equivalent double-angle forms.",[],"",["identity"])
E("tan-double",F,"Identities","identity","Double-angle tangent","tan 2θ = 2tanθ/(1−tan²θ)","Double-angle for tangent.",[],"",["identity"])
E("sin-half",F,"Identities","identity","Half-angle sine","sin(θ/2)=±√[(1−cosθ)/2]","Half-angle formula; sign by quadrant.",[],"",["identity"])
E("cos-half",F,"Identities","identity","Half-angle cosine","cos(θ/2)=±√[(1+cosθ)/2]","Half-angle formula.",[],"",["identity"])
E("law-of-sines",F,"Triangles","law","Law of sines","a/sin A = b/sin B = c/sin C = 2R","Relates sides to opposite angles.",V(("R","circumradius")),"",["triangle"],["law-of-cosines"])
E("law-of-cosines",F,"Triangles","law","Law of cosines","c² = a² + b² − 2ab cos C","Generalizes Pythagoras to any triangle.",[],"",["triangle"])
E("law-of-tangents",F,"Triangles","law","Law of tangents","(a−b)/(a+b) = tan[(A−B)/2] / tan[(A+B)/2]","Less common triangle law.",[],"",["triangle"])
E("area-sas",F,"Triangles","formula","Triangle area (SAS)","A = ½ ab sin C","Area from two sides and included angle.",[],"",["area","triangle"])
E("deg-rad",F,"Conversions","formula","Degrees ↔ radians","π rad = 180°;  θ_rad = θ_deg · π/180","Angle unit conversion.",[],"",["angle","conversion"])
E("cofuction",F,"Identities","identity","Cofunction identities","sin(90°−θ)=cos θ; cos(90°−θ)=sin θ","Complementary angle relations.",[],"",["identity"])
E("even-odd-trig",F,"Identities","identity","Even/odd trig","sin(−θ)=−sinθ; cos(−θ)=cosθ; tan(−θ)=−tanθ","Parity of trig functions.",[],"",["identity"])
E("sin-product",F,"Identities","identity","Product-to-sum (sin sin)","sin A sin B = ½[cos(A−B)−cos(A+B)]","Product-to-sum identity.",[],"",["identity"])
E("cos-product",F,"Identities","identity","Product-to-sum (cos cos)","cos A cos B = ½[cos(A−B)+cos(A+B)]","Product-to-sum identity.",[],"",["identity"])
E("law-projection",F,"Triangles","formula","Projection formula","a = b cos C + c cos B","Side as projections of other sides.",[],"",["triangle"])

# ───────────────────────────── Precalculus ─────────────────────────────
F="Precalculus"
E("function-def",F,"Functions","definition","Function","A rule assigning each x in domain exactly one f(x)","Foundational concept of precalculus/calculus.",[],"",["function"])
E("domain-range",F,"Functions","concept","Domain and range","Domain: allowed inputs; Range: resulting outputs","Describe where a function is defined and what it hits.",[],"",["function"])
E("composition",F,"Functions","definition","Composition","(f∘g)(x)=f(g(x))","Apply g then f.",[],"",["function"])
E("inverse-function",F,"Functions","definition","Inverse function","f⁻¹(f(x))=x and f(f⁻¹(y))=y","Undoes f; exists iff f is bijective onto its range.",[],"Reflect y=f(x) over y=x.",["function"])
E("even-odd-fn",F,"Functions","definition","Even and odd functions","Even: f(−x)=f(x); Odd: f(−x)=−f(x)","Symmetry about y-axis vs origin.",[],"",["function"])
E("exp-function",F,"Exponential","formula","Exponential function","f(x)=a·bˣ  or  A eᵏˣ","Models growth/decay.",V(("k","continuous growth rate")),"",["exponential","growth"])
E("exp-growth",F,"Exponential","formula","Exponential growth/decay","A(t)=A₀ eᵏᵗ","Continuous compounding growth model.",V(("A₀","initial value")),"k>0 growth; k<0 decay.",["growth"])
E("half-life",F,"Exponential","formula","Half-life","A(t)=A₀ (1/2)^(t/T₁/₂)","Radioactive / half-life decay form.",V(("T₁/₂","half-life")),"",["decay"],["exp-growth"])
E("logistic",F,"Exponential","formula","Logistic growth","P(t)=K/(1+A e⁻ʳᵗ)","Growth with carrying capacity K.",V(("K","carrying capacity")),"",["growth","logistic"])
E("piecewise",F,"Functions","concept","Piecewise function","Defined by different formulas on different intervals","Common for absolute value, steps, etc.",[],"",["function"])
E("asymptote-vert",F,"Graphs","definition","Vertical asymptote","x=a where |f(x)|→∞ as x→a","Often from zero denominators.",[],"",["asymptote"])
E("asymptote-horiz",F,"Graphs","definition","Horizontal asymptote","y=L where f(x)→L as x→±∞","End behavior of a function.",[],"",["asymptote"])
E("rational-fn",F,"Functions","concept","Rational function","f(x)=p(x)/q(x) with polynomials p,q","Analyze via factors, asymptotes, holes.",[],"q≠0.",["rational"])
E("inverse-trig-range",F,"Inverse trig","table","Principal ranges of inverse trig","arcsin∈[−π/2,π/2]; arccos∈[0,π]; arctan∈(−π/2,π/2)","Standard principal values.",[],"",["inverse-trig"])
E("exp-log-inverse",F,"Logarithms","identity","exp and ln inverses","e^{ln x}=x (x>0); ln(eˣ)=x","Inverse relationship.",[],"",["logarithm","exponential"])

# ───────────────────────────── Calculus ─────────────────────────────
F="Calculus"
E("limit-def",F,"Limits","definition","Limit (intuitive)","lim_{x→a} f(x)=L means f(x) approaches L as x approaches a","Foundation of continuity and derivatives.",[],"",["limit"])
E("continuity",F,"Limits","definition","Continuity at a point","f continuous at a if lim_{x→a} f(x)=f(a)","Requires limit exists and equals value.",[],"",["continuity"])
E("derivative-def",F,"Derivatives","definition","Derivative","f'(x)=lim_{h→0} [f(x+h)−f(x)]/h","Instantaneous rate of change / slope of tangent.",[],"",["derivative"])
E("diff-power",F,"Derivatives","formula","Power rule","d/dx [xⁿ] = n xⁿ⁻¹","Differentiate powers.",[],"",["derivative"])
E("diff-const",F,"Derivatives","formula","Constant multiple rule","d/dx [c f]=c f'","Constants factor out.",[],"",["derivative"])
E("diff-sum",F,"Derivatives","formula","Sum rule","(f+g)'=f'+g'","Differentiate termwise.",[],"",["derivative"])
E("diff-product",F,"Derivatives","formula","Product rule","(fg)'=f'g+fg'","Derivative of a product.",[],"",["derivative"])
E("diff-quotient",F,"Derivatives","formula","Quotient rule","(f/g)'=(f'g−fg')/g²","Derivative of a quotient.",[],"g≠0.",["derivative"])
E("diff-chain",F,"Derivatives","formula","Chain rule","(f∘g)'=(f'∘g)·g'","Derivative of composition.",[],"",["derivative"])
E("diff-sin",F,"Derivatives","formula","Derivative of sin","d/dx sin x = cos x","Standard trig derivative (radians).",[],"",["derivative","trig"])
E("diff-cos",F,"Derivatives","formula","Derivative of cos","d/dx cos x = −sin x","Standard trig derivative.",[],"",["derivative","trig"])
E("diff-tan",F,"Derivatives","formula","Derivative of tan","d/dx tan x = sec² x","Standard trig derivative.",[],"",["derivative","trig"])
E("diff-exp",F,"Derivatives","formula","Derivative of eˣ","d/dx eˣ = eˣ","Exponential is its own derivative.",[],"",["derivative"])
E("diff-ln",F,"Derivatives","formula","Derivative of ln","d/dx ln|x| = 1/x","Natural log derivative.",[],"x≠0.",["derivative"])
E("diff-a-exp",F,"Derivatives","formula","Derivative of aˣ","d/dx aˣ = aˣ ln a","General exponential base a>0.",[],"",["derivative"])
E("diff-log-a",F,"Derivatives","formula","Derivative of log_a","d/dx log_a|x| = 1/(x ln a)","Logarithm any base.",[],"",["derivative"])
E("diff-arcsin",F,"Derivatives","formula","Derivative of arcsin","d/dx arcsin x = 1/√(1−x²)","Inverse trig derivative.",[],"|x|<1.",["derivative"])
E("diff-arctan",F,"Derivatives","formula","Derivative of arctan","d/dx arctan x = 1/(1+x²)","Inverse trig derivative.",[],"",["derivative"])
E("implicit-diff",F,"Derivatives","procedure","Implicit differentiation","Differentiate both sides; solve for dy/dx","Used when y is defined implicitly by F(x,y)=0.",[],"",["derivative"])
E("related-rates",F,"Applications","procedure","Related rates","Differentiate relation w.r.t. time t","Connect rates via chain rule.",[],"",["applications"])
E("linear-approx",F,"Applications","formula","Linear approximation","f(x)≈f(a)+f'(a)(x−a)","Tangent-line approximation.",[],"",["approximation"])
E("lhopital",F,"Limits","theorem","L'Hôpital's rule","If 0/0 or ∞/∞, lim f/g = lim f'/g' (when exists)","Resolves indeterminate quotient forms.",[],"Conditions required.",["limit"])
E("mvt",F,"Theorems","theorem","Mean value theorem","∃c∈(a,b): f'(c)=(f(b)−f(a))/(b−a)","Average rate equals instantaneous somewhere.",[],"f continuous [a,b], differentiable (a,b).",["theorem"])
E("ivt",F,"Theorems","theorem","Intermediate value theorem","If f continuous on [a,b], it hits every value between f(a) and f(b)","Existence tool for roots.",[],"",["theorem"])
E("evt",F,"Theorems","theorem","Extreme value theorem","Continuous f on [a,b] attains max and min","Guarantees extrema on closed intervals.",[],"",["theorem"])
E("integral-def",F,"Integrals","definition","Definite integral","∫_a^b f(x) dx = lim Σ f(xᵢ*)Δx","Net signed area / accumulation.",[],"",["integral"])
E("ftc1",F,"Integrals","theorem","FTC Part 1","d/dx ∫_a^x f(t) dt = f(x)","Derivative of integral with variable upper limit.",[],"",["integral","ftc"])
E("ftc2",F,"Integrals","theorem","FTC Part 2","∫_a^b f = F(b)−F(a) where F'=f","Evaluate definite integrals via antiderivatives.",[],"",["integral","ftc"])
E("int-power",F,"Integrals","formula","Power rule for integrals","∫ xⁿ dx = xⁿ⁺¹/(n+1)+C (n≠−1)","Antiderivative of powers.",[],"",["integral"])
E("int-substitution",F,"Integrals","procedure","u-substitution","∫ f(g(x)) g'(x) dx = ∫ f(u) du","Reverse chain rule.",[],"",["integral"])
E("int-parts",F,"Integrals","formula","Integration by parts","∫ u dv = uv − ∫ v du","Reverse product rule.",[],"",["integral"])
E("int-trig-sin",F,"Integrals","formula","∫ sin x","∫ sin x dx = −cos x + C","Standard integral.",[],"",["integral"])
E("int-trig-cos",F,"Integrals","formula","∫ cos x","∫ cos x dx = sin x + C","Standard integral.",[],"",["integral"])
E("int-exp",F,"Integrals","formula","∫ eˣ","∫ eˣ dx = eˣ + C","Standard integral.",[],"",["integral"])
E("int-1x",F,"Integrals","formula","∫ dx/x","∫ (1/x) dx = ln|x| + C","Logarithmic integral.",[],"",["integral"])
E("avg-value",F,"Applications","formula","Average value of a function","f_avg = (1/(b−a)) ∫_a^b f(x) dx","Mean value of f on [a,b].",[],"",["integral"])
E("arc-length-fn",F,"Applications","formula","Arc length of y=f(x)","L = ∫_a^b √(1+(y')²) dx","Length of a graph.",[],"",["integral"])
E("disc-volume",F,"Applications","formula","Disk method","V = π ∫_a^b [R(x)]² dx","Volume of revolution (disk).",[],"",["volume"])
E("washer-volume",F,"Applications","formula","Washer method","V = π ∫ ([R(x)]²−[r(x)]²) dx","Volume with a hole.",[],"",["volume"])
E("shell-volume",F,"Applications","formula","Shell method","V = ∫ 2π x f(x) dx (about y-axis)","Cylindrical shells.",[],"",["volume"])
E("taylor-series",F,"Series","formula","Taylor series","f(x)=Σ f⁽ⁿ⁾(a)/n! (x−a)ⁿ","Power series expansion about a.",[],"",["series"],["maclaurin"])
E("maclaurin",F,"Series","formula","Maclaurin series","Taylor series with a=0","Expansion about the origin.",[],"",["series"])
E("geo-series-calc",F,"Series","formula","Geometric series (calculus)","Σ_{n=0}^∞ xⁿ = 1/(1−x) for |x|<1","Important series sum.",[],"",["series"])
E("p-series",F,"Series","theorem","p-series test","Σ 1/nᵖ converges iff p>1","Standard convergence test.",[],"",["series"])
E("ratio-test",F,"Series","theorem","Ratio test","L=lim |a_{n+1}/a_n|; converge if L<1","Series convergence test.",[],"",["series"])

print("midcount", len(entries))

# ───────────────────────────── Diff Eq ─────────────────────────────
F="Differential Equations"
E("ode-def",F,"Basics","definition","Ordinary differential equation","Equation involving an unknown function and its derivatives w.r.t. one independent variable","Core object of ODE theory.",[],"",["ode"])
E("order-ode",F,"Basics","definition","Order of an ODE","Highest derivative order appearing in the equation","E.g. y''+y=0 is second order.",[],"",["ode"])
E("linear-ode",F,"Basics","definition","Linear ODE","aₙ(x)y⁽ⁿ⁾+…+a₁(x)y'+a₀(x)y=g(x)","Linear in y and its derivatives.",[],"",["ode"])
E("separable",F,"First order","procedure","Separable equation","dy/dx=g(x)h(y) ⇒ ∫ dy/h(y)=∫ g(x) dx","Separate variables and integrate.",[],"",["ode"])
E("integrating-factor",F,"First order","formula","Integrating factor (1st order linear)","μ(x)=exp(∫ P(x) dx) for y'+P y=Q","Multiply to make LHS exact derivative.",[],"",["ode"])
E("exact-ode",F,"First order","concept","Exact equation","M dx + N dy = 0 exact if ∂M/∂y=∂N/∂x","Solution is F=const with dF=M dx+N dy.",[],"",["ode"])
E("homogeneous-1st",F,"First order","procedure","Homogeneous first-order","dy/dx=f(y/x); use v=y/x","Substitution reduces to separable.",[],"",["ode"])
E("second-const-coeff",F,"Second order","formula","2nd order constant coeff (homogeneous)","ay''+by'+cy=0; try y=eʳˣ","Characteristic equation ar²+br+c=0.",[],"",["ode"])
E("char-eq",F,"Second order","formula","Characteristic equation","ar² + br + c = 0","Roots determine solution basis.",[],"",["ode"])
E("repeat-root-ode",F,"Second order","formula","Repeated root solution","y=(c₁+c₂ x)eʳˣ","When characteristic root repeats.",[],"",["ode"])
E("complex-root-ode",F,"Second order","formula","Complex conjugate roots","y=e^{αx}(c₁ cos βx + c₂ sin βx)","For roots α±iβ.",[],"",["ode"])
E("variation-parameters",F,"Second order","procedure","Variation of parameters","Seek y_p=u₁ y₁+u₂ y₂","Particular solution method.",[],"",["ode"])
E("undetermined-coeff",F,"Second order","procedure","Undetermined coefficients","Guess form matching g(x); solve for coeffs","For constant-coeff nonhomogeneous ODEs with nice g.",[],"",["ode"])
E("wronskian",F,"Theory","formula","Wronskian (2 functions)","W(y₁,y₂)=y₁ y₂' − y₂ y₁'","Tests linear independence of solutions.",[],"",["ode"])
E("laplacian-pde",F,"PDE","concept","Laplace's equation","∇²u = 0","Prototype elliptic PDE (potentials).",[],"",["pde"])
E("wave-eq",F,"PDE","formula","Wave equation","u_{tt} = c² ∇²u","Models waves with speed c.",V(("c","wave speed")),"",["pde","wave"])
E("heat-eq",F,"PDE","formula","Heat equation","u_t = k ∇²u","Models diffusion/heat flow.",V(("k","diffusivity")),"",["pde","heat"])
E("ivp",F,"Basics","definition","Initial value problem","ODE plus conditions at a single point t₀","Typically unique solution under Lipschitz conditions.",[],"",["ode"])
E("bvp",F,"Basics","definition","Boundary value problem","ODE/PDE with conditions on a boundary","Eigenvalue problems often arise.",[],"",["ode"])

# ───────────────────────────── Linear Algebra ─────────────────────────────
F="Linear Algebra"
E("vector-add",F,"Vectors","formula","Vector addition","⟨u₁,u₂⟩+⟨v₁,v₂⟩=⟨u₁+v₁,u₂+v₂⟩","Componentwise addition.",[],"",["vector"])
E("dot-product",F,"Vectors","formula","Dot product","u·v = |u||v|cosθ = Σ uᵢ vᵢ","Scalar projection measure.",[],"",["vector"],["cross-product"])
E("cross-product",F,"Vectors","formula","Cross product (3D)","u×v = |u||v|sinθ n̂","Perpendicular vector; magnitude = parallelogram area.",[],"Right-hand rule.",["vector"])
E("vector-magnitude",F,"Vectors","formula","Euclidean norm","|v| = √(v·v)","Length of a vector.",[],"",["vector"])
E("unit-vector",F,"Vectors","formula","Unit vector","û = v / |v|","Vector of length 1 in direction of v.",[],"v≠0.",["vector"])
E("projection",F,"Vectors","formula","Vector projection","proj_u v = ((v·u)/(u·u)) u","Projection of v onto u.",[],"",["vector"])
E("matrix-mult",F,"Matrices","formula","Matrix multiplication","(AB)ᵢⱼ = Σₖ Aᵢₖ Bₖⱼ","Row-by-column product.",[],"Inner dimensions must match.",["matrix"])
E("identity-matrix",F,"Matrices","definition","Identity matrix","AI=IA=A","Multiplicative identity for matrices.",[],"",["matrix"])
E("transpose",F,"Matrices","definition","Transpose","(Aᵀ)ᵢⱼ = Aⱼᵢ","Flip rows and columns.",[],"",["matrix"])
E("inverse-matrix",F,"Matrices","definition","Inverse matrix","A A⁻¹ = A⁻¹ A = I","Exists iff A is nonsingular (det≠0 for square).",[],"",["matrix"],["determinant-2x2"])
E("determinant-2x2",F,"Determinants","formula","2×2 determinant","det[[a,b],[c,d]]=ad−bc","Area scaling factor of linear map.",[],"",["determinant"])
E("determinant-3x3",F,"Determinants","formula","3×3 determinant (Sarrus/cofactors)","det A = a₁₁(a₂₂a₃₃−a₂₃a₃₂)−a₁₂(a₂₁a₃₃−a₂₃a₃₁)+a₁₃(a₂₁a₃₂−a₂₂a₃₁)","Expand along a row/column.",[],"",["determinant"])
E("det-product",F,"Determinants","identity","det(AB)=det(A)det(B)","Multiplicativity of determinant","Key algebraic property.",[],"",["determinant"])
E("cramer-n",F,"Systems","formula","Cramer's rule","xᵢ = det(Aᵢ)/det(A)","Replace column i of A by b.",[],"det A ≠ 0.",["systems"])
E("eigen-def",F,"Eigen","definition","Eigenvalue / eigenvector","A v = λ v with v≠0","Special directions scaled by λ.",V(("λ","eigenvalue")),"",["eigen"],["char-poly"])
E("char-poly",F,"Eigen","formula","Characteristic polynomial","p(λ)=det(A−λI)","Roots are eigenvalues.",[],"",["eigen"])
E("trace",F,"Matrices","formula","Trace","tr(A)=Σ aᵢᵢ","Sum of diagonal entries (= sum of eigenvalues).",[],"",["matrix"])
E("rank",F,"Matrices","definition","Rank","Dimension of column space (or row space)","Measures independent rows/columns.",[],"",["matrix"])
E("nullspace",F,"Matrices","definition","Null space","{x | A x = 0}","Kernel of the linear map A.",[],"",["matrix"])
E("linear-independence",F,"Vector spaces","definition","Linear independence","c₁v₁+…+cₖvₖ=0 ⇒ all cᵢ=0","No vector is a combination of others.",[],"",["basis"])
E("basis",F,"Vector spaces","definition","Basis","Linearly independent spanning set","Coordinates relative to a basis.",[],"",["basis"])
E("dimension",F,"Vector spaces","definition","Dimension","Number of vectors in any basis","Invariant of the space.",[],"",["basis"])
E("orthonormal",F,"Inner product","definition","Orthonormal set","uᵢ·uⱼ = δᵢⱼ","Orthogonal unit vectors.",[],"",["vector"])
E("gram-schmidt",F,"Inner product","procedure","Gram–Schmidt process","Orthogonalize a basis stepwise","Produces orthogonal/orthonormal bases.",[],"",["vector"])
E("least-squares",F,"Applications","formula","Least squares (normal eqns)","Aᵀ A x̂ = Aᵀ b","Best approximate solution to Ax≈b.",[],"",["regression","matrix"])
E("svd-concept",F,"Factorizations","concept","Singular value decomposition","A = U Σ Vᵀ","Factorization via orthonormal U,V and singular values.",[],"",["matrix"])

# ───────────────────────────── Discrete ─────────────────────────────
F="Discrete Mathematics"
E("set-union",F,"Sets","definition","Union","A ∪ B = {x | x∈A or x∈B}","Elements in either set.",[],"",["set"])
E("set-intersect",F,"Sets","definition","Intersection","A ∩ B = {x | x∈A and x∈B}","Elements in both sets.",[],"",["set"])
E("set-diff",F,"Sets","definition","Difference","A \\ B = {x∈A | x∉B}","Relative complement.",[],"",["set"])
E("demorgan-set",F,"Sets","identity","De Morgan (sets)","(A∪B)ᶜ=Aᶜ∩Bᶜ; (A∩B)ᶜ=Aᶜ∪Bᶜ","Complement dualities.",[],"",["set","logic"])
E("inclusion-exclusion-2",F,"Sets","formula","Inclusion–exclusion (2 sets)","|A∪B|=|A|+|B|−|A∩B|","Counting union.",[],"",["counting"])
E("inclusion-exclusion-3",F,"Sets","formula","Inclusion–exclusion (3 sets)","|A∪B∪C|=|A|+|B|+|C|−|A∩B|−|A∩C|−|B∩C|+|A∩B∩C|","Three-set counting.",[],"",["counting"])
E("proposition-and",F,"Logic","definition","Conjunction","P ∧ Q true iff both true","Logical AND.",[],"",["logic"])
E("proposition-or",F,"Logic","definition","Disjunction","P ∨ Q true iff at least one true","Logical OR.",[],"",["logic"])
E("implication",F,"Logic","definition","Implication","P→Q ≡ ¬P ∨ Q","False only when P true and Q false.",[],"",["logic"])
E("contrapositive",F,"Logic","identity","Contrapositive","P→Q ≡ ¬Q→¬P","Logically equivalent form.",[],"",["logic"])
E("demorgan-logic",F,"Logic","identity","De Morgan (logic)","¬(P∧Q)=¬P∨¬Q; ¬(P∨Q)=¬P∧¬Q","Negation of compounds.",[],"",["logic"])
E("binomial-coefficient",F,"Combinatorics","formula","Binomial coefficient","C(n,k)=n!/(k!(n−k)!)","Ways to choose k from n.",[],"0≤k≤n.",["combinatorics"],["permutations"])
E("permutations",F,"Combinatorics","formula","Permutations","P(n,k)=n!/(n−k)!","Ordered selections.",[],"",["combinatorics"])
E("permutations-rep",F,"Combinatorics","formula","Permutations with repetition","nʳ","Ordered samples with replacement.",[],"",["combinatorics"])
E("combinations-rep",F,"Combinatorics","formula","Combinations with repetition","C(n+r−1,r)","Multiset combinations.",[],"",["combinatorics"])
E("pigeonhole",F,"Combinatorics","theorem","Pigeonhole principle","If n items in m boxes and n>m, some box has ≥2","Basic existence principle.",[],"",["combinatorics"])
E("graph-handshaking",F,"Graphs","theorem","Handshaking lemma","Σ deg(v) = 2|E|","Sum of degrees is twice edges.",[],"",["graph"])
E("euler-path",F,"Graphs","theorem","Euler path criterion","Connected graph has Euler path iff 0 or 2 odd-degree vertices","Euler circuit iff all degrees even.",[],"",["graph"])
E("trees-edges",F,"Graphs","theorem","Tree edge count","A tree on n vertices has n−1 edges","Acyclic connected graph.",[],"",["graph","tree"])
E("planar-euler",F,"Graphs","theorem","Euler's formula (planar)","V−E+F=2","For connected planar graphs.",[],"",["graph"])
E("big-o-discrete",F,"Asymptotics","definition","Big-O","f=O(g) if |f|≤ C|g| for large n","Upper bound on growth.",[],"",["complexity"])
E("big-theta",F,"Asymptotics","definition","Big-Theta","f=Θ(g) if f=O(g) and g=O(f)","Tight asymptotic bound.",[],"",["complexity"])
E("recurrence-master",F,"Recurrences","theorem","Master theorem (common case)","T(n)=a T(n/b)+nᵈ; compare d vs log_b a","Solves divide-and-conquer recurrences.",[],"Regularity conditions apply.",["algorithms"])
E("modular-arith",F,"Number systems","definition","Congruence","a≡b (mod m) ⟺ m|(a−b)","Modular equivalence.",[],"",["modular"])

# ───────────────────────────── Number Theory ─────────────────────────────
F="Number Theory"
E("divisibility",F,"Basics","definition","Divisibility","a|b if ∃k: b=ak","a divides b.",[],"",["divisibility"])
E("gcd",F,"Basics","definition","Greatest common divisor","gcd(a,b)=largest positive d dividing both","Euclidean algorithm computes it.",[],"",["gcd"],["lcm","euclidean-algorithm"])
E("lcm",F,"Basics","formula","Least common multiple","lcm(a,b)=|ab|/gcd(a,b)","Smallest positive common multiple.",[],"",["lcm"])
E("euclidean-algorithm",F,"Algorithms","procedure","Euclidean algorithm","gcd(a,b)=gcd(b,a mod b)","Repeated remainder until 0.",[],"",["gcd"])
E("bezout",F,"Basics","theorem","Bézout's identity","∃x,y: ax+by=gcd(a,b)","Integer linear combination.",[],"",["gcd"])
E("prime-def",F,"Primes","definition","Prime number","Integer >1 with no positive divisors other than 1 and itself","Building blocks of integers.",[],"",["prime"])
E("fta",F,"Primes","theorem","Fundamental theorem of arithmetic","Every n>1 has unique prime factorization","Up to order of factors.",[],"",["prime"])
E("infinitude-primes",F,"Primes","theorem","Infinitely many primes","There are infinitely many primes","Euclid's theorem.",[],"",["prime"])
E("mod-add",F,"Modular","identity","Modular addition","(a+b) mod m = ((a mod m)+(b mod m)) mod m","Residue arithmetic.",[],"",["modular"])
E("fermat-little",F,"Modular","theorem","Fermat's little theorem","If p prime and p∤a, then aᵖ⁻¹≡1 (mod p)","Also aᵖ≡a (mod p) always.",[],"",["modular","prime"])
E("euler-totient",F,"Modular","formula","Euler's totient","φ(n)=n Π_{p|n}(1−1/p)","Count of k in 1..n−1 coprime to n.",[],"",["modular"],["euler-theorem"])
E("euler-theorem",F,"Modular","theorem","Euler's theorem","If gcd(a,n)=1 then a^{φ(n)}≡1 (mod n)","Generalizes Fermat's little theorem.",[],"",["modular"])
E("chinese-remainder",F,"Modular","theorem","Chinese remainder theorem","System x≡aᵢ (mod mᵢ) solvable uniquely mod M if mᵢ pairwise coprime","M=Π mᵢ.",[],"",["modular"])
E("wilson",F,"Modular","theorem","Wilson's theorem","(p−1)! ≡ −1 (mod p) iff p is prime","Primality characterization (impractical test).",[],"",["prime"])
E("linear-congruence",F,"Modular","formula","Linear congruence","ax≡b (mod m) solvable iff gcd(a,m)|b","Number of solutions = gcd when solvable.",[],"",["modular"])
E("legendre",F,"Quadratic residues","formula","Legendre symbol","(a/p)=0,1,−1","Quadratic residuosity mod odd prime p.",[],"",["number-theory"])
E("perfect-number",F,"Special","definition","Perfect number","n equals sum of its proper divisors","Even perfect numbers relate to Mersenne primes.",[],"",["number-theory"])
E("fibonacci-def",F,"Sequences","definition","Fibonacci sequence","F₀=0,F₁=1,Fₙ=Fₙ₋₁+Fₙ₋₂","Classic recurrence sequence.",[],"",["fibonacci"],["binet"])
E("binet",F,"Sequences","formula","Binet formula","Fₙ=(φⁿ − (−φ)⁻ⁿ)/√5","Closed form for Fibonacci; φ=(1+√5)/2.",V(("φ","golden ratio")),"",["fibonacci"])
E("golden-ratio",F,"Sequences","constant","Golden ratio","φ=(1+√5)/2 ≈ 1.6180339887","Limit of consecutive Fibonacci ratios.",[],"",["fibonacci","constant"])

# ───────────────────────────── Probability ─────────────────────────────
F="Probability"
E("prob-axioms",F,"Basics","definition","Probability axioms","0≤P(A)≤1; P(Ω)=1; countable additivity for disjoint events","Kolmogorov axioms.",[],"",["probability"])
E("complement-prob",F,"Basics","formula","Complement rule","P(Aᶜ)=1−P(A)","Probability of not A.",[],"",["probability"])
E("addition-prob",F,"Basics","formula","Addition rule","P(A∪B)=P(A)+P(B)−P(A∩B)","General addition.",[],"",["probability"])
E("conditional",F,"Conditioning","formula","Conditional probability","P(A|B)=P(A∩B)/P(B)","Probability of A given B.",[],"P(B)>0.",["conditional"],["bayes"])
E("multiplication-prob",F,"Conditioning","formula","Multiplication rule","P(A∩B)=P(A)P(B|A)","Chain rule for two events.",[],"",["conditional"])
E("independence",F,"Conditioning","definition","Independence","P(A∩B)=P(A)P(B)","Knowing B does not change P(A).",[],"",["independence"])
E("bayes",F,"Conditioning","formula","Bayes' theorem","P(A|B)=P(B|A)P(A)/P(B)","Invert conditional probabilities.",[],"",["bayes"],["total-prob"])
E("total-prob",F,"Conditioning","formula","Law of total probability","P(B)=Σ P(B|Aᵢ)P(Aᵢ)","Partition formula.",[],"",["probability"])
E("expected-value",F,"Random variables","formula","Expected value (discrete)","E[X]=Σ x P(X=x)","Long-run average value.",[],"",["expectation"],["variance"])
E("variance",F,"Random variables","formula","Variance","Var(X)=E[(X−μ)²]=E[X²]−(E[X])²","Spread around the mean.",V(("μ","E[X]")),"",["variance"])
E("std-dev",F,"Random variables","formula","Standard deviation","σ=√Var(X)","Same units as X.",[],"",["variance"])
E("bernoulli-dist",F,"Distributions","formula","Bernoulli","P(X=1)=p, P(X=0)=1−p; E=p; Var=p(1−p)","Single success/failure trial.",[],"",["distribution"])
E("binomial-dist",F,"Distributions","formula","Binomial","P(X=k)=C(n,k) pᵏ (1−p)ⁿ⁻ᵏ","n independent Bernoulli trials.",[],"",["distribution"])
E("geometric-dist",F,"Distributions","formula","Geometric (trials until first success)","P(X=k)=(1−p)ᵏ⁻¹ p","Support k=1,2,…",[],"",["distribution"])
E("poisson-dist",F,"Distributions","formula","Poisson","P(X=k)=e⁻λ λᵏ / k!","Counts of rare events; E=Var=λ.",V(("λ","rate")),"",["distribution"])
E("uniform-cont",F,"Distributions","formula","Continuous uniform","f(x)=1/(b−a) on [a,b]","Flat density on an interval.",[],"",["distribution"])
E("normal-dist",F,"Distributions","formula","Normal (Gaussian)","f(x)=(1/(σ√(2π))) exp(−(x−μ)²/(2σ²))","Bell curve; CLT limiting law.",V(("μ","mean"),("σ","std dev")),"",["distribution","normal"],["clt","z-score"])
E("standard-normal",F,"Distributions","formula","Standard normal","Z∼N(0,1); φ(z)=(1/√(2π))e^{-z²/2}","Standardized Gaussian.",[],"",["normal"])
E("exponential-dist",F,"Distributions","formula","Exponential","f(x)=λ e^{-λx} (x≥0); E=1/λ","Memoryless waiting times.",[],"",["distribution"])
E("clt",F,"Limit theorems","theorem","Central limit theorem","(X̄−μ)/(σ/√n) → N(0,1) in distribution","Sample means become approximately normal.",[],"i.i.d. with finite variance.",["clt","normal"])
E("markov-ineq",F,"Inequalities","theorem","Markov's inequality","P(X≥a) ≤ E[X]/a for X≥0, a>0","Tail bound from the mean.",[],"",["inequality"])
E("chebyshev",F,"Inequalities","theorem","Chebyshev's inequality","P(|X−μ|≥kσ) ≤ 1/k²","Tail bound from variance.",[],"",["inequality"])
E("cov",F,"Random variables","formula","Covariance","Cov(X,Y)=E[(X−μₓ)(Y−μᵧ)]","Measures joint variability.",[],"",["covariance"],["correlation"])
E("correlation",F,"Random variables","formula","Correlation","ρ=Cov(X,Y)/(σₓ σᵧ)","Scaled covariance in [−1,1].",[],"",["correlation"])

# ───────────────────────────── Statistics ─────────────────────────────
F="Statistics"
E("sample-mean",F,"Descriptive","formula","Sample mean","x̄ = (Σ xᵢ)/n","Average of observations.",[],"",["mean"])
E("sample-variance",F,"Descriptive","formula","Sample variance","s² = Σ(xᵢ−x̄)²/(n−1)","Unbiased sample variance (Bessel's correction).",[],"",["variance"])
E("sample-std",F,"Descriptive","formula","Sample standard deviation","s=√s²","Spread estimator.",[],"",["std"])
E("median-def",F,"Descriptive","definition","Median","Middle value of ordered data (average of two middles if n even)","Robust center measure.",[],"",["median"])
E("mode-def",F,"Descriptive","definition","Mode","Most frequent value(s)","May be multimodal.",[],"",["mode"])
E("percentile",F,"Descriptive","definition","Percentile","Value below which a given % of data fall","IQR uses 25th and 75th.",[],"",["percentile"])
E("iqr",F,"Descriptive","formula","Interquartile range","IQR = Q₃ − Q₁","Robust spread measure.",[],"",["percentile"])
E("z-score",F,"Standardization","formula","z-score","z=(x−μ)/σ","Standardized units from the mean.",[],"",["normal","z-score"])
E("se-mean",F,"Inference","formula","Standard error of the mean","SE = s/√n","Estimated SD of the sampling distribution of x̄.",[],"",["inference"])
E("ci-mean-z",F,"Inference","formula","z confidence interval for mean","x̄ ± z_{α/2} (σ/√n)","When σ known or n large.",[],"",["confidence-interval"])
E("ci-mean-t",F,"Inference","formula","t confidence interval for mean","x̄ ± t_{α/2,n−1} (s/√n)","σ unknown; normal-ish data.",[],"",["confidence-interval","t"])
E("hypothesis-test",F,"Inference","procedure","Hypothesis testing","Compare statistic to null; use p-value or critical value","Framework for statistical decisions.",[],"",["hypothesis"])
E("pvalue",F,"Inference","definition","p-value","Probability, under H₀, of data at least as extreme as observed","Small p-value argues against H₀.",[],"Not P(H₀ true).",["hypothesis"])
E("type-i-ii",F,"Inference","definition","Type I and Type II errors","Type I: reject true H₀; Type II: fail to reject false H₀","α and β error rates.",[],"",["hypothesis"])
E("chi-square-gof",F,"Inference","formula","Chi-square statistic","χ² = Σ (O−E)²/E","Goodness-of-fit / independence tests.",[],"",["chi-square"])
E("linear-regression",F,"Regression","formula","Simple linear regression","ŷ = b₀ + b₁ x","Least-squares line.",[],"",["regression"],["regression-slope"])
E("regression-slope",F,"Regression","formula","OLS slope","b₁ = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²","Estimated slope.",[],"",["regression"])
E("regression-intercept",F,"Regression","formula","OLS intercept","b₀ = ȳ − b₁ x̄","Line passes through centroid.",[],"",["regression"])
E("r-squared",F,"Regression","formula","Coefficient of determination","R² = 1 − SS_res/SS_tot","Fraction of variance explained.",[],"",["regression"])
E("correlation-pearson",F,"Association","formula","Pearson correlation","r = Σ(zₓ zᵧ)/(n−1) (sample form)","Linear association strength.",[],"",["correlation"])
E("anova-concept",F,"Inference","concept","ANOVA","Compares means across ≥3 groups via variance ratios","F-tests on between vs within variation.",[],"",["anova"])
E("sampling-dist",F,"Inference","concept","Sampling distribution","Distribution of a statistic over repeated samples","Basis for SE and CIs.",[],"",["inference"])

print("count after stats", len(entries))

# ───────────────────────────── Complex ─────────────────────────────
F="Complex Numbers"
E("complex-form",F,"Basics","definition","Complex number","z = a + bi with i² = −1","Rectangular form.",V(("a","real part"),("b","imaginary part")),"",["complex"])
E("complex-conjugate",F,"Basics","formula","Complex conjugate","(a+bi)̄ = a−bi","Reflect over real axis.",[],"",["complex"])
E("complex-modulus",F,"Basics","formula","Modulus","|z|=√(a²+b²)","Distance from origin.",[],"",["complex"])
E("complex-arg",F,"Polar","definition","Argument","arg(z)=θ with z=|z|(cosθ+i sinθ)","Angle of z (multi-valued +2πk).",[],"",["complex","polar"])
E("euler-formula",F,"Polar","identity","Euler's formula","e^{iθ} = cosθ + i sinθ","Links exp and trig.",[],"",["complex","euler"],["de-moivre"])
E("de-moivre",F,"Polar","theorem","De Moivre's theorem","[r(cosθ+i sinθ)]ⁿ = rⁿ(cos(nθ)+i sin(nθ))","Powers in polar form.",[],"",["complex"])
E("complex-mult-polar",F,"Polar","formula","Multiply in polar form","r₁e^{iθ₁} · r₂e^{iθ₂} = r₁r₂ e^{i(θ₁+θ₂)}","Multiply moduli, add arguments.",[],"",["complex"])
E("complex-div-polar",F,"Polar","formula","Divide in polar form","(r₁/r₂) e^{i(θ₁−θ₂)}","Divide moduli, subtract args.",[],"r₂≠0.",["complex"])
E("roots-of-unity",F,"Polar","formula","nth roots of unity","e^{2πik/n} for k=0..n−1","Solutions of zⁿ=1.",[],"",["complex"])
E("cauchy-riemann",F,"Analysis","theorem","Cauchy–Riemann equations","uₓ=vᵧ, uᵧ=−vₓ","Necessary for holomorphicity (with continuity of partials).",[],"",["complex-analysis"])
E("complex-log",F,"Polar","formula","Complex logarithm","Log z = ln|z| + i Arg z","Principal value uses principal Arg.",[],"Branch cut usually along negative real axis.",["complex"])

# ───────────────────────────── Vector Calc ─────────────────────────────
F="Vector Calculus"
E("gradient",F,"Operators","formula","Gradient","∇f = ⟨∂f/∂x, ∂f/∂y, ∂f/∂z⟩","Direction of steepest ascent.",[],"",["vector-calc"])
E("divergence",F,"Operators","formula","Divergence","∇·F = ∂P/∂x+∂Q/∂y+∂R/∂z","Flux density of a vector field.",[],"",["vector-calc"])
E("curl",F,"Operators","formula","Curl","∇×F = ⟨Rᵧ−Q_z, P_z−Rₓ, Qₓ−Pᵧ⟩","Rotation density of a vector field.",[],"",["vector-calc"])
E("laplacian-scalar",F,"Operators","formula","Laplacian","∇²f = ∇·∇f = f_xx+f_yy+f_zz","Sum of second pure partials.",[],"",["vector-calc"])
E("directional-deriv",F,"Derivatives","formula","Directional derivative","D_u f = ∇f · u","Rate of change in direction u (unit).",[],"",["vector-calc"])
E("line-integral-scalar",F,"Integrals","formula","Scalar line integral","∫_C f ds","Accumulate f along a curve.",[],"",["integral"])
E("line-integral-vector",F,"Integrals","formula","Vector line integral","∫_C F·dr","Work-like accumulation along C.",[],"",["integral"])
E("greens-theorem",F,"Theorems","theorem","Green's theorem","∮_C P dx+Q dy = ∬_D (Qₓ−Pᵧ) dA","Planar curl theorem.",[],"",["theorem"])
E("stokes-theorem",F,"Theorems","theorem","Stokes' theorem","∮_C F·dr = ∬_S (∇×F)·dS","Curl theorem on surfaces.",[],"",["theorem"])
E("divergence-theorem",F,"Theorems","theorem","Divergence theorem","∯_S F·dS = ∭_V (∇·F) dV","Flux equals triple integral of divergence.",[],"",["theorem"])
E("conservative",F,"Fields","theorem","Conservative field criterion","F=∇f iff curl F=0 (simply connected domain)","Path-independent line integrals.",[],"",["vector-calc"])
E("surface-integral",F,"Integrals","formula","Flux surface integral","∬_S F·n dS","Flow through a surface.",[],"",["integral"])

# ───────────────────────────── Classical Mechanics ─────────────────────────────
F="Classical Mechanics"
E("avg-speed",F,"Kinematics","formula","Average speed","v_avg = distance / time","Scalar path length over time.",[],"SI: m/s.",["kinematics"])
E("avg-velocity",F,"Kinematics","formula","Average velocity","v⃗_avg = Δx⃗ / Δt","Displacement over time.",[],"SI: m/s.",["kinematics"])
E("const-acc-v",F,"Kinematics","formula","v = v₀ + at","v = v₀ + a t","Constant acceleration velocity.",[],"SI units.",["kinematics"])
E("const-acc-x",F,"Kinematics","formula","Displacement (const a)","x = x₀ + v₀ t + ½ a t²","Constant acceleration position.",[],"",["kinematics"])
E("const-acc-novt",F,"Kinematics","formula","v² = v₀² + 2aΔx","v² = v₀² + 2 a Δx","Eliminates time.",[],"",["kinematics"])
E("newtons-2nd",F,"Dynamics","law","Newton's second law","ΣF⃗ = m a⃗","Net force equals mass times acceleration.",V(("m","mass")),"SI: N = kg·m/s².",["force","newton"])
E("newtons-3rd",F,"Dynamics","law","Newton's third law","F₁₂ = −F₂₁","Action–reaction pair.",[],"",["newton"])
E("weight",F,"Dynamics","formula","Weight","W = m g","Gravitational force near Earth.",V(("g","≈9.81 m/s²")),"",["gravity"])
E("friction-kinetic",F,"Dynamics","formula","Kinetic friction","f_k = μ_k N","Opposes sliding.",V(("μ_k","kinetic coefficient"),("N","normal force")),"",["friction"])
E("friction-static-max",F,"Dynamics","formula","Max static friction","f_s,max = μ_s N","Threshold before slip.",[],"",["friction"])
E("momentum",F,"Momentum","formula","Linear momentum","p⃗ = m v⃗","Quantity conserved in isolated systems.",[],"SI: kg·m/s.",["momentum"],["impulse"])
E("impulse",F,"Momentum","formula","Impulse–momentum","J⃗ = ∫F⃗ dt = Δp⃗","Impulse equals change in momentum.",[],"",["momentum"])
E("conservation-momentum",F,"Momentum","law","Conservation of momentum","Σ p_i = Σ p_f (isolated)","No external net force.",[],"",["momentum"])
E("kinetic-energy",F,"Energy","formula","Kinetic energy","K = ½ m v²","Energy of motion.",[],"SI: J.",["energy"],["work-energy"])
E("gravitational-pe",F,"Energy","formula","Gravitational PE (near Earth)","U = m g h","Relative to a reference height.",[],"",["energy"])
E("spring-pe",F,"Energy","formula","Elastic potential energy","U = ½ k x²","Ideal spring energy.",V(("k","spring constant")),"",["energy","hooke"])
E("work",F,"Energy","formula","Work by constant force","W = F⃗·d⃗ = F d cosθ","Energy transferred by a force.",[],"SI: J.",["work"])
E("work-energy",F,"Energy","theorem","Work–energy theorem","W_net = ΔK","Net work changes kinetic energy.",[],"",["energy"])
E("power-mech",F,"Energy","formula","Power","P = dW/dt = F⃗·v⃗","Rate of doing work.",[],"SI: W = J/s.",["power"])
E("hooke",F,"Oscillations","law","Hooke's law","F = −k x","Ideal spring restoring force.",[],"",["hooke","spring"])
E("period-mass-spring",F,"Oscillations","formula","Mass–spring period","T = 2π √(m/k)","Simple harmonic oscillator.",[],"",["shm"])
E("period-pendulum",F,"Oscillations","formula","Simple pendulum period","T = 2π √(L/g) (small angles)","Approximate SHM.",V(("L","length")),"",["shm","pendulum"])
E("centripetal-acc",F,"Circular","formula","Centripetal acceleration","a_c = v²/r = ω² r","Toward center of circular path.",[],"",["circular"])
E("centripetal-force",F,"Circular","formula","Centripetal force","F_c = m v²/r","Net radial force for circular motion.",[],"",["circular"])
E("universal-gravitation",F,"Gravity","law","Newton's law of gravitation","F = G m₁ m₂ / r²","Attractive force between point masses.",V(("G","gravitational constant")),"",["gravity"],["orbital-speed"])
E("orbital-speed",F,"Gravity","formula","Circular orbit speed","v = √(GM/r)","Speed for circular orbit about mass M.",[],"",["orbit"])
E("escape-velocity",F,"Gravity","formula","Escape velocity","v_esc = √(2GM/r)","Speed to escape to infinity (no drag).",[],"",["orbit"])
E("angular-momentum",F,"Rotation","formula","Angular momentum","L⃗ = r⃗ × p⃗ ;  L = I ω (rigid body about fixed axis)","Rotational analog of momentum.",[],"",["rotation"])
E("torque",F,"Rotation","formula","Torque","τ⃗ = r⃗ × F⃗ ;  Στ = I α","Causes angular acceleration.",[],"SI: N·m.",["rotation"])
E("rot-ke",F,"Rotation","formula","Rotational KE","K = ½ I ω²","Energy of rotation.",V(("I","moment of inertia")),"",["rotation"])
E("moment-inertia-rod",F,"Rotation","formula","I of thin rod (center, ⊥)","I = (1/12) M L²","Common inertia formula.",[],"",["inertia"])
E("moment-inertia-disk",F,"Rotation","formula","I of solid disk/cylinder (axis)","I = ½ M R²","About central axis.",[],"",["inertia"])
E("moment-inertia-sphere",F,"Rotation","formula","I of solid sphere","I = (2/5) M R²","About a diameter.",[],"",["inertia"])

# ───────────────────────────── Thermo ─────────────────────────────
F="Thermodynamics"
E("temp-c-f",F,"Temperature","formula","Celsius ↔ Fahrenheit","T_F = (9/5)T_C + 32;  T_C = (5/9)(T_F−32)","Temperature conversion.",[],"",["temperature"])
E("temp-c-k",F,"Temperature","formula","Celsius ↔ Kelvin","T_K = T_C + 273.15","Absolute temperature scale.",[],"",["temperature"])
E("ideal-gas",F,"Gases","law","Ideal gas law","PV = nRT","Approximates many gases at low density.",V(("R","gas constant"),("n","moles")),"SI: P in Pa, V in m³, T in K.",["gas"],["boyles","charles","gaylussac"])
E("boyles",F,"Gases","law","Boyle's law","P₁V₁ = P₂V₂ (T,n fixed)","Pressure–volume inverse relation.",[],"",["gas"])
E("charles",F,"Gases","law","Charles's law","V₁/T₁ = V₂/T₂ (P,n fixed)","Volume proportional to absolute T.",[],"T in kelvin.",["gas"])
E("gaylussac",F,"Gases","law","Gay-Lussac's law","P₁/T₁ = P₂/T₂ (V,n fixed)","Pressure proportional to absolute T.",[],"",["gas"])
E("avogadro-law",F,"Gases","law","Avogadro's law","V₁/n₁ = V₂/n₂ (P,T fixed)","Equal volumes, equal moles (ideal).",[],"",["gas"])
E("first-law-thermo",F,"Laws","law","First law of thermodynamics","ΔU = Q − W (sign convention dependent)","Energy conservation for a system.",V(("U","internal energy"),("Q","heat"),("W","work")),"Confirm the sign convention in use.",["thermo"])
E("second-law",F,"Laws","law","Second law (entropy)","ΔS_universe ≥ 0 for real processes","Entropy of an isolated system never decreases.",[],"",["entropy"])
E("third-law",F,"Laws","law","Third law","S → 0 as T → 0 for perfect crystal","Absolute entropy reference.",[],"",["entropy"])
E("zeroth-law",F,"Laws","law","Zeroth law","Thermal equilibrium is transitive","Defines temperature empirically.",[],"",["temperature"])
E("entropy-def",F,"Entropy","formula","Entropy change (rev.)","dS = đQ_rev / T","Clausius definition for reversible heat.",[],"",["entropy"])
E("heat-capacity",F,"Heat","formula","Heat transfer (no phase change)","Q = m c ΔT","Sensible heat.",V(("c","specific heat")),"",["heat"])
E("latent-heat",F,"Heat","formula","Latent heat","Q = m L","Phase-change heat at constant T.",V(("L","latent heat")),"",["heat"])
E("enthalpy",F,"Potentials","definition","Enthalpy","H = U + PV","Convenient for constant-pressure processes.",[],"",["thermo"])
E("gibbs",F,"Potentials","definition","Gibbs free energy","G = H − T S","Spontaneity at constant T,P: ΔG<0.",[],"",["thermo"])
E("helmholtz",F,"Potentials","definition","Helmholtz free energy","F = U − T S","Useful at constant T,V.",[],"",["thermo"])
E("carnot-eff",F,"Engines","formula","Carnot efficiency","η = 1 − T_C/T_H","Maximum efficiency between two reservoirs.",[],"Temperatures in kelvin.",["engine","carnot"])
E("efficiency-heat-engine",F,"Engines","formula","Heat engine efficiency","η = W_net / Q_in = 1 − |Q_out|/|Q_in|","Fraction of heat converted to work.",[],"",["engine"])
E("isothermal-ideal",F,"Processes","formula","Isothermal ideal-gas work","W = nRT ln(V₂/V₁)","Work in reversible isothermal expansion.",[],"",["gas","work"])
E("adiabatic-ideal",F,"Processes","formula","Adiabatic ideal gas","TV^{γ−1}=const; PV^γ=const","γ=C_P/C_V.",V(("γ","heat capacity ratio")),"",["gas"])

# ───────────────────────────── EM ─────────────────────────────
F="Electromagnetism"
E("coulomb",F,"Electrostatics","law","Coulomb's law","F = k |q₁ q₂| / r²","Force between point charges.",V(("k","1/(4πε₀)")),"SI: N.",["electrostatics"])
E("electric-field-point",F,"Electrostatics","formula","Electric field of point charge","E = k q / r²","Force per unit charge.",[],"SI: N/C or V/m.",["electric-field"])
E("electric-force",F,"Electrostatics","formula","Electric force","F⃗ = q E⃗","Force on a charge in a field.",[],"",["electric-field"])
E("gauss-law",F,"Electrostatics","law","Gauss's law","∮ E⃗·dA⃗ = Q_enc / ε₀","Flux related to enclosed charge.",[],"",["maxwell"])
E("potential-point",F,"Potential","formula","Point-charge potential","V = k q / r","Electric potential (V=0 at ∞).",[],"SI: volt.",["potential"])
E("potential-energy-charges",F,"Potential","formula","PE of two point charges","U = k q₁ q₂ / r","Electrostatic potential energy.",[],"",["potential"])
E("capacitance-def",F,"Capacitance","definition","Capacitance","C = Q/V","Ability to store charge.",[],"SI: farad.",["capacitor"],["parallel-plate"])
E("parallel-plate",F,"Capacitance","formula","Parallel-plate capacitor","C = ε₀ A / d","Ideal vacuum capacitor.",[],"",["capacitor"])
E("energy-capacitor",F,"Capacitance","formula","Energy in a capacitor","U = ½ C V² = ½ Q V = Q²/(2C)","Stored electrostatic energy.",[],"",["capacitor"])
E("ohms-law",F,"Circuits","law","Ohm's law","V = I R","Linear resistor relation.",[],"SI: V, A, Ω.",["circuit"],["power-electric"])
E("power-electric",F,"Circuits","formula","Electric power","P = I V = I² R = V²/R","Power in a resistive element.",[],"",["circuit","power"])
E("resistors-series",F,"Circuits","formula","Series resistors","R_eq = R₁+R₂+…","Same current through each.",[],"",["circuit"])
E("resistors-parallel",F,"Circuits","formula","Parallel resistors","1/R_eq = 1/R₁+1/R₂+…","Same voltage across each.",[],"",["circuit"])
E("capacitors-series",F,"Circuits","formula","Series capacitors","1/C_eq = 1/C₁+1/C₂+…","Series combination.",[],"",["capacitor"])
E("capacitors-parallel",F,"Circuits","formula","Parallel capacitors","C_eq = C₁+C₂+…","Parallel combination.",[],"",["capacitor"])
E("kirchhoff-loop",F,"Circuits","law","Kirchhoff's loop rule","Σ ΔV = 0 around a closed loop","Conservation of energy.",[],"",["circuit","kirchhoff"])
E("kirchhoff-junction",F,"Circuits","law","Kirchhoff's junction rule","Σ I_in = Σ I_out","Conservation of charge.",[],"",["circuit","kirchhoff"])
E("rc-time",F,"Circuits","formula","RC time constant","τ = R C","Charging/discharging timescale.",[],"",["circuit","rc"])
E("magnetic-force-charge",F,"Magnetism","formula","Lorentz magnetic force","F⃗ = q v⃗ × B⃗","Force on a moving charge in B.",[],"",["magnetism"],["lorentz-force"])
E("lorentz-force",F,"Magnetism","formula","Lorentz force (full)","F⃗ = q(E⃗ + v⃗×B⃗)","Combined EM force.",[],"",["magnetism"])
E("magnetic-force-wire",F,"Magnetism","formula","Force on current wire","F⃗ = I L⃗ × B⃗","Straight wire in uniform B.",[],"",["magnetism"])
E("biot-savart",F,"Magnetism","law","Biot–Savart law","dB = (μ₀/4π) I dl⃗×r̂ / r²","B field from a current element.",[],"",["magnetism"])
E("amperes-law",F,"Magnetism","law","Ampère's law (magnetostatics)","∮ B⃗·dl⃗ = μ₀ I_enc","Relates B to enclosed current.",[],"",["maxwell"])
E("faraday-law",F,"Induction","law","Faraday's law","ε = − dΦ_B / dt","Induced emf from changing flux.",[],"",["induction","maxwell"])
E("lenz",F,"Induction","law","Lenz's law","Induced current opposes the change in flux","Gives the sign in Faraday's law.",[],"",["induction"])
E("solenoid-b",F,"Magnetism","formula","Ideal solenoid field","B = μ₀ n I","Interior field along axis.",V(("n","turns per length")),"",["magnetism"])
E("transformer",F,"Induction","formula","Ideal transformer","Vₛ/Vₚ = Nₛ/Nₚ","Voltage scales with turn ratio.",[],"",["transformer"])
E("maxwell-summary",F,"Maxwell","concept","Maxwell's equations","Gauss, Gauss magnetism, Faraday, Ampère–Maxwell","Complete classical EM field equations.",[],"",["maxwell"])

print("count after EM", len(entries))

# ───────────────────────────── Waves & Optics ─────────────────────────────
F="Waves & Optics"
E("wave-speed",F,"Waves","formula","Wave speed","v = f λ","Speed equals frequency times wavelength.",V(("f","frequency"),("λ","wavelength")),"SI: m/s, Hz, m.",["wave"])
E("period-freq",F,"Waves","formula","Period and frequency","T = 1/f","Period is inverse of frequency.",[],"",["wave"])
E("angular-freq",F,"Waves","formula","Angular frequency","ω = 2π f","Radians per second.",[],"",["wave"])
E("harmonic-wave",F,"Waves","formula","Traveling harmonic wave","y(x,t)=A cos(kx−ωt+φ)","k=2π/λ.",V(("A","amplitude"),("k","wave number")),"",["wave"])
E("intensity-wave",F,"Waves","formula","Intensity (proportional)","I ∝ A²","For many waves, intensity scales with amplitude squared.",[],"",["wave"])
E("beat-freq",F,"Waves","formula","Beat frequency","f_beat = |f₁ − f₂|","Heard when two close frequencies interfere.",[],"",["interference"])
E("doppler-sound",F,"Waves","formula","Doppler effect (sound)","f' = f (v±v_o)/(v±v_s)","Sign convention: toward ⇒ higher f'.",V(("v","speed of sound")),"",["doppler"])
E("snells-law",F,"Optics","law","Snell's law","n₁ sinθ₁ = n₂ sinθ₂","Refraction at an interface.",V(("n","index of refraction")),"",["optics","refraction"])
E("index-refraction",F,"Optics","formula","Index of refraction","n = c / v","Slows light in a medium.",V(("c","speed of light in vacuum")),"",["optics"])
E("reflection-law",F,"Optics","law","Law of reflection","θ_i = θ_r","Angle of incidence equals reflection.",[],"",["optics"])
E("thin-lens",F,"Optics","formula","Thin-lens equation","1/f = 1/d_o + 1/d_i","Paraxial thin lens / mirror form.",V(("f","focal length")),"Sign conventions matter.",["optics","lens"],["magnification-optics"])
E("magnification-optics",F,"Optics","formula","Lateral magnification","m = −d_i/d_o = h_i/h_o","Negative ⇒ inverted image.",[],"",["optics"])
E("mirror-focal",F,"Optics","formula","Spherical mirror focal length","f = R/2","Paraxial approximation.",V(("R","radius of curvature")),"",["optics"])
E("young-double-slit",F,"Interference","formula","Double-slit bright fringes","d sinθ = m λ","Constructive interference condition.",V(("d","slit separation")),"",["interference"])
E("single-slit-min",F,"Diffraction","formula","Single-slit minima","a sinθ = m λ (m=±1,±2,…)","Diffraction minima.",V(("a","slit width")),"",["diffraction"])
E("bragg",F,"Diffraction","law","Bragg's law","2 d sinθ = m λ","Crystal diffraction condition.",[],"",["diffraction"])
E("malus",F,"Polarization","law","Malus's law","I = I₀ cos²θ","Intensity through a polarizer.",[],"",["polarization"])
E("critical-angle",F,"Optics","formula","Critical angle","sin θ_c = n₂/n₁ (n₁>n₂)","Onset of total internal reflection.",[],"",["optics","tir"])
E("photon-energy-optics",F,"Photons","formula","Photon energy","E = h f = hc/λ","Quantum of EM radiation.",[],"",["photon"],["planck"])

# ───────────────────────────── Modern Physics ─────────────────────────────
F="Modern Physics"
E("planck",F,"Quantum","formula","Planck relation","E = h f","Energy of a photon.",V(("h","Planck's constant")),"",["quantum","photon"])
E("photoelectric",F,"Quantum","formula","Photoelectric effect","K_max = h f − φ","Einstein: electrons ejected if hf>φ.",V(("φ","work function")),"",["quantum"])
E("de-broglie",F,"Quantum","formula","de Broglie wavelength","λ = h / p","Matter waves.",[],"",["quantum"])
E("uncertainty",F,"Quantum","theorem","Heisenberg uncertainty","Δx Δp ≥ ħ/2","Position–momentum uncertainty.",V(("ħ","h/2π")),"",["quantum"])
E("schrodinger",F,"Quantum","formula","Time-dependent Schrödinger","iħ ∂Ψ/∂t = Ĥ Ψ","Fundamental nonrelativistic quantum dynamics.",[],"",["quantum"])
E("bohr-radius-energy",F,"Atomic","formula","Bohr hydrogen energies","E_n = −13.6 eV / n²","Levels of hydrogen (Bohr model).",[],"",["atomic"])
E("rydberg",F,"Atomic","formula","Rydberg formula","1/λ = R (1/n₁² − 1/n₂²)","Hydrogen spectral lines.",V(("R","Rydberg constant")),"",["atomic"])
E("mass-energy",F,"Relativity","formula","Mass–energy equivalence","E = m c²","Rest energy.",[],"",["relativity"],["time-dilation"])
E("time-dilation",F,"Relativity","formula","Time dilation","Δt = γ Δτ","Moving clocks run slow.",V(("γ","Lorentz factor"),("Δτ","proper time")),"",["relativity"],["length-contraction","lorentz-factor"])
E("length-contraction",F,"Relativity","formula","Length contraction","L = L₀ / γ","Lengths contract along motion.",[],"",["relativity"])
E("lorentz-factor",F,"Relativity","formula","Lorentz factor","γ = 1 / √(1 − v²/c²)","Appears throughout SR.",[],"|v|<c.",["relativity"])
E("relativistic-energy",F,"Relativity","formula","Total relativistic energy","E = γ m c²","Includes rest + kinetic.",[],"",["relativity"])
E("relativistic-momentum",F,"Relativity","formula","Relativistic momentum","p = γ m v","SR momentum.",[],"",["relativity"])
E("binding-energy",F,"Nuclear","formula","Mass defect / binding","E_b = (Δm) c²","Nuclear binding energy.",[],"",["nuclear"])
E("half-life-decay",F,"Nuclear","formula","Radioactive decay","N = N₀ e^{−λt};  T₁/₂ = ln2 / λ","Exponential decay law.",V(("λ","decay constant")),"",["nuclear","decay"])
E("activity-decay",F,"Nuclear","formula","Activity","A = λ N = A₀ e^{−λt}","Decays per unit time.",[],"SI: becquerel.",["nuclear"])

# ───────────────────────────── Chemistry ─────────────────────────────
F="Chemistry"
E("mole-def",F,"Stoichiometry","definition","Mole","1 mol = 6.02214076×10²³ entities","SI amount of substance.",[],"Avogadro's number N_A.",["mole"])
E("molar-mass",F,"Stoichiometry","formula","Mass–mole relation","n = m / M","Moles from mass and molar mass.",V(("M","molar mass")),"",["stoichiometry"])
E("molarity",F,"Solutions","formula","Molarity","M = moles solute / liters solution","Concentration unit.",[],"",["solution"])
E("dilution",F,"Solutions","formula","Dilution equation","M₁ V₁ = M₂ V₂","Moles conserved on dilution.",[],"",["solution"])
E("percent-composition",F,"Stoichiometry","formula","Percent by mass","% = (mass part / mass whole)×100%","Composition percentage.",[],"",["stoichiometry"])
E("empirical-formula-concept",F,"Stoichiometry","procedure","Empirical formula","Convert %→moles→smallest integer ratio","Simplest whole-number ratio of atoms.",[],"",["stoichiometry"])
E("ideal-gas-chem",F,"Gases","law","Ideal gas law (chem)","PV=nRT","Same as physics form.",[],"R=0.082057 L·atm/(mol·K) often used.",["gas"])
E("dalton-partial",F,"Gases","law","Dalton's law","P_total = Σ Pᵢ","Partial pressures add.",[],"",["gas"])
E("graham-effusion",F,"Gases","law","Graham's law","rate₁/rate₂ = √(M₂/M₁)","Effusion/diffusion rates.",[],"",["gas"])
E("hess-law",F,"Thermo chem","law","Hess's law","ΔH_rxn = Σ ΔH_products − Σ ΔH_reactants (formation)","Enthalpies are state functions; path independent.",[],"",["thermo","enthalpy"])
E("keq",F,"Equilibrium","formula","Equilibrium constant","K = [products]^{coeff} / [reactants]^{coeff}","For aA+bB⇌cC+dD (activities/ideal).",[],"Solids/liquids often activity 1.",["equilibrium"],["reaction-quotient"])
E("reaction-quotient",F,"Equilibrium","formula","Reaction quotient","Q uses same form as K with current concentrations","Compare Q to K for direction.",[],"",["equilibrium"])
E("le-chatelier",F,"Equilibrium","concept","Le Chatelier's principle","System shifts to counteract an imposed change","Qualitative equilibrium response.",[],"",["equilibrium"])
E("ph-def",F,"Acids","definition","pH","pH = −log₁₀[H⁺]","Acidity measure (approx).",[],"More precisely a_H+.",["acid","ph"],["poh"])
E("poh",F,"Acids","formula","pOH","pOH = −log₁₀[OH⁻]; pH+pOH=14 (25°C)","Related basicity measure.",[],"At 25°C for pure water K_w=10⁻¹⁴.",["acid"])
E("ka-kb",F,"Acids","formula","Acid/base dissociation","K_a = [H⁺][A⁻]/[HA]; K_b=[OH⁻][BH⁺]/[B]","Weak acid/base constants.",[],"",["acid"])
E("henderson",F,"Acids","formula","Henderson–Hasselbalch","pH = pK_a + log([A⁻]/[HA])","Buffer equation.",[],"",["buffer","acid"])
E("rate-law",F,"Kinetics","formula","Rate law","rate = k [A]^m [B]^n","Empirical dependence on concentrations.",V(("k","rate constant")),"Orders m,n from experiment.",["kinetics"])
E("arrhenius",F,"Kinetics","formula","Arrhenius equation","k = A e^{−E_a/(RT)}","Temperature dependence of rate constants.",V(("E_a","activation energy")),"",["kinetics"])
E("first-order-kinetics",F,"Kinetics","formula","First-order integrated rate","ln[A]=ln[A]₀ − k t; t₁/₂=ln2/k","Exponential decay kinetics.",[],"",["kinetics"])
E("beer-lambert",F,"Spectroscopy","law","Beer–Lambert law","A = ε l c","Absorbance proportional to concentration.",V(("ε","molar absorptivity")),"",["spectroscopy"])
E("nernst",F,"Electrochemistry","formula","Nernst equation","E = E° − (RT/nF) ln Q","Cell potential under nonstandard conditions.",[],"",["electrochemistry"])
E("faraday-electrolysis",F,"Electrochemistry","formula","Faraday electrolysis","m = (M I t)/(n F) / related charge forms","Mass deposited vs charge.",V(("F","Faraday constant")),"",["electrochemistry"])

# ───────────────────────────── Biology ─────────────────────────────
F="Biology & Life Sciences"
E("hardy-weinberg",F,"Genetics","formula","Hardy–Weinberg","p² + 2pq + q² = 1","Genotype frequencies under ideal conditions.",V(("p,q","allele frequencies")),"",["genetics"])
E("mendel-mono",F,"Genetics","concept","Mendelian monohybrid ratio","3:1 phenotypic (dominant complete) in F2","Classic segregation ratio.",[],"",["genetics"])
E("mendel-dihybrid",F,"Genetics","concept","Mendelian dihybrid ratio","9:3:3:1 phenotypic for two independent genes","Independent assortment.",[],"",["genetics"])
E("pop-growth-exp",F,"Ecology","formula","Exponential population growth","dN/dt = r N;  N=N₀ e^{rt}","Unlimited growth model.",V(("r","intrinsic rate")),"",["ecology","growth"])
E("pop-growth-logistic",F,"Ecology","formula","Logistic growth","dN/dt = r N (1−N/K)","Growth with carrying capacity.",V(("K","carrying capacity")),"",["ecology"])
E("mark-recapture",F,"Ecology","formula","Lincoln–Petersen index","N ≈ M n / R","Estimate population from mark–recapture.",V(("M","marked initially"),("n","captured second"),("R","recaptured marked")),"",["ecology"])
E("bmi",F,"Physiology","formula","Body mass index","BMI = mass_kg / height_m²","Simple body-mass index.",[],"Screening metric, not diagnosis.",["physiology"])
E("cardiac-output",F,"Physiology","formula","Cardiac output","CO = HR × SV","Heart rate times stroke volume.",[],"",["physiology"])
E("map-blood",F,"Physiology","formula","Mean arterial pressure (approx)","MAP ≈ DP + ⅓(SP−DP)","Approx mean arterial pressure.",[],"",["physiology"])
E("michaelis-menten",F,"Biochem","formula","Michaelis–Menten","v = V_max [S] / (K_m + [S])","Enzyme kinetics (simple).",V(("K_m","Michaelis constant")),"",["enzyme","biochem"])
E("henderson-blood",F,"Biochem","formula","Blood bicarbonate buffer","pH = 6.1 + log([HCO₃⁻]/(0.03 P_CO₂))","Physiological Henderson–Hasselbalch form.",[],"",["buffer","physiology"])
E("allometric",F,"Scaling","concept","Allometric scaling","Y = a M^b","Trait scales as power of body mass.",[],"",["biology","scaling"])
E("doubling-time-bio",F,"Growth","formula","Doubling time","T_d = ln2 / r","For exponential growth rate r.",[],"",["growth"])
E("shannon-biodiversity",F,"Ecology","formula","Shannon diversity index","H' = −Σ pᵢ ln pᵢ","Biodiversity entropy-like index.",[],"",["ecology","diversity"])

# ───────────────────────────── Astronomy ─────────────────────────────
F="Astronomy"
E("kepler-3",F,"Orbits","law","Kepler's third law","P² ∝ a³;  P² = (4π²/GM) a³","Period–semimajor axis relation.",V(("a","semimajor axis"),("P","period")),"",["kepler","orbit"])
E("kepler-2",F,"Orbits","law","Kepler's second law","Equal areas in equal times","Angular momentum conservation statement.",[],"",["kepler"])
E("kepler-1",F,"Orbits","law","Kepler's first law","Orbits are ellipses with the sun at a focus","Ellipse geometry of orbits.",[],"",["kepler"])
E("vis-viva",F,"Orbits","formula","Vis-viva equation","v² = GM(2/r − 1/a)","Speed on a Keplerian orbit.",[],"",["orbit"])
E("parsec-def",F,"Distance","definition","Parsec","Distance at which 1 AU subtends 1 arcsecond","≈3.26 ly.",[],"",["distance"])
E("distance-modulus",F,"Distance","formula","Distance modulus","m − M = 5 log₁₀(d_pc) − 5","Relates apparent/absolute magnitude to distance.",[],"",["magnitude"])
E("flux-luminosity",F,"Radiation","formula","Flux–luminosity","F = L / (4π d²)","Inverse-square flux.",[],"",["radiation"])
E("wien-law",F,"Radiation","law","Wien's displacement law","λ_max T = b","Peak wavelength vs temperature.",V(("b","Wien's constant")),"",["radiation"])
E("stefan-boltzmann",F,"Radiation","law","Stefan–Boltzmann law","L = 4π R² σ T⁴","Blackbody luminosity.",[],"",["radiation"])
E("hubble-law",F,"Cosmology","law","Hubble–Lemaître law","v = H₀ d","Recession velocity vs distance.",V(("H₀","Hubble constant")),"",["cosmology"])
E("schwarzschild",F,"Relativity","formula","Schwarzschild radius","r_s = 2 G M / c²","Event horizon radius (nonrotating).",[],"",["black-hole"])
E("small-angle-astro",F,"Geometry","formula","Small-angle size","θ ≈ s / d (θ in radians)","Angular size relation.",[],"",["astronomy"])

# ───────────────────────────── Earth ─────────────────────────────
F="Earth & Environmental Science"
E("density-earth",F,"Properties","formula","Density","ρ = m / V","Mass per volume.",[],"SI: kg/m³.",["density"])
E("pressure-hydrostatic",F,"Fluids","formula","Hydrostatic pressure","P = P₀ + ρ g h","Pressure with depth in a static fluid.",[],"",["pressure"],["atm-pressure"])
E("atm-pressure",F,"Atmosphere","constant","Standard atmosphere","1 atm = 101325 Pa = 760 mmHg","Reference pressure.",[],"",["pressure","constant"])
E("ideal-lapse",F,"Atmosphere","concept","Environmental lapse rate","Temperature typically falls with altitude in troposphere","≈6.5 °C/km average environmental lapse rate.",[],"",["atmosphere"])
E("coriolis-concept",F,"Dynamics","concept","Coriolis effect","Moving objects deflect due to Earth's rotation","Right in NH, left in SH.",[],"",["earth","dynamics"])
E("richter-energy",F,"Seismology","formula","Earthquake energy (approx)","log₁₀ E ≈ 4.8 + 1.5 M","Energy vs magnitude (order-of-magnitude).",[],"Empirical; conventions vary.",["earthquake"])
E("richter-amp",F,"Seismology","formula","Magnitude from amplitude (local)","M_L = log₁₀ A − log₁₀ A₀(δ)","Local magnitude definition family.",[],"",["earthquake"])
E("ph-water-quality",F,"Environment","concept","Water pH","Neutral ≈7; acid <7; base >7 (25°C)","Common water-quality measure.",[],"",["environment"])
E("beers-env",F,"Environment","law","Beer–Lambert (env)","A=εlc used in water/air pollutant assays","Spectrophotometric concentration estimates.",[],"",["environment"])
E("carbon-dating",F,"Dating","formula","Radiocarbon dating","t = (T₁/₂/ln2) ln(N₀/N)","Age from remaining ¹⁴C fraction.",[],"",["dating","nuclear"])
E("soil-void-ratio",F,"Geotech","formula","Void ratio","e = V_void / V_solids","Soil phase relationship.",[],"",["geotech"])
E("porosity",F,"Geotech","formula","Porosity","n = V_void / V_total","Fraction of void volume.",[],"",["geotech"])

print("count after earth", len(entries))

# ───────────────────────────── EE ─────────────────────────────
F="Electrical Engineering"
E("rms-sine",F,"AC","formula","RMS of sine wave","V_rms = V_peak / √2","Effective DC-equivalent voltage.",[],"",["ac"])
E("impedance",F,"AC","definition","Impedance","Z = R + jX","Complex generalization of resistance.",[],"SI: ohm.",["ac","impedance"])
E("reactance-l",F,"AC","formula","Inductive reactance","X_L = ω L = 2π f L","Opposition of an inductor to AC.",[],"",["ac","inductor"])
E("reactance-c",F,"AC","formula","Capacitive reactance","X_C = 1/(ω C)","Opposition of a capacitor to AC.",[],"",["ac","capacitor"])
E("series-rlc-z",F,"AC","formula","Series RLC impedance","Z = R + j(ωL − 1/(ωC))","Series combination.",[],"",["ac"])
E("resonance-series",F,"AC","formula","Series resonance","ω₀ = 1/√(LC)","X_L = X_C.",[],"",["ac","resonance"])
E("power-factor",F,"AC","formula","Power factor","pf = cos φ = P / |S|","Real power over apparent power.",[],"",["ac","power"])
E("complex-power",F,"AC","formula","Complex power","S = P + jQ = V_rms I_rms*","Apparent power phasor.",[],"",["ac","power"])
E("decibel-power",F,"Signals","formula","Power decibels","G_dB = 10 log₁₀(P₂/P₁)","Logarithmic power ratio.",[],"",["db"])
E("decibel-voltage",F,"Signals","formula","Voltage decibels","G_dB = 20 log₁₀(V₂/V₁)","Logarithmic amplitude ratio (same Z).",[],"",["db"])
E("cutoff-rc",F,"Filters","formula","RC low-pass cutoff","f_c = 1/(2π R C)","−3 dB frequency.",[],"",["filter"])
E("fft-concept",F,"Signals","concept","Fourier transform / FFT","Represents signals as frequency components","FFT is a fast DFT algorithm.",[],"",["signal","fourier"])
E("sampling-nyquist",F,"Signals","theorem","Nyquist–Shannon sampling","Sample rate > 2 f_max to avoid aliasing","Bandlimited sampling theorem.",[],"",["signal","sampling"])
E("opamp-inverting",F,"Op-amps","formula","Inverting amplifier gain","G = −R_f / R_in","Ideal op-amp inverting config.",[],"",["opamp"])
E("opamp-noninv",F,"Op-amps","formula","Noninverting amplifier gain","G = 1 + R_f/R_g","Ideal noninverting config.",[],"",["opamp"])
E("max-power-transfer",F,"Circuits","theorem","Maximum power transfer","R_load = |R_thevenin| (resistive case R_L=R_th)","Matched load for max power.",[],"",["circuit"])
E("three-phase-power",F,"Power","formula","Balanced 3-phase power","P = √3 V_L I_L cosφ","Total real power.",[],"",["power","three-phase"])

# ───────────────────────────── ME ─────────────────────────────
F="Mechanical Engineering"
E("stress",F,"Strength","formula","Normal stress","σ = F / A","Force per area.",[],"SI: Pa.",["stress"],["strain","youngs-modulus"])
E("strain",F,"Strength","formula","Engineering strain","ε = ΔL / L₀","Relative deformation.",[],"",["strain"])
E("youngs-modulus",F,"Strength","formula","Young's modulus","E = σ / ε (elastic)","Stiffness in uniaxial tension.",[],"",["elasticity"])
E("shear-stress",F,"Strength","formula","Shear stress","τ = F / A","Tangential force per area.",[],"",["stress"])
E("poisson",F,"Strength","formula","Poisson's ratio","ν = −ε_lateral / ε_axial","Lateral vs axial strain.",[],"",["elasticity"])
E("hooke-3d-uniaxial",F,"Strength","formula","Uniaxial Hooke's law","σ = E ε","Linear elastic material law.",[],"",["elasticity"])
E("thermal-expansion",F,"Thermal","formula","Linear thermal expansion","ΔL = α L₀ ΔT","Length change with temperature.",V(("α","expansion coefficient")),"",["thermal"])
E("conduction-fourier",F,"Heat transfer","law","Fourier's law","q = −k ∇T","Heat flux proportional to temperature gradient.",V(("k","thermal conductivity")),"",["heat-transfer"])
E("convection-newtons",F,"Heat transfer","law","Newton's law of cooling","q = h A (T_s − T_∞)","Convective heat transfer.",V(("h","heat transfer coeff")),"",["heat-transfer"])
E("radiation-net",F,"Heat transfer","formula","Net radiation (gray body approx)","q = ε σ A (T⁴ − T_sur⁴)","Radiative exchange approx.",[],"",["heat-transfer"])
E("efficiency-mech",F,"Machines","formula","Mechanical efficiency","η = W_out / W_in","Useful over input work/energy.",[],"",["efficiency"])
E("gear-ratio",F,"Machines","formula","Gear ratio","τ₂/τ₁ ≈ N₂/N₁; ω₁/ω₂ ≈ N₂/N₁","Ideal gear relations.",[],"",["gears"])
E("buckling-euler",F,"Stability","formula","Euler buckling (pinned–pinned)","P_cr = π² E I / L²","Critical load for slender column.",[],"",["buckling"])
E("beam-bending",F,"Beams","formula","Flexure formula","σ = M y / I","Bending stress.",V(("M","bending moment"),("I","2nd moment of area")),"",["beam"])
E("torsion-shaft",F,"Torsion","formula","Torsion formula","τ = T r / J","Shear stress in circular shaft.",V(("J","polar moment")),"",["torsion"])
E("sfm-machining",F,"Manufacturing","formula","Cutting speed","v = π D N","Surface speed from diameter and rpm.",[],"",["manufacturing"])

# ───────────────────────────── Civil ─────────────────────────────
F="Civil & Structural Engineering"
E("beam-reaction-simple",F,"Statics","formula","Simple beam reactions (center load)","R_A = R_B = P/2","Symmetric simply supported beam.",[],"",["statics","beam"])
E("moment-force",F,"Statics","formula","Moment of a force","M = F d","Perpendicular lever arm d.",[],"",["statics"])
E("centroid-composite",F,"Statics","procedure","Composite centroid","x̄ = Σ(Aᵢ xᵢ)/Σ Aᵢ","Area-weighted average.",[],"",["statics"])
E("moment-inertia-rect",F,"Properties","formula","I of rectangle (centroidal)","I = b h³ / 12","About axis through center parallel to base.",[],"",["inertia"])
E("parallel-axis",F,"Properties","theorem","Parallel-axis theorem","I = I_cm + A d²","Shift second moment to parallel axis.",[],"",["inertia"])
E("factor-of-safety",F,"Design","formula","Factor of safety","FS = strength / allowable (or failure load / working load)","Design margin definition (context-dependent).",[],"",["design"])
E("soil-bearing",F,"Geotech","concept","Allowable bearing pressure","q_all = q_ult / FS","Foundation bearing design concept.",[],"",["geotech"])
E("hydrostatic-force-plane",F,"Hydraulics","formula","Force on plane submerged surface","F = ρ g h_c A","h_c = depth of centroid.",[],"",["hydraulics"])
E("manning",F,"Hydraulics","formula","Manning equation","V = (1/n) R^{2/3} S^{1/2}","Open-channel flow velocity (SI form).",V(("n","Manning roughness"),("R","hydraulic radius"),("S","slope")),"",["hydraulics","open-channel"])
E("continuity-open",F,"Hydraulics","formula","Continuity (incompressible)","Q = A V","Discharge equals area times velocity.",[],"",["hydraulics"],["bernoulli"])
E("truss-method-joints",F,"Structures","procedure","Method of joints","ΣFₓ=0, ΣFᵧ=0 at each joint","Analyze truss member forces.",[],"",["truss"])
E("deflection-cantilever-point",F,"Beams","formula","Cantilever tip deflection (point load)","δ = P L³ / (3 E I)","End load on cantilever.",[],"",["beam","deflection"])
E("deflection-simple-center",F,"Beams","formula","Simple beam midspan deflection","δ = P L³ / (48 E I)","Center point load.",[],"",["beam","deflection"])

# ───────────────────────────── Fluids ─────────────────────────────
F="Fluid Mechanics"
E("density-fluid",F,"Properties","formula","Fluid density","ρ = m/V","Mass density.",[],"",["fluid"])
E("specific-weight",F,"Properties","formula","Specific weight","γ = ρ g","Weight per volume.",[],"",["fluid"])
E("viscosity-newton",F,"Properties","law","Newton's law of viscosity","τ = μ du/dy","Newtonian fluid shear.",V(("μ","dynamic viscosity")),"",["viscosity"])
E("reynolds",F,"Dimensionless","formula","Reynolds number","Re = ρ V L / μ = V L / ν","Inertia vs viscous forces.",[],"Laminar/turbulent indicator.",["reynolds"])
E("bernoulli",F,"Energy","formula","Bernoulli equation","P/ρ + g z + V²/2 = const","Along a streamline (ideal steady flow).",[],"Incompressible, inviscid, steady.",["bernoulli"])
E("continuity-fluid",F,"Conservation","formula","Continuity (1D)","A₁ V₁ = A₂ V₂","Incompressible volume flow conservation.",[],"",["continuity"])
E("volume-flow",F,"Basics","formula","Volume flow rate","Q = A V","Discharge.",[],"SI: m³/s.",["flow"])
E("mass-flow",F,"Basics","formula","Mass flow rate","ṁ = ρ A V","Mass per time.",[],"",["flow"])
E("pressure-pascal",F,"Statics","law","Pascal's principle","Pressure change transmitted undiminished in confined fluid","Hydraulics basis.",[],"",["pressure"])
E("buoyancy",F,"Statics","law","Archimedes' principle","F_b = ρ_fluid V_displaced g","Buoyant force.",[],"",["buoyancy"])
E("orifice-torricelli",F,"Flow","formula","Torricelli's theorem","V = √(2 g h)","Ideal efflux speed from depth h.",[],"",["flow"])
E("head-loss-darcy",F,"Pipe flow","formula","Darcy–Weisbach head loss","h_f = f (L/D) V²/(2g)","Frictional head loss in pipes.",V(("f","friction factor")),"",["pipe"])
E("froude",F,"Dimensionless","formula","Froude number","Fr = V / √(g L)","Inertia vs gravity (free surface).",[],"",["open-channel"])
E("mach",F,"Compressible","formula","Mach number","M = V / a","Speed relative to sound speed a.",[],"",["compressible"])
E("navier-stokes-concept",F,"Governing","concept","Navier–Stokes equations","Momentum equations for viscous fluids","Full PDE system; analytical solutions rare.",[],"",["fluid","pde"])

# ───────────────────────────── Finance ─────────────────────────────
F="Finance & Economics"
E("simple-interest",F,"Interest","formula","Simple interest","I = P r t;  A = P(1+r t)","Interest on principal only.",V(("P","principal"),("r","rate"),("t","time")),"",["interest"])
E("compound-interest",F,"Interest","formula","Compound interest","A = P (1+r/n)^{n t}","Compounded n times per year.",[],"",["interest"],["continuous-compound"])
E("continuous-compound",F,"Interest","formula","Continuous compounding","A = P e^{r t}","Limit of infinite compounding.",[],"",["interest"])
E("effective-rate",F,"Interest","formula","Effective annual rate","EAR = (1+r/n)^n − 1","True annual yield.",[],"",["interest"])
E("pv-single",F,"Valuation","formula","Present value (single sum)","PV = FV / (1+r)^t","Discount a future amount.",[],"",["pv"])
E("annuity-pv",F,"Valuation","formula","PV of ordinary annuity","PV = C [1 − (1+r)^{−n}]/r","Level payment stream.",V(("C","payment")),"",["annuity"])
E("annuity-fv",F,"Valuation","formula","FV of ordinary annuity","FV = C [(1+r)^n − 1]/r","Future value of level deposits.",[],"",["annuity"])
E("loan-payment",F,"Loans","formula","Amortizing loan payment","PMT = P r(1+r)^n / [(1+r)^n − 1]","Fixed payment for principal P.",[],"r = periodic rate.",["loan"])
E("npv",F,"Valuation","formula","Net present value","NPV = Σ CF_t / (1+r)^t − CapEx","Project valuation.",[],"",["npv","investment"])
E("irr-concept",F,"Valuation","definition","Internal rate of return","r such that NPV=0","Break-even discount rate.",[],"",["irr"])
E("roi",F,"Performance","formula","Return on investment","ROI = (Gain − Cost)/Cost","Simple return metric.",[],"",["roi"])
E("cagr",F,"Performance","formula","CAGR","CAGR = (EV/BV)^{1/n} − 1","Compound annual growth rate.",[],"",["growth"])
E("rule-72",F,"Interest","formula","Rule of 72","Doubling time ≈ 72 / (100 r%)","Quick doubling estimate.",[],"Approximate.",["interest"])
E("gdp-identity",F,"Macro","formula","GDP expenditure identity","Y = C + I + G + (X − M)","National accounts identity.",[],"",["macro","gdp"])
E("fisher-equation",F,"Macro","formula","Fisher equation","1+i = (1+r)(1+π) ≈ i ≈ r+π","Nominal vs real interest.",[],"",["macro","inflation"])
E("elasticity-demand",F,"Micro","formula","Price elasticity of demand","ε = (%ΔQ) / (%ΔP)","Responsiveness of quantity to price.",[],"",["micro","elasticity"])
E("profit-max",F,"Micro","concept","Profit maximization","MR = MC","Optimal output condition (standard model).",[],"",["micro"])
E("ev-finance",F,"Risk","formula","Expected value","E = Σ pᵢ xᵢ","Probability-weighted average payoff.",[],"",["risk"])

# ───────────────────────────── CS ─────────────────────────────
F="Computer Science"
E("big-o-cs",F,"Complexity","definition","Big-O (CS)","Upper bound on growth of time/space","Asymptotic complexity notation.",[],"",["complexity"])
E("common-complexities",F,"Complexity","table","Common complexity classes","O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!)","Typical algorithm growth rates.",[],"",["complexity"])
E("log-laws-algo",F,"Algorithms","identity","Log in divide-and-conquer","Depth of binary split ≈ log₂ n","Appears in binary search, trees.",[],"",["algorithms"])
E("binary-search",F,"Algorithms","concept","Binary search","O(log n) search on sorted arrays","Halve the search space each step.",[],"",["algorithms"])
E("hashing-concept",F,"Data structures","concept","Hash table average lookup","Average O(1); worst O(n) with collisions","Depends on hash quality/load factor.",[],"",["data-structures"])
E("graph-bfs-dfs",F,"Algorithms","concept","BFS and DFS","Graph traversal in O(V+E) time","Breadth-first vs depth-first search.",[],"",["graph","algorithms"])
E("dijkstra-concept",F,"Algorithms","concept","Dijkstra's algorithm","Shortest paths from a source (nonnegative weights)","Classic graph algorithm.",[],"",["graph"])
E("dynamic-programming",F,"Algorithms","concept","Dynamic programming","Solve overlapping subproblems with memoization/tabulation","Optimal substructure required.",[],"",["algorithms"])
E("np-complete-concept",F,"Complexity","concept","NP-completeness","Hardest problems in NP under poly-time reductions","No known poly-time algorithms; P vs NP open.",[],"",["complexity"])
E("boolean-algebra-id",F,"Logic","identity","Boolean absorption","A ∨ (A ∧ B) = A; A ∧ (A ∨ B) = A","Boolean algebra identity.",[],"",["boolean"])
E("two-complement",F,"Representation","concept","Two's complement","Negate by invert bits + 1","Standard signed integer representation.",[],"",["binary"])
E("bit-count",F,"Representation","formula","Number of n-bit values","2ⁿ distinct patterns","Unsigned range 0..2ⁿ−1.",[],"",["binary"])
E("entropy-cs",F,"Info","concept","Entropy in CS","Uncertainty / information content of a source","Connects to compression limits.",[],"",["information"],["shannon-entropy"])
E("rsa-idea",F,"Crypto","concept","RSA (idea)","n=pq; exponents e,d with ed≡1 mod φ(n)","Public-key encryption based on factoring hardness.",[],"",["crypto","number-theory"])
E("floating-ieee-concept",F,"Representation","concept","IEEE-754 floating point","Value ≈ (−1)^s × 1.mantissa × 2^{exp−bias}","Binary floating representation.",[],"",["floating-point"])

# ───────────────────────────── Information Theory ─────────────────────────────
F="Information Theory"
E("shannon-entropy",F,"Entropy","formula","Shannon entropy","H(X)= −Σ p(x) log₂ p(x)","Average information per symbol (bits if log₂).",[],"",["entropy","information"])
E("joint-entropy",F,"Entropy","formula","Joint entropy","H(X,Y)= −Σ p(x,y) log p(x,y)","Entropy of a pair.",[],"",["entropy"])
E("conditional-entropy",F,"Entropy","formula","Conditional entropy","H(X|Y)=H(X,Y)−H(Y)","Uncertainty in X given Y.",[],"",["entropy"])
E("mutual-info",F,"Entropy","formula","Mutual information","I(X;Y)=H(X)−H(X|Y)=H(X)+H(Y)−H(X,Y)","Shared information between X and Y.",[],"",["information"])
E("kl-divergence",F,"Divergence","formula","KL divergence","D_KL(P∥Q)=Σ P log(P/Q)","Relative entropy; not symmetric.",[],"",["information"])
E("channel-capacity",F,"Channels","formula","Channel capacity","C = max_{p(x)} I(X;Y)","Max reliable transmission rate.",[],"",["channel"])
E("shannon-awgn",F,"Channels","formula","AWGN capacity","C = B log₂(1 + S/N)","Shannon–Hartley theorem.",V(("B","bandwidth"),("S/N","SNR")),"",["channel","shannon"])
E("source-coding",F,"Coding","theorem","Source coding theorem","Average code length ≥ H(X)","Compression limit.",[],"",["coding","compression"])
E("huffman-concept",F,"Coding","concept","Huffman coding","Optimal prefix code for known symbol probabilities","Builds tree by merging least probable.",[],"",["coding"])
E("hamming-distance",F,"Coding","definition","Hamming distance","Number of differing positions between strings","Error detection/correction metric.",[],"",["coding"])
E("parity-bit",F,"Coding","concept","Parity bit","Add bit to make count of 1s even/odd","Simple single-bit error detection.",[],"",["coding"])

# ───────────────────────────── Constants & Units ─────────────────────────────
F="Constants & Units"
constants = [
 ("c-light","Speed of light in vacuum","c","2.99792458×10⁸ m/s","Exact SI defining constant (since 2019 system)."),
 ("h-planck","Planck constant","h","6.62607015×10⁻³⁴ J·s","Exact SI defining constant."),
 ("e-charge","Elementary charge","e","1.602176634×10⁻¹⁹ C","Exact SI defining constant."),
 ("k-boltzmann","Boltzmann constant","k","1.380649×10⁻²³ J/K","Exact SI defining constant."),
 ("n-avogadro","Avogadro constant","N_A","6.02214076×10²³ mol⁻¹","Exact SI defining constant."),
 ("g-grav-const","Gravitational constant","G","6.67430×10⁻¹¹ m³/(kg·s²)","CODATA recommended (not exact)."),
 ("g-earth","Standard gravity","g₀","9.80665 m/s²","Conventional standard acceleration."),
 ("eps0","Vacuum permittivity","ε₀","≈8.8541878128×10⁻¹² F/m","Related to μ₀ and c."),
 ("mu0","Vacuum permeability","μ₀","4π×10⁻⁷ N·A⁻² (historical exact; now measured)","In SI-2019, μ₀ is determined experimentally."),
 ("gas-r","Molar gas constant","R","R = N_A k ≈ 8.314462618 J/(mol·K)","Ideal gas constant."),
 ("faraday-c","Faraday constant","F","F = N_A e ≈ 96485.3321 C/mol","Charge per mole of electrons."),
 ("stefan-const","Stefan–Boltzmann constant","σ","≈5.670374419×10⁻⁸ W/(m²·K⁴)","Blackbody radiation constant."),
 ("electron-mass","Electron mass","m_e","≈9.1093837×10⁻³¹ kg","Rest mass of electron."),
 ("proton-mass","Proton mass","m_p","≈1.6726219×10⁻²⁷ kg","Rest mass of proton."),
 ("atomic-mass-u","Atomic mass unit","u","≈1.660539×10⁻²⁷ kg","1/12 mass of ¹²C atom."),
 ("eV","Electronvolt","eV","1 eV = 1.602176634×10⁻¹⁹ J","Energy unit (exact via e)."),
 ("atm-pa","Standard atmosphere","atm","101325 Pa","Exact conventional value."),
 ("mmHg-torr","Torr / mmHg","Torr","1 Torr ≈ 133.322 Pa","Pressure unit."),
 ("au-dist","Astronomical unit","au","1.495978707×10¹¹ m","Exact by definition (2012+)."),
 ("ly","Light-year","ly","≈9.4607×10¹⁵ m","Distance light travels in one Julian year."),
]
for cid,name,sym,val,desc in constants:
    E(cid,F,"Physical constants","constant",name,f"{sym} = {val}",desc,V((sym,"symbol")),"",["constant",sym.lower().replace("₀","").replace("₀","")])

prefixes = [
 ("yotta","Y",24),("zetta","Z",21),("exa","E",18),("peta","P",15),("tera","T",12),
 ("giga","G",9),("mega","M",6),("kilo","k",3),("hecto","h",2),("deka","da",1),
 ("deci","d",-1),("centi","c",-2),("milli","m",-3),("micro","μ",-6),("nano","n",-9),
 ("pico","p",-12),("femto","f",-15),("atto","a",-18),("zepto","z",-21),("yocto","y",-24),
]
for name,sym,exp in prefixes:
    E(f"si-prefix-{name}",F,"SI prefixes","table",f"SI prefix {name}",f"{sym} = 10^{exp}",f"SI prefix {name} ({sym}) multiplies by 10^{exp}.",V((sym,name)),"",["si","prefix"])

derived = [
 ("newton","Force","N","kg·m/s²","Force."),
 ("joule","Energy","J","N·m = kg·m²/s²","Energy/work."),
 ("watt","Power","W","J/s","Power."),
 ("pascal","Pressure","Pa","N/m²","Pressure/stress."),
 ("hertz","Frequency","Hz","1/s","Frequency."),
 ("coulomb","Charge","C","A·s","Electric charge."),
 ("volt","Potential","V","J/C","Electric potential."),
 ("ohm-unit","Resistance","Ω","V/A","Electric resistance."),
 ("farad","Capacitance","F","C/V","Capacitance."),
 ("henry","Inductance","H","Wb/A","Inductance."),
 ("weber","Magnetic flux","Wb","V·s","Magnetic flux."),
 ("tesla","Magnetic field","T","Wb/m²","Magnetic flux density."),
 ("siemens","Conductance","S","1/Ω","Electric conductance."),
 ("becquerel","Activity","Bq","1/s","Radioactivity."),
 ("gray","Absorbed dose","Gy","J/kg","Absorbed dose."),
 ("sievert","Dose equivalent","Sv","J/kg","Dose equivalent."),
]
for did,name,sym,expr,desc in derived:
    E(f"si-unit-{did}",F,"SI derived units","definition",f"SI unit: {name}",f"1 {sym} = {expr}",desc,V((sym,name)),"",["si","unit"])

E("sig-figs",F,"Measurement","procedure","Significant figures","Report digits reflecting measurement precision","Rules for arithmetic with sig figs.",[],"",["measurement","error"])
E("percent-error",F,"Measurement","formula","Percent error","% error = |experimental−accepted|/|accepted| × 100%","Accuracy metric vs accepted value.",[],"",["measurement","error"])
E("percent-diff",F,"Measurement","formula","Percent difference","% diff = |a−b|/((a+b)/2) × 100%","Relative disagreement of two values.",[],"",["measurement"])
E("propagation-add",F,"Measurement","formula","Error propagation (sums)","δ(x±y) ≈ √(δx²+δy²) (independent)","Uncorrelated uncertainties.",[],"",["error"])
E("propagation-mult",F,"Measurement","formula","Error propagation (products)","δq/|q| ≈ √((δx/x)²+(δy/y)²) for q=xy or x/y","Relative uncertainties add in quadrature.",[],"",["error"])
E("scientific-notation",F,"Measurement","definition","Scientific notation","a × 10ⁿ with 1≤|a|<10","Compact representation of large/small numbers.",[],"",["notation"])
E("order-of-magnitude",F,"Measurement","concept","Order of magnitude","Nearest power of ten characterizing a scale","Rough comparison tool.",[],"",["estimation"])
E("dimensional-analysis",F,"Measurement","procedure","Dimensional analysis","Check/derive relations by matching base dimensions","Consistency and scaling arguments.",[],"",["units"])

# ─── Validate all fields used ───
field_names = {f[1] for f in FIELDS}
used = {e["field"] for e in entries}
missing = field_names - used
extra = used - field_names
if missing:
    raise SystemExit(f"Missing fields: {missing}")
if extra:
    raise SystemExit(f"Unknown fields: {extra}")

catalog = {
    "version": "1.0.0",
    "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "fields": [
        {"id": fid, "name": name, "blurb": blurb, "color": color}
        for fid, name, blurb, color in FIELDS
    ],
    "entries": entries,
}

OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
OUT_JSON.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
OUT_JS.write_text(
    "/* Auto-generated by scripts/build_reference_data.py — do not edit by hand */\n"
    "window.MATHTOOLS_REFERENCE = "
    + json.dumps(catalog, ensure_ascii=False, indent=2)
    + ";\n",
    encoding="utf-8",
)

# Thin Node wrapper for npm script compatibility
OUT_GEN_JS.write_text(
    """#!/usr/bin/env node
/** Regenerate reference data via the Python builder. */
const { spawnSync } = require("child_process");
const path = require("path");
const res = spawnSync("python3", [path.join(__dirname, "build_reference_data.py")], {
  stdio: "inherit",
});
process.exit(res.status == null ? 1 : res.status);
""",
    encoding="utf-8",
)

# Summary
from collections import Counter
counts = Counter(e["field"] for e in entries)
print(f"Wrote {len(entries)} entries across {len(FIELDS)} fields")
for name, n in sorted(counts.items(), key=lambda x: (-x[1], x[0])):
    print(f"  {n:4d}  {name}")
print(f"JSON: {OUT_JSON}")
print(f"JS:   {OUT_JS}")
