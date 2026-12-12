import nodemailer from 'nodemailer';
import env from '../config/env.js';
import { MENSAJES as M } from '../constants/mensajes.js';
import { VERIFICACION } from '../constants/catalogos.js';

let transporte = null;

function obtenerTransporte() {
  if (!transporte) {
    transporte = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  }
  return transporte;
}

function html(nombre, codigo, minutos) {
  return `
  <div style="font-family:Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
    <div style="background:#0b2a5b;color:#fff;padding:20px 24px;border-bottom:4px solid #c9a227">
      <h1 style="margin:0;font-size:22px">¿Dónde está?</h1>
    </div>
    <div style="padding:24px;color:#1f2937">
      <p>Hola, <strong>${nombre}</strong>.</p>
      <p>Tu código de verificación es:</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:700;color:#0b2a5b;text-align:center;margin:24px 0">${codigo}</p>
      <p style="color:#6b7280;font-size:14px">Vence en ${minutos} minutos. Si no creaste una cuenta, ignora este correo.</p>
    </div>
    <div style="background:#f8fafc;color:#6b7280;font-size:12px;padding:12px 24px">Proyecto escolar · no oficial del Tec Laguna</div>
  </div>`;
}

// Envía el código de verificación. En desarrollo, si no hay SMTP configurado,
// lo imprime en la consola. En producción sin SMTP lanza error.
export async function enviarCodigo({ para, nombre, codigo }) {
  const minutos = VERIFICACION.minutosVigencia;

  if (env.esTest) return; // en pruebas no se manda nada

  if (!env.smtpConfigurado) {
    if (env.esProduccion) {
      throw new Error('SMTP no configurado en producción (SMTP_USER / SMTP_PASS).');
    }
    console.log(`[correo:dev] Código para ${para} (${nombre}): ${codigo}`);
    return;
  }

  await obtenerTransporte().sendMail({
    from: env.mailFrom,
    to: para,
    subject: M.correo.asunto(codigo),
    text: M.correo.texto(nombre, codigo, minutos),
    html: html(nombre, codigo, minutos),
  });
}
