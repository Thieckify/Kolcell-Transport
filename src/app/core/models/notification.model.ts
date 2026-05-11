// Côté APP
export interface Notification {
  id: number;
  userId: string;
  type: string;
  titre: string;
  message: string;
  lien: string | null;
  lue: boolean;
  createdAt: string;
}

// Côté DB
export interface NotificationDb {
  id: number;
  user_id: string;
  type: string;
  titre: string;
  message: string;
  lien: string | null;
  lue: boolean;
  created_at: string;
}

// DB → App
export function notificationFromDb(db: NotificationDb): Notification {
  return {
    id: db.id,
    userId: db.user_id,
    type: db.type,
    titre: db.titre,
    message: db.message,
    lien: db.lien,
    lue: db.lue,
    createdAt: db.created_at
  };
}