import type { VercelRequest, VercelResponse } from '@vercel/node';
import { reliefCampsService } from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { id, updates } = req.body;
    if (!id || !updates) {
      return res.status(400).json({ error: 'Missing target relief camp ID or update parameters.' });
    }
    const result = await reliefCampsService.update(id, updates);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Camps update transaction failed.' });
  }
}
