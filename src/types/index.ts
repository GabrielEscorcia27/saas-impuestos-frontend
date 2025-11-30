// Define la estructura de respuesta de Strapi v4
export interface StrapiResponse<T> {
  data: {
    id: number;
    attributes: T;
  }[];
  meta: any;
}

export interface User {
  id: number;
  username: string;
  email: string;
  confirmed: boolean;
}

export interface Tienda {
  nombre: string;
  ruc: string;
  createdAt: string;
}