import {
  Body,
  Controller,
  Get,
  Ip,
  Post,
  Request,
  ValidationPipe,
} from '@nestjs/common';
import { Role } from 'src/roles/rol.enum';
import { Roles } from 'src/roles/roles.decorador';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Public } from './public.decorator';
import { conLimiteDeIntentos } from './limite-login';

const validar = new ValidationPipe({ transform: true });

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Solo el superadmin crea usuarios
  @Roles(Role.SuperAdmin)
  @Post('register')
  register(@Body(validar) registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  login(@Body(validar) loginDto: LoginDto, @Ip() ip: string) {
    return conLimiteDeIntentos(loginDto.name, ip, () =>
      this.authService.login(loginDto),
    );
  }

  // Todos los roles pueden cambiar su propia contraseña
  @Roles(...Object.values(Role))
  @Post('change-password')
  changePassword(@Request() req, @Body(validar) dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.sub, dto);
  }

  @Get('user')
  async getUser(@Request() req) {
    return { user: await this.authService.findPublicUser(req.user.sub) };
  }
}
