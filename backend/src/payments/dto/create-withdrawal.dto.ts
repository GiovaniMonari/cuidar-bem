import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWithdrawalDto {
  @ApiProperty({ example: 150.5, minimum: 0.01, description: 'Valor do saque em reais' })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional({
    description:
      'Chave de idempotência para repetir a mesma solicitação sem duplicar o saque',
    example: '9f1c2b7a-4e2d-4f8a-9b1e-2c3d4e5f6a7b',
  })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
