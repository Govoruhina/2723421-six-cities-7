import dotenv from 'dotenv';
import { injectable } from 'inversify';
import convict from 'convict';
import validator from 'convict-format-with-validator';

import type { Config } from './config.interface.js';

const REQUIRED_VARIABLES = [
  'PORT',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'SALT',
  'JWT_SECRET',
  'UPLOAD_DIRECTORY'
];

dotenv.config({ quiet: true });
convict.addFormats(validator);

const configSchema = convict({
  port: {
    doc: 'Порт приложения',
    format: 'port',
    env: 'PORT',
    default: 4000
  },

  dbHost: {
    doc: 'IP-адрес сервера базы данных',
    format: 'ipaddress',
    env: 'DB_HOST',
    default: '127.0.0.1'
  },

  dbPort: {
    doc: 'Порт MongoDB',
    format: 'port',
    env: 'DB_PORT',
    default: 27017
  },

  dbName: {
    doc: 'Название базы данных',
    format: String,
    env: 'DB_NAME',
    default: 'six-cities'
  },

  salt: {
    doc: 'Соль для хеширования паролей',
    format: String,
    env: 'SALT',
    default: ''
  },

  uploadDirectory: {
    doc: 'Директория для хранения загруженных файлов',
    format: String,
    env: 'UPLOAD_DIRECTORY',
    default: './upload'
  }
});

@injectable()
export class ConfigService implements Config {
  constructor() {
    for (const variable of REQUIRED_VARIABLES) {
      if (!process.env[variable]?.trim()) {
        throw new Error(
          `Переменная окружения ${variable} не задана`
        );
      }
    }

    configSchema.validate({ allowed: 'strict' });
  }

  public getPort(): number {
    return configSchema.get('port');
  }

  public getDbHost(): string {
    return configSchema.get('dbHost');
  }

  public getDbPort(): number {
    return configSchema.get('dbPort');
  }

  public getDbName(): string {
    return configSchema.get('dbName');
  }

  public getSalt(): string {
    return configSchema.get('salt');
  }

  public getUploadDirectory(): string {
    return configSchema.get('uploadDirectory');
  }
}
