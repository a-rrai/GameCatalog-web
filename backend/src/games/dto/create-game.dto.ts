import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateGameDto {
  @IsString()
  @IsNotEmpty({ message: 'Judul game wajib diisi' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Genre wajib diisi' })
  genre: string;

  @IsString()
  @IsNotEmpty({ message: 'Platform wajib diisi' })
  platform: string;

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