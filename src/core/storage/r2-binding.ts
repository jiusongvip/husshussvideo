import type {
  StorageConfigs,
  StorageDownloadUploadOptions,
  StorageProvider,
  StorageUploadOptions,
  StorageUploadResult,
} from '.';

/**
 * R2 through the Worker's native `BUCKET` binding.
 *
 * Cloudflare's public API does not create permanent R2 S3 keys, and the S3
 * provider needs long-lived keys. A binding avoids storing credentials in the
 * admin config and never expires. The admin R2 provider still wins when the
 * user explicitly supplies S3 keys.
 */
export interface R2BindingConfigs extends StorageConfigs {
  bucket: any;
  bucketName: string;
  publicDomain?: string;
  uploadPath?: string;
}

export class R2BindingProvider implements StorageProvider {
  readonly name = 'r2-binding';
  configs: R2BindingConfigs;

  constructor(configs: R2BindingConfigs) {
    this.configs = configs;
  }

  private getUploadPath() {
    let uploadPath = this.configs.uploadPath || 'uploads';
    if (uploadPath.startsWith('/')) uploadPath = uploadPath.slice(1);
    if (uploadPath.endsWith('/')) uploadPath = uploadPath.slice(0, -1);
    return uploadPath;
  }

  private objectKey(key: string) {
    return `${this.getUploadPath()}/${key}`;
  }

  private domain() {
    return (this.configs.publicDomain || '').replace(/\/+$/, '');
  }

  getPublicUrl = (options: { key: string; bucket?: string }) => {
    const domain = this.domain();
    return domain ? `${domain}/${this.objectKey(options.key)}` : '';
  };

  exists = async (options: { key: string; bucket?: string }) => {
    try {
      const object = await this.configs.bucket.head(
        this.objectKey(options.key)
      );
      return !!object;
    } catch {
      return false;
    }
  };

  async uploadFile(
    options: StorageUploadOptions
  ): Promise<StorageUploadResult> {
    try {
      const body =
        options.body instanceof Buffer
          ? new Uint8Array(options.body)
          : options.body;
      const key = this.objectKey(options.key);
      await this.configs.bucket.put(key, body, {
        httpMetadata: {
          contentType: options.contentType || 'application/octet-stream',
          contentDisposition:
            options.disposition === 'attachment' ? 'attachment' : 'inline',
        },
      });

      const url = this.getPublicUrl({ key: options.key });
      if (!url) {
        return {
          success: false,
          error: 'R2 public domain is not configured',
          provider: this.name,
        };
      }

      return {
        success: true,
        location: url,
        bucket: this.configs.bucketName,
        uploadPath: this.getUploadPath(),
        key: options.key,
        filename: options.key.split('/').pop(),
        url,
        provider: this.name,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: this.name,
      };
    }
  }

  async downloadAndUpload(
    options: StorageDownloadUploadOptions
  ): Promise<StorageUploadResult> {
    try {
      const response = await fetch(options.url);
      if (!response.ok) {
        return {
          success: false,
          error: `HTTP error! status: ${response.status}`,
          provider: this.name,
        };
      }
      const body = new Uint8Array(await response.arrayBuffer());
      return this.uploadFile({
        body,
        key: options.key,
        bucket: options.bucket,
        contentType: options.contentType,
        disposition: options.disposition,
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: this.name,
      };
    }
  }
}
