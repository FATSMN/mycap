import cds from '@sap/cds';

/**
 * Modern CAP ApplicationService implementation using ES Modules and Class syntax.
 */
export default class IncidentService extends cds.ApplicationService {
    async init() {
        const { Incidents } = this.entities;

        // 1. BEFORE Hook: Business Validation & Automatic Triage
        this.before('CREATE', 'Incidents', (req) => {
            const incident = req.data;

            // Validation: Ensure customer number adheres to basic S/4 format
            if (!incident.customerNumber || incident.customerNumber.trim().length < 3) {
                return req.error(400, 'Customer number must be at least 3 alphanumeric characters.', 'in/customerNumber');
            }

            // Automatic Triage rule: High urgency bumps priority
            if (incident.urgency === 'HIGH') {
                incident.priority = 'H';
            }

            // Critical rule: "down" or "crash" in title triggers Critical priority
            if (incident.title && /down|crash|outage|critical/i.test(incident.title)) {
                incident.priority = 'C';
                incident.urgency = 'HIGH';
            }
        });

        // 2. AFTER Hook: Result Decoration / Inspection
        this.after('READ', 'Incidents', (each) => {
            if (!each) return;
            // When multiple records are returned, 'each' is invoked per record
            if (each.priority === 'C') {
                each.title = `🔥 ${each.title}`;
            }
        });

        // 3. ON Hook for Bound Action: escalate
        this.on('escalate', 'Incidents', async (req) => {
            const { reason } = req.data;

            // In CAP, req.params contains the target entity key(s)
            // For bound actions, req.query targets the specific instance
            const incidentId = req.params?.[0]?.ID || req.params?.[0];

            if (!incidentId) {
                return req.error(400, 'Missing target Incident ID for escalation.');
            }

            // Execute deterministic CQN update
            const noteSuffix = reason ? ` [Escalation Note: ${reason}]` : ' [Escalated without note]';
            
            const affectedRows = await UPDATE(Incidents)
                .set({
                    status: 'ESCALATED',
                    priority: 'C',
                    urgency: 'HIGH',
                    resolutionNotes: cds.utils.uuid() // just ensure field is updated
                })
                .where({ ID: incidentId });

            if (affectedRows === 0) {
                return req.error(404, `Incident with ID ${incidentId} not found.`);
            }

            // Append escalation note using CQN
            const existing = await SELECT.one.from(Incidents).where({ ID: incidentId });
            const updatedNotes = (existing.resolutionNotes || '') + noteSuffix;
            await UPDATE(Incidents).set({ resolutionNotes: updatedNotes }).where({ ID: incidentId });

            // Return updated entity as per service signature
            return await SELECT.one.from(Incidents).where({ ID: incidentId });
        });

        // 4. ON Hook for Unbound Function: getSystemStatus
        this.on('getSystemStatus', () => {
            return JSON.stringify({
                status: 'HEALTHY',
                framework: 'SAP CAP Node.js',
                version: cds.version,
                timestamp: new Date().toISOString()
            });
        });

        // Always delegate to super.init() to ensure default CRUD handlers are registered!
        return super.init();
    }
}
