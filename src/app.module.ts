import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from './roles/roles.guard';
import { AuthGuard } from './auth/auth.guard';
import { MarcadorModule } from './marcador/marcador.module';
import { IntegranteFamiliarModule } from './integrante_familiar/integrante_familiar.module';
import { ProgramaModule } from './programa/programa.module';
import { EstudioModule } from './estudio/estudio.module';
import { OcupacionModule } from './ocupacion/ocupacion.module';
import { ViviendaModule } from './vivienda/vivienda.module';
import { ServicioModule } from './servicio/servicio.module';
import { SaludModule } from './salud/salud.module';
import { MarcadorSegModule } from './seguridad/marcador-seg/marcador-seg.module';


const faltantes = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'].filter(
  (clave) => !process.env[clave],
);
if (faltantes.length) {
  throw new Error(
    `Faltan variables de entorno: ${faltantes.join(', ')}. Copiá .env.example a .env y completalo.`,
  );
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 3306),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      // Se toman de cada forFeature(). Un glob con __dirname carga las clases
      // dos veces en Windows si la terminal arranca desde "c:\" en minúscula.
      autoLoadEntities: true,
      synchronize: false,
    }),
    AuthModule,
    UserModule,
    MarcadorModule,
    IntegranteFamiliarModule,
    ProgramaModule,
    EstudioModule,
    OcupacionModule,
    ViviendaModule,
    ServicioModule,
    SaludModule,
    MarcadorSegModule,
    
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // El orden importa: primero se identifica al usuario, después su rol
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
