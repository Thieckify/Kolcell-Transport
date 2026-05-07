// DTO pour l'inscription d'un transporteur
// Sert à passer toutes les infos à AuthService.registerTransporteur()
export interface RegisterTransporteurDto {
  // Côté personnel
  email: string;
  password: string;
  nomGerant: string;
  telephone: string;

  // Côté société
  nomSociete: string;
  description: string;
  destinations: string[];
  prixDepart: number;
  imageUrl: string;
}


// DTO pour l'inscription d'un client (si on veut harmoniser plus tard)
export interface RegisterClientDto {
  email: string;
  password: string;
  nom: string;
  telephone: string;
}