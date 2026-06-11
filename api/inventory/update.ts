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
    const { id, action, delta } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Missing target inventory item ID' });
    }

    if (action === 'delete') {
      await inventoryService.delete(id);
      return res.status(200).json({ success: true, message: 'Stockpile item purged.' });
    }

    if (delta !== undefined) {
      const updated = await inventoryService.updateQuantity(id, Number(delta));
      return res.status(200).json(updated);
    }

    return res.status(400).json({ error: 'Invalid update operation requested' });
  } catch (err: any) {
    console.error('API /inventory/update error:', err);
    return res.status(500).json({ error: err.message || 'Failed to modify inventory item records.' });
  }
}
