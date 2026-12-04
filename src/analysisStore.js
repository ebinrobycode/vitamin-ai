// ─── Shared Analysis Result Store ────────────────────────────────────────────
// Persists scan results to localStorage so they are accessible across pages.

const STORAGE_KEY = 'vitamin_ai_results';

/**
 * Save a single scan result.
 * @param {'tongue'|'nail'|'leftEye'|'rightEye'} type
 * @param {object} data  – the variant object that was returned
 */
export function saveResult(type, data) {
    const current = loadResults();
    const updated = {
        ...current,
        [type]: {
            ...data,
            scannedAt: new Date().toISOString(),
        },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/**
 * Load all saved results.  Returns an object with optional keys:
 * tongue, nail, leftEye, rightEye — each being the result object + scannedAt.
 */
export function loadResults() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

/** Clear all saved results (e.g. on logout or manual reset). */
export function clearResults() {
    localStorage.removeItem(STORAGE_KEY);
}

/**
 * Derive a health score (0-100) from all saved results.
 * Warning => 25, Caution => 50, no deficiencies => 85.
 */
export function computeHealthScore(results) {
    const scans = Object.values(results);
    if (!scans.length) return null;
    const allDefs = scans.flatMap((s) => s.deficiencies || []);
    if (!allDefs.length) return 90;
    const penalty = allDefs.reduce((acc, d) => acc + (d.severity === 'warning' ? 18 : 10), 0);
    return Math.max(20, 100 - penalty);
}
