import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { fileMimetypeFilter } from '../filters';

function buildFileDecorator(
  fieldName: string,
  isMultiple: boolean,
  options: MulterOptions,
  maxCount?: number
) {
  const interceptor = isMultiple
    ? FilesInterceptor(fieldName, maxCount, options)
    : FileInterceptor(fieldName, options);

  return applyDecorators(UseInterceptors(interceptor));
}

export function ApiFile(
  fieldName = 'file',
  config: { localOptions?: number | MulterOptions; isMultiple?: boolean } = {
    localOptions: {},
    isMultiple: false,
  }
) {
  const { localOptions, isMultiple } = config;
  if (isMultiple) {
    return buildFileDecorator(fieldName, true, {}, localOptions as number);
  }
  return buildFileDecorator(fieldName, false, (localOptions as MulterOptions) || {});
}

export function ApiImageFile(
  fieldName = 'image',
  config: { localOptions?: MulterOptions; isMultiple?: boolean } = {
    localOptions: {},
    isMultiple: true,
  }
) {
  const { localOptions, isMultiple = true } = config;
  return buildFileDecorator(fieldName, isMultiple, {
    ...localOptions,
    fileFilter: fileMimetypeFilter('image/jpeg', 'image/png', 'image/jpg', 'image/gif'),
    limits: { fileSize: 5 * 1024 * 1024 },
  });
}

export function ApiPdfFile(fileName = 'document') {
  return ApiFile(fileName, {
    localOptions: { fileFilter: fileMimetypeFilter('pdf') },
    isMultiple: true,
  });
}

export function ApiImageAndPdfFile(
  fieldName = 'files',
  config: { localOptions?: MulterOptions; isMultiple?: boolean } = {
    localOptions: {},
    isMultiple: true,
  }
) {
  const { localOptions, isMultiple = true } = config;
  return buildFileDecorator(fieldName, isMultiple, {
    ...localOptions,
    fileFilter: fileMimetypeFilter(
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/gif',
      'application/pdf'
    ),
    limits: { fileSize: 10 * 1024 * 1024 },
  });
}
