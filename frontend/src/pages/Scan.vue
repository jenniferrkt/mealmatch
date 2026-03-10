<script setup>
import { ref } from 'vue';

const extractedText = ref('');
const loading = ref(false);
const apiError = ref('');
const imageUrl = ref('');
const dishes = ref([]);

// Gère la sélection d'un fichier image
async function handleFileChange(event) {
  const file = event.target.files[0];
  if (!file) return;

  apiError.value = '';
  extractedText.value = '';
  dishes.value = [];
  loading.value = true;

  // Affiche un aperçu de l'image
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target.result;
    // Envoie l'image au backend pour analyse
    uploadImage(e.target.result);
  };
  reader.readAsDataURL(file);
}

// Envoie l'image (en base64) au backend
async function uploadImage(base64Image) {
  try {
    // L'URL pointe vers votre backend qui doit tourner en même temps
    const response = await fetch('http://localhost:3000/api/scan-menu', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: base64Image }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    extractedText.value = data.rawText;
    dishes.value = data.dishes;

  } catch (error) {
    console.error("Error scanning menu:", error);
    apiError.value = "Impossible de scanner le menu. " + error.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
    <div class="max-w-4xl mx-auto">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">Scanner un Menu</h1>
        <p class="mt-2 text-lg text-gray-600">Prenez ou sélectionnez une photo de votre menu pour obtenir des recommandations.</p>
      </div>

      <div class="mt-8 p-6 bg-white rounded-xl shadow-sm border border-gray-200">
        <label 
          for="menu-upload" 
          class="relative flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div v-if="!imageUrl" class="text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <p class="mt-2 text-sm text-gray-600">
              <span class="font-medium text-accent">Cliquez pour choisir</span> ou glissez-déposez
            </p>
            <p class="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 10MB</p>
          </div>
          <img v-if="imageUrl" :src="imageUrl" alt="Aperçu du menu" class="object-contain h-full w-full rounded-lg" />
          <input id="menu-upload" type="file" class="sr-only" accept="image/*" @change="handleFileChange" />
        </label>
      </div>

      <!-- Section des résultats -->
      <div v-if="loading || apiError || extractedText || dishes.length > 0" class="mt-6">
        <div v-if="loading" class="flex items-center justify-center p-6 bg-white rounded-xl shadow-sm border">
          <p class="text-lg text-gray-700">Analyse du menu en cours...</p>
        </div>

        <div v-if="apiError" class="rounded-md bg-red-50 border border-red-200 p-4 text-red-800">
          <p class="font-medium">Erreur</p>
          <p>{{ apiError }}</p>
        </div>

        <div v-if="dishes.length > 0" class="p-6 bg-white rounded-xl shadow-sm border mb-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Plats Identifiés</h2>
          <ul class="space-y-2">
            <li v-for="(dish, index) in dishes" :key="index" class="p-3 bg-green-50 text-green-800 rounded-lg border border-green-100 flex items-center">
              <span class="mr-2">🍽️</span> {{ dish }}
            </li>
          </ul>
        </div>

        <div v-if="extractedText" class="p-6 bg-white rounded-xl shadow-sm border">
          <h2 class="text-xl font-bold text-gray-900">Texte Brut Extrait</h2>
          <pre class="mt-4 whitespace-pre-wrap text-gray-800 bg-gray-50 p-4 rounded-lg font-mono text-sm">{{ extractedText }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>