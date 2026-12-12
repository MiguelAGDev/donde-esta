import {
  Backpack,
  Building2,
  Car,
  Coffee,
  CupSoda,
  Dumbbell,
  FlaskConical,
  IdCard,
  KeyRound,
  Library,
  MapPin,
  Monitor,
  Package,
  PencilRuler,
  Presentation,
  School,
  Shirt,
  Smartphone,
} from 'lucide-react';

export const ICONO_CATEGORIA = {
  electronica: Smartphone,
  credencial_documentos: IdCard,
  llaves: KeyRound,
  ropa_accesorios: Shirt,
  utiles_escolares: PencilRuler,
  termos_botellas: CupSoda,
  mochilas_bolsas: Backpack,
  otro: Package,
};

export const ICONO_LUGAR = {
  biblioteca: Library,
  cafeteria: Coffee,
  centro_computo: Monitor,
  laboratorios: FlaskConical,
  canchas_gimnasio: Dumbbell,
  auditorio: Presentation,
  estacionamiento: Car,
  edificios_aulas: School,
  oficinas_administrativas: Building2,
  otro: MapPin,
};
