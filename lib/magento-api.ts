// Magento / Adobe Commerce API Integration

const MAGENTO_API_URL = process.env.MAGENTO_API_URL || "https://vfl-shop.de";

export interface MagentoCustomer {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  created_at: string;
  updated_at: string;
  custom_attributes?: Array<{
    attribute_code: string;
    value: any;
  }>;
}

export interface MagentoOrder {
  entity_id: number;
  increment_id: string;
  created_at: string;
  updated_at: string;
  status: string;
  state: string;
  grand_total: number;
  subtotal: number;
  shipping_amount: number;
  tax_amount: number;
  discount_amount: number;
  base_currency_code: string;
  customer_id: number;
  customer_email: string;
  customer_firstname: string;
  customer_lastname: string;
  billing_address: MagentoAddress;
  items: MagentoOrderItem[];
  payment: {
    method: string;
    additional_information: any[];
  };
  shipping_description?: string;
  extension_attributes?: {
    shipping_assignments?: Array<{
      shipping: {
        address: MagentoAddress;
        method: string;
      };
    }>;
  };
}

export interface MagentoAddress {
  firstname: string;
  lastname: string;
  street: string[];
  city: string;
  postcode: string;
  country_id: string;
  telephone: string;
  company?: string;
}

export interface MagentoOrderItem {
  item_id: number;
  name: string;
  sku: string;
  qty_ordered: number;
  price: number;
  row_total: number;
  product_type: string;
}

export interface MagentoShipment {
  entity_id: number;
  order_id: number;
  created_at: string;
  tracks: Array<{
    track_number: string;
    carrier_code: string;
    title: string;
  }>;
}

export interface MagentoInvoice {
  entity_id: number;
  order_id: number;
  created_at: string;
  grand_total: number;
  state: number;
}

/**
 * Magento API Helper Class
 */
export class MagentoAPI {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || MAGENTO_API_URL;
  }

  /**
   * Authentifizierung mit Admin Token
   */
  async authenticate(username: string, password: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/rest/V1/integration/admin/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error(`Magento authentication failed: ${response.status}`);
    }

    const token = await response.json();
    this.token = token;
    return token;
  }

  /**
   * Integration Token setzen (empfohlen statt Username/Password)
   */
  setToken(token: string) {
    this.token = token;
  }

  /**
   * Kunde via E-Mail finden
   */
  async getCustomerByEmail(email: string): Promise<MagentoCustomer | null> {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [
          {
            filters: [
              {
                field: "email",
                value: email,
                condition_type: "eq",
              },
            ],
          },
        ],
      },
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(`${this.baseUrl}/rest/V1/customers/search?${params}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch customer: ${response.status}`);
    }

    const data = await response.json();
    return data.items[0] || null;
  }

  /**
   * Kunde via ID abrufen
   */
  async getCustomer(customerId: number): Promise<MagentoCustomer> {
    const response = await fetch(`${this.baseUrl}/rest/V1/customers/${customerId}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch customer: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Bestellungen eines Kunden abrufen
   */
  async getCustomerOrders(
    customerId: number,
    options: {
      pageSize?: number;
      currentPage?: number;
      sortField?: string;
      sortDirection?: "ASC" | "DESC";
    } = {}
  ): Promise<{ items: MagentoOrder[]; total_count: number }> {
    const searchCriteria: any = {
      searchCriteria: {
        filter_groups: [
          {
            filters: [
              {
                field: "customer_id",
                value: customerId.toString(),
                condition_type: "eq",
              },
            ],
          },
        ],
        sortOrders: [
          {
            field: options.sortField || "created_at",
            direction: options.sortDirection || "DESC",
          },
        ],
        pageSize: options.pageSize || 20,
        currentPage: options.currentPage || 1,
      },
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(`${this.baseUrl}/rest/V1/orders?${params}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch orders: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Einzelne Bestellung abrufen
   */
  async getOrder(orderId: number): Promise<MagentoOrder> {
    const response = await fetch(`${this.baseUrl}/rest/V1/orders/${orderId}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch order: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Rechnungen einer Bestellung abrufen
   */
  async getOrderInvoices(orderId: number): Promise<MagentoInvoice[]> {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [
          {
            filters: [
              {
                field: "order_id",
                value: orderId.toString(),
                condition_type: "eq",
              },
            ],
          },
        ],
      },
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(`${this.baseUrl}/rest/V1/invoices?${params}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch invoices: ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
  }

  /**
   * Lieferscheine einer Bestellung abrufen
   */
  async getOrderShipments(orderId: number): Promise<MagentoShipment[]> {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [
          {
            filters: [
              {
                field: "order_id",
                value: orderId.toString(),
                condition_type: "eq",
              },
            ],
          },
        ],
      },
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(`${this.baseUrl}/rest/V1/shipments?${params}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch shipments: ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
  }

  /**
   * Order-Status auf Deutsch übersetzen
   */
  static translateStatus(status: string): string {
    const translations: Record<string, string> = {
      pending: "Ausstehend",
      processing: "In Bearbeitung",
      complete: "Abgeschlossen",
      closed: "Geschlossen",
      canceled: "Storniert",
      holded: "Zurückgestellt",
      payment_review: "Zahlungsprüfung",
      pending_payment: "Zahlung ausstehend",
      fraud: "Betrugsverdacht",
    };

    return translations[status] || status;
  }

  /**
   * Status-Badge-Farben
   */
  static getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      complete: "bg-green-100 text-green-800",
      closed: "bg-gray-100 text-gray-800",
      canceled: "bg-red-100 text-red-800",
      holded: "bg-orange-100 text-orange-800",
      payment_review: "bg-purple-100 text-purple-800",
    };

    return colors[status] || "bg-gray-100 text-gray-800";
  }

  /**
   * Request-Headers generieren
   */
  private getHeaders(): HeadersInit {
    if (!this.token) {
      throw new Error("Not authenticated. Call authenticate() first or setToken().");
    }

    return {
      Authorization: `Bearer ${this.token}`,
      "Content-Type": "application/json",
    };
  }

  /**
   * SearchCriteria zu URL-Params konvertieren
   */
  private buildSearchParams(
    params: URLSearchParams,
    criteria: any,
    prefix = "searchCriteria"
  ): void {
    Object.entries(criteria).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (typeof item === "object" && item !== null) {
            this.buildSearchParams(params, item, `${prefix}[${key}][${index}]`);
          } else {
            params.append(`${prefix}[${key}][${index}]`, String(item));
          }
        });
      } else if (typeof value === "object" && value !== null) {
        this.buildSearchParams(params, value, `${prefix}[${key}]`);
      } else {
        params.append(`${prefix}[${key}]`, String(value));
      }
    });
  }
}

/**
 * Helper: Magento API Singleton (für Server-Side)
 */
let magentoInstance: MagentoAPI | null = null;

export async function getMagentoAPI(): Promise<MagentoAPI> {
  if (!magentoInstance) {
    magentoInstance = new MagentoAPI();

    // Prüfe ob Integration Token vorhanden
    if (process.env.MAGENTO_INTEGRATION_TOKEN) {
      magentoInstance.setToken(process.env.MAGENTO_INTEGRATION_TOKEN);
    } else {
      // Fallback: Username/Password
      await magentoInstance.authenticate(
        process.env.MAGENTO_ADMIN_USERNAME!,
        process.env.MAGENTO_ADMIN_PASSWORD!
      );
    }
  }

  return magentoInstance;
}
