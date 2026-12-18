# S/4HANA Assistant Service (`s4-assistant`)

A SAP Cloud Application Programming Model (CAP) Node.js application for S/4HANA incident triage and customer support, designed for Fiori Elements UI consumption and Agentic AI tool integration.

---

## Running the Application

In this project folder, start the CAP development server:

```bash
npx cds watch
```

---

## Direct URLs & Testing Endpoints

When the server is running on default port `4004`:

### 1. SAP Fiori Elements UI Preview
* **Direct Live Fiori Preview URL:**
  ```text
  http://localhost:4004/$fiori-preview/IncidentService/Incidents#preview-app
  ```
  *(Renders the full SAP Fiori List Report and Object Page with filter bars and the Escalate button)*

### 2. OData V4 Service Endpoints
* **Server Index Landing Page:** [http://localhost:4004](http://localhost:4004)
* **OData Service Document:** [http://localhost:4004/odata/v4/incident/](http://localhost:4004/odata/v4/incident/)
* **Service Metadata ($metadata):** [http://localhost:4004/odata/v4/incident/$metadata](http://localhost:4004/odata/v4/incident/$metadata)
* **Incidents Entity Set:** [http://localhost:4004/odata/v4/incident/Incidents](http://localhost:4004/odata/v4/incident/Incidents)
* **System Status Function:** [http://localhost:4004/odata/v4/incident/getSystemStatus()](http://localhost:4004/odata/v4/incident/getSystemStatus())

---

## Project Structure

```text
s4-assistant/
├── app/
│   ├── services.cds                 # Central UI entry point
│   └── incidents/
│       └── annotations.cds          # Fiori Elements List Report & Object Page annotations
├── db/
│   ├── schema.cds                   # Domain entities (Incidents, Priority, Status, Urgency)
│   └── data/                        # Seed data (sap.cap.s4assistant-Incidents.csv)
├── srv/
│   ├── incident-service.cds         # OData V4 service definition and actions
│   └── incident-service.js          # Event handlers (.before, .on, .after)
├── test/
│   ├── incident-service.test.js     # Automated test suite (node --test)
│   └── requests.http                # REST client requests file for manual testing
└── package.json
```

---

## Automated Testing

Run the automated integration test suite:

```bash
npm test
```
