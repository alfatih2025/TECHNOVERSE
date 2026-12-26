import type { CatalogComponent } from '../types';

export interface ComponentFilters {
  query: string;
  category: string;
  manufacturer: string;
  protocol: string;
  simulation: string;
  documentation: string;
}

export function filterComponents(items: CatalogComponent[], filters: ComponentFilters) {
  const query = filters.query.trim().toLowerCase();
  return items.filter(component => {
    const haystack = [
      component.name, component.model, component.variant, component.subcategory,
      component.category, component.manufacturer, component.description, component.tags.join(' '),
      component.communicationProtocols?.join(' '),
    ].filter(Boolean).join(' ').toLowerCase();
    return (!query || haystack.includes(query))
      && (filters.category === 'all' || component.category === filters.category)
      && (filters.manufacturer === 'all' || component.manufacturer === filters.manufacturer)
      && (filters.protocol === 'all' || component.communicationProtocols?.includes(filters.protocol))
      && (filters.simulation === 'all' || component.simulationStatus === filters.simulation)
      && (filters.documentation === 'all' || component.documentationStatus === filters.documentation);
  });
}
