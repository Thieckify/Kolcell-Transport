// Les statuts possibles d'une commande
export type StatutCommande = 'en_attente' | 'acceptee' | 'en_route' | 'livree' | 'annulee';


// Modèle côté APPLICATION (camelCase)
export interface Commande {
  id: number;
  nomClient: string;
  telephone: string;
  villeDepart: string;
  villeArrivee: string;
  description: string;
  poids: number;
  dateRdv: string;
  transporteurNom: string;
  statut: StatutCommande;
  dateCreation: string;
  clientId: string | null;
}


// Modèle côté BASE DE DONNÉES (snake_case)
export interface CommandeDb {
  id: number;
  nom_client: string;
  telephone: string | null;
  ville_depart: string;
  ville_arrivee: string;
  description: string;
  poids: number;
  date_rdv: string;
  transporteur_nom: string;
  statut: StatutCommande;
  client_id: string | null;
  date_creation: string;
}


// DB → App
export function commandeFromDb(db: CommandeDb): Commande {
  return {
    id: db.id,
    nomClient: db.nom_client,
    telephone: db.telephone ?? '',
    villeDepart: db.ville_depart,
    villeArrivee: db.ville_arrivee,
    description: db.description,
    poids: db.poids,
    dateRdv: db.date_rdv,
    transporteurNom: db.transporteur_nom,
    statut: db.statut,
    dateCreation: db.date_creation,
    clientId: db.client_id
  };
}


// App → DB
export function commandeToDb(c: Partial<Commande>): Partial<CommandeDb> {
  return {
    ...(c.nomClient !== undefined && { nom_client: c.nomClient }),
    ...(c.telephone !== undefined && { telephone: c.telephone }),
    ...(c.villeDepart !== undefined && { ville_depart: c.villeDepart }),
    ...(c.villeArrivee !== undefined && { ville_arrivee: c.villeArrivee }),
    ...(c.description !== undefined && { description: c.description }),
    ...(c.poids !== undefined && { poids: c.poids }),
    ...(c.dateRdv !== undefined && { date_rdv: c.dateRdv }),
    ...(c.transporteurNom !== undefined && { transporteur_nom: c.transporteurNom }),
    ...(c.statut !== undefined && { statut: c.statut }),
    ...(c.clientId !== undefined && { client_id: c.clientId })
  };
}
