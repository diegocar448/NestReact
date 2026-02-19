export interface Operation {
  id: string;
  name: string;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OperationFilter {
  name?: string;
  status?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
}

export interface CreateOperationRequest {
  name: string;
  status?: boolean;
}

export interface UpdateOperationRequest {
  name?: string;
  status?: boolean;
}
