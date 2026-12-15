// ─── Contact Message Model ─────────────────────────────────────────────────────

export type ContactMessageStatus = "new" | "read" | "replied" | "resolved";

export interface ContactReply {
  adminEmail: string;
  message: string;
  sentAt: Date;
}

export interface ContactMessage {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  contactReason: string;
  message: string;
  status: ContactMessageStatus;
  replies: ContactReply[];
  createdAt: Date;
  updatedAt: Date;
}
