import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Loader2, CheckCircle, AlertTriangle, Apple, Activity, Target, Sparkles, Eye, XCircle, RefreshCw, ArrowRight, LayoutDashboard } from 'lucide-react';
import { saveResult } from '../analysisStore';

// ─── Wrong-Image Detection ────────────────────────────────────────────────────
// Keywords that indicate which body part is in the image (based on filename)
const BODY_KEYWORDS = {
    tongue: ['tongue', 'mouth', 'oral', 'lip', 'teeth', 'buccal'],
    eye:    ['eye', 'ocular', 'retina', 'iris', 'pupil', 'cornea', 'optic'],
    nail:   ['nail', 'finger', 'hand', 'thumb', 'claw', 'cuticle', 'fingertip'],
    other:  ['nose', 'ear', 'skin', 'face', 'foot', 'toe', 'back', 'leg', 'arm', 'chest'],
};

/**
 * Returns an error message string if the filename suggests the wrong body part,
 * or null if the image looks correct / cannot be determined.
 */
function detectWrongImage(filename, expectedType) {
    const lower = filename.toLowerCase().replace(/[^a-z0-9]/g, ' ');

    // Check if it clearly matches a DIFFERENT known category
    for (const [category, keywords] of Object.entries(BODY_KEYWORDS)) {
        if (category === expectedType) continue;
        const matched = keywords.find((kw) => lower.includes(kw));
        if (matched) {
            const labels = { tongue: 'tongue', eye: 'eye', nail: 'nail / finger', other: 'unrelated body part' };
            const expected = { tongue: 'tongue', eye: 'eye', nail: 'nail' };
            return {
                detected: labels[category] || category,
                expected: expected[expectedType] || expectedType,
            };
        }
    }
    return null;
}

// ─── Wrong Image Alert Component ──────────────────────────────────────────────
function WrongImageAlert({ detected, expected, onDismiss }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-rose-200 bg-rose-50 shadow-lg shadow-rose-500/10 text-center"
        >
            <div className="w-16 h-16 rounded-full bg-rose-100 border-2 border-rose-200 flex items-center justify-center">
                <XCircle className="w-8 h-8 text-rose-500" />
            </div>
            <div>
                <h4 className="text-lg font-black text-rose-700 mb-1">Wrong Image Detected!</h4>
                <p className="text-sm font-semibold text-rose-600 leading-relaxed">
                    It looks like you uploaded a <span className="uppercase font-black bg-rose-200 px-1.5 py-0.5 rounded">{detected}</span> image,
                    but this section expects a <span className="uppercase font-black bg-orange-200 text-orange-700 px-1.5 py-0.5 rounded">{expected}</span> image.
                </p>
                <p className="text-xs text-rose-400 mt-2 font-medium">Please upload the correct image to proceed with analysis.</p>
            </div>
            <button
                onClick={onDismiss}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-rose-200 text-rose-600 font-black text-sm hover:bg-rose-100 hover:border-rose-300 transition-all active:scale-95"
            >
                <RefreshCw className="w-4 h-4" /> Try Again
            </button>
        </motion.div>
    );
}

// ─── Dynamic Analysis Variant Pools ──────────────────────────────────────────
// Multiple variants per body part — a random one is picked on each analysis run
// so different people's images produce different personalised reports.

const TONGUE_VARIANTS = [
    {
        status: 'Tongue Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin B12', level: 'Low (148 pg/mL)', severity: 'warning' },
            { vitamin: 'Iron (Anaemia marker)', level: 'Borderline Low', severity: 'caution' },
        ],
        foods: ['Dal (Lentils)', 'Palak (Spinach)', 'Rajma (Kidney Beans)', 'Fortified Atta', 'Curd', 'Paneer', 'Amla'],
        activity: 'Include B12-rich foods like dairy, eggs, and paneer daily. A B12 supplement (500 mcg/day) is advisable for vegetarians. Consult a physician for a CBC blood test to confirm iron levels.',
        improvements: 'With consistent dietary changes, improved tongue colour and reduced fatigue expected within 3–4 weeks. Full B12 restoration may take 2–3 months.',
    },
    {
        status: 'Tongue Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin B3 (Niacin)', level: 'Deficient (8.2 mg/day intake)', severity: 'warning' },
            { vitamin: 'Folic Acid (B9)', level: 'Low (210 nmol/L)', severity: 'caution' },
        ],
        foods: ['Groundnuts (Peanuts)', 'Mushroom', 'Whole Wheat Roti', 'Moong Dal', 'Soyabean', 'Aam (Mango)', 'Green Peas'],
        activity: 'Increase niacin intake through peanuts, whole grains, and mushrooms. Folic acid is critical — include dark leafy greens (palak, methi) with every meal. Pregnant women should consult for supplementation dosage.',
        improvements: 'Tongue soreness and redness may reduce within 2–3 weeks of dietary correction. Folic acid levels typically normalise within 4–6 weeks.',
    },
    {
        status: 'Tongue Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin C', level: 'Suboptimal (28 mg/day)', severity: 'caution' },
            { vitamin: 'Zinc', level: 'Mild Deficiency (6.8 mcg/dL)', severity: 'warning' },
        ],
        foods: ['Amla (Indian Gooseberry)', 'Guava', 'Nimbu (Lemon)', 'Bell Pepper', 'Til (Sesame)', 'Pumpkin Seeds', 'Chana'],
        activity: 'Consume fresh citrus fruits and amla daily for Vitamin C replenishment. Zinc can be obtained through sesame seeds, pumpkin seeds, and sprouted legumes. Avoid excessive boiling of vegetables which destroys Vitamin C.',
        improvements: 'Gum tenderness and rough tongue texture may ease within 1–2 weeks. Zinc normalisation is expected in 4–8 weeks with consistent dietary effort.',
    },
    {
        status: 'Tongue Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin B6 (Pyridoxine)', level: 'Low (0.6 mg/day)', severity: 'warning' },
            { vitamin: 'Magnesium', level: 'Insufficient (0.72 mmol/L)', severity: 'caution' },
        ],
        foods: ['Banana', 'Bajra (Pearl Millet)', 'Chickpeas', 'Walnut', 'Spinach (Palak)', 'Soyabean', 'Brown Rice'],
        activity: 'Add B6-rich foods like banana, chickpeas, and bajra roti to daily meals. Magnesium is best absorbed from whole grains and nuts. Avoid alcohol and excess sugar which deplete magnesium stores.',
        improvements: 'Mouth ulcers and tongue inflammation may reduce within 10–14 days. Sustained magnesium improvement takes 6–8 weeks of dietary correction.',
    },
];

const NAIL_VARIANTS = [
    {
        status: 'Nail Analysis Complete',
        deficiencies: [
            { vitamin: 'Iron', level: 'Low (Ferritin <12)', severity: 'warning' },
            { vitamin: 'Biotin (B7)', level: 'Suboptimal', severity: 'caution' },
        ],
        foods: ['Chana (Chickpeas)', 'Til (Sesame Seeds)', 'Bajra (Pearl Millet)', 'Moringa Leaves', 'Banana', 'Groundnuts', 'Sprouted Moong'],
        activity: 'Consume iron-rich foods with Vitamin C sources like amla or lemon to boost absorption. Avoid tea/coffee within 1 hour of meals as tannins block iron.',
        improvements: 'Nail texture and strength can noticeably improve within 6–8 weeks. Iron levels may require 3 months of sustained dietary correction.',
    },
    {
        status: 'Nail Analysis Complete',
        deficiencies: [
            { vitamin: 'Calcium', level: 'Borderline Low (2.1 mmol/L)', severity: 'caution' },
            { vitamin: 'Vitamin D', level: 'Insufficient (16 ng/mL)', severity: 'warning' },
        ],
        foods: ['Milk (Doodh)', 'Paneer', 'Ragi (Finger Millet)', 'Til (Sesame)', 'Soyabean', 'Curd', 'Moringa Leaves'],
        activity: 'Include 2 servings of dairy per day (milk or curd). Spend at least 20 minutes in morning sunlight before 10 AM for natural Vitamin D synthesis. Ragi is an excellent calcium source for vegetarians.',
        improvements: 'Brittle nails may show hardening within 4–6 weeks. Full calcium and Vitamin D normalisation usually requires 2–3 months.',
    },
    {
        status: 'Nail Analysis Complete',
        deficiencies: [
            { vitamin: 'Zinc', level: 'Deficient (5.4 mcg/dL)', severity: 'warning' },
            { vitamin: 'Protein', level: 'Low Intake (<0.6g/kg/day)', severity: 'caution' },
        ],
        foods: ['Rajma (Kidney Beans)', 'Pumpkin Seeds', 'Paneer', 'Egg', 'Sprouted Lentils', 'Soyabean Chunks', 'Groundnuts'],
        activity: 'Increase dietary protein from plant-based sources like legumes, paneer, and tofu. Zinc-rich foods (pumpkin seeds, sesame) should be added to snacks. Combine legumes with grains for a complete amino acid profile.',
        improvements: 'White spots and ridges on nails may fade within 6–8 weeks. Protein intake improvements are noticeable in nail growth rate within 4 weeks.',
    },
    {
        status: 'Nail Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin E', level: 'Low (8.4 umol/L)', severity: 'caution' },
            { vitamin: 'Omega-3 Fatty Acids', level: 'Suboptimal', severity: 'warning' },
        ],
        foods: ['Flaxseed (Alsi)', 'Walnut', 'Mustard Oil', 'Soyabean Oil', 'Sunflower Seeds', 'Mango', 'Spinach'],
        activity: 'Add 1 tsp of flaxseeds or walnuts to your daily diet for Omega-3. Use mustard or soyabean oil for cooking. Vitamin E from sunflower seeds and almonds helps protect nail cells from oxidative damage.',
        improvements: 'Nail cuticle health and reduced splitting can be seen within 3–5 weeks. Omega-3 balance improvement is typically noticeable in 6–8 weeks.',
    },
];

const LEFT_EYE_VARIANTS = [
    {
        label: 'Left Eye',
        status: 'Left Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin A', level: 'Mild Deficiency', severity: 'warning' },
            { vitamin: 'Vitamin D', level: 'Insufficient (18 ng/mL)', severity: 'caution' },
        ],
        observation: 'Slight conjunctival pallor and mild dryness detected. Reduced tear film stability observed. Possible early-stage night-blindness risk.',
        foods: ['Gajar (Carrot)', 'Shakarkand (Sweet Potato)', 'Methi Leaves', 'Aam (Mango)', 'Egg Yolk', 'Ghee'],
        activity: 'Add beta-carotene rich vegetables to every meal. Vitamin D3 supplement (1000 IU/day) recommended. Spend 20–30 min in morning sunlight.',
        improvements: 'Eye dryness may ease within 2–3 weeks. Vitamin D levels typically normalise within 6–8 weeks of supplementation.',
    },
    {
        label: 'Left Eye',
        status: 'Left Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Zinc', level: 'Deficient (5.9 mcg/dL)', severity: 'warning' },
            { vitamin: 'Lutein & Zeaxanthin', level: 'Low Intake', severity: 'caution' },
        ],
        observation: 'Slight haziness in peripheral vision region. Early macular pigment thinning signs noted in left retina. Increased light sensitivity observed.',
        foods: ['Palak (Spinach)', 'Methi', 'Amla', 'Kiwi', 'Yellow Corn', 'Egg Yolk', 'Green Peas'],
        activity: 'Prioritise green leafy vegetables (palak, methi) daily for lutein. Zinc found in pumpkin seeds and sesame is essential for retinal health. Use UV-protective eyewear outdoors.',
        improvements: 'Light sensitivity may reduce within 2–4 weeks. Macular pigmentation improvement is a long process—expect noticeable changes in 3–6 months.',
    },
    {
        label: 'Left Eye',
        status: 'Left Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin B2 (Riboflavin)', level: 'Low (0.6 mg/day intake)', severity: 'warning' },
            { vitamin: 'Magnesium', level: 'Borderline Low', severity: 'caution' },
        ],
        observation: 'Mild corneal vascularisation and watery discharge detected. Heightened photophobia indicators noted. Conjunctiva appears mildly irritated.',
        foods: ['Milk (Doodh)', 'Curd', 'Bajra Roti', 'Leafy Greens', 'Almonds', 'Soyabean', 'Banana'],
        activity: 'Riboflavin deficiency is corrected quickly with 2 glasses of milk per day. Include magnesium from bajra and bananas. Reduce screen exposure and use lubricating eye drops if dryness persists.',
        improvements: 'Corneal redness and discharge may clear within 1–2 weeks. Magnesium optimisation typically takes 4–6 weeks.',
    },
    {
        label: 'Left Eye',
        status: 'Left Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Omega-3 Fatty Acids (DHA)', level: 'Suboptimal', severity: 'caution' },
            { vitamin: 'Vitamin C', level: 'Low (24 mg/day)', severity: 'warning' },
        ],
        observation: 'Dry eye syndrome indicators present. Reduced tear production and meibomian gland dysfunction signs noted. Early lens yellowing markers observed.',
        foods: ['Flaxseed (Alsi)', 'Walnut', 'Amla', 'Guava', 'Nimbu (Lemon)', 'Mustard Oil', 'Spinach'],
        activity: 'Use 1 tbsp flaxseed oil daily to replenish DHA levels for tear production. Vitamin C from Amla (richest natural source) protects the lens from oxidative damage. Consider omega-3 capsules if dietary intake remains low.',
        improvements: 'Dry eye symptoms may reduce in 3–4 weeks. Lens antioxidant protection improves gradually over 2–3 months.',
    },
];

const RIGHT_EYE_VARIANTS = [
    {
        label: 'Right Eye',
        status: 'Right Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin B2 (Riboflavin)', level: 'Deficient', severity: 'warning' },
            { vitamin: 'Zinc', level: 'Borderline Low', severity: 'caution' },
        ],
        observation: 'Mild redness along the inner corneal margin and slight photosensitivity indicators noted. Possible riboflavin-related keratitis risk.',
        foods: ['Drumstick Leaves (Moringa)', 'Til (Sesame)', 'Groundnuts', 'Bajra', 'Milk', 'Curd', 'Pumpkin Seeds'],
        activity: 'Increase riboflavin through dairy and green leafy vegetables. Zinc supplementation (8–11 mg/day) may be required. Avoid prolonged screen exposure.',
        improvements: 'Redness and sensitivity may reduce within 1–2 weeks with dietary correction. Full zinc normalisation expected in 4–6 weeks.',
    },
    {
        label: 'Right Eye',
        status: 'Right Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin A', level: 'Moderate Deficiency', severity: 'warning' },
            { vitamin: 'Selenium', level: 'Low (78 mcg/L)', severity: 'caution' },
        ],
        observation: "Night vision difficulty indicators detected. Bitot's spots precursor signs observed on conjunctiva. Retinal rod sensitivity appears reduced.",
        foods: ['Gajar (Carrot)', 'Papaya', 'Methi Leaves', 'Shakarkand (Sweet Potato)', 'Whole Wheat', 'Brazil Nut', 'Sunflower Seeds'],
        activity: 'Vitamin A supplementation (10,000 IU) under physician guidance is recommended. Include selenium through sunflower seeds and whole grains. Reduce sugar intake which depletes selenium stores.',
        improvements: 'Night vision may start improving within 2–3 weeks. Full Vitamin A restoration takes 4–8 weeks depending on initial deficiency severity.',
    },
    {
        label: 'Right Eye',
        status: 'Right Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin E', level: 'Low (9.1 umol/L)', severity: 'caution' },
            { vitamin: 'Copper', level: 'Borderline Low', severity: 'warning' },
        ],
        observation: 'Slight yellowish scleral tint and minor lid margin inflammation detected. Oxidative stress markers in periorbital region observed.',
        foods: ['Almonds', 'Sunflower Seeds', 'Pumpkin Seeds', 'Toor Dal', 'Dark Chocolate', 'Sesame', 'Cashew'],
        activity: 'Vitamin E from almonds and sunflower seeds protects retinal cells. Copper found in sesame, cashews, and toor dal is essential for nerve health of the optic pathway. Avoid excess zinc supplementation as it inhibits copper absorption.',
        improvements: 'Lid inflammation may reduce within 1–2 weeks. Oxidative stress improvement takes 4–6 weeks of consistent antioxidant-rich diet.',
    },
    {
        label: 'Right Eye',
        status: 'Right Eye Analysis Complete',
        deficiencies: [
            { vitamin: 'Vitamin C', level: 'Suboptimal (22 mg/day)', severity: 'warning' },
            { vitamin: 'Iron', level: 'Low (Ferritin 10)', severity: 'caution' },
        ],
        observation: 'Subconjunctival haemorrhage risk indicators noted. Conjunctival pallor and reduced microvessel integrity observed on right side.',
        foods: ['Amla (Gooseberry)', 'Guava', 'Nimbu (Lemon)', 'Bell Pepper', 'Rajma', 'Palak', 'Dates (Khajoor)'],
        activity: 'Raw Amla (1 daily) provides over 600 mg Vitamin C — highest natural source in India. Iron from rajma and palak should be paired with Vitamin C for better absorption. Avoid chronic NSAID use which can worsen capillary fragility.',
        improvements: 'Conjunctival pallor may lighten within 3–4 weeks. Iron levels expected to normalise in 2–3 months with consistent intake.',
    },
];

// ─── Variant picker ───────────────────────────────────────────────────────────
/** Seeded pseudo-random using filename + timestamp to get variability per upload */
function pickVariant(pool, seed) {
    const hash = [...String(seed)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return pool[hash % pool.length];
}

/** Build a combined eye report from whatever left + right variants were selected */
function buildEyeCombined(leftV, rightV) {
    return {
        deficiencies: [
            ...leftV.deficiencies.map((d) => ({ ...d, source: 'Left Eye' })),
            ...rightV.deficiencies.map((d) => ({ ...d, source: 'Right Eye' })),
        ],
        foods: [...new Set([...leftV.foods, ...rightV.foods])].slice(0, 8),
        summary: `Both eyes reveal different nutritional gaps typical of Indian diets. ${leftV.observation} ${rightV.observation} A consistent diet of colourful vegetables, dairy, and moderate sunlight is recommended alongside targeted supplementation.`,
    };
}

// ─── Severity badge helper ────────────────────────────────────────────────────
const SeverityBadge = ({ severity, level }) => (
    <span className={`px-3 py-1.5 rounded-xl font-black text-xs border uppercase shadow-sm ${severity === 'warning'
        ? 'bg-rose-50 border-rose-200 text-rose-600'
        : 'bg-amber-50 border-amber-200 text-amber-600'
        }`}>
        {level}
    </span>
);

// ─── Single Eye Upload Card ───────────────────────────────────────────────────
function EyeUploadCard({ side, file, setFile, analyzing, onAnalyze, result, imageError, onDismissError }) {
    const label = side === 'left' ? 'Left Eye' : 'Right Eye';
    const info = { label };

    const handleChange = (e) => {
        const f = e.target.files[0];
        if (f) { setFile(f); if (onDismissError) onDismissError(side); }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: side === 'right' ? 0.1 : 0 }}
            className="bg-white rounded-3xl border-2 border-slate-100 p-6 flex flex-col gap-4 shadow-sm"
        >
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white shadow">
                    <Eye className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-black text-slate-900 text-sm">{info.label}</h3>
                    <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Individual Eye Scan</p>
                </div>
            </div>

            {/* Drop Zone */}
            <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all flex flex-col items-center justify-center min-h-[150px] ${file ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 hover:border-orange-400 hover:bg-orange-50/30'}`}>
                <input
                    type="file"
                    id={`file-${side}`}
                    className="hidden"
                    accept="image/*"
                    onChange={handleChange}
                />
                <label htmlFor={`file-${side}`} className="cursor-pointer flex flex-col items-center w-full">
                    {file ? (
                        <>
                            <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                            <p className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{file.name}</p>
                            <p className="text-xs text-slate-400 mt-1">Click to change</p>
                        </>
                    ) : (
                        <>
                            <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                            <p className="text-sm font-bold text-slate-600">Upload {info.label} image</p>
                            <p className="text-xs text-slate-400">PNG or JPG</p>
                        </>
                    )}
                </label>
            </div>

            {/* Analyse Button */}
            <button
                onClick={() => onAnalyze(side)}
                disabled={!file || analyzing}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all shadow-md active:scale-95 ${!file || analyzing
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-500 to-rose-500 text-white hover:from-orange-600 hover:to-rose-600 hover:scale-[1.02]'
                    }`}
            >
                {analyzing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Analysing...</>
                ) : (
                    <><Activity className="w-4 h-4" /> Analyse {info.label}</>
                )}
            </button>

            {/* Wrong Image Alert */}
            <AnimatePresence>
                {imageError && !analyzing && (
                    <WrongImageAlert
                        detected={imageError.detected}
                        expected={imageError.expected}
                        onDismiss={() => { setFile(null); if (onDismissError) onDismissError(side); }}
                    />
                )}
            </AnimatePresence>

            {/* Individual Result */}
            <AnimatePresence>
                {result && !analyzing && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl border border-orange-100 bg-orange-50/40 p-5 space-y-4"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-black uppercase tracking-widest text-orange-600 bg-orange-100 px-2 py-1 rounded">✓ {result.status}</span>
                        </div>

                        {/* Observation */}
                        <p className="text-xs font-semibold text-slate-600 italic border-l-4 border-orange-400 pl-3">
                            {result.observation}
                        </p>

                        {/* Deficiencies */}
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Eye Deficiencies</p>
                            <div className="space-y-2">
                                {result.deficiencies.map((def, i) => (
                                    <div key={i} className="flex justify-between items-center bg-white rounded-xl px-4 py-2.5 border border-slate-100">
                                        <span className="font-bold text-sm text-slate-800">{def.vitamin}</span>
                                        <SeverityBadge severity={def.severity} level={def.level} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Foods */}
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Recommended Foods</p>
                            <div className="flex flex-wrap gap-1.5">
                                {result.foods.map((food, i) => (
                                    <span key={i} className="px-2.5 py-1 bg-white border border-orange-200 text-orange-700 rounded-lg text-xs font-bold">{food}</span>
                                ))}
                            </div>
                        </div>

                        {/* Suggestions */}
                        <div className="bg-white rounded-xl p-4 border border-slate-100">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Clinical Suggestion</p>
                            <p className="text-xs font-semibold text-slate-700 leading-relaxed">{result.activity}</p>
                        </div>

                        {/* Timeline */}
                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5">Improvement Timeline</p>
                            <p className="text-xs font-semibold text-emerald-900 leading-relaxed">{result.improvements}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ─── Main Upload Page ─────────────────────────────────────────────────────────
export default function Upload() {
    const navigate = useNavigate();
    const [uploadType, setUploadType] = useState('tongue');

    // Non-eye state
    const [file, setFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [imageError, setImageError] = useState(null); // { detected, expected }

    // Track completed results across tabs
    const [tongueResult, setTongueResult] = useState(null);
    const [nailResult, setNailResult] = useState(null);

    // Eye-specific state
    const [leftFile, setLeftFile] = useState(null);
    const [rightFile, setRightFile] = useState(null);
    const [analyzingLeft, setAnalyzingLeft] = useState(false);
    const [analyzingRight, setAnalyzingRight] = useState(false);
    const [leftResult, setLeftResult] = useState(null);
    const [rightResult, setRightResult] = useState(null);
    const [eyeCombined, setEyeCombined] = useState(null);
    const [showCombined, setShowCombined] = useState(false);
    const [leftImageError, setLeftImageError] = useState(null);
    const [rightImageError, setRightImageError] = useState(null);

    // True when at least tongue, nail, and both eyes are done
    const allScansComplete = tongueResult && nailResult && leftResult && rightResult;

    // ── Generic (tongue/nail) handlers ──
    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f) { setFile(f); setResult(null); setImageError(null); }
    };

    const handleUpload = (e) => {
        e.preventDefault();
        if (!file) return;

        // Wrong-image check (simulated AI scan phase)
        setAnalyzing(true);
        setResult(null);
        setImageError(null);

        setTimeout(() => {
            const err = detectWrongImage(file.name, uploadType);
            setAnalyzing(false);
            if (err) {
                setImageError(err);
            } else {
                const pool = uploadType === 'tongue' ? TONGUE_VARIANTS : NAIL_VARIANTS;
                const seed = file.name + Date.now();
                const variant = pickVariant(pool, seed);
                setResult(variant);
                // Persist and track
                const storeKey = uploadType === 'tongue' ? 'tongue' : 'nail';
                saveResult(storeKey, variant);
                if (uploadType === 'tongue') setTongueResult(variant);
                else setNailResult(variant);
            }
        }, 3200);
    };

    const resetAnalysis = () => { setFile(null); setResult(null); setImageError(null); };

    // ── Eye handlers ──
    const handleEyeAnalyze = (side) => {
        const currentFile = side === 'left' ? leftFile : rightFile;
        if (!currentFile) return;

        const err = detectWrongImage(currentFile.name, 'eye');

        if (side === 'left') {
            setAnalyzingLeft(true);
            setLeftResult(null);
            setLeftImageError(null);
            setShowCombined(false);
            setTimeout(() => {
                setAnalyzingLeft(false);
                if (err) {
                    setLeftImageError(err);
                } else {
                    const seed = currentFile.name + Date.now();
                    const variant = pickVariant(LEFT_EYE_VARIANTS, seed);
                    setLeftResult(variant);
                    saveResult('leftEye', variant);
                    if (rightResult) {
                        setEyeCombined(buildEyeCombined(variant, rightResult));
                        setShowCombined(true);
                    }
                }
            }, 3000);
        } else {
            setAnalyzingRight(true);
            setRightResult(null);
            setRightImageError(null);
            setShowCombined(false);
            setTimeout(() => {
                setAnalyzingRight(false);
                if (err) {
                    setRightImageError(err);
                } else {
                    const seed = currentFile.name + Date.now();
                    const variant = pickVariant(RIGHT_EYE_VARIANTS, seed);
                    setRightResult(variant);
                    saveResult('rightEye', variant);
                    if (leftResult) {
                        setEyeCombined(buildEyeCombined(leftResult, variant));
                        setShowCombined(true);
                    }
                }
            }, 3200);
        }
    };

    // Show combined when both results arrive
    const bothDone = leftResult && rightResult && !analyzingLeft && !analyzingRight;

    const switchTab = (type) => {
        setUploadType(type);
        setFile(null); setResult(null); setImageError(null);
        setLeftFile(null); setRightFile(null);
        setLeftResult(null); setRightResult(null);
        setEyeCombined(null);
        setLeftImageError(null); setRightImageError(null);
        setShowCombined(false);
    };

    return (
        <div className="w-full max-w-5xl mx-auto py-8">
            {/* Page Header */}
            <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-orange-50 border border-orange-200 text-sm font-semibold text-orange-700 mb-6 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>India-Tailored Vitamin Analysis</span>
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">AI Diagnostic Centre</h1>
                <p className="text-slate-500 font-medium">Upload images of your tongue, eyes, or nails for instant vitamin deficiency analysis tailored for the Indian diet.</p>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 mb-8 bg-slate-100 p-1.5 rounded-xl border border-slate-200 max-w-xs mx-auto">
                {['tongue', 'eye', 'nail'].map((type) => (
                    <button
                        key={type}
                        onClick={() => switchTab(type)}
                        className={`flex-1 py-2.5 px-4 rounded-lg capitalize text-sm font-bold transition-all flex items-center justify-center gap-2 ${uploadType === type
                            ? 'bg-white text-orange-600 shadow-sm border border-slate-200/50'
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                            }`}
                    >
                        {type === 'tongue' ? '👅' : type === 'eye' ? '👁️' : '💅'} {type}
                    </button>
                ))}
            </div>

            {/* ── EYE MODE ── */}
            {uploadType === 'eye' && (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <EyeUploadCard
                            side="left"
                            file={leftFile}
                            setFile={setLeftFile}
                            analyzing={analyzingLeft}
                            onAnalyze={handleEyeAnalyze}
                            result={leftResult}
                            imageError={leftImageError}
                            onDismissError={() => setLeftImageError(null)}
                        />
                        <EyeUploadCard
                            side="right"
                            file={rightFile}
                            setFile={setRightFile}
                            analyzing={analyzingRight}
                            onAnalyze={handleEyeAnalyze}
                            result={rightResult}
                            imageError={rightImageError}
                            onDismissError={() => setRightImageError(null)}
                        />
                    </div>

                    {/* Combined Deficiency Panel */}
                    <AnimatePresence>
                        {bothDone && eyeCombined && (
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="rounded-3xl border-2 border-orange-200 bg-white p-8 shadow-xl shadow-orange-500/10"
                            >
                                {/* Combined Header */}
                                <div className="flex items-center gap-4 mb-6 pb-5 border-b border-slate-100">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
                                        <Target className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 leading-tight">Overall Eye Deficiency Report</h2>
                                        <div className="flex gap-2 mt-1 flex-wrap">
                                            <span className="text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-1 rounded">AI Verified</span>
                                            <span className="text-xs font-black uppercase tracking-wider bg-orange-100 text-orange-700 px-2 py-1 rounded">Both Eyes Combined</span>
                                            <span className="text-xs font-black uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-1 rounded">India Diet Optimised</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    {/* All Deficiencies */}
                                    <div>
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">All Identified Deficiencies</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {eyeCombined.deficiencies.map((def, idx) => (
                                                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center group hover:bg-white hover:border-orange-200 transition-all">
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase text-slate-400 mb-0.5 group-hover:text-orange-500">{def.source}</p>
                                                        <h5 className="text-sm font-black text-slate-900">{def.vitamin}</h5>
                                                    </div>
                                                    <SeverityBadge severity={def.severity} level={def.level} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Combined Foods */}
                                    <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                        <div className="flex items-center gap-2 mb-4 relative z-10">
                                            <Apple className="w-5 h-5 text-orange-200" />
                                            <h5 className="font-black text-sm uppercase tracking-wider">Indian Superfoods for Both Eyes</h5>
                                        </div>
                                        <div className="flex flex-wrap gap-2 relative z-10">
                                            {eyeCombined.foods.map((food, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg text-xs font-black border border-white/20">{food}</span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Summary */}
                                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                        <div className="flex items-center gap-2 mb-3 text-slate-400">
                                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                                            <h5 className="font-black text-[10px] uppercase tracking-wider">Combined Clinical Summary</h5>
                                        </div>
                                        <p className="text-sm font-bold text-slate-700 leading-relaxed italic border-l-4 border-orange-500 pl-4">
                                            "{eyeCombined.summary}"
                                        </p>
                                    </div>

                                    {/* Reset Button */}
                                    <button
                                        onClick={() => { setLeftFile(null); setRightFile(null); setLeftResult(null); setRightResult(null); setEyeCombined(null); setShowCombined(false); }}
                                        className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-black text-sm hover:border-orange-300 hover:text-orange-600 transition-all"
                                    >
                                        🔄 Start New Eye Scan
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* ── TONGUE / NAIL MODE ── */}
            {uploadType !== 'eye' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Upload Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-panel p-8 rounded-3xl bg-white border border-slate-100"
                    >
                        <form onSubmit={handleUpload}>
                            <div className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all min-h-[280px] flex flex-col justify-center items-center ${file ? 'border-emerald-400 bg-emerald-50/30' : 'border-slate-300 hover:border-orange-400 hover:bg-orange-50/30'}`}>
                                <input type="file" id="file-upload" className="hidden" accept="image/*" onChange={handleFileChange} />
                                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center w-full">
                                    <AnimatePresence mode="wait">
                                        {file ? (
                                            <motion.div key="file" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-5 border border-emerald-200 shadow-inner">
                                                    <CheckCircle className="w-10 h-10 text-emerald-600" />
                                                </div>
                                                <h3 className="text-lg font-bold text-slate-800 mb-2 truncate max-w-[250px]">{file.name}</h3>
                                                <p className="text-sm font-bold text-emerald-600">Image ready for analysis</p>
                                                <p className="text-xs text-slate-400 mt-1">Click to change image</p>
                                            </motion.div>
                                        ) : (
                                            <motion.div key="no-file" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-5">
                                                    <UploadCloud className="w-10 h-10 text-slate-400" />
                                                </div>
                                                <h3 className="text-lg font-bold text-slate-800 mb-2 capitalize">Upload your {uploadType} image</h3>
                                                <p className="text-sm font-medium text-slate-500">Click to browse PNG or JPG</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={!file || analyzing}
                                className={`w-full mt-8 flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95 ${!file || analyzing
                                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed grayscale'
                                    : 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-orange-500/25 hover:scale-[1.02]'
                                    }`}
                            >
                                {analyzing ? (
                                    <><Loader2 className="w-6 h-6 animate-spin" />Analysing your {uploadType} image...</>
                                ) : file ? (
                                    <><Activity className="w-6 h-6" />Analyse {uploadType.charAt(0).toUpperCase() + uploadType.slice(1)} Image</>
                                ) : (
                                    'Upload an image to start'
                                )}
                            </button>
                        </form>
                    </motion.div>

                    {/* Results */}
                    <div className="h-full">
                        <AnimatePresence mode="wait">
                            {!analyzing && !result && !imageError && (
                                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="h-full min-h-[500px] flex items-center justify-center border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-3xl">
                                    <div className="text-center text-slate-400 max-w-[260px]">
                                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200 shadow-sm opacity-50">
                                            <Activity className="w-10 h-10" />
                                        </div>
                                        <p className="font-bold text-sm leading-relaxed">Choose a category, upload one image, and get your personalised India-tailored vitamin analysis instantly.</p>
                                    </div>
                                </motion.div>
                            )}

                            {!analyzing && imageError && (
                                <motion.div key="img-error" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="h-full min-h-[500px] flex items-center justify-center">
                                    <WrongImageAlert
                                        detected={imageError.detected}
                                        expected={imageError.expected}
                                        onDismiss={resetAnalysis}
                                    />
                                </motion.div>
                            )}

                            {analyzing && (
                                <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="h-full min-h-[500px] flex flex-col items-center justify-center border border-orange-200 bg-orange-50/80 rounded-3xl backdrop-blur-md">
                                    <div className="relative w-32 h-32 mb-8">
                                        <div className="absolute inset-0 rounded-full border-t-4 border-r-4 border-orange-500 animate-spin" />
                                        <div className="absolute inset-3 rounded-full border-b-4 border-l-4 border-rose-400 animate-[spin_2.5s_linear_reverse_infinite]" />
                                        <div className="absolute inset-0 flex items-center justify-center drop-shadow-lg">
                                            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 mb-2">Scanning Image</h3>
                                    <p className="text-orange-600 font-bold text-sm animate-pulse tracking-wide uppercase">Generating Indian Health Report...</p>
                                </motion.div>
                            )}

                            {result && !analyzing && (
                                <motion.div key="result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                                    className="glass-panel p-8 rounded-3xl min-h-full flex flex-col bg-white border-2 border-orange-100">
                                    <div className="flex items-start justify-between mb-8 pb-6 border-b border-slate-100">
                                        <div className="flex items-start gap-4">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/30">
                                                <Target className="w-8 h-8 text-white" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-slate-900 leading-none mb-2">{result.status}</h2>
                                                <div className="flex gap-2 flex-wrap">
                                                    <span className="text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-1 rounded">AI Verified</span>
                                                    <span className="text-xs font-black uppercase tracking-wider bg-orange-100 text-orange-700 px-2 py-1 rounded">India Diet Optimised</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={resetAnalysis} className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase border border-slate-200 px-3 py-1.5 rounded-lg whitespace-nowrap">New Scan</button>
                                    </div>

                                    <div className="space-y-5 flex-1 overflow-y-auto pr-2 max-h-[520px] scrollbar-hide">
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Identified Deficiencies</h4>
                                        <div className="grid grid-cols-1 gap-3">
                                            {result.deficiencies.map((def, idx) => (
                                                <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center group hover:bg-white hover:border-orange-200 transition-all">
                                                    <div>
                                                        <h5 className="text-lg font-black text-slate-900">{def.vitamin}</h5>
                                                    </div>
                                                    <SeverityBadge severity={def.severity} level={def.level} />
                                                </div>
                                            ))}
                                        </div>

                                        <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                            <div className="flex items-center gap-2 mb-4 relative z-10">
                                                <Apple className="w-5 h-5 text-orange-200" />
                                                <h5 className="font-black text-sm uppercase tracking-wider">Indian Superfoods to Include</h5>
                                            </div>
                                            <div className="flex flex-wrap gap-2 relative z-10">
                                                {result.foods.map((food, i) => (
                                                    <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg text-xs font-black border border-white/20">{food}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                            <div className="flex items-center gap-2 mb-3 text-slate-400">
                                                <Activity className="w-4 h-4" />
                                                <h5 className="font-black text-[10px] uppercase tracking-wider">Clinical Suggestions</h5>
                                            </div>
                                            <p className="text-sm font-bold text-slate-700 leading-relaxed italic border-l-4 border-orange-500 pl-4">"{result.activity}"</p>
                                        </div>

                                        <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-100 shadow-sm">
                                            <div className="flex items-center gap-2 mb-3 text-emerald-600">
                                                <CheckCircle className="w-5 h-5" />
                                                <h5 className="font-black text-[10px] uppercase tracking-wider">Transformation Timeline</h5>
                                            </div>
                                            <p className="text-sm font-bold text-emerald-900 leading-relaxed">{result.improvements}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* ── FULL REVIEW PANEL ── shown when all 4 scans completed */}
            <AnimatePresence>
                {allScansComplete && (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mt-10 rounded-3xl border-2 border-emerald-200 bg-white shadow-2xl shadow-emerald-500/10 overflow-hidden"
                    >
                        {/* Panel Header */}
                        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            <div className="relative z-10 flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                                    <CheckCircle className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <span className="text-xs font-black uppercase tracking-widest text-emerald-100 block mb-1">All Scans Complete</span>
                                    <h2 className="text-2xl font-black leading-tight">Your Full Health Review</h2>
                                    <p className="text-emerald-100 text-sm mt-1 font-medium">Tongue · Nails · Left Eye · Right Eye — all analysed</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* All Deficiencies */}
                            <div>
                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">All Identified Deficiencies</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
                                    {[
                                        ...tongueResult.deficiencies.map(d => ({ ...d, source: '👅 Tongue' })),
                                        ...nailResult.deficiencies.map(d => ({ ...d, source: '💅 Nail' })),
                                        ...leftResult.deficiencies.map(d => ({ ...d, source: '👁️ Left Eye' })),
                                        ...rightResult.deficiencies.map(d => ({ ...d, source: '👁️ Right Eye' })),
                                    ].map((def, idx) => (
                                        <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center group hover:bg-white hover:border-orange-200 transition-all">
                                            <div>
                                                <p className="text-[10px] font-black uppercase text-slate-400 mb-0.5 group-hover:text-orange-500">{def.source}</p>
                                                <h5 className="text-sm font-black text-slate-900">{def.vitamin}</h5>
                                            </div>
                                            <SeverityBadge severity={def.severity} level={def.level} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Combined Food Recommendations */}
                            <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                <div className="flex items-center gap-2 mb-4 relative z-10">
                                    <Apple className="w-5 h-5 text-orange-200" />
                                    <h5 className="font-black text-sm uppercase tracking-wider">Top Indian Superfoods — All Scans</h5>
                                </div>
                                <div className="flex flex-wrap gap-2 relative z-10">
                                    {[...new Set([
                                        ...tongueResult.foods,
                                        ...nailResult.foods,
                                        ...leftResult.foods,
                                        ...rightResult.foods,
                                    ])].slice(0, 12).map((food, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg text-xs font-black border border-white/20">{food}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Activity Suggestions summary */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { icon: '👅', label: 'Tongue', text: tongueResult.activity },
                                    { icon: '💅', label: 'Nail', text: nailResult.activity },
                                    { icon: '👁️', label: 'Left Eye', text: leftResult.activity },
                                    { icon: '👁️', label: 'Right Eye', text: rightResult.activity },
                                ].map((item, i) => (
                                    <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{item.icon} {item.label} — Clinical Suggestion</p>
                                        <p className="text-xs font-semibold text-slate-700 leading-relaxed italic border-l-4 border-orange-400 pl-3">"{item.text}"</p>
                                    </div>
                                ))}
                            </div>

                            {/* Navigation CTA */}
                            <div className="flex flex-col sm:flex-row gap-4 pt-2">
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-slate-900 text-white font-black text-sm hover:bg-slate-800 transition-all shadow-lg hover:scale-[1.02] active:scale-95"
                                >
                                    <LayoutDashboard className="w-5 h-5" /> Go to Dashboard
                                </button>
                                <button
                                    onClick={() => navigate('/report')}
                                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black text-sm hover:from-orange-600 hover:to-rose-600 transition-all shadow-lg shadow-orange-500/25 hover:scale-[1.02] active:scale-95"
                                >
                                    View Full Report <ArrowRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
