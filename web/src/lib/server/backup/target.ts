import {
	GetObjectCommand,
	ListObjectsV2Command,
	NoSuchKey,
	PutObjectCommand,
	S3Client
} from '@aws-sdk/client-s3';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

// Where photo backups go: a Tigris bucket (S3 API) in production, a local folder in tests.
// No SvelteKit imports, so scripts can use it.

export interface BackupTarget {
	/** For messages, e.g. 's3://bucket/photos'. */
	readonly name: string;
	put(key: string, bytes: Buffer): Promise<void>;
	/** The object's bytes, or null if there is none. */
	get(key: string): Promise<Buffer | null>;
	/** Every key in the target, with its size in bytes. */
	list(): Promise<Map<string, number>>;
}

/** Photos are kept under this prefix; Litestream writes the database under 'db/'. */
export const PHOTO_PREFIX = 'photos/';

export class S3Target implements BackupTarget {
	readonly name: string;
	private readonly client: Pick<S3Client, 'send'>;
	private readonly bucket: string;

	constructor(bucket: string, client: Pick<S3Client, 'send'>) {
		this.bucket = bucket;
		this.client = client;
		this.name = `s3://${bucket}/${PHOTO_PREFIX}`;
	}

	async put(key: string, bytes: Buffer): Promise<void> {
		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: PHOTO_PREFIX + key,
				Body: bytes,
				ContentType: 'image/jpeg'
			})
		);
	}

	async get(key: string): Promise<Buffer | null> {
		try {
			const result = await this.client.send(
				new GetObjectCommand({ Bucket: this.bucket, Key: PHOTO_PREFIX + key })
			);
			return result.Body ? Buffer.from(await result.Body.transformToByteArray()) : null;
		} catch (e) {
			if (e instanceof NoSuchKey || (e as { name?: string }).name === 'NoSuchKey') return null;
			throw e;
		}
	}

	async list(): Promise<Map<string, number>> {
		const keys = new Map<string, number>();
		let token: string | undefined;
		do {
			const page = await this.client.send(
				new ListObjectsV2Command({
					Bucket: this.bucket,
					Prefix: PHOTO_PREFIX,
					ContinuationToken: token
				})
			);
			for (const object of page.Contents ?? []) {
				if (object.Key) keys.set(object.Key.slice(PHOTO_PREFIX.length), object.Size ?? 0);
			}
			token = page.IsTruncated ? page.NextContinuationToken : undefined;
		} while (token);
		return keys;
	}
}

/** A plain folder standing in for the bucket, for tests and local runs. */
export class DirTarget implements BackupTarget {
	readonly name: string;
	private readonly dir: string;

	constructor(dir: string) {
		this.dir = dir;
		this.name = path.join(dir, PHOTO_PREFIX);
	}

	/** Laid out like the bucket: photos under 'photos/'. */
	private file(key: string) {
		return path.join(this.dir, ...(PHOTO_PREFIX + key).split('/'));
	}

	async put(key: string, bytes: Buffer): Promise<void> {
		await fsp.mkdir(path.dirname(this.file(key)), { recursive: true });
		await fsp.writeFile(this.file(key), bytes);
	}

	async get(key: string): Promise<Buffer | null> {
		try {
			return await fsp.readFile(this.file(key));
		} catch (e) {
			if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
			throw e;
		}
	}

	async list(): Promise<Map<string, number>> {
		const photos = path.join(this.dir, PHOTO_PREFIX);
		if (!fs.existsSync(photos)) return new Map();
		const entries = await fsp.readdir(photos, { recursive: true, withFileTypes: true });
		const keys = new Map<string, number>();
		for (const e of entries) {
			if (!e.isFile()) continue;
			const file = path.join(e.parentPath, e.name);
			keys.set(path.relative(photos, file).split(path.sep).join('/'), fs.statSync(file).size);
		}
		return keys;
	}
}

export interface BackupEnv {
	BUCKET_NAME?: string;
	AWS_ENDPOINT_URL_S3?: string;
	AWS_REGION?: string;
	BACKUP_DIR?: string;
}

/**
 * The configured target: BUCKET_NAME (with the AWS_* variables `fly storage create` sets) for
 * Tigris, or BACKUP_DIR for a folder. Null when neither is set, so backups are off.
 * The access keys are read from AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY by the SDK.
 */
export function backupTargetFrom(env: BackupEnv): BackupTarget | null {
	if (env.BUCKET_NAME) {
		const client = new S3Client({
			endpoint: env.AWS_ENDPOINT_URL_S3 || 'https://fly.storage.tigris.dev',
			region: env.AWS_REGION || 'auto'
		});
		return new S3Target(env.BUCKET_NAME, client);
	}
	if (env.BACKUP_DIR) return new DirTarget(env.BACKUP_DIR);
	return null;
}
