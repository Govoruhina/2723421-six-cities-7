import type { Router } from 'express';
import type { Route } from './route.interface.js';

export interface ControllerInterface {
  readonly router: Router;
  addRoute(route: Route): void;
}
