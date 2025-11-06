// VfL.ID API Integration Helper
// Basierend auf: https://vfl1848.unidy.de/api-docs/v1/swagger.json

const API_BASE_URL = process.env.VFL_ISSUER || "https://vfl1848.unidy.de";

/**
 * API Helper für VfL.ID Integration
 */
export class VflAPI {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  /**
   * GET /api/v1/users/{id} - Holt Benutzerdaten
   */
  async getUser(userId: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching user:", error);
      throw error;
    }
  }

  /**
   * PUT /api/v1/users/{id} - Aktualisiert Benutzerprofil
   */
  async updateUser(userId: string, data: any) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/users/${userId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating user:", error);
      throw error;
    }
  }

  /**
   * GET /api/v1/users/by_email - Sucht Nutzer via E-Mail
   */
  async getUserByEmail(email: string) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/users/by_email?email=${encodeURIComponent(email)}`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching user by email:", error);
      throw error;
    }
  }

  /**
   * GET /oauth/userinfo - Holt authentifizierte Nutzerdaten
   */
  async getUserInfo() {
    try {
      const response = await fetch(`${API_BASE_URL}/oauth/userinfo`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching userinfo:", error);
      throw error;
    }
  }

  /**
   * GET /api/v1/users/{user_id}/custom_attributes - Holt Custom Attributes eines Users
   */
  async getCustomAttributes(userId: string): Promise<Array<{ name: string; value: string }>> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/custom_attributes`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching custom attributes:", error);
      throw error;
    }
  }

  /**
   * PATCH /api/v1/users/{user_id}/custom_attributes - Aktualisiert Custom Attributes
   */
  async updateCustomAttributes(userId: string, attributes: Record<string, string>) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/custom_attributes`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(attributes),
        }
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating custom attributes:", error);
      throw error;
    }
  }
}

/**
 * Typdefinitionen für die API
 */
export interface VflUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  gender?: string;
  phone_number?: string;
  date_of_birth?: string;
  company_name?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  postal_code?: string;
  country_code?: string;
}

export interface UserInfoResponse {
  sub: string;
  email: string;
  given_name?: string;
  family_name?: string;
  email_verified?: boolean;
}

/**
 * Hook für API-Zugriff in React Components
 */
export function useVflAPI(accessToken?: string) {
  if (!accessToken) {
    return null;
  }
  return new VflAPI(accessToken);
}
