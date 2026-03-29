import { logger } from "../utils/logger.js";

export type DNSRecordType = "A" | "AAAA" | "CNAME" | "TXT" | "MX" | "NS";

export interface DNSRecord {
  id: string;
  type: string;
  name: string;
  content: string;
  proxied: boolean;
  ttl: number;
  createdOn: string;
  modifiedOn: string;
}

interface CloudflareResponse<T> {
  success: boolean;
  result: T;
  errors: Array<{ code: number; message: string }>;
  messages: Array<{ code: number; message: string }>;
}

export class CloudflareClient {
  private baseUrl = "https://api.cloudflare.com/client/v4";
  private headers: Record<string, string>;

  constructor(
    token: string,
    private zoneId: string
  ) {
    this.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }

  async createDNSRecord(
    type: DNSRecordType,
    name: string,
    content: string,
    proxied = true
  ): Promise<DNSRecord> {
    const url = `${this.baseUrl}/zones/${this.zoneId}/dns_records`;

    const res = await fetch(url, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        type,
        name,
        content,
        proxied,
        ttl: 1,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, type, name },
        "Cloudflare DNS record creation failed"
      );
      throw new Error(`Cloudflare DNS create failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as CloudflareResponse<DNSRecord>;

    if (!data.success) {
      const errorMessages = data.errors
        .map((e) => `${e.code}: ${e.message}`)
        .join(", ");
      throw new Error(`Cloudflare DNS create failed: ${errorMessages}`);
    }

    logger.info(
      { recordId: data.result.id, type, name, content },
      "Cloudflare DNS record created"
    );

    return data.result;
  }

  async updateDNSRecord(
    recordId: string,
    type: DNSRecordType,
    name: string,
    content: string,
    proxied = true
  ): Promise<DNSRecord> {
    const url = `${this.baseUrl}/zones/${this.zoneId}/dns_records/${recordId}`;

    const res = await fetch(url, {
      method: "PUT",
      headers: this.headers,
      body: JSON.stringify({
        type,
        name,
        content,
        proxied,
        ttl: 1,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, recordId, type, name },
        "Cloudflare DNS record update failed"
      );
      throw new Error(`Cloudflare DNS update failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as CloudflareResponse<DNSRecord>;

    if (!data.success) {
      const errorMessages = data.errors
        .map((e) => `${e.code}: ${e.message}`)
        .join(", ");
      throw new Error(`Cloudflare DNS update failed: ${errorMessages}`);
    }

    logger.info(
      { recordId, type, name, content },
      "Cloudflare DNS record updated"
    );

    return data.result;
  }

  async deleteDNSRecord(recordId: string): Promise<void> {
    const url = `${this.baseUrl}/zones/${this.zoneId}/dns_records/${recordId}`;

    const res = await fetch(url, {
      method: "DELETE",
      headers: this.headers,
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, recordId },
        "Cloudflare DNS record deletion failed"
      );
      throw new Error(`Cloudflare DNS delete failed: ${res.status} ${body}`);
    }

    logger.info({ recordId }, "Cloudflare DNS record deleted");
  }

  async listDNSRecords(name?: string): Promise<DNSRecord[]> {
    const params = new URLSearchParams();
    if (name) {
      params.set("name", name);
    }
    params.set("per_page", "100");

    const url = `${this.baseUrl}/zones/${this.zoneId}/dns_records?${params.toString()}`;

    const res = await fetch(url, { headers: this.headers });

    if (!res.ok) {
      const body = await res.text();
      logger.error(
        { status: res.status, body, name },
        "Cloudflare DNS record listing failed"
      );
      throw new Error(`Cloudflare DNS list failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as CloudflareResponse<DNSRecord[]>;

    if (!data.success) {
      const errorMessages = data.errors
        .map((e) => `${e.code}: ${e.message}`)
        .join(", ");
      throw new Error(`Cloudflare DNS list failed: ${errorMessages}`);
    }

    return data.result;
  }

  async verifyDomain(domain: string): Promise<boolean> {
    try {
      const records = await this.listDNSRecords(domain);
      return records.length > 0;
    } catch (error) {
      logger.error(
        { domain, err: error },
        "Domain verification failed"
      );
      return false;
    }
  }

  async getZoneDetails(): Promise<{
    id: string;
    name: string;
    status: string;
  }> {
    const url = `${this.baseUrl}/zones/${this.zoneId}`;

    const res = await fetch(url, { headers: this.headers });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Cloudflare get zone failed: ${res.status} ${body}`);
    }

    const data = (await res.json()) as CloudflareResponse<{
      id: string;
      name: string;
      status: string;
    }>;

    return data.result;
  }

  async purgeCache(files?: string[]): Promise<void> {
    const url = `${this.baseUrl}/zones/${this.zoneId}/purge_cache`;

    const body = files
      ? { files }
      : { purge_everything: true };

    const res = await fetch(url, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const responseBody = await res.text();
      throw new Error(
        `Cloudflare purge cache failed: ${res.status} ${responseBody}`
      );
    }

    logger.info(
      { files: files ?? "all" },
      "Cloudflare cache purged"
    );
  }
}
