import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppController } from './controller';
import { Database } from './database';
@Module({ controllers: [AppController], providers: [Database] })
class AppModule {}
async function main() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(4324, '127.0.0.1');
}
void main();
