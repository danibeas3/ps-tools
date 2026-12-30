/**
 * psTools — Registro modular de herramientas PlayStation
 * 100% ES5 estricto para compatibilidad total con el navegador de PS4.
 *
 * Para anadir una nueva utilidad, agrega un objeto al array window.PS_TOOLS.
 */

window.PS_TOOLS = [
  {
    id: 'ps4-webkit-central',
    slot: 'DISC-01',
    title: 'PS4 WebKit Central',
    consoleLabel: 'PlayStation 4 · FW 4.50–14.05',
    categories: ['ps4'],
    status: 'ready',
    artClass: 'tile-art-ps4',
    artwork: 'ps4',
    href: './ps4-webkit/index.html',
    description:
      'Directorio actualizado de hosts WebKit y GoldHEN (hasta FW 14.05), guía paso a paso de configuración DNS, filtros rápidos por versión y detección automática si entras desde tu PS4.',
    features: ['GoldHEN v2.4b19.2', 'Filtro PS4 / PS4 Pro', 'Guía DNS + FAQ']
  },
  {
    id: 'ps3-hen-slot',
    slot: 'DISC-02',
    title: 'Próxima utilidad PS3 / PS4',
    consoleLabel: 'PlayStation 3 · PS4',
    categories: ['classic', 'upcoming'],
    status: 'upcoming',
    artClass: 'tile-art-ps3',
    artwork: 'ps3',
    href: null,
    description:
      'Espacio reservado para futuras herramientas: guía interactiva PS3 HEN / CFW, comprobador de modelos compatibles o calculadora de almacenamiento PKG.',
    features: ['Slot disponible', 'Compatible navegador consola']
  },
  {
    id: 'vita-psp-slot',
    slot: 'DISC-03',
    title: 'Próxima utilidad PS Vita / PSP',
    consoleLabel: 'PS Vita · PSP',
    categories: ['classic', 'upcoming'],
    status: 'upcoming',
    artClass: 'tile-art-vita',
    artwork: 'vita',
    href: null,
    description:
      'Espacio preparado para enlazar guías y herramientas de PS Vita (HENkaku / Enso / SD2Vita) y PSP (ARK-4 / Infinity) dentro de la misma lanzadera.',
    features: ['Slot disponible', 'Listo para ampliar']
  }
];
