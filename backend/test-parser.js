import { parseMenuText } from './src/services/menuParser.js';

const sampleText = `
MENU DU JOUR

Entrées
Salade César 12€
Soupe à l'oignon 8.50 €
Carpaccio de bœuf

Plats
Steak Frites 18€
Poisson du jour
Pâtes Carbonara 14.00

Desserts
Tiramisu 7€
Café Gourmand
`;

console.log("--- Raw Text ---");
console.log(sampleText);

const dishes = parseMenuText(sampleText);

console.log("\n--- Cleaned Dishes ---");
console.log(dishes);

if (dishes.includes("Salade César") &&
    dishes.includes("Steak Frites") &&
    !dishes.includes("Entrées") &&
    !dishes.includes("12€")) {
    console.log("\n✅ Test Passed!");
} else {
    console.log("\n❌ Test Failed!");
}
