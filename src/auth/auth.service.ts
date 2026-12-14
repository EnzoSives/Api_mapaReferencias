import { UserService } from 'src/user/user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register({ name, password, email, rol }: RegisterDto) {
    const user = await this.userService.findOneByEmail(email);
    if (user) {
      throw new BadRequestException('El usuario ya existe');
    }

    if (!password) {
      throw new BadRequestException('La contraseña es requerida');
    }

    const creado = await this.userService.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      rol,
    });
    const { password: _hash, ...publico } = creado;
    return publico;
  }

  /** Datos del usuario sin la contraseña */
  async findPublicUser(id: number | undefined) {
    const user = id ? await this.userService.findOneById(id) : null;
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    const { password: _hash, ...publico } = user;
    return publico;
  }
  async login({ name, password }: LoginDto) {
    // Busca al usuario por username en lugar de email
    const user = await this.userService.findByUsernameWithPassword(name);

    if (!user) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    console.log(user.rol); // Verifica que el rol esté correctamente asignado

    // Incluye el rol en el payload del JWT
    const payload = { sub: user.id, username: user.name, rol: user.rol };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token, // Token con el rol incluido
      username: user.name, // Nombre de usuario en lugar de email
      rol: user.rol, // Incluye explícitamente el rol en la respuesta
    };
  }

  async changePassword(
    userId: number | undefined,
    { currentPassword, newPassword }: ChangePasswordDto,
  ) {
    // Tokens emitidos antes de este cambio no traen "sub"
    if (!userId) {
      throw new UnauthorizedException(
        'Sesión desactualizada, volvé a iniciar sesión',
      );
    }

    const user = await this.userService.findByIdWithPassword(userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }

    if (await bcrypt.compare(newPassword, user.password)) {
      throw new BadRequestException(
        'La nueva contraseña debe ser distinta a la actual',
      );
    }

    await this.userService.updatePassword(
      userId,
      await bcrypt.hash(newPassword, 10),
    );
    return { message: 'Contraseña actualizada' };
  }

  async getUserByToken(token: string) {
    try {
      const decodedToken = this.jwtService.verify(token);
      const { email } = decodedToken;
      return this.findUserByEmail(email);
    } catch (error) {
      throw new UnauthorizedException('Token inválido');
    }
  }

  async findUserByEmail(email: string) {
    return this.userService.findOneByEmail(email);
  }
}
