using IncidentService as service from '../../srv/incident-service';

annotate service.Incidents with {
    ID              @Common.Label: 'Incident ID';
    title           @Common.Label: 'Incident Title';
    customerNumber  @Common.Label: 'Customer (S/4)';
    materialNumber  @Common.Label: 'Material (S/4)';
    priority        @Common.Label: 'Priority';
    status          @Common.Label: 'Status';
    urgency         @Common.Label: 'Urgency';
    description     @Common.Label: 'Description';
    resolutionNotes @Common.Label: 'Resolution Notes';
    createdAt       @Common.Label: 'Created At';
    createdBy       @Common.Label: 'Created By';
};

annotate service.Incidents with @(
    // 1. Header Information for Object Page (Detail View)
    UI.HeaderInfo: {
        TypeName: 'Incident',
        TypeNamePlural: 'Incidents',
        Title: { $Type: 'UI.DataField', Value: title },
        Description: { $Type: 'UI.DataField', Value: customerNumber }
    },

    // 2. Filter Bar (Search & Filter Fields)
    UI.SelectionFields: [
        customerNumber,
        status,
        priority,
        urgency
    ],

    // 3. Table Columns in List Report (Main View)
    UI.LineItem: [
        {
            $Type: 'UI.DataField',
            Value: title,
            Label: 'Title'
        },
        {
            $Type: 'UI.DataField',
            Value: customerNumber,
            Label: 'Customer (S/4)'
        },
        {
            $Type: 'UI.DataField',
            Value: materialNumber,
            Label: 'Material (S/4)'
        },
        {
            $Type: 'UI.DataField',
            Value: priority,
            Label: 'Priority'
        },
        {
            $Type: 'UI.DataField',
            Value: status,
            Label: 'Status'
        },
        {
            $Type: 'UI.DataField',
            Value: urgency,
            Label: 'Urgency'
        },
        {
            $Type: 'UI.DataFieldForAction',
            Action: 'IncidentService.escalate',
            Label: 'Escalate',
            Inline: true
        }
    ],

    // 4. Object Page Facets (Sections)
    UI.Facets: [
        {
            $Type: 'UI.ReferenceFacet',
            ID: 'GeneralSection',
            Label: 'General Information',
            Target: '@UI.FieldGroup#General'
        },
        {
            $Type: 'UI.ReferenceFacet',
            ID: 'S4Section',
            Label: 'S/4HANA Context',
            Target: '@UI.FieldGroup#S4Context'
        },
        {
            $Type: 'UI.ReferenceFacet',
            ID: 'ResolutionSection',
            Label: 'Resolution & Audit Notes',
            Target: '@UI.FieldGroup#Resolution'
        }
    ],

    // 5. Field Groups inside Facets
    UI.FieldGroup #General: {
        Data: [
            { Value: title },
            { Value: priority },
            { Value: status },
            { Value: urgency },
            { Value: description }
        ]
    },
    UI.FieldGroup #S4Context: {
        Data: [
            { Value: customerNumber },
            { Value: materialNumber }
        ]
    },
    UI.FieldGroup #Resolution: {
        Data: [
            { Value: resolutionNotes }
        ]
    }
);
