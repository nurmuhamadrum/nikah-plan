export type PlanType = "WEDDING_ONLY" | "COMPLETE_PASS";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";
export type WorkspaceRole = "OWNER" | "PARTNER";
export type FundingSource = "JOINT" | "GROOM_FAMILY" | "BRIDE_FAMILY" | "ANGPAO";
export type BudgetPhase = "WEDDING" | "HONEYMOON_PRE" | "HONEYMOON_ONTRIP";
export type GiftType = "CASH" | "TRANSFER" | "PHYSICAL";
export type GiftAllocation = "UNALLOCATED" | "WEDDING_COVER" | "HONEYMOON_FUND";
export type PromoDiscountType = "PERCENT" | "FIXED";
export type InvitationTheme =
  | "NEWSPAPER_ZINE"
  | "AURA_GLASS"
  | "CINEMA_TICKET"
  | "MATCHA_MINIMAL"
  | "BOTANICAL_SAGE"
  | "WARM_TERRACOTTA"
  | "CLASSIC_GOLD"
  | "MIDNIGHT_GARDEN"
  | "MINIMAL_EDITORIAL"
  | "JAVANESE_HERITAGE"
  | "POLAROID_SCRAPBOOK"
  | "SAKURA_BLUSH";
export type RsvpAttendance = "HADIR" | "TIDAK_HADIR" | "RAGU";
export type FeedbackCategory = "BUG" | "FEATURE" | "SUGGESTION" | "PRAISE";
export type FeedbackStatus = "NEW" | "REVIEWED" | "RESOLVED";
export type SupportTopic =
  | "PEMBAYARAN"
  | "AKUN_PASANGAN"
  | "UNDANGAN"
  | "TEKNIS"
  | "LAINNYA";
export type SupportTicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";
export type SupportSenderRole = "USER" | "ADMIN";

export type CustomerFeedbackRow = {
  id: string;
  user_id: string | null;
  workspace_id: string | null;
  sender_name: string;
  sender_email: string | null;
  category: FeedbackCategory;
  rating: number | null;
  page_path: string | null;
  message: string;
  status: FeedbackStatus;
  admin_reply: string | null;
  is_public_testimonial: boolean;
  created_at: string;
  updated_at: string;
};

export type SupportTicketRow = {
  id: string;
  ticket_code: string;
  user_id: string | null;
  workspace_id: string | null;
  requester_name: string;
  requester_email: string | null;
  topic: SupportTopic;
  subject: string;
  status: SupportTicketStatus;
  last_message_at: string;
  created_at: string;
  updated_at: string;
};

export type SupportMessageRow = {
  id: string;
  ticket_id: string;
  sender_role: SupportSenderRole;
  sender_name: string;
  message: string;
  created_at: string;
};

export type SupportTicketWithMessages = SupportTicketRow & {
  messages: SupportMessageRow[];
};

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  has_paid: boolean;
  is_admin: boolean;
  active_workspace_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string | null;
  order_id: string;
  plan: PlanType;
  amount: number;
  promo_code: string | null;
  status: PaymentStatus;
  payment_method: string | null;
  snap_token: string | null;
  payment_gateway?: string | null;
  gateway_transaction_id?: string | null;
  checkout_url?: string | null;
  guest_email?: string | null;
  guest_name?: string | null;
  guest_whatsapp?: string | null;
  claim_token?: string | null;
  password_set_required?: boolean;
  claimed_at?: string | null;
  paid_at: string | null;
  expires_at: string | null;
  created_at: string;
};

export type Workspace = {
  id: string;
  couple_title: string;
  wedding_date: string | null;
  guest_estimate: number;
  wedding_budget_target: number;
  honeymoon_destination: string | null;
  honeymoon_start_date: string | null;
  honeymoon_end_date: string | null;
  honeymoon_currency: string;
  honeymoon_exchange_rate: number;
  honeymoon_budget_target: number;
  monthly_saving_groom?: number;
  monthly_saving_bride?: number;
  plan: PlanType;
  invite_code: string;
  referral_code?: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type WorkspaceMember = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  joined_at: string;
};

export type BudgetCategory = {
  id: string;
  workspace_id: string;
  phase: BudgetPhase;
  name: string;
  icon: string | null;
  allocated_amount: number;
  sort_order: number;
  created_at: string;
};

export type SavingsContributor = "GROOM" | "BRIDE" | "JOINT";

export type VendorCandidate = {
  id: string;
  name: string;
  price: number;
  bonus?: string;
  contact?: string;
  notes?: string;
};

export type SavingsEntry = {
  id: string;
  workspace_id: string;
  entry_month: string;
  contributor: SavingsContributor;
  amount: number;
  notes: string | null;
  saved_date: string;
  created_at: string;
};

export type RundownPhase = "PERSIAPAN" | "AKAD" | "RESEPSI" | "LAINNYA";
export type RundownStatus = "PLANNED" | "CONFIRMED" | "DONE";

export type WeddingRundown = {
  id: string;
  workspace_id: string;
  event_phase: RundownPhase;
  start_time: string;
  end_time: string | null;
  title: string;
  pic: string | null;
  location: string | null;
  notes: string | null;
  status: RundownStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type KuaOwnerSide = "GROOM" | "BRIDE" | "JOINT";
export type KuaDocStatus = "TODO" | "IN_PROGRESS" | "READY" | "SUBMITTED";

export type KuaDocument = {
  id: string;
  workspace_id: string;
  owner_side: KuaOwnerSide;
  doc_code: string | null;
  title: string;
  institution: string | null;
  status: KuaDocStatus;
  due_date: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type SeserahanItemType =
  | "MAHAR"
  | "SESERAHAN"
  | "ANGSUL_ANGSUL"
  | "HADIAH_KELUARGA";
export type SeserahanStatus = "PLANNED" | "BOUGHT" | "WRAPPED" | "DELIVERED";

export type SeserahanItem = {
  id: string;
  workspace_id: string;
  item_type: SeserahanItemType;
  category: string;
  title: string;
  estimated_price: number;
  actual_price: number;
  status: SeserahanStatus;
  box_label: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type WeddingTaskPhase =
  | "H_MINUS_12"
  | "H_MINUS_9"
  | "H_MINUS_6"
  | "H_MINUS_3"
  | "H_MINUS_1"
  | "H_DAY"
  | "POST_WEDDING";
export type WeddingTaskAssignee = "GROOM" | "BRIDE" | "BOTH" | "FAMILY" | "WO";
export type WeddingTaskPriority = "HIGH" | "MEDIUM" | "LOW";

export type WeddingTask = {
  id: string;
  workspace_id: string;
  phase: WeddingTaskPhase;
  title: string;
  assignee: WeddingTaskAssignee;
  priority: WeddingTaskPriority;
  is_done: boolean;
  due_date: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type WorkspaceActivity = {
  id: string;
  workspace_id: string;
  actor_id: string | null;
  actor_name: string;
  action_type: string;
  summary: string;
  entity_path: string | null;
  created_at: string;
};

export type BudgetItem = {
  id: string;
  workspace_id: string;
  category_id: string;
  phase: BudgetPhase;
  title: string;
  vendor_contact: string | null;
  notes: string | null;
  estimated_cost: number;
  deal_cost: number;
  currency: string;
  foreign_amount: number | null;
  is_booked: boolean;
  candidates?: VendorCandidate[];
  updated_at: string;
  created_at: string;
};

export type ItemPayment = {
  id: string;
  workspace_id: string;
  item_id: string;
  label: string;
  amount: number;
  funding: FundingSource;
  due_date: string | null;
  is_paid: boolean;
  paid_date: string | null;
  receipt_url: string | null;
  updated_at: string;
  created_at: string;
};

export type WeddingGift = {
  id: string;
  workspace_id: string;
  sender_name: string;
  gift_type: GiftType;
  amount: number;
  allocated_to: GiftAllocation;
  notes: string | null;
  created_at: string;
};

export type HoneymoonChecklist = {
  id: string;
  workspace_id: string;
  title: string;
  category: string;
  is_completed: boolean;
  linked_item_id: string | null;
  sort_order: number;
  updated_at: string;
  created_at: string;
};

export type PricingPlanFeature = {
  label: string;
  included: boolean;
};

export type PricingPlanRow = {
  id: PlanType;
  name: string;
  tagline: string;
  price: number;
  original_price: number;
  badge: string | null;
  recommended: boolean;
  features: PricingPlanFeature[];
  is_active: boolean;
  updated_at: string;
};

export type PromoCodeRow = {
  id: string;
  code: string;
  discount_type: PromoDiscountType;
  discount_value: number;
  description: string;
  is_active: boolean;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SiteContentRow = {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
};

export type PushSubscriptionRow = {
  id: string;
  user_id: string;
  workspace_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
};

export type LoveStoryItem = {
  year: string;
  title: string;
  description: string;
};

export type GiftAccountItem = {
  bank: string;
  accountNumber: string;
  accountHolder: string;
};

export type InvitationMusicPreset =
  | "OFF"
  | "ROMANTIC_PIANO"
  | "MUSIC_BOX"
  | "HARP_GARDEN"
  | "JAVANESE_AMBIENT"
  | "CUSTOM";

export type WeddingInvitation = {
  id: string;
  workspace_id: string;
  slug: string;
  is_published: boolean;
  theme: InvitationTheme;
  groom_name: string;
  groom_full_name: string;
  groom_parents: string;
  groom_instagram: string | null;
  bride_name: string;
  bride_full_name: string;
  bride_parents: string;
  bride_instagram: string | null;
  opening_quote: string;
  quote_source: string;
  cover_photo_url: string | null;
  akad_date: string | null;
  akad_time: string;
  akad_venue: string;
  akad_address: string;
  akad_maps_url: string | null;
  resepsi_date: string | null;
  resepsi_time: string;
  resepsi_venue: string;
  resepsi_address: string;
  resepsi_maps_url: string | null;
  love_stories: LoveStoryItem[];
  gift_accounts: GiftAccountItem[];
  gift_address: string | null;
  gallery_urls: string[];
  show_rsvp: boolean;
  show_gift: boolean;
  closing_message: string;
  music_preset?: InvitationMusicPreset;
  music_url?: string | null;
  created_at: string;
  updated_at: string;
};

export type InvitationRsvp = {
  id: string;
  invitation_id: string;
  workspace_id: string;
  guest_name: string;
  attendance: RsvpAttendance;
  guest_count: number;
  message: string | null;
  created_at: string;
};

export type ReferralRedemptionStatus = "PENDING" | "COMPLETED" | "EXPIRED";

export type ReferralRedemptionRow = {
  id: string;
  referrer_workspace_id: string;
  referred_user_id: string | null;
  order_id: string;
  referral_code: string;
  discount_amount: number;
  status: ReferralRedemptionStatus;
  created_at: string;
  completed_at: string | null;
};

export type AnalyticsEventType = "page_view" | "button_click" | "funnel_event";

export type AnalyticsEventRow = {
  id: string;
  session_id: string;
  user_id: string | null;
  event_type: AnalyticsEventType;
  event_name: string;
  button_label: string | null;
  page_path: string;
  section: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  device_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & Pick<Profile, "id" | "full_name" | "email">;
        Update: Partial<Profile>;
        Relationships: [];
      };
      subscriptions: {
        Row: Subscription;
        Insert: Partial<Subscription> &
          Pick<Subscription, "order_id" | "plan" | "amount">;
        Update: Partial<Subscription>;
        Relationships: [];
      };
      workspaces: {
        Row: Workspace;
        Insert: Partial<Workspace> &
          Pick<Workspace, "couple_title" | "plan" | "invite_code">;
        Update: Partial<Workspace>;
        Relationships: [];
      };
      workspace_members: {
        Row: WorkspaceMember;
        Insert: Partial<WorkspaceMember> &
          Pick<WorkspaceMember, "workspace_id" | "user_id" | "role">;
        Update: Partial<WorkspaceMember>;
        Relationships: [];
      };
      budget_categories: {
        Row: BudgetCategory;
        Insert: Partial<BudgetCategory> &
          Pick<BudgetCategory, "workspace_id" | "phase" | "name">;
        Update: Partial<BudgetCategory>;
        Relationships: [];
      };
      budget_items: {
        Row: BudgetItem;
        Insert: Partial<BudgetItem> &
          Pick<BudgetItem, "workspace_id" | "category_id" | "phase" | "title">;
        Update: Partial<BudgetItem>;
        Relationships: [];
      };
      item_payments: {
        Row: ItemPayment;
        Insert: Partial<ItemPayment> &
          Pick<ItemPayment, "workspace_id" | "item_id" | "label" | "amount">;
        Update: Partial<ItemPayment>;
        Relationships: [];
      };
      wedding_gifts: {
        Row: WeddingGift;
        Insert: Partial<WeddingGift> &
          Pick<WeddingGift, "workspace_id" | "sender_name">;
        Update: Partial<WeddingGift>;
        Relationships: [];
      };
      honeymoon_checklists: {
        Row: HoneymoonChecklist;
        Insert: Partial<HoneymoonChecklist> &
          Pick<HoneymoonChecklist, "workspace_id" | "title">;
        Update: Partial<HoneymoonChecklist>;
        Relationships: [];
      };
      pricing_plans: {
        Row: PricingPlanRow;
        Insert: Partial<PricingPlanRow> &
          Pick<PricingPlanRow, "id" | "name" | "tagline" | "price" | "original_price">;
        Update: Partial<PricingPlanRow>;
        Relationships: [];
      };
      promo_codes: {
        Row: PromoCodeRow;
        Insert: Partial<PromoCodeRow> &
          Pick<PromoCodeRow, "code" | "discount_type" | "discount_value">;
        Update: Partial<PromoCodeRow>;
        Relationships: [];
      };
      site_contents: {
        Row: SiteContentRow;
        Insert: Partial<SiteContentRow> & Pick<SiteContentRow, "key" | "value">;
        Update: Partial<SiteContentRow>;
        Relationships: [];
      };
      push_subscriptions: {
        Row: PushSubscriptionRow;
        Insert: Partial<PushSubscriptionRow> &
          Pick<
            PushSubscriptionRow,
            "user_id" | "workspace_id" | "endpoint" | "p256dh" | "auth"
          >;
        Update: Partial<PushSubscriptionRow>;
        Relationships: [];
      };
      wedding_invitations: {
        Row: WeddingInvitation;
        Insert: Partial<WeddingInvitation> &
          Pick<WeddingInvitation, "workspace_id" | "slug">;
        Update: Partial<WeddingInvitation>;
        Relationships: [];
      };
      invitation_rsvps: {
        Row: InvitationRsvp;
        Insert: Partial<InvitationRsvp> &
          Pick<
            InvitationRsvp,
            "invitation_id" | "workspace_id" | "guest_name" | "attendance"
          >;
        Update: Partial<InvitationRsvp>;
        Relationships: [];
      };
      customer_feedbacks: {
        Row: CustomerFeedbackRow;
        Insert: Partial<CustomerFeedbackRow> &
          Pick<CustomerFeedbackRow, "message">;
        Update: Partial<CustomerFeedbackRow>;
        Relationships: [];
      };
      support_tickets: {
        Row: SupportTicketRow;
        Insert: Partial<SupportTicketRow> &
          Pick<SupportTicketRow, "ticket_code" | "subject">;
        Update: Partial<SupportTicketRow>;
        Relationships: [];
      };
      support_messages: {
        Row: SupportMessageRow;
        Insert: Partial<SupportMessageRow> &
          Pick<SupportMessageRow, "ticket_id" | "sender_role" | "message">;
        Update: Partial<SupportMessageRow>;
        Relationships: [];
      };
      savings_entries: {
        Row: SavingsEntry;
        Insert: Partial<SavingsEntry> &
          Pick<SavingsEntry, "workspace_id" | "entry_month" | "amount">;
        Update: Partial<SavingsEntry>;
        Relationships: [];
      };
      wedding_rundowns: {
        Row: WeddingRundown;
        Insert: Partial<WeddingRundown> &
          Pick<WeddingRundown, "workspace_id" | "title">;
        Update: Partial<WeddingRundown>;
        Relationships: [];
      };
      kua_documents: {
        Row: KuaDocument;
        Insert: Partial<KuaDocument> &
          Pick<KuaDocument, "workspace_id" | "title">;
        Update: Partial<KuaDocument>;
        Relationships: [];
      };
      seserahan_items: {
        Row: SeserahanItem;
        Insert: Partial<SeserahanItem> &
          Pick<SeserahanItem, "workspace_id" | "title">;
        Update: Partial<SeserahanItem>;
        Relationships: [];
      };
      wedding_tasks: {
        Row: WeddingTask;
        Insert: Partial<WeddingTask> &
          Pick<WeddingTask, "workspace_id" | "title">;
        Update: Partial<WeddingTask>;
        Relationships: [];
      };
      workspace_activities: {
        Row: WorkspaceActivity;
        Insert: Partial<WorkspaceActivity> &
          Pick<WorkspaceActivity, "workspace_id" | "actor_name" | "summary">;
        Update: Partial<WorkspaceActivity>;
        Relationships: [];
      };
      referral_redemptions: {
        Row: ReferralRedemptionRow;
        Insert: Partial<ReferralRedemptionRow> &
          Pick<
            ReferralRedemptionRow,
            | "referrer_workspace_id"
            | "order_id"
            | "referral_code"
          >;
        Update: Partial<ReferralRedemptionRow>;
        Relationships: [];
      };
      analytics_events: {
        Row: AnalyticsEventRow;
        Insert: Partial<AnalyticsEventRow> &
          Pick<
            AnalyticsEventRow,
            "session_id" | "event_type" | "event_name" | "page_path"
          >;
        Update: Partial<AnalyticsEventRow>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_workspace_member: {
        Args: { target_workspace_id: string };
        Returns: boolean;
      };
      is_workspace_owner: {
        Args: { target_workspace_id: string };
        Returns: boolean;
      };
      shares_workspace_with: {
        Args: { target_user_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      plan_type: PlanType;
      payment_status: PaymentStatus;
      workspace_role: WorkspaceRole;
      funding_source: FundingSource;
      budget_phase: BudgetPhase;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
