import type { VercelRequest, VercelResponse } from '@vercel/node';
import { precautionsService } from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method === 'GET') {
      const data = await precautionsService.getAll();
      return res.status(200).json(data);
    } else if (req.method === 'POST') {
      const payload = req.body;
      const created = await precautionsService.create(payload);
      return res.status(200).json(created);
    }
    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Precautions database transaction failed.' });
  }
}
