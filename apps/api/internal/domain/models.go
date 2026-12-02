package domain

import "time"

type User struct {
	ID           string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	Email        string    `json:"email" gorm:"type:varchar(255);uniqueIndex;not null"`
	PasswordHash string    `json:"-" gorm:"type:text;not null"`
	FullName     string    `json:"full_name" gorm:"type:varchar(150);not null"`
	Phone        string    `json:"phone" gorm:"type:varchar(40);default:''"`
	Bio          string    `json:"bio" gorm:"type:text;default:''"`
	AvatarURL    string    `json:"avatar_url" gorm:"type:text;default:''"`
	SystemRole   string    `json:"system_role" gorm:"type:varchar(30);not null;default:'citizen'"`
	IsActive     bool      `json:"is_active" gorm:"not null;default:true"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type RefreshToken struct {
	ID        string     `json:"id" gorm:"type:varchar(36);primaryKey"`
	UserID    string     `json:"user_id" gorm:"type:varchar(36);index;not null"`
	TokenHash string     `json:"-" gorm:"type:varchar(128);uniqueIndex;not null"`
	ExpiresAt time.Time  `json:"expires_at" gorm:"not null"`
	RevokedAt *time.Time `json:"revoked_at"`
	UserAgent string     `json:"user_agent" gorm:"type:text;default:''"`
	CreatedAt time.Time  `json:"created_at"`
}

type Region struct {
	ID        string  `json:"id" gorm:"type:varchar(36);primaryKey"`
	Name      string  `json:"name" gorm:"type:varchar(150);not null"`
	Level     string  `json:"level" gorm:"type:varchar(30);not null"`
	ParentID  *string `json:"parent_id" gorm:"type:varchar(36)"`
	CenterLat float64 `json:"center_lat" gorm:"not null"`
	CenterLng float64 `json:"center_lng" gorm:"not null"`
}

type Category struct {
	ID        string `json:"id" gorm:"type:varchar(36);primaryKey"`
	Name      string `json:"name" gorm:"type:varchar(120);not null"`
	Slug      string `json:"slug" gorm:"type:varchar(120);index;not null"`
	Scope     string `json:"scope" gorm:"type:varchar(30);index;not null"`
	Icon      string `json:"icon" gorm:"type:varchar(60);default:''"`
	ColorHint string `json:"color_hint" gorm:"type:varchar(30);default:''"`
	IsActive  bool   `json:"is_active" gorm:"not null;default:true"`
}

type Organization struct {
	ID                 string     `json:"id" gorm:"type:varchar(36);primaryKey"`
	Name               string     `json:"name" gorm:"type:varchar(180);not null"`
	Slug               string     `json:"slug" gorm:"type:varchar(180);uniqueIndex;not null"`
	Type               string     `json:"type" gorm:"type:varchar(30);index;not null"` // community | educational | authority
	Description        string     `json:"description" gorm:"type:text;default:''"`
	RegionID           *string    `json:"region_id" gorm:"type:varchar(36);index"`
	Region             *Region    `json:"region,omitempty" gorm:"foreignKey:RegionID"`
	VerificationStatus string     `json:"verification_status" gorm:"type:varchar(30);index;not null;default:'pending'"` // pending | verified | rejected
	VerificationNote   string     `json:"verification_note" gorm:"type:text;default:''"`
	VerifiedBy         *string    `json:"verified_by" gorm:"type:varchar(36)"`
	VerifiedAt         *time.Time `json:"verified_at"`
	ContactEmail       string     `json:"contact_email" gorm:"type:varchar(255);default:''"`
	WebsiteURL         string     `json:"website_url" gorm:"type:text;default:''"`
	IsSimulated        bool       `json:"is_simulated" gorm:"not null;default:false"`
	CreatedAt          time.Time  `json:"created_at"`
}

type OrganizationMember struct {
	ID             string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	OrganizationID string        `json:"organization_id" gorm:"type:varchar(36);uniqueIndex:idx_org_user;not null"`
	Organization   *Organization `json:"organization,omitempty" gorm:"foreignKey:OrganizationID"`
	UserID         string        `json:"user_id" gorm:"type:varchar(36);uniqueIndex:idx_org_user;not null"`
	User           *User         `json:"user,omitempty" gorm:"foreignKey:UserID"`
	MemberRole     string        `json:"member_role" gorm:"type:varchar(30);not null;default:'coordinator'"`
	JoinedAt       time.Time     `json:"joined_at"`
}

type Report struct {
	ID            string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	TrackingCode  string        `json:"tracking_code" gorm:"type:varchar(40);uniqueIndex;not null"`
	ReporterID    string        `json:"reporter_id" gorm:"type:varchar(36);index;not null"`
	Reporter      *User         `json:"reporter,omitempty" gorm:"foreignKey:ReporterID"`
	CategoryID    string        `json:"category_id" gorm:"type:varchar(36);index;not null"`
	Category      *Category     `json:"category,omitempty" gorm:"foreignKey:CategoryID"`
	RegionID      string        `json:"region_id" gorm:"type:varchar(36);index;not null"`
	Region        *Region       `json:"region,omitempty" gorm:"foreignKey:RegionID"`
	Title         string        `json:"title" gorm:"type:varchar(200);not null"`
	Description   string        `json:"description" gorm:"type:text;not null"`
	Urgency       string        `json:"urgency" gorm:"type:varchar(20);not null;default:'medium'"`
	Status        string        `json:"status" gorm:"type:varchar(40);index;not null;default:'submitted'"`
	Actionability string        `json:"actionability" gorm:"type:varchar(30);index;not null;default:'unclassified'"`
	AssignedOrgID *string       `json:"assigned_org_id" gorm:"type:varchar(36);index"`
	AssignedOrg   *Organization `json:"assigned_org,omitempty" gorm:"foreignKey:AssignedOrgID"`
	DuplicateOfID *string       `json:"duplicate_of_id" gorm:"type:varchar(36)"`
	Latitude      float64       `json:"latitude" gorm:"not null"`
	Longitude     float64       `json:"longitude" gorm:"not null"`
	AddressText   string        `json:"address_text" gorm:"type:text;not null"`
	IsAnonymous   bool          `json:"is_anonymous" gorm:"not null;default:false"`
	IsSimulated   bool          `json:"is_simulated" gorm:"not null;default:false"`
	SupportCount  int           `json:"support_count" gorm:"not null;default:0"`
	VerifiedAt    *time.Time    `json:"verified_at"`
	ResolvedAt    *time.Time    `json:"resolved_at"`
	CreatedAt     time.Time     `json:"created_at"`
	UpdatedAt     time.Time     `json:"updated_at"`
}

type ReportMedia struct {
	ID         string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	ReportID   string    `json:"report_id" gorm:"type:varchar(36);index;not null"`
	FileURL    string    `json:"file_url" gorm:"type:text;not null"`
	Stage      string    `json:"stage" gorm:"type:varchar(20);not null;default:'initial'"`
	Caption    string    `json:"caption" gorm:"type:text;default:''"`
	UploadedBy string    `json:"uploaded_by" gorm:"type:varchar(36);not null"`
	CreatedAt  time.Time `json:"created_at"`
}

type ReportStatusLog struct {
	ID          string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	ReportID    string        `json:"report_id" gorm:"type:varchar(36);index;not null"`
	FromStatus  string        `json:"from_status" gorm:"type:varchar(40);default:''"`
	ToStatus    string        `json:"to_status" gorm:"type:varchar(40);not null"`
	ActorUserID string        `json:"actor_user_id" gorm:"type:varchar(36);not null"`
	ActorUser   *User         `json:"actor_user,omitempty" gorm:"foreignKey:ActorUserID"`
	ActorOrgID  *string       `json:"actor_org_id" gorm:"type:varchar(36)"`
	ActorOrg    *Organization `json:"actor_org,omitempty" gorm:"foreignKey:ActorOrgID"`
	Note        string        `json:"note" gorm:"type:text;not null"`
	EvidenceURL string        `json:"evidence_url" gorm:"type:text;default:''"`
	CreatedAt   time.Time     `json:"created_at"`
}

type ReportSupport struct {
	ReportID  string    `json:"report_id" gorm:"type:varchar(36);primaryKey"`
	UserID    string    `json:"user_id" gorm:"type:varchar(36);primaryKey"`
	CreatedAt time.Time `json:"created_at"`
}

type ReportComment struct {
	ID             string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	ReportID       string        `json:"report_id" gorm:"type:varchar(36);index;not null"`
	UserID         string        `json:"user_id" gorm:"type:varchar(36);not null"`
	User           *User         `json:"user,omitempty" gorm:"foreignKey:UserID"`
	OrganizationID *string       `json:"organization_id" gorm:"type:varchar(36)"`
	Organization   *Organization `json:"organization,omitempty" gorm:"foreignKey:OrganizationID"`
	Body           string        `json:"body" gorm:"type:text;not null"`
	IsOfficial     bool          `json:"is_official" gorm:"not null;default:false"`
	CreatedAt      time.Time     `json:"created_at"`
}

type Activity struct {
	ID              string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	OrganizationID  string        `json:"organization_id" gorm:"type:varchar(36);index;not null"`
	Organization    *Organization `json:"organization,omitempty" gorm:"foreignKey:OrganizationID"`
	LinkedReportID  *string       `json:"linked_report_id" gorm:"type:varchar(36);index"`
	LinkedReport    *Report       `json:"linked_report,omitempty" gorm:"foreignKey:LinkedReportID"`
	CategoryID      string        `json:"category_id" gorm:"type:varchar(36);index;not null"`
	Category        *Category     `json:"category,omitempty" gorm:"foreignKey:CategoryID"`
	RegionID        string        `json:"region_id" gorm:"type:varchar(36);index;not null"`
	Region          *Region       `json:"region,omitempty" gorm:"foreignKey:RegionID"`
	Title           string        `json:"title" gorm:"type:varchar(200);not null"`
	Description     string        `json:"description" gorm:"type:text;not null"`
	StartAt         time.Time     `json:"start_at" gorm:"not null"`
	EndAt           time.Time     `json:"end_at" gorm:"not null"`
	Latitude        float64       `json:"latitude" gorm:"not null"`
	Longitude       float64       `json:"longitude" gorm:"not null"`
	LocationName    string        `json:"location_name" gorm:"type:text;not null"`
	VolunteerQuota  int           `json:"volunteer_quota" gorm:"not null;default:20"`
	RegisteredCount int           `json:"registered_count" gorm:"not null;default:0"`
	Status          string        `json:"status" gorm:"type:varchar(30);index;not null;default:'open'"`
	IsSimulated     bool          `json:"is_simulated" gorm:"not null;default:false"`
	CreatedAt       time.Time     `json:"created_at"`
}

type ActivityRegistration struct {
	ID           string     `json:"id" gorm:"type:varchar(36);primaryKey"`
	ActivityID   string     `json:"activity_id" gorm:"type:varchar(36);uniqueIndex:idx_act_user;not null"`
	UserID       string     `json:"user_id" gorm:"type:varchar(36);uniqueIndex:idx_act_user;not null"`
	User         *User      `json:"user,omitempty" gorm:"foreignKey:UserID"`
	Status       string     `json:"status" gorm:"type:varchar(30);not null;default:'registered'"`
	Note         string     `json:"note" gorm:"type:text;default:''"`
	RegisteredAt time.Time  `json:"registered_at"`
	CheckedInAt  *time.Time `json:"checked_in_at"`
}

type ActivityImpactReport struct {
	ID                  string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	ActivityID          string    `json:"activity_id" gorm:"type:varchar(36);uniqueIndex;not null"`
	Summary             string    `json:"summary" gorm:"type:text;not null"`
	AttendedCount       int       `json:"attended_count" gorm:"not null;default:0"`
	TotalVolunteerHours float64   `json:"total_volunteer_hours" gorm:"not null;default:0"`
	BeforePhotoURL      string    `json:"before_photo_url" gorm:"type:text;default:''"`
	AfterPhotoURL       string    `json:"after_photo_url" gorm:"type:text;default:''"`
	MetricsJSON         string    `json:"metrics_json" gorm:"type:text;default:'{}'"`
	PublishedBy         string    `json:"published_by" gorm:"type:varchar(36);not null"`
	PublishedAt         time.Time `json:"published_at"`
}

type Proposal struct {
	ID               string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	AuthorID         string    `json:"author_id" gorm:"type:varchar(36);index;not null"`
	Author           *User     `json:"author,omitempty" gorm:"foreignKey:AuthorID"`
	CategoryID       string    `json:"category_id" gorm:"type:varchar(36);index;not null"`
	Category         *Category `json:"category,omitempty" gorm:"foreignKey:CategoryID"`
	RegionID         string    `json:"region_id" gorm:"type:varchar(36);index;not null"`
	Region           *Region   `json:"region,omitempty" gorm:"foreignKey:RegionID"`
	Title            string    `json:"title" gorm:"type:varchar(200);not null"`
	ProblemContext   string    `json:"problem_context" gorm:"type:text;not null"`
	ProposedSolution string    `json:"proposed_solution" gorm:"type:text;not null"`
	ExpectedImpact   string    `json:"expected_impact" gorm:"type:text;not null"`
	Latitude         float64   `json:"latitude" gorm:"not null"`
	Longitude        float64   `json:"longitude" gorm:"not null"`
	AddressText      string    `json:"address_text" gorm:"type:text;not null"`
	Status           string    `json:"status" gorm:"type:varchar(30);index;not null;default:'open'"`
	SupportCount     int       `json:"support_count" gorm:"not null;default:0"`
	IsSimulated      bool      `json:"is_simulated" gorm:"not null;default:false"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type ProposalVote struct {
	ProposalID string    `json:"proposal_id" gorm:"type:varchar(36);primaryKey"`
	UserID     string    `json:"user_id" gorm:"type:varchar(36);primaryKey"`
	CreatedAt  time.Time `json:"created_at"`
}

type ProposalComment struct {
	ID                 string        `json:"id" gorm:"type:varchar(36);primaryKey"`
	ProposalID         string        `json:"proposal_id" gorm:"type:varchar(36);index;not null"`
	UserID             string        `json:"user_id" gorm:"type:varchar(36);not null"`
	User               *User         `json:"user,omitempty" gorm:"foreignKey:UserID"`
	OrganizationID     *string       `json:"organization_id" gorm:"type:varchar(36)"`
	Organization       *Organization `json:"organization,omitempty" gorm:"foreignKey:OrganizationID"`
	Body               string        `json:"body" gorm:"type:text;not null"`
	IsOfficialResponse bool          `json:"is_official_response" gorm:"not null;default:false"`
	CreatedAt          time.Time     `json:"created_at"`
}

type PublicService struct {
	ID               string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	CategoryID       string    `json:"category_id" gorm:"type:varchar(36);index;not null"`
	Category         *Category `json:"category,omitempty" gorm:"foreignKey:CategoryID"`
	RegionID         string    `json:"region_id" gorm:"type:varchar(36);index;not null"`
	Region           *Region   `json:"region,omitempty" gorm:"foreignKey:RegionID"`
	AuthorityOrgID   *string   `json:"authority_org_id" gorm:"type:varchar(36)"`
	Name             string    `json:"name" gorm:"type:varchar(200);not null"`
	AgencyName       string    `json:"agency_name" gorm:"type:varchar(200);not null"`
	Summary          string    `json:"summary" gorm:"type:text;not null"`
	RequirementsJSON string    `json:"requirements_json" gorm:"type:text;not null;default:'[]'"`
	ProceduresJSON   string    `json:"procedures_json" gorm:"type:text;not null;default:'[]'"`
	OperatingHours   string    `json:"operating_hours" gorm:"type:text;not null"`
	AddressText      string    `json:"address_text" gorm:"type:text;not null"`
	Latitude         float64   `json:"latitude" gorm:"not null"`
	Longitude        float64   `json:"longitude" gorm:"not null"`
	OfficialContact  string    `json:"official_contact" gorm:"type:text;default:''"`
	ExternalURL      string    `json:"external_url" gorm:"type:text;default:''"`
	SourceName       string    `json:"source_name" gorm:"type:text;not null"`
	SourceURL        string    `json:"source_url" gorm:"type:text;default:''"`
	ValidationStatus string    `json:"validation_status" gorm:"type:varchar(30);not null;default:'verified'"`
	LastVerifiedAt   time.Time `json:"last_verified_at" gorm:"not null"`
	IsSimulated      bool      `json:"is_simulated" gorm:"not null;default:false"`
}

type Notification struct {
	ID            string     `json:"id" gorm:"type:varchar(36);primaryKey"`
	UserID        string     `json:"user_id" gorm:"type:varchar(36);index;not null"`
	Type          string     `json:"type" gorm:"type:varchar(50);not null"`
	Title         string     `json:"title" gorm:"type:varchar(200);not null"`
	Body          string     `json:"body" gorm:"type:text;not null"`
	ReferenceType string     `json:"reference_type" gorm:"type:varchar(40);default:''"`
	ReferenceID   string     `json:"reference_id" gorm:"type:varchar(36);default:''"`
	ReadAt        *time.Time `json:"read_at"`
	CreatedAt     time.Time  `json:"created_at"`
}

type AuditLog struct {
	ID           string    `json:"id" gorm:"type:varchar(36);primaryKey"`
	ActorUserID  string    `json:"actor_user_id" gorm:"type:varchar(36);index;not null"`
	Action       string    `json:"action" gorm:"type:varchar(80);not null"`
	EntityType   string    `json:"entity_type" gorm:"type:varchar(50);not null"`
	EntityID     string    `json:"entity_id" gorm:"type:varchar(36);not null"`
	MetadataJSON string    `json:"metadata_json" gorm:"type:text;default:'{}'"`
	CreatedAt    time.Time `json:"created_at"`
}
