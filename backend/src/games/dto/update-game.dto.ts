import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateGameDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  genre?: string;

  @IsString()
  @IsOptional()
  platform?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  rating?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}