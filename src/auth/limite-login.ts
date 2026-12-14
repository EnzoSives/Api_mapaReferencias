import { HttpException, HttpStatus } from '@nestjs/common';

const VENTANA_MS = 15 * 60 * 1000;
const MAXIMO_POR_USUARIO = 5;
const MAXIMO_POR_IP = 30;

/**
 * Frena la prueba de contraseñas: cuenta los intentos fallidos en memoria.
 * Se reinicia junto con la API.
 */
const fallos = new Map<string, { cantidad: number; vence: number }>();

function claves(usuario: string, ip: string) {
  return [
    { clave: `u:${ip}:${String(usuario).toLowerCase()}`, maximo: MAXIMO_POR_USUARIO },
    { clave: `ip:${ip}`, maximo: MAXIMO_POR_IP },
  ];
}

export async function conLimiteDeIntentos<T>(
  usuario: string,
  ip: string,
  ingresar: () => Promise<T>,
): Promise<T> {
  const ahora = Date.now();
  for (const [clave, registro] of fallos) {
    if (registro.vence <= ahora) fallos.delete(clave);
  }

  const lista = claves(usuario, ip);
  if (lista.some(({ clave, maximo }) => (fallos.get(clave)?.cantidad ?? 0) >= maximo)) {
    throw new HttpException(
      'Demasiados intentos fallidos. Esperá 15 minutos y volvé a probar.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  // Se cuenta antes de verificar para que los pedidos simultáneos no lo esquiven
  for (const { clave } of lista) {
    const registro = fallos.get(clave) ?? { cantidad: 0, vence: ahora + VENTANA_MS };
    registro.cantidad++;
    fallos.set(clave, registro);
  }

  const resultado = await ingresar();

  fallos.delete(lista[0].clave);
  const porIp = fallos.get(lista[1].clave);
  if (porIp) porIp.cantidad--;
  return resultado;
}
