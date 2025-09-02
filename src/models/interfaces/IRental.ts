export interface IAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface IRental {
  _id?: string;
  userId: string;
  isArchived: boolean;
  orderDate: Date;
  period: string;
  customerCompany: string;
  customerPIC: string;
  handoverPerson: string;
  contactPhone: string;
  rentalCategory: string;
  rentalItem: string;
  quantity: number;
  startDate: Date;
  endDate: Date;
  rentalPeriod: number;
  orderStatus: string;
  rentalStatus: string;
  position: number;
  attachments?: IAttachment[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IRentalItem {
  id: string;
  category: string;
  item: string;
  quantity: number;
}

export interface ICreateRentalRequest {
  customerCompany: string;
  customerPIC: string;
  handoverPerson: string;
  contactPhone: string;
  startDate: string;
  endDate: string;
  items: IRentalItem[];
  attachments?: IAttachment[];
}

export interface IUpdateRentalRequest {
  customerCompany?: string;
  customerPIC?: string;
  handoverPerson?: string;
  contactPhone?: string;
  rentalCategory?: string;
  rentalItem?: string;
  quantity?: number;
  startDate?: string;
  endDate?: string;
  orderStatus?: string;
  rentalStatus?: string;
  position?: number;
  attachments?: IAttachment[];
}
