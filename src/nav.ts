import { Route } from './types';

export interface PageProps {
  nav: (r: Route) => void;
  back: () => void;
  route: Route;
}