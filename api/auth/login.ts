import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS Headers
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
    const { type, employeeId, password, aadhaar, phoneNumber, otpValue, correctOtp } = req.body;

    if (type === 'staff') {
      if (!employeeId || !password) {
        return res.status(400).json({ error: 'Employee ID and password are required' });
      }

      if (password.length < 4) {
        return res.status(400).json({ error: 'Password must be at least 4 characters.' });
      }

      const cleanEmpId = employeeId.trim().toUpperCase();
      let resolvedPersona = 'Super Administrator';
      let assignedName = 'Director Siddharth Roy';
      let assignedDept = 'National Emergency Defense Command';

      if (cleanEmpId.includes('ZONE') || cleanEmpId.includes('COORD')) {
        resolvedPersona = 'Zonal Relief Coordinator';
        assignedName = 'Zonal Captain Ananya Sen';
        assignedDept = 'Kalyan West Relief Operations';
      } else if (cleanEmpId.includes('CIVIL') || cleanEmpId.includes('VOL')) {
        resolvedPersona = 'Volunteer Responder';
        assignedName = 'Officer Vikram Malhotra';
        assignedDept = 'Urban Safety Task Force';
      }

      return res.status(200).json({
        persona: resolvedPersona,
        id: cleanEmpId,
        name: assignedName,
        department: assignedDept,
        isLoggedIn: true
      });
    } else if (type === 'citizen') {
      if (!aadhaar || !phoneNumber || !otpValue) {
        return res.status(400).json({ error: 'Missing credentials components' });
      }

      if (otpValue !== correctOtp) {
        return res.status(401).json({ error: 'Security mismatch: Invalid OTP verification code.' });
      }

      const cleanAadhaar = aadhaar.replace(/\s/g, '');
      const citizenSession = {
        persona: 'Volunteer Responder',
        id: `UID-${cleanAadhaar.slice(-4)}`,
        name: `Citizen Responders (Aadhaar Ending *${cleanAadhaar.slice(-4)})`,
        department: 'Civil Citizenry Division',
        isLoggedIn: true
      };

      return res.status(200).json(citizenSession);
    }

    return res.status(400).json({ error: 'Invalid authentication mechanism specified.' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Internal server login error.' });
  }
}
