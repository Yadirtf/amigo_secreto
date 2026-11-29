/**
 * Child safety (CSAE) standards served at /seguridad-infantil: Play requires a
 * public URL for apps in the Social category.
 * CHILD_SAFETY_MARKDOWN must match docs/tienda/estandares-seguridad-infantil.md (a test checks it).
 * "[tu correo]" is replaced by CONTACT_EMAIL when configured.
 */
import { htmlPage } from './privacy.js';

export const CHILD_SAFETY_MARKDOWN =
  '# Estándares de seguridad infantil — Entre Nos\n\n_Última actualización: 29 de noviembre de 2026_\n\nEntre Nos ("la app") sirve para organizar el amigo secreto entre familiares, amigos y compañeros. Tenemos **tolerancia cero** con la explotación y el abuso sexual infantil (CSAE) y con el material de abuso sexual infantil (CSAM). Este documento explica qué prohibimos, cómo se previene en la app y cómo actuamos.\n\n## Qué está prohibido\n- Publicar, pedir, compartir o promover material de abuso sexual infantil, en cualquier forma.\n- Contactar a menores con fines sexuales (grooming), sextorsión o cualquier forma de explotación.\n- Usar la app para captar, acosar o poner en riesgo a niñas, niños o adolescentes.\n\n## Cómo se previene en la app\n- **Edad mínima:** la app es para personas de 13 años o más.\n- **Grupos privados:** solo se entra a un grupo con un enlace o código de invitación que comparte quien lo organiza. No hay perfiles públicos, búsqueda de personas ni mensajes con desconocidos.\n- **Chat limitado:** el chat solo conecta a cada persona con quien le regala o a quien le regala dentro de su grupo, es solo de texto (no permite enviar fotos, videos ni archivos) y cada mensaje tiene un máximo de 500 caracteres.\n- **Reportar y bloquear:** en el chat cualquier persona puede **reportar** una conversación o un mensaje y **bloquear** a quien le escribe.\n- **Borrado automático:** los grupos, mensajes y listas de deseos se borran 60 días después de la fecha de entrega.\n\n## Cómo actuamos ante un reporte\n- Revisamos los reportes que llegan desde la app y por correo.\n- Si hay indicios de CSAE o CSAM, **eliminamos el contenido y la cuenta** responsable y conservamos solo lo necesario para las autoridades.\n- **Reportamos a las autoridades competentes**: en Colombia, a la línea **Te Protejo** (teprotejo.org) y a la **Policía Nacional** (CAI Virtual), y al **NCMEC** cuando corresponda. Colaboramos con las autoridades en lo que soliciten conforme a la ley.\n\n## Cómo reportar\n- **Desde la app:** en el chat, toca el menú de la conversación y elige *Reportar*.\n- **Por correo:** escríbenos a **[tu correo]**. Esta dirección es el punto de contacto para temas de seguridad infantil.\n- Si un niño, niña o adolescente está en peligro inmediato, llama a la **Línea 123** (Policía) o a la **Línea 141 del ICBF** en Colombia, o al número de emergencias de tu país.\n';

export function childSafetyPage(contactEmail: string | null): string {
  return htmlPage(
    'Estándares de seguridad infantil · Entre Nos',
    CHILD_SAFETY_MARKDOWN,
    contactEmail,
  );
}
