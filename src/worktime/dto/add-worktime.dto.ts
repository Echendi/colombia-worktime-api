import { Transform } from 'class-transformer';
import { IsInt, IsISO8601, IsOptional, Matches, Min } from 'class-validator';

export class AddWorktimeDto {
    @IsOptional()
    @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
    @IsInt({ message: 'days debe ser un número entero' })
    @Min(0, { message: 'days no puede ser negativo' })
    days?: number = 0;

    @IsOptional()
    @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
    @IsInt({ message: 'hours debe ser un número entero' })
    @Min(0, { message: 'hours no puede ser negativo' })
    hours?: number = 0;

    @IsOptional()
    @IsISO8601({}, { message: 'date debe ser una fecha ISO 8601 con sufijo Z (UTC)' })
    @Matches(/Z$/, { message: 'date debe estar en formato UTC con sufijo Z' })
    date?: string;
}
