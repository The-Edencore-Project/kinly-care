/**
 * Edencell — Core Reputation v1.0
 *
 * THIS IS WHERE THE LEARNING HAPPENS.
 *
 * GOLDEN NON‑NEGOTIABLE RULE:
 * Reputation / weight MUST be updated from the TESTBED‑PROVIDED OUTCOME EVALUATION.
 * Reputation MUST NEVER be updated merely because a councillor voted for the winning vote option.
 *
 * The vote winner is NOT the same thing as the successful real‑world outcome.
 *
 * FUTURE ROADMAP:
 * v1.0: supported / total
 * v1.1: supported, neutral, harmful
 * v2.0: rolling‑window performance decay
 *
 * Input:
 *   - council
 *   - evaluation (supplied by the testbed — this tells us which councillors' recommendations contributed to success)
 *   - strategy (optional pluggable weight‑calculation strategy)
 *
 * Output:
 *   - updated councillor performance statistics
 *   - recalculated influence weights
 */

export const REPUTATION_LIMITS = Object.freeze({
    MIN_WEIGHT: 0.5,
    MAX_WEIGHT: 1.5,
    CONFIDENCE_THRESHOLD: 20
});

/**
 * Update councillor performance statistics
 * @param {Array} council
 * @param {Object} evaluation
 * @param {Array<string>} [evaluation.supportedKeys] — keys of councillors whose recommendation contributed to a successful outcome
 * @returns {Array} new updated council
 */
export function updatePerformance(council, evaluation) {
    const supportedKeys = evaluation?.supportedKeys || [];

    return council.map(councillor => {
        const wasSupported = supportedKeys.includes(councillor.key);

        return {
            ...councillor,
            performance: {
                ...councillor.performance,
                supported: councillor.performance.supported + (wasSupported ? 1 : 0),
                total: councillor.performance.total + 1
            }
        };
    });
}

/**
 * Default linear weight‑calculation strategy with confidence scaling
 * Reputation must be earned over time — a single lucky success does NOT immediately max out influence!
 * @param {number} supported
 * @param {number} total
 * @returns {number} calculated weight
 */
export function defaultWeightStrategy(supported, total) {
    if (total === 0) return 1.0;

    const accuracy = supported / total;
    const confidence = Math.min(total / REPUTATION_LIMITS.CONFIDENCE_THRESHOLD, 1);
    const adjustedAccuracy = 0.5 + ((accuracy - 0.5) * confidence);
    const rawWeight = 1.0 + (adjustedAccuracy - 0.5);

    return Math.max(REPUTATION_LIMITS.MIN_WEIGHT, Math.min(REPUTATION_LIMITS.MAX_WEIGHT, rawWeight));
}

/**
 * Recalculate influence weight using the provided (or default) strategy
 * @param {Array} council
 * @param {Function} [strategy]
 * @returns {Array} council with recalculated weights
 */
export function recalculateWeights(council, strategy = defaultWeightStrategy) {
    return council.map(councillor => {
        const { supported, total } = councillor.performance;

        return {
            ...councillor,
            weight: strategy(supported, total)
        };
    });
}

/**
 * Full reputation update pipeline
 * @param {Array} council
 * @param {Object} evaluation
 * @param {Function} [strategy]
 * @returns {Array} fully updated council
 */
export function updateReputation(council, evaluation, strategy) {
    const withNewPerformance = updatePerformance(council, evaluation);
    const withNewWeights = recalculateWeights(withNewPerformance, strategy);
    return withNewWeights;
}