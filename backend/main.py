"""
Airbyte Infrastructure Dashboard Backend

FastAPI service that collects and serves Airbyte sync infrastructure data.
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

app = FastAPI(
    title="Airbyte Infrastructure Dashboard API",
    description="API for Airbyte sync infrastructure metrics and timelines",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Models
class SyncMetadata(BaseModel):
    sync_id: str
    job_id: str
    attempt_id: Optional[str]
    connection_id: str
    connection_name: str
    started_at: datetime
    completed_at: Optional[datetime]
    status: str


class PodInfo(BaseModel):
    name: str
    type: str  # source, destination, orchestrator
    node_name: str
    zone: str
    instance_type: str
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    phase: str


class ResourceUsage(BaseModel):
    cpu_requested: float
    cpu_used: float
    memory_requested_gb: float
    memory_peak_gb: float
    network_bytes: int


class Timeline(BaseModel):
    pending_seconds: int
    image_pull_seconds: int
    running_seconds: int
    total_seconds: int


class CostEstimate(BaseModel):
    cpu_seconds: float
    memory_gb_hours: float
    estimated_cost_usd: float


class SyncInfrastructure(BaseModel):
    metadata: SyncMetadata
    pods: List[PodInfo]
    resources: ResourceUsage
    timeline: Timeline
    cost: CostEstimate


# Endpoints
@app.get("/")
def root():
    return {
        "service": "Airbyte Infrastructure Dashboard API",
        "version": "1.0.0",
        "status": "healthy"
    }


@app.get("/syncs", response_model=List[SyncMetadata])
def list_syncs(limit: int = 50):
    """List recent syncs"""
    # TODO: Fetch from database
    return [
        SyncMetadata(
            sync_id="sync-001",
            job_id="job-123",
            attempt_id="attempt-1",
            connection_id="conn-456",
            connection_name="Postgres → Snowflake",
            started_at=datetime.now(),
            completed_at=None,
            status="running"
        )
    ]


@app.get("/syncs/{sync_id}", response_model=SyncInfrastructure)
def get_sync_infrastructure(sync_id: str):
    """Get complete infrastructure timeline for a sync"""
    # TODO: Fetch from database and Kubernetes
    return SyncInfrastructure(
        metadata=SyncMetadata(
            sync_id=sync_id,
            job_id="job-123",
            attempt_id="attempt-1",
            connection_id="conn-456",
            connection_name="Postgres → Snowflake",
            started_at=datetime.now(),
            completed_at=None,
            status="running"
        ),
        pods=[
            PodInfo(
                name="source-postgres-abc",
                type="source",
                node_name="node-1",
                zone="us-central1-a",
                instance_type="n2-standard-4",
                created_at=datetime.now(),
                started_at=datetime.now(),
                completed_at=None,
                phase="Running"
            )
        ],
        resources=ResourceUsage(
            cpu_requested=2.0,
            cpu_used=1.5,
            memory_requested_gb=4.0,
            memory_peak_gb=3.2,
            network_bytes=1073741824
        ),
        timeline=Timeline(
            pending_seconds=30,
            image_pull_seconds=45,
            running_seconds=600,
            total_seconds=675
        ),
        cost=CostEstimate(
            cpu_seconds=900.0,
            memory_gb_hours=0.6,
            estimated_cost_usd=0.045
        )
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
