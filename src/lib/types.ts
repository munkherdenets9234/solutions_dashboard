// Shapes mirror what the live API actually returns (verified against
// solutions-service.onrender.com), not the OpenAPI spec's request examples —
// those show a nested `customer`/`booking`/`rental`/`transfer` body for
// *creating* a record, but the backend denormalizes on write: it stores the
// customer separately (only a customer_id reference remains) and flattens
// the rest onto the top-level document. A booking/rental/transfer record
// itself only ever exposes customer_id — resolving the name/email requires
// the dedicated /admin/customers endpoints (see Customer/CustomerDetail).

// Supported content locales — matches the backend's internal/i18n.SupportedLocales.
export type Locale = 'en' | 'mn' | 'ko'
export const LOCALES: Locale[] = ['en', 'mn', 'ko']
export const DEFAULT_LOCALE: Locale = 'en'

// Translatable fields are stored as locale maps on admin endpoints (e.g.
// `{"en": "...", "mn": "..."}`) — public endpoints resolve these down to a
// flat string server-side via `?lang=`, but the admin CMS always works with
// the full map so every language can be edited at once. A locale key may be
// absent if that language hasn't been translated yet.
export type LocaleMap = Partial<Record<Locale, string>>
export type LocaleListMap = Partial<Record<Locale, string[]>>

// Picks a single display string out of a locale map — the default locale if
// present, otherwise whatever translation exists. For list/table views where
// showing every language isn't practical (editing all locales happens on
// the record's own edit page).
export function localeText(m?: LocaleMap): string {
  if (!m) return ''
  return m[DEFAULT_LOCALE] ?? Object.values(m).find((v): v is string => Boolean(v)) ?? ''
}

export interface Image {
  url: string
  caption?: string
}

export interface Departure {
  start_date: string
  end_date: string
  available: boolean
}

export interface ItineraryDay {
  day: number
  title: LocaleMap
  description?: LocaleMap
  activities?: LocaleListMap
  overnight?: LocaleMap
  meals?: LocaleListMap
}

// One question and answer on a tour page. Plain text; English is required.
export interface Faq {
  question: LocaleMap
  answer: LocaleMap
}

export interface Destination {
  id: string
  name: string
  slug: string
  overview?: LocaleMap
  region?: string
  duration_days?: number
  best_seasons?: string[]
  departures?: Departure[]
  highlights?: LocaleListMap
  activities?: LocaleListMap
  inclusions?: LocaleListMap
  exclusions?: LocaleListMap
  itinerary?: ItineraryDay[]
  // null on tours saved before the field existed.
  faqs?: Faq[] | null
  accommodation?: LocaleMap
  meal_plan?: LocaleMap
  difficulty?: LocaleMap
  categories?: string[]
  tags?: string[]
  featured?: boolean
  is_active?: boolean
  cover_image?: Image
  images?: Image[]
  prices?: { min_people: number; max_people: number; price_usd: number }[]
  // The tenant_users._id of whoever last created/updated this record via the
  // admin panel. Absent if never touched by an authenticated tenant user.
  lastEditedBy?: string
}

export interface Booking {
  id: string
  destination_id: string
  customer_id: string
  travel_dates: { start: string; end: string }
  travelers: { adults: number; children: number }
  total_price_usd: number
  status: string
  payment_status?: string
  notes?: string
  created_at?: string
  // The tenant_users._id of the admin who last changed this booking's
  // status. Absent until an admin acts on it — bookings start out as public,
  // unauthenticated customer submissions.
  lastEditedBy?: string
}

export interface Car {
  id: string
  slug: string
  name: string
  type?: string
  seats?: number
  fuel?: string
  price_per_day_usd?: number
  tags?: string[]
  cover_image?: Image
  // Missing means visible; only an explicit false hides the car.
  is_visible?: boolean
  // Missing or empty means both modes are offered.
  rental_modes?: ('with_driver' | 'self_drive')[]
  // Date-only strings (YYYY-MM-DD); set together, only when self_drive is offered.
  self_drive_from?: string | null
  self_drive_to?: string | null
  // The tenant_users._id of whoever last created/updated this record via the
  // admin panel. Absent if never touched by an authenticated tenant user.
  lastEditedBy?: string
}

export interface Rental {
  id: string
  car_id: string
  customer_id: string
  mode: string
  pickup_date: string
  return_date: string
  notes?: string
  status: string
  confirmation_id?: string
  created_at?: string
  // The tenant_users._id of the admin who last changed this rental's
  // status. Absent until an admin acts on it — rentals start out as public,
  // unauthenticated customer submissions.
  lastEditedBy?: string
}

export interface AirportTransfer {
  id: string
  customer_id: string
  tier: string
  flight_number?: string
  arrival_at: string
  passengers: number
  notes?: string
  status: string
  confirmation_id?: string
  created_at?: string
  // The tenant_users._id of the admin who last changed this transfer's
  // status. Absent until an admin acts on it — transfers start out as public,
  // unauthenticated customer submissions.
  lastEditedBy?: string
}

export interface Blog {
  id: string
  title: LocaleMap
  slug: string
  category?: string
  read_time?: number
  featured?: boolean
  excerpt?: LocaleMap
  content?: LocaleMap
  author?: { name: string; role?: string }
  date?: string
  status: string
  tags?: string[]
  cover_image?: Image
  // The tenant_users._id of whoever last created/updated this record via the
  // admin panel. Absent if never touched by an authenticated tenant user.
  lastEditedBy?: string
}

export interface PartnerProduct {
  name: string
  image?: string
  description?: string
}

export interface Partner {
  id: string
  name: string
  slug: string
  tag?: string
  title?: LocaleMap
  description?: LocaleMap
  // Plain URL string, unlike the { url, caption } Image object other resources use.
  image?: string
  web_url?: string
  products?: PartnerProduct[]
  related_review?: string
  is_active?: boolean
  created_at?: string
  // The tenant_users._id of whoever last created/updated this record via the
  // admin panel. Absent if never touched by an authenticated tenant user.
  lastEditedBy?: string
}

export type ReviewSource = 'website' | 'tripadvisor' | 'google' | 'other'

export interface Review {
  id: string
  star: number
  review: LocaleMap
  related_customer?: string
  related_tour?: string
  related_partner?: string
  // Empty/absent means TripAdvisor (legacy reviews).
  source?: ReviewSource
  hidden?: boolean
  google_removed?: boolean
  google_reviewer_photo_url?: string
  created_at?: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: string
  created_at?: string
  // The tenant_users._id of the admin who last changed this message's
  // status. Absent until an admin acts on it — messages start out as public,
  // unauthenticated visitor submissions.
  lastEditedBy?: string
}

export interface NewsletterSubscriber {
  id: string
  email: string
  created_at?: string
}

export interface TenantUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'staff'
  status: string
  receive_emails?: boolean
}

interface CustomerBase {
  id: string
  name: string
  email: string
  phone: string
  nationality?: string
  notes?: string
  created_at?: string
}

// List view — /admin/customers returns each customer with counts of its
// related records instead of the records themselves.
export interface Customer extends CustomerBase {
  booking_count: number
  rental_count: number
  airport_transfer_count: number
}

// Detail view — /admin/customers/:id expands the full related records
// instead of counts.
export interface CustomerDetail extends CustomerBase {
  bookings: Booking[]
  rentals: Rental[]
  airport_transfers: AirportTransfer[]
}

// Site wording managed on the Translations page. A value is a string, a list
// of strings, or a list of flat objects with string fields, per language.
export type TranslationValue = string | string[] | Record<string, string>[]

export interface TranslationEntry {
  path: string
  values: Partial<Record<Locale, TranslationValue>>
  // Snapshot of the default wording each language was edited against. Opaque:
  // the editor sends it back exactly as loaded and never shows or edits it.
  base?: Partial<Record<Locale, TranslationValue>>
}

export interface TranslationPageSummary {
  page: string
  entries: number
  updated_at: string
}

// Guide recruitment: mirrors internal/models/guide_application.go (snake_case
// JSON). Files never carry a public_id; staff open them through short-lived
// signed links.
export type GuideStatus = 'new' | 'reviewing' | 'shortlisted' | 'rejected' | 'hired'

export type GuideFileKind = 'photo' | 'id_card' | 'driver_license' | 'guide_certificate' | 'cv' | 'first_aid'

export interface GuideEmergencyContact {
  name: string
  phone: string
}

export interface GuidePersonal {
  full_name: string
  nickname: string
  birth_date: string
  gender: string
  phone: string
  email: string
  address: string
  emergency_contact: GuideEmergencyContact
}

export interface GuideLanguage {
  language: string
  other_name?: string
  level: string
}

export interface GuideExperience {
  years: number
  previous_companies: string
  tour_types: string[]
  main_directions: string
  largest_group: number
}

export interface GuideDriving {
  has_license: boolean
  license_class: string
  years_driving: number
  can_drive_4x4: boolean
  long_distance: boolean
  has_own_vehicle: boolean
  vehicles: string
}

export interface GuideAvailability {
  months: number[]
  days: string
  trip_lengths: string[]
  full_season: boolean
  booked_trips: string
}

export interface GuideReference {
  name: string
  position: string
  contact: string
}

export interface GuideFile {
  id: string
  kind: GuideFileKind
  mime: string
  size: number
  original_name: string
}

export interface GuideEvent {
  type: 'status' | 'note'
  at: string
  user_id?: string
  user_name: string
  from?: string
  to?: string
  text?: string
}

export interface GuideApplication {
  id: string
  tenant_id: string
  season: string
  locale: string
  personal: GuidePersonal
  languages: GuideLanguage[]
  experience: GuideExperience
  regions: string[]
  regions_other: string
  driving: GuideDriving
  availability: GuideAvailability
  references: GuideReference[]
  files: GuideFile[]
  status: GuideStatus
  events: GuideEvent[]
  consent_at: string
  created_at: string
  updated_at: string
}

export type GuideCounts = Record<GuideStatus, number>

export interface GuideFileLink {
  url: string
  expires_at: string
}
