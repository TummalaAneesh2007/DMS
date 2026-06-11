import type { VercelRequest, VercelResponse } from '@vercel/node';
import { 
  emergencyAlertsService,
  reliefCampsService,
  inventoryService,
  incidentsService
} from '../../src/services/supabaseService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const [alerts, camps, inventory, incidents] = await Promise.all([
      emergencyAlertsService.getAll().catch(() => []),
      reliefCampsService.getAll().catch(() => []),
      inventoryService.getAll().catch(() => []),
      incidentsService.getAll().catch(() => [])
    ]);

    const activeAlerts = alerts.filter(a => a.active).length;
    const verifiedIncidents = incidents.filter(i => i.status === 'Verified').length;
    const pendingIncidents = incidents.filter(i => i.status === 'Reported').length;

    let totalBeds = 0;
    let occupiedBeds = 0;
    for (const c of camps) {
      totalBeds += c.capacity || 0;
      occupiedBeds += c.occupied || 0;
    }
    const percentageOccupied = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const criticalItems = inventory.filter(i => i.status === 'Critical').length;
    const lowStockItems = inventory.filter(i => i.status === 'Low Stock').length;

    return res.status(200).json({
      activeAlertsCount: activeAlerts,
      verifiedIncidentsCount: verifiedIncidents,
      pendingIncidentsCount: pendingIncidents,
      bedCapacity: totalBeds,
      bedOccupied: occupiedBeds,
      campOccupancyPercentage: percentageOccupied,
      inventoryCriticalCount: criticalItems,
      inventoryLowStockCount: lowStockItems,
      totalReliefCamps: camps.length
    });
  } catch (err: any) {
    console.error('API /dashboard/stats error:', err);
    return res.status(500).json({ error: err.message || 'Telemetry diagnostics failed.' });
  }
}
