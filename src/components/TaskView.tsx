import type { ComponentProps } from 'react';
import { trapFor } from '../lib/report';
import { WidokZadania } from './WidokZadania';

export { FigureView, TableView } from './WidokZadania';

/** Zadanie w aplikacji, z opisami błędów z całego banku. */
export function TaskView(p: Omit<ComponentProps<typeof WidokZadania>, 'skadBlad'>) {
  return <WidokZadania {...p} skadBlad={trapFor} />;
}
