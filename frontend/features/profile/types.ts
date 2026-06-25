export interface ProfileAttributes {
  phone?: string;
  shippingAddress?: string;
  ward?: string;
  district?: string;
  province?: string;
}

export interface Profile {
  id?: string;
  email: string;
  fullName: string;
  provider?: string;
  isActive?: boolean;
  attributes: ProfileAttributes;
}

export interface UpdateProfileInput {
  email?: string;
  fullName?: string;
  phone?: string;
  shippingAddress?: string;
  ward?: string;
  district?: string;
  province?: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
