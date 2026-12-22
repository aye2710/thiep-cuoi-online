export type GuestStatusDTO = "NOT_SENT" | "SENT" | "OPENED" | "RESPONDED";
export type RsvpStatusDTO = "PENDING" | "ATTENDING" | "DECLINED" | "MAYBE";
export type GuestbookStatusDTO = "APPROVED" | "PENDING" | "HIDDEN";

export interface GuestGroupDTO {
  id: string;
  weddingId: string;
  name: string;
  visibleEventIds: string[];
  visibleBankSides: ("GROOM" | "BRIDE")[];
  _count?: {
    guests: number;
  };
}

export interface GuestDTO {
  id: string;
  weddingId: string;
  groupId: string | null;
  uniqueCode: string;
  salutation: string;
  name: string;
  companion: string | null;
  status: GuestStatusDTO;
  openedAt: string | null;
  rsvpStatus: RsvpStatusDTO;
  attendingCount: number;
  attendingEventIds: string[];
  note: string | null;
  createdAt: string;
  group?: {
    id: string;
    name: string;
    visibleEventIds: string[];
    visibleBankSides: string[];
  } | null;
}

export interface GuestbookEntryDTO {
  id: string;
  weddingId: string;
  guestName: string;
  message: string;
  status: GuestbookStatusDTO;
  createdAt: string;
}

export interface WeddingEventSummaryDTO {
  id: string;
  title: string;
  eventDate: string;
  startTime: string | null;
  venueName: string;
}

export interface ParsedGuestImportRow {
  rowNumber: number;
  salutation: string;
  name: string;
  companion: string;
  groupName: string;
  note: string;
  errors: string[];
}
