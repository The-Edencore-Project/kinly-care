/**
 * Edencell — Core Voting v1.0
 *
 * This module owns ONLY the mechanics of casting, tallying, and resolving votes.
 *
 * CRITICAL RULE:
 * Voting determines a winner.
 * Voting does NOT determine success.
 * Success evaluation belongs to the testbed and/or reputation engine.
 *
 * Core voting is intentionally domain‑blind.
 * Options are opaque identifiers.
 * The voting engine does not know what an option represents.
 *
 * null = abstain
 */

/**
 * Tally all weighted votes and build councillor breakdown
 * @param {Array} council
 * @returns {Object} vote totals + councillor breakdown
 */
export function tallyVotes(council) {
    const totals = {};
    const breakdown = {};

    council.forEach(councillor => {
        if (councillor.vote === null) return; // Abstention

        if (!totals[councillor.vote]) totals[councillor.vote] = 0;
        totals[councillor.vote] += councillor.weight;

        if (!breakdown[councillor.vote]) breakdown[councillor.vote] = [];
        breakdown[councillor.vote].push(councillor.key);
    });

    return { totals, breakdown };
}

/**
 * Resolve a tied vote
 * Accepts an optional custom tie‑breaker function, and an injectable random function for deterministic replay
 * @param {Array<string>} tiedOptions
 * @param {Function} [tieBreaker]
 * @param {Function} [randomFn = Math.random]
 * @returns {string} winning option key
 */
export function resolveTie(tiedOptions, tieBreaker, randomFn = Math.random) {
    if (tiedOptions.length === 1) return tiedOptions[0];

    if (tieBreaker) {
        const tieResult = tieBreaker(tiedOptions);
        if (tiedOptions.includes(tieResult)) return tieResult;
    }

    // Unbiased random fallback — avoids favouring the first listed option
    return tiedOptions[Math.floor(randomFn() * tiedOptions.length)];
}

/**
 * Determine the final outcome
 * @param {Array} council
 * @param {Object} [options]
 * @param {Function} [options.tieBreaker]
 * @param {Function} [options.randomFn]
 * @returns {Object} outcome
 */
export function determineOutcome(council, options = {}) {
    const { totals, breakdown } = tallyVotes(council);
    const participantCount = council.filter(c => c.vote !== null).length;
    const abstentions = council.filter(c => c.vote === null).map(c => c.key);

    if (Object.keys(totals).length === 0) {
        return Object.freeze({
            completed: false,
            winner: null,
            totals: {},
            breakdown: {},
            isTie: false,
            winningWeight: 0,
            participantCount,
            abstentions,
            message: 'No votes were cast — all councillors abstained'
        });
    }

    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const topScore = sorted[0][1];
    const tiedOptions = sorted.filter(entry => entry[1] === topScore).map(entry => entry[0]);
    const isTie = tiedOptions.length > 1;

    const winner = isTie ? resolveTie(tiedOptions, options.tieBreaker, options.randomFn) : sorted[0][0];

    return Object.freeze({
        completed: true,
        winner,
        totals,
        breakdown,
        isTie,
        winningWeight: topScore,
        participantCount,
        abstentions
    });
}