/**
 * Locations module — loads locations and provides random selection.
 * 
 * Locations are stored in /locations.json as a simple array of strings.
 */

const LocationsManager = (() => {
    let allLocations = [];

    /**
     * Load all locations from the JSON file.
     * @returns {Promise<Array>} Array of location strings
     */
    async function loadLocations() {
        try {
            const response = await fetch('locations.json');
            allLocations = await response.json();
            return allLocations;
        } catch (err) {
            console.error('Failed to load locations:', err);
            return [];
        }
    }

    /**
     * Get all loaded locations.
     * @returns {Array} Array of location strings
     */
    function getLocations() {
        return allLocations;
    }

    /**
     * Pick a random location.
     * @returns {string|null} A random location name or null if none loaded
     */
    function getRandomLocation() {
        if (allLocations.length === 0) return null;
        const index = Math.floor(Math.random() * allLocations.length);
        return allLocations[index];
    }

    return {
        loadLocations,
        getLocations,
        getRandomLocation
    };
})();
