import { logger } from "../utils/logger.js";

export interface DomainAvailability {
  available: boolean;
  price?: string;
  currency?: string;
}

export interface DomainPurchaseResult {
  success: boolean;
  orderId?: string;
  message?: string;
}

export interface PorkbunDNSRecord {
  id: string;
  name: string;
  type: string;
  content: string;
  ttl: string;
  prio: string;
}

interface PorkbunResponse {
  status: string;
  message?: string;
}

interface PorkbunAvailabilityResponse extends PorkbunResponse {
  avail: string;
  price?: string;
  currency?: string;
}

interface PorkbunRegisterResponse extends PorkbunResponse {
  order_id?: string;
}

interface PorkbunDNSCreateResponse extends PorkbunResponse {
  id?: string;
}

interface PorkbunDNSListResponse extends PorkbunResponse {
  records?: PorkbunDNSRecord[];
}

export class PorkbunClient {
  private baseUrl = "https://porkbun.com/api/json/v3";

  constructor(
    private apiKey: string,
    private secretKey: string
  ) {}

  private auth(): { apikey: string; secretapikey: string } {
    return {
      apikey: this.apiKey,
      secretapikey: this.secretKey,
    };
  }

  async searchDomain(domain: string): Promise<DomainAvailability> {
    try {
      const res = await fetch(
        `${this.baseUrl}/domain/checkAvailability`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...this.auth(), domain }),
        }
      );

      if (!res.ok) {
        const body = await res.text();
        logger.error(
          { status: res.status, body, domain },
          "Porkbun domain availability check failed"
        );
        throw new Error(
          `Porkbun availability check failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunAvailabilityResponse;

      const available = data.status === "SUCCESS" && data.avail === "yes";

      logger.info(
        { domain, available, price: data.price },
        "Domain availability checked"
      );

      return {
        available,
        price: data.price,
        currency: data.currency,
      };
    } catch (error) {
      logger.error(
        { domain, err: error },
        "Failed to check domain availability"
      );
      throw error;
    }
  }

  async purchaseDomain(domain: string): Promise<DomainPurchaseResult> {
    try {
      const res = await fetch(`${this.baseUrl}/domain/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...this.auth(),
          domain,
          years: 1,
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        logger.error(
          { status: res.status, body, domain },
          "Porkbun domain purchase failed"
        );
        throw new Error(
          `Porkbun domain purchase failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunRegisterResponse;

      const success = data.status === "SUCCESS";

      logger.info(
        { domain, success, orderId: data.order_id },
        "Domain purchase attempted"
      );

      return {
        success,
        orderId: data.order_id,
        message: data.message,
      };
    } catch (error) {
      logger.error({ domain, err: error }, "Failed to purchase domain");
      throw error;
    }
  }

  async createDNSRecord(
    domain: string,
    type: string,
    content: string,
    name?: string,
    ttl = 600
  ): Promise<string> {
    try {
      const res = await fetch(`${this.baseUrl}/dns/create/${domain}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...this.auth(),
          type,
          content,
          name: name ?? "",
          ttl: String(ttl),
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        logger.error(
          { status: res.status, body, domain, type, name },
          "Porkbun DNS record creation failed"
        );
        throw new Error(
          `Porkbun DNS create failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunDNSCreateResponse;

      if (data.status !== "SUCCESS") {
        throw new Error(
          `Porkbun DNS create failed: ${data.message ?? "Unknown error"}`
        );
      }

      const recordId = data.id ?? "";

      logger.info(
        { domain, type, name, content, recordId },
        "Porkbun DNS record created"
      );

      return recordId;
    } catch (error) {
      logger.error(
        { domain, type, name, err: error },
        "Failed to create Porkbun DNS record"
      );
      throw error;
    }
  }

  async deleteDNSRecord(
    domain: string,
    recordId: string
  ): Promise<void> {
    try {
      const res = await fetch(
        `${this.baseUrl}/dns/delete/${domain}/${recordId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this.auth()),
        }
      );

      if (!res.ok) {
        const body = await res.text();
        logger.error(
          { status: res.status, body, domain, recordId },
          "Porkbun DNS record deletion failed"
        );
        throw new Error(
          `Porkbun DNS delete failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunResponse;

      if (data.status !== "SUCCESS") {
        throw new Error(
          `Porkbun DNS delete failed: ${data.message ?? "Unknown error"}`
        );
      }

      logger.info(
        { domain, recordId },
        "Porkbun DNS record deleted"
      );
    } catch (error) {
      logger.error(
        { domain, recordId, err: error },
        "Failed to delete Porkbun DNS record"
      );
      throw error;
    }
  }

  async getDNSRecords(domain: string): Promise<PorkbunDNSRecord[]> {
    try {
      const res = await fetch(
        `${this.baseUrl}/dns/retrieve/${domain}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this.auth()),
        }
      );

      if (!res.ok) {
        const body = await res.text();
        logger.error(
          { status: res.status, body, domain },
          "Porkbun DNS record retrieval failed"
        );
        throw new Error(
          `Porkbun DNS retrieve failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunDNSListResponse;

      if (data.status !== "SUCCESS") {
        throw new Error(
          `Porkbun DNS retrieve failed: ${data.message ?? "Unknown error"}`
        );
      }

      return data.records ?? [];
    } catch (error) {
      logger.error(
        { domain, err: error },
        "Failed to retrieve Porkbun DNS records"
      );
      throw error;
    }
  }

  async updateNameservers(
    domain: string,
    nameservers: string[]
  ): Promise<void> {
    try {
      const res = await fetch(
        `${this.baseUrl}/domain/updateNs/${domain}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...this.auth(),
            ns: nameservers,
          }),
        }
      );

      if (!res.ok) {
        const body = await res.text();
        throw new Error(
          `Porkbun update nameservers failed: ${res.status} ${body}`
        );
      }

      const data = (await res.json()) as PorkbunResponse;

      if (data.status !== "SUCCESS") {
        throw new Error(
          `Porkbun update nameservers failed: ${data.message ?? "Unknown error"}`
        );
      }

      logger.info(
        { domain, nameservers },
        "Porkbun nameservers updated"
      );
    } catch (error) {
      logger.error(
        { domain, nameservers, err: error },
        "Failed to update Porkbun nameservers"
      );
      throw error;
    }
  }

  async ping(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/ping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.auth()),
      });

      const data = (await res.json()) as PorkbunResponse;
      return data.status === "SUCCESS";
    } catch {
      return false;
    }
  }
}
