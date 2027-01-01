export type AreaUnit = 'sqft' | 'sqyd' | 'sqm' | 'gunta' | 'cent' | 'bigha' | 'acre';

export type PlotCategory =
  | 'Residential'
  | 'Farmland'
  | 'Farmhouse'
  | 'Commercial'
  | 'Industrial';

export type SellerRole =
  | 'Direct Owner'
  | 'Layout Seller'
  | 'Authorized Rep'
  | 'Agent / Broker';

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
  | 'plot'
  | 'post'
  | 'activity'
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
  layoutApproval: string; // e.g. "BDA / BMRDA (self-declared)" or "Individual"
  reraNumber?: string; // optional self-declared
}

export interface PlotListing {
  id: string;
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
}

export interface Inquiry {
  id: string;
  plotId: string;
  plotTitle: string;
  city: string;
  buyerName: string;
  preferredSlot: string;
  message: string;
  contactMethod: 'In-app slot' | 'Email relay' | 'Callback window';
  acceptedTerms: boolean;
  createdAt: string;
  status: 'Sent to seller' | 'Awaiting seller reply';
}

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
  facing: 'All' | FacingDirection;
  minRoadFt: number | null;
  cornerOnly: boolean;
  boundaryOnly: boolean;
  excludeStale: boolean;
  sort: SortOption;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warn';
}
