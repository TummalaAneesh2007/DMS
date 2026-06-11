import type { VercelRequest, VercelResponse } from '@vercel/node';
import { missingPersonService } from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { id, action, updates } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'Missing target report ID' });
    }

    if (action === 'delete') {
      await missingPersonService.delete(id);
      return res.status(200).json({ success: true, message: 'Person report deleted successfully.' });
    }

    const updated = await missingPersonService.update(id, updates || {});
    return res.status(200).json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Missing person update failed.' });
  }
}
