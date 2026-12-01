import { Test, TestingModule } from '@nestjs/testing';
import { EvolucionController } from './evolucion.controller';
import { ObtenerEvolucionDePesoUseCase } from '../../application/use-cases/obtener-evolucion-de-peso.use-case';
import { JwtAuthGuard, RolesGuard } from '../../../../shared/infrastructure/security/guards';

describe('EvolucionController', () => {
  let controller: EvolucionController;

  beforeEach(async () => {
   const module = await Test.createTestingModule({
    controllers: [EvolucionController],
    providers: [
      {
        provide: ObtenerEvolucionDePesoUseCase,
        useValue: { execute: jest.fn() },
      },
    ],
  })
  .overrideGuard(JwtAuthGuard)
  .useValue({ canActivate: () => true })
  .overrideGuard(RolesGuard)
  .useValue({ canActivate: () => true })
  .compile();

    controller = module.get<EvolucionController>(EvolucionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
