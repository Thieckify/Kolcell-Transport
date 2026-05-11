// Côté APP (camelCase)
export interface Notation {
  id: number;
  commandeId: number;
  transporteurId: number;
  clientId: string;
  etoiles: number;
  commentaire: string | null;
  createdAt: string;
}

// Côté DB (snake_case)
export interface NotationDb {
  id: number;
  commande_id: number;
  transporteur_id: number;
  client_id: string;
  etoiles: number;
  commentaire: string | null;
  created_at: string;
}

// DB → App
export function notationFromDb(db: NotationDb): Notation {
  return {
    id: db.id,
    commandeId: db.commande_id,
    transporteurId: db.transporteur_id,
    clientId: db.client_id,
    etoiles: db.etoiles,
    commentaire: db.commentaire,
    createdAt: db.created_at
  };
}