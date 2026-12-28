-- CampusFix PostgreSQL Schema & Seed Script
-- Usage: psql -U campusfix -d campusfix -f db/schema-postgres.sql

CREATE TABLE IF NOT EXISTS issues (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(120) NOT NULL,
    description VARCHAR(1000),
    category    VARCHAR(60) NOT NULL,
    priority    VARCHAR(20) NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    status      VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_issues_status ON issues (status);
CREATE INDEX IF NOT EXISTS idx_issues_category ON issues (category);
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON issues (created_at DESC);

-- Seed sample issues only if the table is empty
INSERT INTO issues (title, description, category, priority, status, created_at)
SELECT v.title, v.description, v.category, v.priority, v.status, v.created_at
FROM (VALUES
    ('Projector bulb out in Lecture Hall B2',
     'Ceiling-mounted Epson projector shows a blank screen during morning lectures.',
     'AV / Classroom', 'HIGH', 'OPEN', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
    ('Leaking faucet in Science Block 2nd Floor washroom',
     'Steady drip from the leftmost sink causing water to pool near the doorway.',
     'Plumbing', 'MEDIUM', 'IN_PROGRESS', CURRENT_TIMESTAMP - INTERVAL '1 day'),
    ('Wi-Fi dead zone in Library Reading Room East',
     'Students lose connection near tables 14 to 22; access point light is blinking amber.',
     'IT / Network', 'HIGH', 'OPEN', CURRENT_TIMESTAMP - INTERVAL '2 days'),
    ('Broken desk hinge in Seminar Room 304',
     'Front row tablet-arm chair hinge is loose and wobbles when writing.',
     'Furniture', 'LOW', 'OPEN', CURRENT_TIMESTAMP - INTERVAL '3 days'),
    ('AC unit not cooling in Computer Lab 1',
     'Thermostat is set to 21C but room temperature stays above 29C during afternoon labs.',
     'HVAC', 'HIGH', 'IN_PROGRESS', CURRENT_TIMESTAMP - INTERVAL '4 days'),
    ('Flickering tube light in Hostel Block C corridor',
     'Third-floor hallway light near stairwell flickers intermittently after 7 PM.',
     'Electrical', 'MEDIUM', 'RESOLVED', CURRENT_TIMESTAMP - INTERVAL '5 days'),
    ('Water dispenser filter overdue in Cafeteria',
     'Indicator LED turned red; water flow rate has noticeably dropped.',
     'Plumbing', 'LOW', 'RESOLVED', CURRENT_TIMESTAMP - INTERVAL '6 days'),
    ('Main gate barrier arm stuck halfway',
     'East campus entry boom barrier fails to retract smoothly on card swipe.',
     'Security / Access', 'HIGH', 'IN_PROGRESS', CURRENT_TIMESTAMP - INTERVAL '8 hours')
) AS v(title, description, category, priority, status, created_at)
WHERE NOT EXISTS (SELECT 1 FROM issues);
