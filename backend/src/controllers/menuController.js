import fetch from 'node-fetch';
import { parseMenuText } from '../services/menuParser.js';

// TODO: Moved API Key to environment variable for security
const apiKey = process.env.GOOGLE_VISION_API_KEY;

export const scanMenu = async (req, res) => {
    try {
        const { image } = req.body;
        if (!image) {
            return res.status(400).json({ error: 'Aucune image fournie.' });
        }

        // Remove "data:image/jpeg;base64," prefix if present
        const base64Data = image.split(',')[1] || image;

        // Construct request to Google Vision
        const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                requests: [
                    {
                        image: { content: base64Data },
                        features: [{ type: 'TEXT_DETECTION' }]
                    }
                ]
            })
        });

        const data = await response.json();

        if (data.error) {
            console.error('Erreur API Vision:', data.error);
            return res.status(500).json({ error: data.error.message });
        }

        const rawText = data.responses?.[0]?.fullTextAnnotation?.text || '';

        // Clean the text using our local parser
        const dishes = parseMenuText(rawText);

        res.json({ rawText, dishes });
    } catch (err) {
        console.error('Erreur Vision API:', err);
        res.status(500).json({ error: 'Erreur interne du serveur.' });
    }
};
