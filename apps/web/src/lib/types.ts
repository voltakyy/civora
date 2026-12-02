export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  bio: string;
  avatar_url: string;
  system_role: "citizen" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface Region {
  id: string;
  name: string;
  level: string;
  parent_id?: string | null;
  center_lat: number;
  center_lng: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  scope: "report" | "proposal" | "activity" | "service";
  icon: string;
  color_hint: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: "community" | "educational" | "authority";
  description: string;
  region_id?: string | null;
  region?: Region;
  verification_status: "pending" | "verified" | "rejected";
  verification_note: string;
  verified_at?: string | null;
  contact_email: string;
  website_url: string;
  is_simulated: boolean;
  created_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  organization?: Organization;
  user_id: string;
  member_role: string;
  joined_at: string;
}

export type ReportStatus =
  | "submitted"
  | "under_review"
  | "verified"
  | "forwarded_to_authority"
  | "in_progress"
  | "resolved"
  | "rejected";

export type Actionability =
  | "unclassified"
  | "authority_only"
  | "community_solvable"
  | "hybrid";

export interface ReportMedia {
  id: string;
  report_id: string;
  file_url: string;
  stage: "initial" | "progress" | "before" | "after";
  caption: string;
  created_at: string;
}

export interface ReportStatusLog {
  id: string;
  report_id: string;
  from_status: string;
  to_status: ReportStatus;
  actor_user_id: string;
  actor_user?: User;
  actor_org_id?: string | null;
  actor_org?: Organization;
  note: string;
  evidence_url: string;
  created_at: string;
}

export interface ReportComment {
  id: string;
  report_id: string;
  user_id: string;
  user?: User;
  organization_id?: string | null;
  organization?: Organization;
  body: string;
  is_official: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  tracking_code: string;
  reporter_id: string;
  category_id: string;
  category?: Category;
  region_id: string;
  region?: Region;
  title: string;
  description: string;
  urgency: "low" | "medium" | "high" | "critical";
  status: ReportStatus;
  actionability: Actionability;
  assigned_org_id?: string | null;
  assigned_org?: Organization;
  latitude: number;
  longitude: number;
  address_text: string;
  is_anonymous: boolean;
  is_simulated: boolean;
  support_count: number;
  verified_at?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
  media?: ReportMedia[];
  reporter_name?: string;
  user_supported?: boolean;
  linked_activity?: Activity;
}

export interface ActivityImpactReport {
  id: string;
  activity_id: string;
  summary: string;
  attended_count: number;
  total_volunteer_hours: number;
  before_photo_url: string;
  after_photo_url: string;
  metrics_json: string;
  published_at: string;
}

export interface Activity {
  id: string;
  organization_id: string;
  organization?: Organization;
  linked_report_id?: string | null;
  linked_report?: Report;
  category_id: string;
  category?: Category;
  region_id: string;
  region?: Region;
  title: string;
  description: string;
  start_at: string;
  end_at: string;
  latitude: number;
  longitude: number;
  location_name: string;
  volunteer_quota: number;
  registered_count: number;
  status: "open" | "ongoing" | "completed" | "cancelled";
  is_simulated: boolean;
  created_at: string;
  impact_report?: ActivityImpactReport;
  my_registration_status?: string;
}

export interface ActivityRegistration {
  id: string;
  activity_id: string;
  user_id: string;
  user?: User;
  status: "registered" | "attended" | "cancelled";
  note: string;
  registered_at: string;
}

export interface ActionNetworkItem {
  report: Report;
  media: ReportMedia[];
  linked_activities: Activity[];
  suggested_communities: Organization[];
}

export interface Proposal {
  id: string;
  author_id: string;
  author?: User;
  category_id: string;
  category?: Category;
  region_id: string;
  region?: Region;
  title: string;
  problem_context: string;
  proposed_solution: string;
  expected_impact: string;
  latitude: number;
  longitude: number;
  address_text: string;
  status: "open" | "under_review" | "responded" | "adopted" | "archived";
  support_count: number;
  is_simulated: boolean;
  created_at: string;
  user_voted?: boolean;
  comment_count?: number;
}

export interface ProposalComment {
  id: string;
  proposal_id: string;
  user_id: string;
  user?: User;
  organization_id?: string | null;
  organization?: Organization;
  body: string;
  is_official_response: boolean;
  created_at: string;
}

export interface PublicService {
  id: string;
  category_id: string;
  category?: Category;
  region_id: string;
  region?: Region;
  name: string;
  agency_name: string;
  summary: string;
  requirements_json: string;
  procedures_json: string;
  operating_hours: string;
  address_text: string;
  latitude: number;
  longitude: number;
  official_contact: string;
  external_url: string;
  source_name: string;
  source_url: string;
  validation_status: "verified" | "needs_review";
  last_verified_at: string;
  is_simulated: boolean;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  reference_type: string;
  reference_id: string;
  read_at?: string | null;
  created_at: string;
}

export interface AnalyticsOverview {
  kpis: {
    total_reports: number;
    verified_reports: number;
    resolved_reports: number;
    in_progress_reports: number;
    resolution_rate_percent: number;
    median_resolution_hours: number;
    active_communities: number;
    completed_activities: number;
    volunteer_attendances: number;
    total_volunteer_hours: number;
    total_proposals: number;
    total_services: number;
    action_network_linked: number;
  };
  by_category: { name: string; count: number }[];
  by_status: { name: string; count: number }[];
  monthly_trend: { month: string; submitted: number; resolved: number }[];
  map_points: {
    id: string;
    tracking_code: string;
    title: string;
    status: ReportStatus;
    urgency: string;
    actionability: Actionability;
    category: string;
    region: string;
    latitude: number;
    longitude: number;
  }[];
}
