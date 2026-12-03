export interface Industria {
  slug: string;
  nombre: string; // "restaurantes"
  nombreSingular: string; // "restaurante"
  h1: string;
  title: string;
  description: string;
  intro: string;
  dolor: string;
  momento: string;
  momentoDetalle?: {
    titulo: string;
    subtitulo: string;
    pasos: { paso: string; titulo: string; descripcion: string }[];
  };
  manejoPreventivo?: {
    titulo: string;
    subtitulo: string;
    reglas: { alerta: string; explicacion: string }[];
    protocolo: string;
  };
  ubicacionVisual?: {
    titulo: string;
    subtitulo: string;
    puntos: { lugar: string; dispositivo: string; razon: string }[];
  };
  ctaDescriptivo?: {
    textoCatalogo: string;
    urlCatalogo: string;
    textoWhatsapp: string;
    mensajeWhatsapp: string;
  };
  beneficios: string[];
  producto: string; // id de producto recomendado
  productoRazon: string;
  faqs: { q: string; a: string }[];
  imagen: string;
  imagenAlt: string;
  /**
   * Variantes con las que la gente busca esto en Panama. Google las trata como
   * consultas distintas aunque signifiquen lo mismo: "resenas" es el termino de
   * la documentacion, pero en Panama se dice "comentarios" y la propia interfaz
   * de Google Maps en espanol dice "opiniones".
   */
  keywords?: string[];
}

export const INDUSTRIAS: Industria[] = [
  {
    slug: 'restaurantes',
    nombre: 'restaurantes',
    nombreSingular: 'restaurante',
    h1: 'Más reseñas y comentarios de Google para restaurantes en Panamá',
    title: 'Reseñas de Google para Restaurantes en Panamá',
    description:
      'Más comentarios y reseñas de 5 estrellas para tu restaurante en Panamá. Stand NFC en la mesa: el cliente acerca el celular y deja su opinión.',
    intro:
      'En Panamá, la mayoría de la gente elige dónde comer buscando en Google Maps. El restaurante con más comentarios y mejor calificación se lleva la mesa, aunque el de al lado cocine igual de bien.',
    dolor:
      'El problema no es que a tus clientes no les guste la comida. Es que salen contentos y nunca escriben nada. Pedirles que busquen tu restaurante en Google y redacten una reseña son cinco pasos, y ahí se pierde la mayoría.',
    momento:
      'El mejor momento es justo cuando llega la cuenta: el cliente está satisfecho, sentado y con el celular a mano. Un stand NFC en la mesa o junto a la caja convierte ese momento en una reseña.',
    momentoDetalle: {
      titulo: 'La Dinámica de Sala: El Momento Exacto en Restaurantes',
      subtitulo: 'Pedir la reseña a destiempo interrumpe al comensal o se ignora. En Panamá, la psicología del comensal responde con éxito a esta secuencia:',
      pasos: [
        {
          paso: '1',
          titulo: 'Pregunta de Calidad Previa',
          descripcion: 'Al retirar los platos principales o servir el café, el salonero valida: "¿Qué tal estuvo el término del plato hoy?". Si el cliente elogia la comida, queda listo para la recomendación.'
        },
        {
          paso: '2',
          titulo: 'Presentación con la Cuenta en Mesa',
          descripcion: 'El momento cumbre es cuando se entrega el porta-cuentas. El comensal está relajado en la sobremesa, satisfecho y con su teléfono en mano para revisar el total o pagar con Yappy.'
        },
        {
          paso: '3',
          titulo: 'El Toque de 2 Segundos',
          descripcion: 'El personal señala con naturalidad: "Si disfrutaron el servicio, con acercar su celular aquí al stand nos apoyan muchísimo en Google". Sin pedir 5 estrellas explícitamente ni crear fricción.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Protocolo Preventivo Anti-Reseñas Negativas en Sala',
      subtitulo: 'Buena parte de los malos comentarios en Google Maps los deja un cliente que sintió que nadie lo escuchó en el local. Tres reglas para tu equipo:',
      reglas: [
        {
          alerta: 'Nunca presentes el Stand a una mesa con quejas',
          explicacion: 'Si el cliente reportó demora excesiva, un plato frío o una equivocación, no se le pide reseña. Se activa la atención gerencial de inmediato.'
        },
        {
          alerta: 'Resuelve la inconformidad antes de que pidan la cuenta',
          explicacion: 'Un cambio de plato rápido, un café o un postre de cortesía convierte una molestia inicial en un testimonio de excelente servicio.'
        },
        {
          alerta: 'Prohibido usar tablets compartidas del restaurante',
          explicacion: 'Google detecta múltiples opiniones emitidas desde la misma IP o aparato y las borra o marca la ficha. El cliente siempre debe usar su propio celular.'
        }
      ],
      protocolo: 'Si llega una reseña negativa a tu perfil de Google, responde antes de 4 horas con tono profesional, reconociendo el hecho sin discutir y ofreciendo un contacto de WhatsApp de gerencia para solucionar el caso.'
    },
    ubicacionVisual: {
      titulo: 'Ubicación Estratégica del Hardware en el Salón',
      subtitulo: 'Distribución estudiada para maximizar escaneos sin estorbar platos ni vasos:',
      puntos: [
        {
          lugar: 'Centro de Mesa / Junto al Servilletero',
          dispositivo: 'Stand NFC Autoportante 4:5',
          razon: 'Permanece visible durante toda la sobremesa sin estorbar los cubiertos ni la vajilla.'
        },
        {
          lugar: 'Estación de Cobro / Barra de Pago',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'A la vista directa del comensal que paga en caja con tarjeta de crédito o Yappy.'
        },
        {
          lugar: 'Bolsas de Delivery y Pedidos Para Llevar',
          dispositivo: 'Tarjeta NFC / QR en empaque',
          razon: 'Captura valoraciones de clientes en casa que ordenaron por WhatsApp o retiro en local.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Comprar Stand NFC para Mesas de Restaurante en el Catálogo',
      urlCatalogo: '/catalogo/stand-nfc-mesa',
      textoWhatsapp: 'Cotizar Stands para mi Restaurante por WhatsApp',
      mensajeWhatsapp: 'Hola, tengo un restaurante en Panamá y quiero equipar mis mesas con Stands NFC starTAP para conseguir más reseñas en Google Maps.'
    },
    beneficios: [
      'Apareces más arriba cuando alguien busca "restaurante cerca de mí" en tu zona',
      'Más comentarios recientes suben tu calificación promedio y bajan el peso de una mala reseña vieja',
      'Tu equipo no tiene que explicar nada: el cliente acerca el celular y listo',
      'Funciona con cualquier teléfono moderno, y el código QR cubre el resto',
    ],
    producto: 'stand-nfc',
    productoRazon:
      'El stand de mostrador es el que mejor funciona en restaurantes: se queda en la mesa o en la caja, se ve y no se pierde.',
    imagen: '/images/resenas-google/resenas-google-restaurantes-panama-startap.webp',
    imagenAlt: 'Stand NFC starTAP para reseñas y comentarios de Google en la mesa de un restaurante en Panamá',
    keywords: [
      'google comentarios restaurantes',
      'comentarios de Google para restaurantes',
      'opiniones de Google restaurantes Panamá',
      'reseñas de Google para restaurantes Panamá',
      'cómo conseguir comentarios en Google para mi restaurante',
      'stand NFC para restaurantes Panamá',
    ],
    faqs: [
      {
        q: '¿Los comentarios de Google son lo mismo que las reseñas?',
        a: 'Sí. Es la misma cosa con tres nombres. En Panamá casi todo el mundo dice "comentarios", la documentación de Google dice "reseñas", y la propia ficha en Google Maps te las cuenta como "opiniones". Cuando alguien busca comentarios de un restaurante, está mirando lo mismo que decide si tu local sale en el bloque de tres de arriba.',
      },
      {
        q: '¿Puedo pedirle la reseña solo a los clientes que quedaron contentos?',
        a: 'No, y no conviene. Filtrar reseñas va contra las políticas de Google y puede costarte la ficha del negocio. El dispositivo se le ofrece a todos por igual; lo que sube tu promedio es el volumen de clientes satisfechos, que siempre son la mayoría.',
      },
      {
        q: '¿Sirve si tengo varias sucursales?',
        a: 'Sí. Cada dispositivo tiene su propio enlace, así que cada sucursal apunta a su propia ficha de Google y puedes ver los escaneos por local desde el panel.',
      },
      {
        q: '¿El cliente tiene que descargar algo?',
        a: 'No. Acerca el celular al dispositivo y se le abre directo la página de reseñas de tu restaurante. Si su teléfono no lee NFC, escanea el código QR impreso.',
      },
    ],
  },
  {
    slug: 'clinicas',
    nombre: 'clínicas y consultorios',
    nombreSingular: 'clínica',
    h1: 'Más reseñas y comentarios de Google para clínicas y consultorios en Panamá',
    title: 'Reseñas de Google para Clínicas en Panamá',
    description:
      'Más comentarios y opiniones en Google para tu clínica o consultorio en Panamá. Placa NFC en recepción: el paciente deja su reseña al salir.',
    intro:
      'Cuando alguien busca un especialista médico o dental en Panamá, compara los comentarios y opiniones en Google Maps antes de llamar. La cantidad de comentarios positivos y la calificación pesan más que la cercanía física.',
    dolor:
      'Un paciente satisfecho con la atención médica lo comenta con su familia, pero rara vez escribe una opinión en internet. En cambio, los comentarios negativos suelen llegar solos de quienes tuvieron algún reclamo puntual.',
    momento:
      'Al salir de la consulta, mientras espera la próxima cita o paga en recepción. Una placa NFC visible en el mostrador convierte la satisfacción del paciente en una opinión positiva.',
    momentoDetalle: {
      titulo: 'El Flujo de Recepción en Clínicas y Consultorios en Panamá',
      subtitulo: 'En salud la confianza lo es todo. Solicitar la opinión con respeto y privacidad multiplica los comentarios positivos sin incomodar al paciente:',
      pasos: [
        {
          paso: '1',
          titulo: 'Validación de Atención en Consultorio',
          descripcion: 'Al cerrar la consulta o limpieza dental, el especialista confirma que todas las dudas quedaron resueltas y entrega las indicaciones por escrito o WhatsApp.'
        },
        {
          paso: '2',
          titulo: 'Cierre en Mostrador de Recepción',
          descripcion: 'Mientras el paciente agenda su control o cancela en recepción (Yappy o seguro), la asistente señala la Placa NFC acrílica fija en el escritorio.'
        },
        {
          paso: '3',
          titulo: 'Invitación Discreta de 1 Toque',
          descripcion: '"Si quedó conforme con la atención de hoy, acercando su celular aquí nos ayuda a que más pacientes en Panamá encuentren el consultorio en Google". Sin pedir datos médicos.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Protocolo Ético y Preventivo para Reseñas en Salud',
      subtitulo: 'Cuidar la privacidad del paciente y la reputación médica evita reclamos públicos innecesarios:',
      reglas: [
        {
          alerta: 'Nunca menciones diagnósticos ni tratamientos al responder',
          explicacion: 'Por ética médica y Ley 81 de protección de datos en Panamá, toda respuesta pública en Google Maps debe ser cordial y general, invitando a continuar cualquier consulta por canal privado.'
        },
        {
          alerta: 'No solicites reseña tras demoras largas en sala de espera',
          explicacion: 'Si hubo retraso inusual o el paciente salió incómodo por un procedimiento doloroso, prioriza el seguimiento telefónico privado al día siguiente.'
        },
        {
          alerta: 'Cero incentivos o descuentos por calificación',
          explicacion: 'Ofrecer rebajas en limpiezas o consultas a cambio de 5 estrellas viola la política de Google y puede suspender la ficha de la clínica.'
        }
      ],
      protocolo: 'Ante una queja de tiempo de espera o facturación, el coordinador de la clínica debe contactar al paciente ese mismo día para resolverlo y dejar una respuesta empática y breve en Google Maps.'
    },
    ubicacionVisual: {
      titulo: 'Dónde Ubicar el Hardware NFC en tu Clínica',
      subtitulo: 'Puntos discretos, higiénicos y de fácil limpieza en consultorios médicos, odontológicos y veterinarias:',
      puntos: [
        {
          lugar: 'Mostrador Principal de Recepción',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'Pegada con adhesivo 3M frente al punto de cobro; se limpia con alcohol sin deteriorarse.'
        },
        {
          lugar: 'Escritorio de cada Especialista',
          dispositivo: 'Stand NFC Autoportante',
          razon: 'Ideal si cada doctor gestiona su propia ficha de Google Business Profile dentro de una torre médica.'
        },
        {
          lugar: 'Visitas a Domicilio / Terapias',
          dispositivo: 'Tarjeta NFC de Bolsillo PVC',
          razon: 'Para fisioterapeutas, enfermeros o veterinarios a domicilio que atienden fuera del local.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Ver Placa NFC para Recepción de Clínicas ($35)',
      urlCatalogo: '/catalogo/placa-nfc-mostrador',
      textoWhatsapp: 'Cotizar Placas NFC para Clínica o Consultorios por WhatsApp',
      mensajeWhatsapp: 'Hola starTAP, tengo una clínica/consultorio en Panamá y quiero cotizar placas NFC para reseñas de Google.'
    },
    beneficios: [
      'Apareces más arriba cuando los pacientes buscan tu especialidad médica en tu zona',
      'Balanceas los comentarios negativos con la opinión real de la mayoría de pacientes conformes',
      'La recepcionista solo señala la placa, sin pedir datos ni explicar pasos',
      'No se registra información del paciente: el dispositivo solo abre el formulario de opiniones',
    ],
    producto: 'placa-acrilica-nfc',
    productoRazon:
      'La placa acrílica adhesiva es la mejor opción para recepción: se pega al mostrador, se ve siempre y no ocupa espacio.',
    imagen: '/images/resenas-google/resenas-google-clinicas-consultorios-panama-startap.webp',
    imagenAlt: 'Placa acrílica NFC starTAP para reseñas y comentarios de Google en recepción de clínica en Panamá',
    keywords: [
      'google comentarios clinicas',
      'comentarios de Google para clínicas y consultorios',
      'opiniones de Google dentistas Panamá',
      'reseñas de Google para clínicas médicas Panamá',
      'cómo conseguir opiniones en Google para consultorio',
      'placa NFC para clínicas Panamá',
    ],
    faqs: [
      {
        q: '¿Los comentarios y opiniones en Google son lo mismo que las reseñas?',
        a: 'Sí. Los pacientes en Panamá suelen buscar "comentarios del doctor" u "opiniones de la clínica", mientras que Google Maps muestra "opiniones" y el panel técnico habla de "reseñas". Capturar opiniones frecuentes en tu mostrador posiciona tu clínica en los tres términos.',
      },
      {
        q: '¿Esto maneja datos de mis pacientes?',
        a: 'No. El dispositivo únicamente abre la página de opiniones de tu clínica en el navegador del paciente. No captura nombres, correos ni información médica.',
      },
      {
        q: '¿Puedo usar uno por doctor?',
        a: 'Sí. Cada dispositivo tiene su propio enlace configurable, así que puedes tener uno por especialista si cada uno maneja su propia ficha de Google.',
      },
      {
        q: '¿Qué hago si me llega una reseña o comentario negativo?',
        a: 'Respóndela con calma y sin dar detalles clínicos. Una respuesta profesional a una queja demuestra compromiso y genera mayor confianza que no tener opiniones.',
      },
    ],
  },
  {
    slug: 'barberias-y-salones',
    nombre: 'barberías y salones de belleza',
    nombreSingular: 'barbería',
    h1: 'Más reseñas y comentarios de Google para barberías y salones en Panamá',
    title: 'Reseñas Google para Barberías y Salones Panamá',
    description:
      'Más comentarios y opiniones en Google para tu barbería o salón en Panamá. Tarjeta o stand NFC: el cliente deja su reseña con un toque.',
    intro:
      'En barbería, estética y belleza casi todo el cliente nuevo busca opiniones y fotos en Google Maps. El negocio con más comentarios positivos y mejores calificaciones en su corregimiento llena su agenda todos los días.',
    dolor:
      'Tus clientes salen felices con su corte cada quince días, pero esos buenos comentarios no quedan registrados en tu perfil de Google. Un local nuevo con 50 opiniones te pasa por encima aunque tú lleves años de experiencia.',
    momento:
      'Justo después del corte, cuando el cliente se está mirando en el espejo y va a pagar. Ese es el momento de mayor satisfacción para captar una opinión de 5 estrellas.',
    momentoDetalle: {
      titulo: 'La Dinámica de Barbería: El Clímax del Espejo',
      subtitulo: 'En barbería y estilismo no existe la sobremesa. El punto más alto de satisfacción dura apenas 60 segundos:',
      pasos: [
        {
          paso: '1',
          titulo: 'El Giro hacia el Espejo Principal',
          descripcion: 'El barbero retira la capa, sacude los residuos y gira la silla hacia el espejo grande bien iluminado. Es el instante en que el cliente sonríe, se acomoda el cabello y se siente seguro de su apariencia.'
        },
        {
          paso: '2',
          titulo: 'La Tarjeta en la Mano del Profesional',
          descripcion: 'Mientras aplica el aftershave o tónico, el barbero saca su Tarjeta NFC de Bolsillo del mandil o portacredencial: "Quedaste nítido bro. Si te gustó el degradado, tócale aquí atrás con tu cel y déjame la calificación en Google".'
        },
        {
          paso: '3',
          titulo: 'El Escaneo en la Misma Silla',
          descripcion: 'El cliente ya tiene el celular en la mano. El escaneo toma 2 segundos antes de levantarse hacia la caja, capturando la valoración en el instante de mayor alegría.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Protocolo Preventivo Anti-Reseñas Negativas en Barberías y Salones',
      subtitulo: 'El cabello y la barba son sumamente personales. Una pequeña duda no resuelta en el sillón se convierte en una mala reseña con foto en Google Maps:',
      reglas: [
        {
          alerta: 'Confirmación activa de satisfacción previa',
          explicacion: 'Antes de acercar la tarjeta o pedir la reseña, el profesional debe preguntar: "¿Te gustó el degradado o quieres que le baje un poco más a los laterales?". Si hay dudas, se retoca sin discutir.'
        },
        {
          alerta: 'Evitar pedir reseñas si hubo atraso en la cita',
          explicacion: 'Si el cliente tuvo que esperar 30 minutos a pesar de tener reserva previa, aunque el corte haya quedado impecable, la probabilidad de que mencione la tardanza en Google es alta.'
        },
        {
          alerta: 'Cumplimiento con la política de Google 2026',
          explicacion: 'No le pidas al cliente que escriba el nombre del barbero textualmente en la reseña ni fijes cuotas obligatorias por empleado; usa el panel starTAP para medir escaneos de forma interna y privada.'
        }
      ],
      protocolo: 'Si un cliente sale inconforme, el administrador debe contactarlo por WhatsApp el mismo día ofreciendo un perfilado o lavado de cortesía. Resolver el detalle en privado blinda tu calificación de 5 estrellas.'
    },
    ubicacionVisual: {
      titulo: 'Ubicación Estratégica del Hardware en el Salón',
      subtitulo: 'Distribución pensada para el flujo de trabajo sin estorbar máquinas ni tijeras:',
      puntos: [
        {
          lugar: 'Marco del Espejo / Estación de Corte',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'Pegada a la altura de la mirada del cliente cuando está sentado frente al tocador.'
        },
        {
          lugar: 'Bolsillo del Barbero / Portacredencial',
          dispositivo: 'Tarjeta NFC Personal PVC',
          razon: 'Permite a cada barbero o estilista solicitar la reseña en su propia silla sin depender de la recepción.'
        },
        {
          lugar: 'Mostrador de Cobro / Recepción',
          dispositivo: 'Stand NFC Autoportante',
          razon: 'Punto de contacto final para clientes que pagan en caja con Punto de Venta o Yappy.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Comprar Tarjetas NFC para Barberos y Salones en el Catálogo',
      urlCatalogo: '/catalogo/tarjeta-nfc-bolsillo',
      textoWhatsapp: 'Pedir Tarjetas Personalizadas para mi Equipo por WhatsApp',
      mensajeWhatsapp: 'Hola, tengo una barbería/salón de belleza en Panamá y quiero equipar a mis estilistas con tarjetas NFC para reseñas de Google.'
    },
    beneficios: [
      'Sales primero cuando buscan "barbería cerca de mí" o "salón de belleza" en tu corregimiento',
      'Las fotos de tus cortes rinden más cuando la ficha tiene comentarios y opiniones que las respalden',
      'Cada barbero o estilista puede tener su propia tarjeta y registrar opiniones directas',
      'Un solo pago de por vida, sin mensualidad',
    ],
    producto: 'tarjeta-nfc',
    productoRazon:
      'La tarjeta NFC es ideal aquí: cabe en el bolsillo del barbero y se la pasa al cliente en la silla, sin moverse del puesto.',
    imagen: '/images/resenas-google/resenas-google-barberias-salones-panama-startap.webp',
    imagenAlt: 'Tarjeta NFC de bolsillo starTAP para reseñas y comentarios de Google en barbería o salón de belleza en Panamá',
    keywords: [
      'google comentarios barberias',
      'comentarios de Google para salones de belleza',
      'opiniones de Google barberías Panamá',
      'reseñas de Google para estéticas y salones Panamá',
      'cómo conseguir opiniones en Google para barbería',
      'tarjeta NFC para barberos Panamá',
    ],
    faqs: [
      {
        q: '¿Puedo ver cuántas opiniones y reseñas trajo cada barbero?',
        a: 'Sí. Puedes ver cuántos escaneos tuvo cada dispositivo desde el panel de control. Con una tarjeta por barbero sabes quién genera más opiniones de clientes.',
      },
      {
        q: '¿Y si el cliente no tiene cuenta de Google activa?',
        a: 'Casi todo teléfono Android ya viene con una, y en iPhone basta con estar conectado a Gmail. Si no la tiene, Google le pide iniciar sesión y continúa al formulario de comentarios.',
      },
      {
        q: '¿Se despega o se daña con el uso constante?',
        a: 'Las tarjetas son de PVC de alta durabilidad y el chip va sellado adentro. Aguantan el uso diario en el salón; no se borran con el roce ni con productos capilares.',
      },
    ],
  },
  {
    slug: 'talleres-y-mecanicas',
    nombre: 'talleres y mecánicas',
    nombreSingular: 'taller',
    h1: 'Más reseñas y comentarios de Google para talleres y mecánicas en Panamá',
    title: 'Reseñas de Google para Talleres en Panamá',
    description:
      'Más comentarios y opiniones de confianza en Google para tu taller en Panamá. Placa NFC en mostrador: el cliente deja su reseña al retirar el auto.',
    intro:
      'Nadie confía su vehículo a un taller desconocido sin revisar antes los comentarios y opiniones en Google Maps. Las buenas valoraciones son la prueba directa de que el trabajo es honesto y profesional.',
    dolor:
      'La confianza que construyes reparando bien un motor se queda en el local si el cliente no publica su opinión. En Google, un taller sin comentarios recientes genera dudas frente a competidores con decenas de valoraciones.',
    momento:
      'Cuando el cliente recoge el auto reparado y confirma que todo quedó perfecto. Es el momento de mayor satisfacción para solicitar su reseña.',
    momentoDetalle: {
      titulo: 'El Momento Exacto en Talleres Automotrices en Panamá',
      subtitulo: 'En mecánica y chapistería el cliente llega con incertidumbre y se va aliviado cuando su auto queda bien:',
      pasos: [
        {
          paso: '1',
          titulo: 'Entrega Transparente del Vehículo',
          descripcion: 'El asesor o jefe de taller muestra el trabajo realizado, explica las piezas cambiadas y entrega la factura clara sin sorpresas en el precio.'
        },
        {
          paso: '2',
          titulo: 'Entrega de Llaves en Caja',
          descripcion: 'Justo cuando el conductor recibe las llaves y realiza el pago en caja, la placa NFC está visible sobre el mostrador junto al punto de venta.'
        },
        {
          paso: '3',
          titulo: 'Solicitud Natural de Reseña',
          descripcion: '"Si quedó contento con la reparación de su carro, acercando su teléfono aquí nos apoya con su comentario en Google Maps". Toma menos de 10 segundos.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Cómo Blindar la Reputación de tu Taller en Google Maps',
      subtitulo: 'El sector automotriz es sensible a malentendidos de tiempo y garantía. Aplica estas tres reglas:',
      reglas: [
        {
          alerta: 'Confirma prueba de manejo antes de pedir opinión',
          explicacion: 'En reparaciones de frenos, suspensión o aire acondicionado, valida con el cliente que el ruido o fallo desapareció por completo.'
        },
        {
          alerta: 'Comunica atrasos de repuestos por adelantado',
          explicacion: 'Casi todas las reseñas de 1 estrella en talleres de Panamá nacen por falta de comunicación cuando una pieza demora en llegar.'
        },
        {
          alerta: 'Responde toda reseña mencionando el servicio',
          explicacion: 'Agradecer la confianza en mantenimiento preventivo, diagnóstico o frenos refuerza las palabras clave locales de tu ficha en Google.'
        }
      ],
      protocolo: 'Si un vehículo regresa por garantía, atiéndelo con prioridad el mismo día. Un cliente bien respaldado en garantía suele actualizar su comentario a 5 estrellas.'
    },
    ubicacionVisual: {
      titulo: 'Ubicación Ideal del Hardware en tu Taller',
      subtitulo: 'Materiales rígidos fáciles de limpiar que resisten el ritmo diario del taller:',
      puntos: [
        {
          lugar: 'Mostrador de Caja y Entrega de Llaves',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'Adherida al mostrador o vidrio de oficina donde todo conductor firma la salida de su vehículo.'
        },
        {
          lugar: 'Sala de Espera de Clientes',
          dispositivo: 'Stand NFC Autoportante',
          razon: 'Visible mientras el cliente espera alineamiento, cambio de aceite o lavado.'
        },
        {
          lugar: 'Asesores de Servicio / Auxilio Vial',
          dispositivo: 'Tarjeta NFC de Bolsillo PVC',
          razon: 'Perfecta para grúas, cerrajería automotriz o técnicos de batería a domicilio en Panamá.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Comprar Placa NFC Resistente para Taller ($35)',
      urlCatalogo: '/catalogo/placa-nfc-mostrador',
      textoWhatsapp: 'Cotizar Dispositivos NFC para Taller por WhatsApp',
      mensajeWhatsapp: 'Hola starTAP, tengo un taller mecánico/automotriz en Panamá y quiero dispositivos NFC para conseguir más reseñas en Google.'
    },
    beneficios: [
      'Apareces en primeras posiciones cuando buscan "taller mecánico cerca de mí" o tu especialidad automotriz',
      'Los comentarios y opiniones de clientes dan la confianza que una foto del taller no puede transmitir',
      'Sirve igual para mecánica general, electromecánica, chapistería, aire acondicionado o llantas',
      'Material resistente al ambiente de taller: se limpia fácilmente y no se deteriora',
    ],
    producto: 'placa-acrilica-nfc',
    productoRazon:
      'La placa acrílica se pega al mostrador o al vidrio de la oficina y aguanta el polvo y el uso diario del taller.',
    imagen: '/images/resenas-google/resenas-google-talleres-mecanicas-panama-startap.webp',
    imagenAlt: 'Placa NFC starTAP para valoraciones, opiniones y comentarios de Google en taller mecánico en Panamá',
    keywords: [
      'google comentarios talleres mecanicos',
      'comentarios de Google para talleres mecánicos',
      'opiniones de Google mecánicas Panamá',
      'reseñas de Google para talleres automotrices Panamá',
      'opiniones de talleres electromecánica Panamá',
      'placa NFC para talleres Panamá',
    ],
    faqs: [
      {
        q: '¿Cómo ayudan los comentarios y opiniones al posicionamiento de mi taller?',
        a: 'Google premia a los talleres que reciben comentarios continuos con palabras clave reales como "frenos", "mantenimiento" o "diagnóstico". Cuando un cliente deja su opinión positiva tras retirar el auto, tu taller sube en los resultados de Google Maps.',
      },
      {
        q: '¿Funciona si mi taller no tiene ficha de Google todavía?',
        a: 'Primero hay que crear la ficha de Google Business de tu taller, que es gratis. Después configuras el dispositivo para que apunte a ella.',
      },
      {
        q: '¿Puedo cambiar el enlace después?',
        a: 'Sí, cuando quieras desde el panel. El dispositivo físico no se toca; solo cambias a dónde apunta.',
      },
      {
        q: '¿Puedo poner uno en recepción y otro en la caja de cobro?',
        a: 'Sí, y es lo recomendable. Mientras más puntos de contacto, más comentarios y reseñas; todos pueden apuntar a la misma ficha.',
      },
    ],
  },
  {
    slug: 'hoteles-y-hospedajes',
    nombre: 'hoteles y hospedajes',
    nombreSingular: 'hotel',
    h1: 'Más reseñas y comentarios de Google para hoteles y hospedajes en Panamá',
    title: 'Reseñas de Google para Hoteles en Panamá',
    description:
      'Más comentarios y opiniones en Google para tu hotel, hostal o alquiler en Panamá. Stand NFC en recepción, con un toque y sin apps.',
    intro:
      'El turista o huésped que busca hospedaje en Panamá compara comentarios y calificaciones de Google antes que las tarifas. Una buena reputación de opiniones atrae reservas directas sin pagar comisiones extras.',
    dolor:
      'Los huéspedes que disfrutaron su estadía siguen su viaje sin dejar una opinión escrita. En cambio, quien tuvo una queja corre a publicar su molestia, dejando un promedio de comentarios distorsionado.',
    momento:
      'Al hacer el check-out en el mostrador principal, o dejando el dispositivo en la habitación junto a la tarjeta de bienvenida.',
    momentoDetalle: {
      titulo: 'Secuencia de Captación en Hoteles y Hospedajes de Panamá',
      subtitulo: 'Aprovecha el check-out antes de que el huésped suba al taxi o regrese al aeropuerto:',
      pasos: [
        {
          paso: '1',
          titulo: 'Pregunta de Despedida en Recepción',
          descripcion: 'Al recibir la llave o tarjeta de habitación, recepción consulta: "¿Cómo estuvo su estadía en Ciudad de Panamá / Boquete / Bocas?".'
        },
        {
          paso: '2',
          titulo: 'Stand NFC Visible en el Front Desk',
          descripcion: 'Con el celular ya en mano para pedir Uber o revisar el vuelo, el huésped solo acerca el teléfono al Stand NFC sobre el mostrador.'
        },
        {
          paso: '3',
          titulo: 'Idioma Automático para Turistas',
          descripcion: 'Google Maps abre el formulario en inglés, español, francés o portugués según el idioma del celular del viajero, eliminando barreras.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Protege tu Calificación Hotelera en Temporada Alta',
      subtitulo: 'Un promedio sobre 4.6 en Google Maps reduce tu dependencia de comisiones de OTAs:',
      reglas: [
        {
          alerta: 'Detecta fallos en el primer día de estadía',
          explicacion: 'Un mensaje corto de bienvenida por WhatsApp al primer día permite corregir aire acondicionado, Wi-Fi o limpieza antes del check-out.'
        },
        {
          alerta: 'Evita usar Wi-Fi del hotel para reseñas masivas simultáneas',
          explicacion: 'Cada huésped escanea desde su propio celular y su cuenta de Google personal, garantizando reseñas orgánicas verificadas.'
        },
        {
          alerta: 'Responde en el idioma del viajero',
          explicacion: 'Contestar reseñas en inglés o español dentro de 48 horas transmite hospitalidad profesional a futuros huéspedes.'
        }
      ],
      protocolo: 'Para grupos corporativos o estadías largas, invita al coordinador del grupo a dejar su opinión al entregar el cierre de factura en recepción.'
    },
    ubicacionVisual: {
      titulo: 'Puntos Clave para Colocar Stands NFC en tu Hospedaje',
      subtitulo: 'Instalación limpia sin cables ni baterías, ideal para hoteles boutique, hostales y cabañas:',
      puntos: [
        {
          lugar: 'Recepción / Front Desk',
          dispositivo: 'Stand NFC Autoportante',
          razon: 'Ubicación principal para el momento exacto del check-out de todos los huéspedes.'
        },
        {
          lugar: 'Área de Desayuno o Lobby',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'Captura opiniones relajadas mientras el huésped toma café antes de salir.'
        },
        {
          lugar: 'Mesa de Noche en Habitaciones o Cabañas',
          dispositivo: 'Stand NFC por Habitación',
          razon: 'Permite medir qué habitaciones o cabañas generan más escaneos desde el panel starTAP.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Ver Stand NFC de Recepción para Hoteles ($30)',
      urlCatalogo: '/catalogo/stand-nfc-mesa',
      textoWhatsapp: 'Cotizar Stands NFC para Hotel o Hostal por WhatsApp',
      mensajeWhatsapp: 'Hola starTAP, administro un hotel/hospedaje en Panamá y quiero cotizar stands NFC para reseñas de Google.'
    },
    beneficios: [
      'Subes en el mapa de hoteles de Google y en las búsquedas turísticas de tu zona en Panamá',
      'Compensas quejas aisladas con el volumen real de comentarios de huéspedes satisfechos',
      'Funciona para hoteles de ciudad, hostales, cabañas de playa, resorts y alquileres vacacionales',
      'Permite colocar un dispositivo por habitación o piso, monitoreando escaneos individuales',
    ],
    producto: 'stand-nfc',
    productoRazon:
      'El stand de mostrador funciona en recepción y también en la mesa de noche de la habitación, sin necesidad de instalación.',
    imagen: '/images/resenas-google/resenas-google-hoteles-hospedajes-panama-startap.webp',
    imagenAlt: 'Stand NFC starTAP en recepción de hotel para conseguir reseñas y comentarios de Google en Panamá',
    keywords: [
      'google comentarios hoteles',
      'comentarios de Google para hospedajes y hostales',
      'opiniones de Google hoteles Panamá',
      'reseñas de Google para alquileres y cabañas Panamá',
      'opiniones de hostales en Panamá',
      'stand NFC para hoteles Panamá',
    ],
    faqs: [
      {
        q: '¿Los comentarios de Google ayudan a recibir más reservas directas?',
        a: 'Totalmente. Los viajeros comparan las opiniones recientes en Google Maps antes de reservar en plataformas intermediarias. Un hotel con comentarios positivos constantes genera confianza inmediata para reservas por teléfono o web.',
      },
      {
        q: '¿Sirve también para TripAdvisor o Airbnb?',
        a: 'Sí. El dispositivo abre el enlace que tú configures, así que puede apuntar a Google, TripAdvisor, tu perfil de Airbnb o donde quieras.',
      },
      {
        q: '¿Puedo poner uno en cada habitación?',
        a: 'Sí. Cada dispositivo se identifica por separado y puedes ver desde cuál habitación llegan más escaneos.',
      },
      {
        q: '¿Funciona con turistas extranjeros?',
        a: 'Sí. El NFC es un estándar mundial y la página de reseñas se abre en el idioma del teléfono del huésped.',
      },
    ],
  },
  {
    slug: 'tiendas-y-comercios',
    nombre: 'tiendas y comercios',
    nombreSingular: 'tienda',
    h1: 'Más reseñas y comentarios de Google para tiendas y comercios en Panamá',
    title: 'Reseñas Google para Tiendas y Comercios Panamá',
    description:
      'Más comentarios y reseñas en Google para tu tienda, minisúper o comercio en Panamá. Dispositivo NFC en la caja: opiniones al instante.',
    intro:
      'El comercio local en Panamá depende de clientes que buscan tiendas "cerca de mí" en Google Maps. Los negocios con mayor volumen de comentarios recientes y buenas opiniones aparecen en los primeros lugares de búsqueda.',
    dolor:
      'Atiendes a decenas de personas al día en tu mostrador, pero tu ficha de Google Maps se queda sin opiniones nuevas. Para Google, la falta de comentarios recientes hace que tu comercio pierda posiciones locales.',
    momento:
      'En la caja de cobro, mientras el cliente recibe su comprobante o empaca su compra. Son los diez segundos ideales para capturar su opinión.',
    momentoDetalle: {
      titulo: 'Cómo Capturar Reseñas en Caja sin Frenar la Fila',
      subtitulo: 'En retail, boutiques, ferreterías y tiendas de tecnología, la velocidad en caja define la conversión:',
      pasos: [
        {
          paso: '1',
          titulo: 'Momento del Pago con Yappy o Tarjeta',
          descripcion: 'El cliente ya tiene el celular desbloqueado en la mano para pagar por Yappy o revisar su comprobante digital.'
        },
        {
          paso: '2',
          titulo: 'Toque al Stand Junto al Punto de Venta',
          descripcion: 'Mientras el cajero empaca el producto, invita brevemente: "Si encontró todo lo que buscaba, con acercar su celular aquí nos apoya en Google".'
        },
        {
          paso: '3',
          titulo: 'Reseña en 5 Segundos Antes de Salir',
          descripcion: 'La ventana de 5 estrellas abre directo en su pantalla sin buscar el nombre del comercio ni escribir direcciones web.'
        }
      ]
    },
    manejoPreventivo: {
      titulo: 'Buenas Prácticas para Comercios y Retail en Panamá',
      subtitulo: 'Mantén un flujo constante y seguro de opiniones que te mantenga en el Local 3-Pack:',
      reglas: [
        {
          alerta: 'Constancia semanal en lugar de picos artificiales',
          explicacion: 'Recibir 5 a 10 opiniones reales cada semana posiciona mejor tu tienda que conseguir 50 en un solo día y pasar meses sin actividad.'
        },
        {
          alerta: 'Combina reseñas en caja y en entregas a domicilio',
          explicacion: 'Si vendes por Instagram o WhatsApp con delivery en Ciudad de Panamá, tu repartidor puede llevar una Tarjeta NFC de Bolsillo.'
        },
        {
          alerta: 'Nunca ofrezcas rifas ni descuentos por reseñas',
          explicacion: 'Google elimina reseñas incentivadas. Un trato amable y un mostrador con NFC visible bastan para duplicar tus opiniones cada mes.'
        }
      ],
      protocolo: 'Configura tu ficha con horarios actualizados (incluyendo feriados panameños) y responde las reseñas mencionando tu ubicación y productos principales.'
    },
    ubicacionVisual: {
      titulo: 'Distribución Recomendada en Tiendas y Locales Comerciales',
      subtitulo: 'Aprovecha cada punto donde el cliente interactúa con tu equipo:',
      puntos: [
        {
          lugar: 'Junto a la Caja Registradora / POS',
          dispositivo: 'Stand NFC Autoportante',
          razon: 'Máxima visibilidad al momento de cobrar; no requiere pegarse ni perforar el mostrador.'
        },
        {
          lugar: 'Vitrina o Mostrador de Asesoría',
          dispositivo: 'Placa Acrílica Adhesiva 3mm',
          razon: 'Fija con adhesivo 3M para locales con alto tráfico diario en centros comerciales.'
        },
        {
          lugar: 'Entregas a Domicilio / Ferias',
          dispositivo: 'Tarjeta NFC de Bolsillo PVC',
          razon: 'Ideal para vendedores de piso o mensajeros que entregan pedidos fuera del local.'
        }
      ]
    },
    ctaDescriptivo: {
      textoCatalogo: 'Comprar Stand NFC para Caja Registradora ($30)',
      urlCatalogo: '/catalogo/stand-nfc-mesa',
      textoWhatsapp: 'Cotizar Pack para Tienda y Entregas por WhatsApp',
      mensajeWhatsapp: 'Hola starTAP, tengo una tienda/comercio en Panamá y quiero dispositivos NFC para conseguir más reseñas en Google.'
    },
    beneficios: [
      'Apareces en las búsquedas "cerca de mí" de tu corregimiento, centro comercial o avenida',
      'Comentarios y opiniones continuas le confirman a Google que tu comercio está activo y es popular',
      'Sirve para minisúper, boutiques, ferreterías, farmacias, tiendas de tecnología y retail',
      'Un solo pago de por vida, sin mensualidades ni comisiones por escaneo',
    ],
    producto: 'stand-nfc',
    productoRazon:
      'El stand de mostrador se pone junto a la caja registradora, donde todo cliente pasa antes de salir.',
    imagen: '/images/resenas-google/resenas-google-tiendas-comercios-panama-startap.webp',
    imagenAlt: 'Dispositivo NFC starTAP junto a la caja registradora para reseñas y comentarios de tiendas en Panamá',
    keywords: [
      'google comentarios tiendas',
      'comentarios de Google para comercios locales',
      'opiniones de Google tiendas Panamá',
      'reseñas de Google para minisúper y retail Panamá',
      'opiniones de ferreterías y boutiques Panamá',
      'dispositivo NFC para caja de cobro',
    ],
    faqs: [
      {
        q: '¿Por qué son importantes los comentarios recientes en el comercio local?',
        a: 'Google Maps evalúa la frescura de las opiniones. Un comercio con opiniones dejadas esta misma semana supera a negocios con más reseñas acumuladas pero inactivas hace meses.',
      },
      {
        q: '¿Cuántas opiniones puedo esperar al mes en mi tienda?',
        a: 'Depende del flujo diario en caja. Un comercio que atiende 40 clientes al día e invita a acercar el teléfono suele sumar entre 30 y 60 opiniones mensuales con facilidad.',
      },
      {
        q: '¿Puedo regalarle algo al cliente por dejar la reseña?',
        a: 'No. Google prohíbe incentivar reseñas con descuentos o regalos y puede eliminar las opiniones. Ofrécelo como un apoyo al comercio local.',
      },
      {
        q: '¿Cuánto tarda en llegar el dispositivo a mi comercio?',
        a: 'Enviamos a todo Panamá en 24 a 48 horas en la capital y Panamá Oeste, y de 2 a 4 días al interior del país.',
      },
    ],
  },
];

export function getIndustria(slug: string): Industria | undefined {
  return INDUSTRIAS.find((i) => i.slug === slug);
}
