import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import cds from '@sap/cds';

describe('IncidentService Test Suite', () => {
    const test = cds.test('/home/user/projects/mycap/s4-assistant');
    const { GET, POST } = test;

    it('should read seeded incidents and apply title decoration on Critical priority', async () => {
        const { data } = await GET('/odata/v4/incident/Incidents');
        assert.ok(Array.isArray(data.value), 'Expected an array of incidents');
        assert.equal(data.value.length, 3, 'Expected 3 seeded incidents');

        const criticalIncident = data.value.find(i => i.ID === '10000000-0000-0000-0000-000000000001');
        assert.ok(criticalIncident, 'Seeded incident 1 not found');
        assert.match(criticalIncident.title, /^🔥/, 'Critical incident title must be decorated with flame icon');
    });

    it('should execute unbound function getSystemStatus', async () => {
        const { data } = await GET('/odata/v4/incident/getSystemStatus()');
        assert.ok(data.value, 'Expected response value');
        const statusObj = JSON.parse(data.value);
        assert.equal(statusObj.status, 'HEALTHY');
        assert.equal(statusObj.framework, 'SAP CAP Node.js');
    });

    it('should validate customerNumber on CREATE and reject invalid input', async () => {
        await assert.rejects(
            async () => {
                await POST('/odata/v4/incident/Incidents', {
                    title: 'Faulty Sensor',
                    customerNumber: 'X', // Invalid (< 3 chars)
                    urgency: 'LOW'
                });
            },
            (err) => {
                assert.equal(err.status, 400);
                assert.match(err.message, /Customer number must be at least 3 alphanumeric characters/);
                return true;
            }
        );
    });

    it('should apply automatic triage on CREATE (HIGH urgency -> High priority)', async () => {
        const payload = {
            title: 'Coolant leak detected',
            customerNumber: '1000300',
            urgency: 'HIGH',
            description: 'Immediate technician required.'
        };

        const { data } = await POST('/odata/v4/incident/Incidents', payload);
        assert.equal(data.priority, 'H', 'Auto-triage must elevate priority to High for High urgency');
        assert.equal(data.status, 'NEW');
        assert.ok(data.ID, 'Expected auto-generated UUID');
    });

    it('should execute bound action escalate and update status and notes', async () => {
        const targetId = '10000000-0000-0000-0000-000000000003';
        const actionUrl = `/odata/v4/incident/Incidents(${targetId})/IncidentService.escalate`;

        const { data } = await POST(actionUrl, {
            reason: 'Customer VP escalated to executive board.'
        });

        assert.equal(data.status, 'ESCALATED');
        assert.equal(data.priority, 'C');
        assert.match(data.resolutionNotes, /Customer VP escalated to executive board/);
    });
});
