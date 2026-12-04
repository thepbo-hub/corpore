export interface ServiceCategory {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  description?: string;
  imageUrl?: string | null;
  imageAlt?: string;
  accentHue: string;
}

export const COMPANY_INFO = {
  name: 'Corpore Depilação e Estética',
  shortName: 'Corpore',
  neighborhood: 'Tijuca, Rio de Janeiro',
  logoUrl: 'https://i.postimg.cc/d1n0mhm8/Design-sem-nome-(2).png',
  separatorSymbolUrl: 'https://i.postimg.cc/MpVtZB8t/Design-sem-nome-(3).png',
  emblems: {
    whatsapp: 'https://i.postimg.cc/L6FLtRRY/4.png',
    instagram: 'https://i.postimg.cc/s2Rz15Gp/Design-sem-nome-(6).png',
    googleMaps: 'https://i.postimg.cc/vBF4Y1b2/Design-sem-nome-(5).png',
    uber: 'https://i.postimg.cc/DwxQwPMP/Design-sem-nome-(4).png',
  },
  address: {
    full: 'Rua Barão de Mesquita, 126 – Loja A, Tijuca, Rio de Janeiro – RJ, CEP 20540-006',
    streetLine: 'Rua Barão de Mesquita, 126 – Loja A',
    districtLine: 'Tijuca, Rio de Janeiro – RJ · CEP 20540-006',
  },
  links: {
    whatsapp: 'https://wa.link/xsrj5e',
    instagram:
      'https://www.instagram.com/corpore_depil_estetica?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==',
    googleReview:
      'https://search.google.com/local/writereview?placeid=ChIJmaqnott_mQARacwOygFeBvk',
    googleMaps: 'https://maps.app.goo.gl/fg6c923czczgNgLX6',
    googleMapsEmbed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3416.440166620857!2d-43.231299299999996!3d-22.919773199999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x997fdba2a7aa99%3A0xf9065e01ca0ecc69!2zQ29ycG9yZSBEZXBpbGHDp8OjbyBlIEVzdMOpdGljYQ!5e1!3m2!1spt-BR!2sbr!4v1796320819940!5m2!1spt-BR!2sbr',
    uber:
      'https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=Rua%20Bar%C3%A3o%20de%20Mesquita%2C%20126%2C%20Tijuca%2C%20Rio%20de%20Janeiro%20-%20RJ%2C%2020540-006',
    waze:
      'https://waze.com/ul?q=Rua%20Bar%C3%A3o%20de%20Mesquita%2C%20126%2C%20Tijuca%2C%20Rio%20de%20Janeiro&navigate=yes',
  },
  // Dados provisórios apenas para demonstração até a substituição pelas credenciais oficiais do espaço.
  wifiDemo: {
    isProvisional: true,
    provisionalNotice: 'Credenciais provisórias de demonstração',
    ssid: 'CORPORE_VISITANTES',
    password: 'Corpore@2026',
  },
} as const;

export const MARQUEE_SERVICES = [
  'DEPILAÇÃO',
  'CLAREAMENTO',
  'PELE',
  'SOBRANCELHAS',
  'CÍLIOS',
] as const;

// Estrutura configurável pronta para receber fotografias oficiais e novos serviços futuramente.
export const OFFICIAL_SERVICES: ServiceCategory[] = [
  {
    id: 'depilacao',
    index: '01',
    name: 'Depilação',
    subtitle: 'Suavidade e cuidado técnico',
    description:
      'Atendimento dedicado ao conforto da pele, com atenção rigorosa à higiene e à delicadeza em cada etapa.',
    imageUrl: null,
    imageAlt: 'Espaço reservado para fotografia do serviço de Depilação',
    accentHue: 'linear-gradient(155deg, oklch(96.5% 0.03 38), oklch(89% 0.062 34))',
  },
  {
    id: 'clareamento',
    index: '02',
    name: 'Clareamento',
    subtitle: 'Luminosidade e uniformidade',
    description:
      'Cuidado voltado à harmonia do tom da pele, respeitando suas características naturais com acompanhamento atencioso.',
    imageUrl: null,
    imageAlt: 'Espaço reservado para fotografia do serviço de Clareamento',
    accentHue: 'linear-gradient(155deg, oklch(97.2% 0.032 76), oklch(90% 0.055 46))',
  },
  {
    id: 'pele',
    index: '03',
    name: 'Pele',
    subtitle: 'Equilíbrio e vitalidade',
    description:
      'Protocolos pensados para preservar o viço, a maciez e a saúde cutânea em um ambiente sereno.',
    imageUrl: null,
    imageAlt: 'Espaço reservado para fotografia do serviço de Pele',
    accentHue: 'linear-gradient(155deg, oklch(96% 0.028 45), oklch(88.5% 0.065 36))',
  },
  {
    id: 'sobrancelhas',
    index: '04',
    name: 'Sobrancelhas',
    subtitle: 'Expressão em proporção',
    description:
      'Valorização natural dos traços do rosto com olhar preciso, leveza e respeito à simetria individual.',
    imageUrl: null,
    imageAlt: 'Espaço reservado para fotografia do serviço de Sobrancelhas',
    accentHue: 'linear-gradient(155deg, oklch(96.8% 0.034 58), oklch(88% 0.068 39))',
  },
  {
    id: 'cilios',
    index: '05',
    name: 'Cílios',
    subtitle: 'Leveza no olhar',
    description:
      'Realce sutil e elegante para destacar o olhar no dia a dia com conforto e acabamento cuidadoso.',
    imageUrl: null,
    imageAlt: 'Espaço reservado para fotografia do serviço de Cílios',
    accentHue: 'linear-gradient(155deg, oklch(95.8% 0.036 35), oklch(91.5% 0.05 74))',
  },
];
