import type { VercelRequest, VercelResponse } from '@vercel/node';
import { precautionsService } from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { id, action } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'Missing target precaution ID' });
    }

    if (action === 'delete') {
      // In supabaseService, let's see if there is delete. YES: precautionsService.delete(id)
      const serviceObj = precautionsService as any;
      if (typeof serviceObj.delete === 'function') {
        await serviceObj.delete(id);
      } else {
        throw new Error('Deletion method is not implemented on precautions service.');
      }
      return res.status(200).json({ success: true, message: 'Precaution guideline removed.' });
    }

    return res.status(400).json({ error: 'Unsupported precaution operation.' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Precaution updates failed.' });
  }
}
