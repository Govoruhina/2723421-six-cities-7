export type AppConfig = {
  port: number;
  dbHost: string;
  dbPort: number;
  dbName: string;
  salt: string;
};

export interface Config {
  getPort(): number;
  getDbHost(): string;
  getDbPort(): number;
  getDbName(): string;
  getSalt(): string;
  getUploadDirectory(): string;
}
