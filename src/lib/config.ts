// This file contains configuration values for the application.
// You can change the secret admin code here.

import type { AppConfig } from "./types";

export const ADMIN_SECRET_CODE = 'RAJEEV@GROCERY#2025';

export const DEFAULT_CONFIG: AppConfig = {
    deliveryCharge: 40.00,
    adminPhoneNumber: "8090315246",
    adminSecretCode: ADMIN_SECRET_CODE,
}
