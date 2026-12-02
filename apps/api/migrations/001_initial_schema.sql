-- CIVORA Canonical PostgreSQL Schema (Production Reference)
-- Note: The Go API also executes GORM AutoMigrate for seamless SQLite & PostgreSQL parity.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(40) DEFAULT '',
    bio TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    system_role VARCHAR(30) NOT NULL DEFAULT 'citizen',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    user_agent TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS regions (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    level VARCHAR(30) NOT NULL,
    parent_id VARCHAR(36),
    center_lat DOUBLE PRECISION NOT NULL,
    center_lng DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    scope VARCHAR(30) NOT NULL,
    icon VARCHAR(60) DEFAULT '',
    color_hint VARCHAR(30) DEFAULT '',
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS organizations (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    type VARCHAR(30) NOT NULL,
    description TEXT DEFAULT '',
    region_id VARCHAR(36) REFERENCES regions(id),
    verification_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    verification_note TEXT DEFAULT '',
    verified_by VARCHAR(36),
    verified_at TIMESTAMPTZ,
    contact_email VARCHAR(255) DEFAULT '',
    website_url TEXT DEFAULT '',
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organization_members (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    member_role VARCHAR(30) NOT NULL DEFAULT 'coordinator',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS reports (
    id VARCHAR(36) PRIMARY KEY,
    tracking_code VARCHAR(40) NOT NULL UNIQUE,
    reporter_id VARCHAR(36) NOT NULL REFERENCES users(id),
    category_id VARCHAR(36) NOT NULL REFERENCES categories(id),
    region_id VARCHAR(36) NOT NULL REFERENCES regions(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    urgency VARCHAR(20) NOT NULL DEFAULT 'medium',
    status VARCHAR(40) NOT NULL DEFAULT 'submitted',
    actionability VARCHAR(30) NOT NULL DEFAULT 'unclassified',
    assigned_org_id VARCHAR(36) REFERENCES organizations(id),
    duplicate_of_id VARCHAR(36),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address_text TEXT NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
    support_count INTEGER NOT NULL DEFAULT 0,
    verified_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS report_media (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    stage VARCHAR(20) NOT NULL DEFAULT 'initial',
    caption TEXT DEFAULT '',
    uploaded_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS report_status_logs (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    from_status VARCHAR(40) DEFAULT '',
    to_status VARCHAR(40) NOT NULL,
    actor_user_id VARCHAR(36) NOT NULL,
    actor_org_id VARCHAR(36),
    note TEXT NOT NULL,
    evidence_url TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS report_supports (
    report_id VARCHAR(36) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (report_id, user_id)
);

CREATE TABLE IF NOT EXISTS report_comments (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    organization_id VARCHAR(36),
    body TEXT NOT NULL,
    is_official BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activities (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) NOT NULL REFERENCES organizations(id),
    linked_report_id VARCHAR(36) REFERENCES reports(id),
    category_id VARCHAR(36) NOT NULL REFERENCES categories(id),
    region_id VARCHAR(36) NOT NULL REFERENCES regions(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location_name TEXT NOT NULL,
    volunteer_quota INTEGER NOT NULL DEFAULT 20,
    registered_count INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'open',
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_registrations (
    id VARCHAR(36) PRIMARY KEY,
    activity_id VARCHAR(36) NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'registered',
    note TEXT DEFAULT '',
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    checked_in_at TIMESTAMPTZ,
    UNIQUE (activity_id, user_id)
);

CREATE TABLE IF NOT EXISTS activity_impact_reports (
    id VARCHAR(36) PRIMARY KEY,
    activity_id VARCHAR(36) NOT NULL UNIQUE REFERENCES activities(id) ON DELETE CASCADE,
    summary TEXT NOT NULL,
    attended_count INTEGER NOT NULL DEFAULT 0,
    total_volunteer_hours DOUBLE PRECISION NOT NULL DEFAULT 0,
    before_photo_url TEXT DEFAULT '',
    after_photo_url TEXT DEFAULT '',
    metrics_json TEXT DEFAULT '{}',
    published_by VARCHAR(36) NOT NULL,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS proposals (
    id VARCHAR(36) PRIMARY KEY,
    author_id VARCHAR(36) NOT NULL REFERENCES users(id),
    category_id VARCHAR(36) NOT NULL REFERENCES categories(id),
    region_id VARCHAR(36) NOT NULL REFERENCES regions(id),
    title VARCHAR(200) NOT NULL,
    problem_context TEXT NOT NULL,
    proposed_solution TEXT NOT NULL,
    expected_impact TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address_text TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'open',
    support_count INTEGER NOT NULL DEFAULT 0,
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS proposal_votes (
    proposal_id VARCHAR(36) NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (proposal_id, user_id)
);

CREATE TABLE IF NOT EXISTS proposal_comments (
    id VARCHAR(36) PRIMARY KEY,
    proposal_id VARCHAR(36) NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id),
    organization_id VARCHAR(36),
    body TEXT NOT NULL,
    is_official_response BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public_services (
    id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36) NOT NULL REFERENCES categories(id),
    region_id VARCHAR(36) NOT NULL REFERENCES regions(id),
    authority_org_id VARCHAR(36),
    name VARCHAR(200) NOT NULL,
    agency_name VARCHAR(200) NOT NULL,
    summary TEXT NOT NULL,
    requirements_json TEXT NOT NULL DEFAULT '[]',
    procedures_json TEXT NOT NULL DEFAULT '[]',
    operating_hours TEXT NOT NULL,
    address_text TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    official_contact TEXT DEFAULT '',
    external_url TEXT DEFAULT '',
    source_name TEXT NOT NULL,
    source_url TEXT DEFAULT '',
    validation_status VARCHAR(30) NOT NULL DEFAULT 'verified',
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    reference_type VARCHAR(40) DEFAULT '',
    reference_id VARCHAR(36) DEFAULT '',
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    actor_user_id VARCHAR(36) NOT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(36) NOT NULL,
    metadata_json TEXT DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
