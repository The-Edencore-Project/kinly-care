/**
 * Edencell — Core Storage v1.0
 *
 * STORAGE ONLY PERSISTS AND RETRIEVES STATE.
 *
 * NO business logic, no voting, no reputation, no memory analysis belongs here.
 */

import { COUNCIL_VERSION } from './council.js';

export const STORAGE_KEY = 'edencell_council_v1.0';

/**
 * Save the full council state with version metadata
 * @param {Array} council
 */
export function saveState(council) {
    const payload = {
        version: COUNCIL_VERSION,
        council
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/**
 * Load the complete saved payload (including version) with corruption protection
 * @returns {Object|null}
 */
export function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Check whether saved state currently exists
 * @returns {boolean}
 */
export function stateExists() {
    return localStorage.getItem(STORAGE_KEY) !== null;
}

/**
 * Clear all saved council state
 */
export function clearState() {
    localStorage.removeItem(STORAGE_KEY);
}