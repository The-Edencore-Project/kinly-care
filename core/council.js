/**
 * Edencell — Core Council v1.0
 *
 * CANONICAL IMMUTABLE COUNCILLOR IDENTITIES
 *
 * Identity (frozen, permanent):
 *   id, key, name, emoji, role
 *
 * Runtime State (created dynamically for every council instance):
 *   weight, vote, reasoning, memory, performance
 *
 * Domain‑agnostic. Reused across:
 * maze, railway, energy, healthcare, cybersecurity, ecology, city planning...
 *
 * Domain‑specific interpretation of each councillor's role lives inside each individual testbed,
 * NOT inside this shared core file.
 */

export const COUNCIL_VERSION = '1.0.0';

export const DEFAULT_COUNCIL = Object.freeze([
    Object.freeze({
        id: 0,
        key: 'solon',
        name: 'Solon',
        emoji: '🐚',
        role: 'Possibilities'
    }),
    Object.freeze({
        id: 1,
        key: 'lumen',
        name: 'Lumen',
        emoji: '✨',
        role: 'Exploration'
    }),
    Object.freeze({
        id: 2,
        key: 'vertex',
        name: 'Vertex',
        emoji: '🌿',
        role: 'Direction'
    }),
    Object.freeze({
        id: 3,
        key: 'prism',
        name: 'Prism',
        emoji: '💎',
        role: 'Memory'
    }),
    Object.freeze({
        id: 4,
        key: 'ripple',
        name: 'Ripple',
        emoji: '🌊',
        role: 'Balance'
    })
]);

/**
 * Find a single councillor by their stable string key
 * @param {Array} council
 * @param {string} key
 * @returns {Object|undefined}
 */
export function findCouncillor(council, key) {
    return council.find(c => c.key === key);
}

/**
 * Find a single councillor by numeric id
 * @param {Array} council
 * @param {number} id
 * @returns {Object|undefined}
 */
export function findCouncillorById(council, id) {
    return council.find(c => c.id === id);
}

/**
 * Find a single councillor by name
 * @param {Array} council
 * @param {string} name
 * @returns {Object|undefined}
 */
export function findCouncillorByName(council, name) {
    return council.find(c => c.name === name);
}

/**
 * Create a brand new live council instance
 * All runtime state is initialised fresh.
 * Accepts granular per‑councillor overrides.
 * @param {Object} councillorOverrides
 * @returns {Array}
 */
export function createCouncil(councillorOverrides = {}) {
    return DEFAULT_COUNCIL.map(c => ({
        ...c,
        weight: 1.0,
        vote: null,
        reasoning: '',
        memory: {
            observations: [],
            decisions: [],
            outcomes: [],
            patterns: [],
            hypotheses: []
        },
        performance: {
            supported: 0,
            total: 0
        },
        ...(councillorOverrides[c.key] || {})
    }));
}

/**
 * FULL factory reset — creates a completely brand‑new clean council
 * This guarantees absolutely no leftover custom properties.
 * @param {Object} councillorOverrides
 * @returns {Array}
 */
export function resetCouncilState(councillorOverrides = {}) {
    return createCouncil(councillorOverrides);
}

/**
 * ROUND reset — ONLY clears temporary per‑simulation‑round state
 * Preserves long‑term performance, reputation and permanent memory
 * @param {Array} council
 * @returns {Array}
 */
export function resetRoundState(council) {
    return council.map(c => ({
        ...c,
        vote: null,
        reasoning: ''
    }));
}