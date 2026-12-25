import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const toNumber = () => Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)));

export class PageQuery {
  @IsOptional() @toNumber() @IsInt() @Min(1) page = 1;
  @IsOptional() @toNumber() @IsInt() @Min(1) @Max(100) size = 12;
  @IsOptional() @IsString() @MaxLength(80) q?: string;
  @IsOptional() @IsString() @MaxLength(40) status?: string;
}

export const paged = <T>(items: T[], total: number, { page, size }: PageQuery) => ({ items, total, page, pages: Math.max(1, Math.ceil(total / size)) });
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
