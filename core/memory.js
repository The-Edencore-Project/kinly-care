/**
 * Edencell — Core Memory v1.0
 *
 * MEMORY RECORDING ONLY.
 *
 * Pattern recognition, summarisation, and intelligence belong in separate later modules.
 *
 * Functions:
 *  recordMemory() — generic recorder for all memory categories
 */

export const MEMORY_LIMITS = Object.freeze({
    MAX_RECORDS: 100
});

export const MEMORY_CATEGORIES = Object.freeze({
    OBSERVATIONS: 'observations',
    DECISIONS: 'decisions',
    OUTCOMES: 'outcomes',
    PATTERNS: 'patterns',
    HYPOTHESES: 'hypotheses'
});

/**
 * Generic memory recording function
 * Accepts an optional injectable timestamp for deterministic testing, replay, and historical imports
 * @param {Array} council
 * @param {string} councillorKey
 * @param {string} category
 * @param {Object} item
 * @param {number} [timestamp = Date.now()]
 * @returns {Array} updated council
 */
export function recordMemory(council, councillorKey, category, item, timestamp = Date.now()) {
    if (!Object.values(MEMORY_CATEGORIES).includes(category)) {
        throw new Error(`Unknown memory category: ${category}`);
    }

    return council.map(councillor => {
        if (councillor.key !== councillorKey) return councillor;

        const memory = councillor.memory || {};
        const existing = memory[category] || [];

        const record = {
            timestamp,
            ...item
        };

        const updated = [...existing, record].slice(-MEMORY_LIMITS.MAX_RECORDS);

        return {
            ...councillor,
            memory: {
                ...memory,
                [category]: updated
            }
        };
    });
}
