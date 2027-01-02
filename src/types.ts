export type AreaUnit = 'sqft' | 'sqyd' | 'sqm' | 'gunta' | 'cent' | 'bigha' | 'acre';

export type PlotCategory =
  | 'Residential'
  | 'Farmland'
  | 'Farmhouse'
  | 'Commercial'
  | 'Industrial'
  | 'Flat/Apartment'
  | 'Projects'
  | 'Layouts'
  | 'PG';

export type SellerRole =
  | 'Direct Owner'
  | 'Layout Seller'
  | 'Authorized Rep'
  | 'Agent / Broker';

export type UserRole = 'buyer' | 'seller' | 'both';

export type FacingDirection =
  | 'East'
  | 'North'
  | 'North-East'
  | 'West'
  | 'South'
  | 'North-West'
  | 'South-East'
  | 'South-West';

export type RouteName =
  | 'home'
  | 'plots'
  | 'plot'
  | 'post'
  | 'buyer'
  | 'seller'
  | 'login'
  | 'legal';

export type SortOption =
  | 'fresh'
  | 'price_asc'
  | 'price_desc'
  | 'rate_asc'
  | 'rate_desc'
  | 'area_desc';

export type DocDeclaration = 'Yes' | 'In Process' | 'Not Sure' | 'Not Applicable';

export interface SelfDeclaredDocs {
  titleDeedAvailable: DocDeclaration;
  encumbranceCert: DocDeclaration;
  landUseConverted: DocDeclaration;
  localRecordStatus: DocDeclaration; // Khata / 7-12 / Patta / Khatauni
  layoutApproval: string; // e.g. "BMRDA / STRR (self-declared)" or "Individual"
  reraNumber?: string; // optional self-declared
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phoneMasked: string;
  city: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  acceptedTermsAt: string;
  isDemo?: boolean;
}

export interface PlotListing {
  id: string;
  ownerId?: string;
  ownerContactMasked?: string;
  title: string;
  state: string;
  city: string;
  locality: string;
  pincode: string;
  lat: number;
  lng: number;
  category: PlotCategory;
  areaSqFt: number;
  dimensions: string; // e.g. "30 × 40 ft"
  priceInr: number;
  negotiable: boolean;
  roadWidthFt: number;
  facing: FacingDirection;
  cornerPlot: boolean;
  openSides: 1 | 2 | 3 | 4;
  boundaryWall: boolean;
  waterAvailable: boolean;
  electricityAvailable: boolean;
  gatedLayout: boolean;
  surveyPlotNo: string; // used for duplicate check & transparency
  sellerName: string; // masked first name + initial for privacy
  sellerRole: SellerRole;
  description: string;
  highlights: string[];
  images: string[];
  docs: SelfDeclaredDocs;
  postedAt: string; // ISO date
  lastConfirmedAt: string; // ISO date (freshness)
  status: 'Active' | 'Sold' | 'Hidden';
  inquiriesPaused: boolean;
  isUserCreated?: boolean;
  reportCount: number;
  viewsCount: number;
  savesCount: number;
}

export type InquirySellerStatus =
  | 'Pending'
  | 'Approved'
  | 'Number Shared'
  | 'Contacted'
  | 'Declined';

export interface Inquiry {
  id: string;
  plotId: string;
  plotTitle: string;
  city: string;
  buyerId?: string;
  buyerName: string;
  buyerEmail?: string;
  buyerPhoneMasked?: string;
  buyerCity?: string;
  preferredSlot: string;
  offerAmountInr?: number;
  requestedNumber: boolean;
  message: string;
  contactMethod: 'In-app slot' | 'Email relay' | 'Callback window';
  acceptedTerms: boolean;
  createdAt: string;
  status: 'Sent to seller' | 'Awaiting seller reply';
  sellerStatus: InquirySellerStatus;
  sellerNote?: string;
  respondedAt?: string;
  isDemoSample?: boolean;
}

export interface SavedSearchAlert {
  id: string;
  label: string;
  filters: Partial<FilterState>;
  createdAt: string;
}

export type BuyerChecklistKey =
  | 'no_advance'
  | 'title_chain'
  | 'encumbrance_cert'
  | 'state_record'
  | 'conversion_order'
  | 'physical_survey'
  | 'owner_id'
  | 'independent_lawyer';

export const BUYER_CHECKLIST_ITEMS: Array<{ key: BuyerChecklistKey; label: string }> = [
  { key: 'no_advance', label: 'No online visit/token fee paid before meeting owner' },
  { key: 'title_chain', label: '30-year title chain & mother deeds reviewed' },
  { key: 'encumbrance_cert', label: 'Encumbrance Certificate (EC) checked on state portal' },
  { key: 'state_record', label: 'Khata / 7-12 / Patta / Khatauni mutation matched' },
  { key: 'conversion_order', label: 'NA / DC conversion & layout sanction verified' },
  { key: 'physical_survey', label: 'Physical plot boundaries & road width measured' },
  { key: 'owner_id', label: 'Seller ID / POA matched with registered deed' },
  { key: 'independent_lawyer', label: 'Independent advocate legal opinion completed' },
];

export type ReportReason =
  | 'Fake / bait listing'
  | 'Duplicate posting'
  | 'Already sold'
  | 'Broker pretending to be owner'
  | 'Misleading price or location'
  | 'Advance fee / scam request';

export interface ReportEntry {
  id: string;
  plotId: string;
  plotTitle: string;
  reason: ReportReason;
  note: string;
  createdAt: string;
  status: 'Logged' | 'Listing auto-hidden (threshold reached)';
}

export interface GrievanceEntry {
  id: string;
  name: string;
  email: string;
  plotId?: string;
  category: 'Takedown Request' | 'Impersonation / Fraud' | 'Privacy / Data Removal' | 'General Feedback';
  details: string;
  createdAt: string;
  ackDueAt: string;
}

export interface FilterState {
  query: string;
  state: string;
  city: string;
  category: 'All' | PlotCategory;
  sellerRole: 'All' | SellerRole;
  maxPriceInr: number | null;
  minAreaSqFt: number | null;
  maxAreaSqFt: number | null;
  maxAgeDays: number | null;
  facing: 'All' | FacingDirection;
  minRoadFt: number | null;
  cornerOnly: boolean;
  boundaryOnly: boolean;
  gatedOnly: boolean;
  utilitiesReady: boolean;
  negotiableOnly: boolean;
  clearTitleDeclared: boolean;
  excludeStale: boolean;
  sort: SortOption;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warn';
}
