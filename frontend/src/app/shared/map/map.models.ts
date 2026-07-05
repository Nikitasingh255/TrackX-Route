export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface VehicleMarker {
  id: string | number;
  latitude: number;
  longitude: number;
  label: string;
  driverName?: string;
  speed?: number;
  status?: string;
  iconColor?: string;
}

export type MapMode = 'view' | 'edit' | 'tracking';
