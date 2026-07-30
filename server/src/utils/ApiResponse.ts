export class ApiResponse<T> {
  public success: boolean;
  public message: string;
  public data?: T;
  public meta?: any;

  constructor(success: boolean, message: string, data?: T, meta?: any) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.meta = meta;
  }

  static success<T>(data: T, message: string = 'Success', meta?: any) {
    return new ApiResponse(true, message, data, meta);
  }

  static created<T>(data: T, message: string = 'Created successfully') {
    return new ApiResponse(true, message, data);
  }

  static noContent(message: string = 'No content') {
    return new ApiResponse(true, message);
  }
}
