using { sap.cap.s4assistant as s4 } from '../db/schema';

service IncidentService {

    /**
     * Projected entity exposed via OData V4 / REST
     */
    @odata.draft.enabled: false
    entity Incidents as projection on s4.Incidents actions {
        /**
         * Custom bound action: modifies an individual incident
         */
        action escalate(reason : String) returns Incidents;
    };

    /**
     * Unbound function: utility or status check
     */
    function getSystemStatus() returns String;
}
