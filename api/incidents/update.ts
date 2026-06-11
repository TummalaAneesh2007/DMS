import type { VercelRequest, VercelResponse } from '@vercel/node';
import { incidentsService } from '../../src/services/supabaseService';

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
    const { id, action, volunteer, updates } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Missing target incident ID' });
    }

    if (action === 'volunteerSignup') {
      if (!volunteer || !volunteer.name || !volunteer.role) {
        return res.status(400).json({ error: 'Missing volunteer sign up specifications' });
      }
      const data = await incidentsService.signupVolunteer(id, volunteer);
      return res.status(200).json(data);
    }

    const updated = await incidentsService.update(id, updates || {});
    return res.status(200).json(updated);
  } catch (err: any) {
    console.error('API /incidents/update error:', err);
    return res.status(500).json({ error: err.message || 'Failed to apply incident updates.' });
  }
}
