import hashlib
import os
from pathlib import Path
from typing import Optional

import boto3
from botocore.client import Config as BotoConfig
from botocore.exceptions import ClientError

from app.core.config import get_settings
from app.core.security import create_signed_download_token

ALLOWED_MIME_TO_EXT: dict[str, str] = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
}


class StorageService:
    """Private object storage enforcing MuhuriOS UUID key layout and short-lived presigned URLs."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._s3_client = None
        self._s3_public_client = None
        if self.settings.STORAGE_BACKEND == "local":
            Path(self.settings.LOCAL_STORAGE_PATH).mkdir(parents=True, exist_ok=True)

    @staticmethod
    def build_original_key(org_id: str, case_id: str, doc_id: str, ext: str) -> str:
        return f"organizations/{org_id}/cases/{case_id}/documents/{doc_id}/original/document.{ext}"

    @staticmethod
    def build_version_key(org_id: str, case_id: str, doc_id: str, version_number: int, ext: str) -> str:
        return f"organizations/{org_id}/cases/{case_id}/documents/{doc_id}/versions/v{version_number:03d}.{ext}"

    @staticmethod
    def build_preview_key(org_id: str, case_id: str, doc_id: str, page_number: int) -> str:
        return f"organizations/{org_id}/cases/{case_id}/documents/{doc_id}/previews/page-{page_number:03d}.jpg"

    @staticmethod
    def build_extracted_key(org_id: str, case_id: str, doc_id: str) -> str:
        return f"organizations/{org_id}/cases/{case_id}/documents/{doc_id}/extracted/ocr-result.json"

    @staticmethod
    def compute_sha256(data: bytes) -> str:
        return hashlib.sha256(data).hexdigest()

    def _get_s3(self, public: bool = False):
        endpoint = (
            self.settings.S3_PUBLIC_ENDPOINT_URL if public else self.settings.S3_ENDPOINT_URL
        )
        attr = "_s3_public_client" if public else "_s3_client"
        client = getattr(self, attr)
        if client is None:
            client = boto3.client(
                "s3",
                endpoint_url=endpoint,
                aws_access_key_id=self.settings.S3_ACCESS_KEY,
                aws_secret_access_key=self.settings.S3_SECRET_KEY,
                region_name=self.settings.S3_REGION,
                config=BotoConfig(signature_version="s3v4"),
            )
            setattr(self, attr, client)
        return client

    def ensure_bucket(self) -> None:
        if self.settings.STORAGE_BACKEND != "s3":
            Path(self.settings.LOCAL_STORAGE_PATH).mkdir(parents=True, exist_ok=True)
            return
        s3 = self._get_s3()
        try:
            s3.head_bucket(Bucket=self.settings.S3_BUCKET_NAME)
        except ClientError:
            s3.create_bucket(Bucket=self.settings.S3_BUCKET_NAME)

    def _local_path(self, key: str) -> Path:
        base = Path(self.settings.LOCAL_STORAGE_PATH).resolve()
        target = (base / key).resolve()
        if not str(target).startswith(str(base)):
            raise ValueError("Invalid storage key traversal attempt")
        return target

    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> None:
        if self.settings.STORAGE_BACKEND == "s3":
            self.ensure_bucket()
            self._get_s3().put_object(
                Bucket=self.settings.S3_BUCKET_NAME,
                Key=key,
                Body=data,
                ContentType=content_type,
            )
            return
        path = self._local_path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def get_bytes(self, key: str) -> bytes:
        if self.settings.STORAGE_BACKEND == "s3":
            resp = self._get_s3().get_object(Bucket=self.settings.S3_BUCKET_NAME, Key=key)
            return resp["Body"].read()
        path = self._local_path(key)
        if not path.exists():
            raise FileNotFoundError(f"Object not found: {key}")
        return path.read_bytes()

    def exists(self, key: str) -> bool:
        if self.settings.STORAGE_BACKEND == "s3":
            try:
                self._get_s3().head_object(Bucket=self.settings.S3_BUCKET_NAME, Key=key)
                return True
            except ClientError:
                return False
        return self._local_path(key).exists()

    def generate_presigned_download_url(
        self,
        storage_key: str,
        organization_id: str,
        document_id: str,
        filename: str,
        mime_type: str,
        expires_in: Optional[int] = None,
        api_base_url: str = "",
    ) -> tuple[str, int]:
        ttl = expires_in if expires_in is not None else self.settings.PRESIGNED_URL_EXPIRE_SECONDS
        if self.settings.STORAGE_BACKEND == "s3":
            url = self._get_s3(public=True).generate_presigned_url(
                "get_object",
                Params={
                    "Bucket": self.settings.S3_BUCKET_NAME,
                    "Key": storage_key,
                    "ResponseContentType": mime_type,
                    "ResponseContentDisposition": f'inline; filename="{filename}"',
                },
                ExpiresIn=ttl,
            )
            return url, ttl

        token, _ = create_signed_download_token(
            storage_key=storage_key,
            organization_id=organization_id,
            document_id=document_id,
            filename=filename,
            mime_type=mime_type,
            expires_in_seconds=ttl,
        )
        prefix = api_base_url.rstrip("/")
        url = f"{prefix}{self.settings.API_V1_PREFIX}/documents/presigned/{token}"
        return url, ttl


def get_storage() -> StorageService:
    return StorageService()
