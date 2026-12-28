-- Seed Roles, Government Departments, Demonstration Public Services & Dynamic Form Fields

INSERT INTO roles (id, name, description) VALUES
(1, 'CITIZEN', 'Registered Citizen & Public Service Applicant'),
(2, 'ADMIN', 'Government Portal Administrator');

INSERT INTO departments (id, code, name, category_tag, description, contact_email, helpline_number, active) VALUES
(1, 'MUNICIPAL', 'Municipal Administration', 'Certificates & Civic Records', 'Handles civic identity certificates, municipal registrations, and public grievance coordination.', 'municipal@civicconnect.demo', '1800-101-2001', TRUE),
(2, 'REVENUE', 'Revenue Department', 'Taxation & Income Records', 'Processes income certificates, residence verification, and property tax assessments.', 'revenue@civicconnect.demo', '1800-101-2002', TRUE),
(3, 'HEALTH', 'Public Health', 'Vital Records & Hygiene', 'Oversees vital birth/death registration templates and neighborhood sanitation drives.', 'health@civicconnect.demo', '1800-101-2003', TRUE),
(4, 'WATER', 'Water Supply', 'Water Connections & Pipelines', 'Manages metered household water connections and emergency potable pipe leak repairs.', 'water@civicconnect.demo', '1800-101-2004', TRUE),
(5, 'ROADS', 'Roads and Infrastructure', 'Streets, Drainage & Lighting', 'Maintains ward roads, streetlights, storm drainage, and public infrastructure repairs.', 'roads@civicconnect.demo', '1800-101-2005', TRUE),
(6, 'SANITATION', 'Sanitation Department', 'Waste & Civic Cleanliness', 'Coordinates door-to-door waste collection and neighborhood cleanliness services.', 'sanitation@civicconnect.demo', '1800-101-2006', TRUE);

INSERT INTO services (id, department_id, slug, name, category, summary, description, eligibility_requirements, required_documents, processing_days, processing_info, fee_amount, published, active) VALUES
(1, 3, 'birth-certificate-request', 'Birth Certificate Request', 'Vital Records', 'Demonstration template to request a certified municipal birth record extract.', 'Submit birth registration details, hospital verification reference, and parent identity proof for digital processing in this CivicConnect demo.', 'Parent or legal guardian residing in the municipality.', 'Hospital Birth Summary PDF, Parent ID Proof (JPG/PNG/PDF)', 7, 'Standard verification within 5-7 working days (demo SLA).', 50.00, TRUE, TRUE),
(2, 3, 'death-certificate-request', 'Death Certificate Request', 'Vital Records', 'Demonstration template to apply for an official municipal death certificate record.', 'Register vital event details with supporting medical certificate for municipal record issuance in this demonstration portal.', 'Immediate family member or authorized legal representative.', 'Medical Cause Certificate, Applicant Photo ID', 7, 'Reviewed by Public Health registrar within 7 working days.', 50.00, TRUE, TRUE),
(3, 2, 'residence-certificate-request', 'Residence Certificate Request', 'Identity & Domicile', 'Demonstration template for ward domicile and local residence verification.', 'Apply for residential verification using current utility bill and ward address details.', 'Citizen residing at the stated address for at least 6 months.', 'Utility Bill or Lease Agreement, Government Photo ID', 5, 'Field verification and approval within 5 working days.', 25.00, TRUE, TRUE),
(4, 2, 'income-certificate-request', 'Income Certificate Request', 'Revenue & Welfare', 'Demonstration template for annual household income verification.', 'Used for demonstrating scholarship, welfare, and municipal fee-waiver verification workflows.', 'Registered citizen with verifiable household earnings declaration.', 'Salary Slip or Self-Declaration PDF, PAN / Identity Proof', 10, 'Revenue desk review completed within 10 working days.', 30.00, TRUE, TRUE),
(5, 4, 'water-connection-request', 'Water Connection Request', 'Water & Utilities', 'Demonstration template to request a new domestic municipal water tap connection.', 'Submit property plot details, pipe diameter preference, and ownership proof for Water Supply engineering review.', 'Property owner or authorized tenant with municipal property ID.', 'Property Tax Receipt, Site Layout Sketch / Photo', 14, 'Site inspection scheduled within 4 days; connection within 14 days.', 250.00, TRUE, TRUE),
(6, 2, 'property-tax-enquiry', 'Property Tax Enquiry', 'Taxation & Billing', 'Demonstration template to request property tax assessment clarification or receipt copy.', 'Raise billing corrections, plinth-area recalculation requests, or receipt reissue queries.', 'Property owner with valid Assessment / PID number.', 'Previous Tax Receipt or Ownership Deed PDF', 5, 'Assessor response delivered digitally within 5 working days.', 0.00, TRUE, TRUE),
(7, 5, 'streetlight-repair-request', 'Streetlight Repair Request', 'Streets & Lighting', 'Request LED luminaire repair, feeder timer adjustment, or pole replacement.', 'Submit pole number, ward street address, and optional evening photo for electrical dispatch.', 'Any neighborhood resident.', 'Optional Pole Photograph', 2, 'Electrical maintenance crew dispatched within 48 hours.', 0.00, TRUE, TRUE),
(8, 6, 'garbage-collection-complaint', 'Garbage Collection Complaint', 'Sanitation & Waste', 'Report missed doorstep collection or overflowing community bins.', 'Notify Sanitation ward supervisors with street location and bin condition notes.', 'Any neighborhood resident.', 'Optional Bin Site Photograph', 1, 'Sanitation supervisor clearance within 24 hours.', 0.00, TRUE, TRUE),
(9, 5, 'public-infrastructure-complaint', 'Public Infrastructure Complaint', 'Civic Infrastructure', 'Request maintenance for damaged sidewalks, benches, culverts, or ward signage.', 'Log public asset repair needs with detailed condition notes and supporting photos.', 'Any neighborhood resident.', 'Site Condition Photograph', 7, 'Engineering inspection within 3 working days.', 0.00, TRUE, TRUE);

INSERT INTO service_form_fields (service_id, field_key, field_label, field_type, required, placeholder, options_csv, sort_order) VALUES
(1, 'childName', 'Child Full Name', 'TEXT', TRUE, 'Enter child full name', NULL, 1),
(1, 'dateOfBirth', 'Date of Birth', 'DATE', TRUE, '', NULL, 2),
(1, 'hospitalName', 'Hospital / Nursing Home Name', 'TEXT', TRUE, 'e.g. City General Hospital', NULL, 3),
(1, 'parentNames', 'Parents Full Names', 'TEXT', TRUE, 'Mother & Father names', NULL, 4),

(2, 'deceasedName', 'Deceased Full Name', 'TEXT', TRUE, 'Enter full legal name', NULL, 1),
(2, 'dateOfDemise', 'Date of Passing', 'DATE', TRUE, '', NULL, 2),
(2, 'placeOfDemise', 'Hospital / Residence Location', 'TEXT', TRUE, 'Facility or residential ward', NULL, 3),

(3, 'yearsAtAddress', 'Years at Current Address', 'NUMBER', TRUE, 'e.g. 4', NULL, 1),
(3, 'wardNumber', 'Ward / Constituency Name', 'TEXT', TRUE, 'e.g. Ward 80 Indiranagar', NULL, 2),
(3, 'purpose', 'Purpose of Certificate', 'SELECT', TRUE, '', 'Employment,Education,Passport / ID,Welfare Scheme', 3),

(4, 'annualIncome', 'Declared Annual Household Income (INR)', 'NUMBER', TRUE, 'e.g. 450000', NULL, 1),
(4, 'occupationType', 'Primary Occupation Category', 'SELECT', TRUE, '', 'Salaried,Self-Employed,Agriculture,Student / Dependent', 2),

(5, 'propertyId', 'Municipal Property / PID Number', 'TEXT', TRUE, 'e.g. PID-BLR-8821', NULL, 1),
(5, 'connectionType', 'Connection Category', 'SELECT', TRUE, '', 'Domestic Single Tap,Multi-Unit Apartment,Commercial Light', 2),

(6, 'assessmentYear', 'Tax Assessment Year', 'TEXT', TRUE, 'e.g. 2025-2026', NULL, 1),
(6, 'propertyPid', 'Property Assessment / PID', 'TEXT', TRUE, 'Enter PID number', NULL, 2),
(6, 'enquiryDetails', 'Billing / Assessment Query', 'TEXTAREA', TRUE, 'Describe discrepancy or copy needed', NULL, 3),

(7, 'poleNumber', 'Streetlight Pole ID (if visible)', 'TEXT', FALSE, 'e.g. SL-IND-042', NULL, 1),
(7, 'faultType', 'Observed Fault', 'SELECT', TRUE, '', 'Lamp Completely Off,Flickering,Exposed Wiring,Pole Damaged', 2),

(8, 'collectionZone', 'Street / Lane Name', 'TEXT', TRUE, 'Enter lane or block name', NULL, 1),
(8, 'issueFrequency', 'Missed Since', 'SELECT', TRUE, '', 'Today,2-3 Days,Over a Week,Overflowing Public Bin', 2),

(9, 'assetType', 'Public Asset Type', 'SELECT', TRUE, '', 'Sidewalk / Footpath,Drain Culvert,Park Bench / Fence,Traffic Signage', 1),
(9, 'safetyImpact', 'Safety Severity Notes', 'TEXTAREA', TRUE, 'Describe pedestrian or vehicle risk', NULL, 2);
