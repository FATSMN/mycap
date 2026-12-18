namespace sap.cap.s4assistant;

using { cuid, managed } from '@sap/cds/common';

type Priority : String(1) enum {
    Critical = 'C';
    High     = 'H';
    Medium   = 'M';
    Low      = 'L';
};

type Status : String(12) enum {
    New        = 'NEW';
    InProcess  = 'IN_PROCESS';
    Escalated  = 'ESCALATED';
    Resolved   = 'RESOLVED';
    Closed     = 'CLOSED';
};

type Urgency : String(6) enum {
    Low    = 'LOW';
    Medium = 'MEDIUM';
    High   = 'HIGH';
};

/**
 * Enterprise Incidents logged by or for S/4HANA Business Partners.
 * Inherits:
 * - cuid: auto-generates a canonical UUID as key (ID)
 * - managed: auto-manages createdAt, createdBy, modifiedAt, modifiedBy
 */
entity Incidents : cuid, managed {
    title            : String(100) not null;
    customerNumber   : String(10) not null; // S/4HANA Customer / KUNNR
    materialNumber   : String(40);          // S/4HANA Material / MATNR
    priority         : Priority default 'M';
    status           : Status default 'NEW';
    urgency          : Urgency default 'MEDIUM';
    description      : LargeString;
    resolutionNotes  : LargeString;
}
