// portalConfig.js
// By using a random hash string for the portal route, we obfuscate the login page
// making it difficult for public users to guess the portal path.
export const portalHash = 'e7a9b3f1c5d2'; // We can change this at any time
export const portalPath = `/portal-${portalHash}`;
