import type { VercelRequest, VercelResponse } from '@vercel/node';
import { inventoryService } from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const item = req.body;
    if (!item || !item.id) {
      return res.status(400).json({ error: 'Missing inventory specifications or unique identifier.' });
    }
    const created = await inventoryService.create(item);
    return res.status(200).json(created);
  } catch (err: any) {
    console.error('API /inventory/create error:', err);
    return res.status(500).json({ error: err.message || 'Failed to seed inventory item.' });
  }
}
