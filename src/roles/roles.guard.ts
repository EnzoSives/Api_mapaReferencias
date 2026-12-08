import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../auth/public.decorator';
import { ROLES_KEY } from './roles.decorador';
import { Role } from './rol.enum';

// Permisos por defecto según el tipo de operación (@Roles() los reemplaza)
const PUEDEN_ESCRIBIR = [Role.SuperAdmin, Role.Admin, Role.User];
const PUEDEN_BORRAR = [Role.SuperAdmin, Role.Admin];

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const destino = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, destino)) {
      return true;
    }

    const { user, method } = context.switchToHttp().getRequest();
    let permitidos = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, destino);

    if (!permitidos) {
      if (method === 'GET' || method === 'HEAD') return true; // cualquier usuario con sesión
      permitidos = method === 'DELETE' ? PUEDEN_BORRAR : PUEDEN_ESCRIBIR;
    }

    if (!permitidos.includes(user?.rol)) {
      throw new ForbiddenException('No tenés permiso para hacer esta acción');
    }
    return true;
  }
}
