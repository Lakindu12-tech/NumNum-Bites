import { get } from '@vercel/blob';
import { imageIdPattern, imagePath, imageTypes, storageConfigured } from '../server/catalogue.js';
import { json } from '../server/owner.js';

export default {
  async fetch(request) {
    if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
    const id = new URL(request.url).searchParams.get('id');
    if (!id || !imageIdPattern.test(id) || !storageConfigured()) return json({ error: 'Image not found.' }, 404);
    try {
      const image = await get(imagePath(id), { access: 'private' });
      if (!image || image.statusCode !== 200 || !imageTypes.includes(image.blob.contentType)) return json({ error: 'Image not found.' }, 404);
      return new Response(image.stream, { headers: {
        'Content-Type': image.blob.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      } });
    } catch (error) {
      console.error('Catalogue image error:', error.name);
      return json({ error: 'The image is temporarily unavailable.' }, 503);
    }
  },
};
