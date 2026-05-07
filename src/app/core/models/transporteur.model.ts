
// Modèle côté APPLICATION (camelCase)
// C'est ce qu'on manipule dans les composants

export interface Transporteur {
  id: number;
  nom: string;
  description: string;
  destinations: string[];
  prixDepart: number;
  noteEtoiles: number;
  imageUrl: string;
  telephone: string;
  disponible: boolean;
  userId: string | null;
}

// Modèle côté BASE DE DONNÉES (snake_case)
// C'est ce que Supabase renvoie

export interface TransporteurDb {
  id: number;
  nom: string;
  description: string | null;
  destinations: string[] | null;
  prix_depart: number;
  note_etoiles: number | null;
  image_url: string | null;
  telephone: string | null;
  disponible: boolean;
  user_id: string | null;
  created_at: string;
}


// FONCTIONS DE MAPPING (DB ↔ App)

// DB → App : convertir snake_case en camelCase
export function transporteurFromDb(db: TransporteurDb): Transporteur {
  return {
    id: db.id,
    nom: db.nom,
    description: db.description ?? '',
    destinations: db.destinations ?? [],
    prixDepart: db.prix_depart,
    noteEtoiles: db.note_etoiles ?? 0,
    imageUrl: db.image_url ?? '',
    telephone: db.telephone ?? '',
    disponible: db.disponible,
    userId: db.user_id
  };
}

// App → DB : convertir camelCase en snake_case (pour les INSERT/UPDATE)
export function transporteurToDb(t: Partial<Transporteur>): Partial<TransporteurDb> {
  return {
    ...(t.nom !== undefined && { nom: t.nom }),
    ...(t.description !== undefined && { description: t.description }),
    ...(t.destinations !== undefined && { destinations: t.destinations }),
    ...(t.prixDepart !== undefined && { prix_depart: t.prixDepart }),
    ...(t.noteEtoiles !== undefined && { note_etoiles: t.noteEtoiles }),
    ...(t.imageUrl !== undefined && { image_url: t.imageUrl }),
    ...(t.telephone !== undefined && { telephone: t.telephone }),
    ...(t.disponible !== undefined && { disponible: t.disponible }),
    ...(t.userId !== undefined && { user_id: t.userId })
  };
}