export interface IData {
  id: number;
  category: string;
  name: string;
  description: string;
  common_locations?: string[];
  image: string;
  dlc: boolean;
  drops?: string[];
  hearts_recovered?: number;
  cooking_effect?: string;
  edible?: boolean;
  properties?: Record<string, string | number | boolean | null>;
}

export interface IDataEntryResponse {
  data: IData;
  message?: string;
  status?: string;
}

export interface IDataListResponse {
  data: IData[];
  message?: string;
  status?: string;
}
