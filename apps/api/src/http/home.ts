/**
 * Public home page served at "/": Google's OAuth branding needs a homepage on
 * an authorized domain that describes the app and links its privacy policy.
 * Never queries the database.
 */

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string,
  );

export function homePage(playStoreUrl: string, contactEmail: string | null): string {
  const contact = contactEmail
    ? `<a href="mailto:${escape(contactEmail)}">${escape(contactEmail)}</a>`
    : 'la ficha de la app en Google Play';
  return `<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Entre Nos · amigo secreto</title>
<meta name="description" content="Entre Nos organiza el amigo secreto de tu familia, amigos o trabajo: grupo, sorteo justo y secreto, lista de deseos y chat anónimo.">
<style>
:root{--bg:#FFF8F3;--fg:#2B1E1A;--muted:#6B5A53;--primary:#C2453A;--card:#fff;--border:#E8D9D0}
@media (prefers-color-scheme:dark){:root{--bg:#1A1412;--fg:#F5ECE6;--muted:#C9B8AE;--primary:#FF8A7A;--card:#241C19;--border:#3A2E2A}}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--fg);line-height:1.6;padding:32px 16px}
main{max-width:680px;margin:0 auto}h1{font-size:2rem;margin:0 0 4px}h2{font-size:1.15rem;margin-top:1.8em;color:var(--primary)}
.lead{color:var(--muted);font-size:1.1rem;margin:0 0 24px}
a{color:var(--primary)}
a.btn{display:inline-block;background:var(--primary);color:#fff;text-decoration:none;font-weight:700;border-radius:14px;padding:14px 22px;margin:8px 0}
ul{padding-left:1.2em}footer{margin-top:40px;padding-top:16px;border-top:1px solid var(--border);color:var(--muted);font-size:.95rem}
</style>
</head>
<body>
<main>
<h1>Entre Nos</h1>
<p class="lead">El amigo secreto de tu familia, tus amigos o tu trabajo, sin papelitos ni enredos.</p>
<a class="btn" href="${escape(playStoreUrl)}">Descárgala en Google Play</a>
<h2>Qué puedes hacer</h2>
<ul>
<li>Crear un grupo con fecha de entrega y presupuesto, e invitar por WhatsApp con un enlace o un código.</li>
<li>Hacer un sorteo justo y secreto: ni quien organiza sabe a quién le tocó cada quien.</li>
<li>Armar tu lista de deseos para que te atinen con el regalo.</li>
<li>Preguntarle cosas a tu amigo secreto por un chat anónimo.</li>
</ul>
<h2>Inicio de sesión con Google</h2>
<p>Usamos tu cuenta de Google solo para identificarte: tomamos tu nombre, tu correo y tu foto de perfil para mostrarte en tus grupos. No accedemos a tus contactos, tu correo ni tus archivos de Google.</p>
<footer>
<p><a href="/privacidad">Política de privacidad</a> · <a href="/seguridad-infantil">Estándares de seguridad infantil</a></p>
<p>Desarrollada por Ing. Yadir, desarrollador independiente en Colombia. Contacto: ${contact}.</p>
</footer>
</main>
</body>
</html>`;
}
